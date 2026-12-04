// Các bước chuyển trạng thái dùng chung giữa công cụ MCP, quyết định Telegram và cron.
import type { Env } from './env';
import { capScoreStmts, ev, getTask, type Task } from './db';
import type { Policy, Risk } from './policy';
import { notify, sendDecisionCard } from './tg';
import { MIN, shortId, slugify, vnDate, ToolError } from './util';
import { optionLines, SYSTEM_OPTIONS, type DecisionOption } from './options';

export interface NewTask {
  id?: string;
  type: string;
  title: string;
  project?: string | null;
  risk_tier?: Risk;
  exec_tier?: 'api' | 'script' | 'computer_use' | 'human';
  model_lane?: 'clean' | 'volume' | 'none';
  required_caps?: string[];
  required_creds?: string[];
  inputs?: Record<string, unknown>;
  acceptance?: string[];
  evidence_required?: string[];
  verifier_cap?: string | null;
  deliver_by?: number | null;
  parent_id?: string | null;
  depends_on?: string[];
}

export function newTaskId(title: string, now: number): string {
  return `${vnDate(now).replace(/-/g, '')}-${slugify(title, 24) || 'task'}-${shortId(4)}`;
}

export function insertTaskStmt(env: Env, t: NewTask, actor: string, now: number): { id: string; stmt: D1PreparedStatement } {
  const id = t.id ?? newTaskId(t.title, now);
  const stmt = env.DB.prepare(
    `INSERT OR IGNORE INTO tasks (id, type, title, project, state, risk_tier, exec_tier, model_lane, required_caps, required_creds,
       inputs, acceptance, evidence_required, verifier_cap, sla_start, deliver_by, parent_id, depends_on, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'NEW', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(
    id, t.type, t.title, t.project ?? null, t.risk_tier ?? 'T0', t.exec_tier ?? 'api', t.model_lane ?? 'clean',
    JSON.stringify(t.required_caps ?? []), JSON.stringify(t.required_creds ?? []), JSON.stringify(t.inputs ?? {}),
    JSON.stringify(t.acceptance ?? []), JSON.stringify(t.evidence_required ?? []), t.verifier_cap ?? null,
    now, t.deliver_by ?? null, t.parent_id ?? null, JSON.stringify(t.depends_on ?? []), actor, now, now,
  );
  return { id, stmt };
}

export async function createTask(env: Env, t: NewTask, actor: string, now: number): Promise<string> {
  const { id, stmt } = insertTaskStmt(env, t, actor, now);
  const [res] = await env.DB.batch([stmt]);
  if (res.meta.changes === 1) await env.DB.batch([ev(env, now, actor, 'TASK_CREATED', id, { type: t.type, title: t.title })]);
  return id;
}

export async function createDecision(
  env: Env,
  o: { question: string; options?: DecisionOption[]; recommended?: string | null; recommendation?: string | null; task_id?: string | null; tier?: string; action?: { type?: string } & Record<string, unknown>; requested_by: string; route?: 'founder' | 'ceo' },
  now: number,
): Promise<string> {
  const id = `DEC-${vnDate(now).replace(/-/g, '')}-${shortId(5)}`;
  const sys = SYSTEM_OPTIONS[String(o.action?.type ?? '')];
  const options = o.options?.length ? o.options : sys ?? SYSTEM_OPTIONS.task_approve;
  const recommended = o.recommended ?? (o.options?.length ? null : 'A');
  const tier = o.tier ?? 'T3';
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO decisions (id, task_id, tier, question, options, recommendation, status, requested_by, action, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?, ?)`,
    ).bind(id, o.task_id ?? null, tier, o.question, JSON.stringify(options), JSON.stringify({ key: recommended, why: o.recommendation ?? null }), o.requested_by,
      o.action ? JSON.stringify(o.action) : null, now),
    ev(env, now, o.requested_by, 'DECISION_REQUESTED', o.task_id ?? null, { decision_id: id, question: o.question, tier, options: optionLines(options, recommended), route: o.route ?? 'founder' }),
  ]);
  // v0.2.5: quyết định giao CEO duyệt thì không gửi thẻ Telegram cho Founder.
  if (o.route === 'ceo') return id;
  const msgId = await sendDecisionCard(env, { id, question: o.question, options, recommended, recommendation: o.recommendation, tier, requested_by: o.requested_by });
  if (msgId) await env.DB.prepare('UPDATE decisions SET tg_message_id = ? WHERE id = ?').bind(msgId, id).run();
  return id;
}

/** Đổi trạng thái có điều kiện: chỉ thành công nếu task vẫn đang ở `from`. */
export async function transition(env: Env, task: Task, from: string[], set: Record<string, unknown>, now: number): Promise<boolean> {
  const cols = Object.keys(set);
  const marks = from.map(() => '?').join(',');
  const res = await env.DB.prepare(
    `UPDATE tasks SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = ? WHERE id = ? AND state IN (${marks})`,
  ).bind(...cols.map((c) => set[c]), now, task.id, ...from).run();
  return res.meta.changes === 1;
}

export async function markDone(env: Env, task: Task, actor: string, now: number, via?: string): Promise<void> {
  const ok = await transition(env, task, ['DELIVERED', 'QC_PASS', 'APPROVED', 'PUBLISHED', 'ESCALATED'], { state: 'DONE', owner_id: null, lease_until: null }, now);
  if (!ok) return;
  await env.DB.batch([ev(env, now, actor, 'TASK_DONE', task.id, via ? { via } : {})]);
  // Task đăng bài xong (có readback) → task nội dung cha cũng xong.
  if (task.row.parent_id && task.type === 'social.publish') {
    const parent = await getTask(env, task.row.parent_id);
    if (parent && parent.state === 'APPROVED') await markDone(env, parent, actor, now, task.id);
  }
}

export async function approveTask(env: Env, task: Task, actor: string, now: number): Promise<void> {
  if (task.inputs.publish === true) {
    const ok = await transition(env, task, ['QC_PASS'], { state: 'APPROVED' }, now);
    if (!ok) return;
    const pageCred = typeof task.inputs.page_credential === 'string' ? [task.inputs.page_credential] : [];
    const publishAt = typeof task.inputs.publish_at === 'number' ? task.inputs.publish_at : now + 120 * MIN;
    const { stmt, id } = insertTaskStmt(env, {
      id: `${task.id}-publish`,
      type: 'social.publish',
      title: `Đăng: ${task.row.title}`,
      project: task.row.project,
      risk_tier: 'T1',
      required_caps: ['publish.facebook'],
      required_creds: pageCred,
      inputs: { subject_task: task.id, publish_at: publishAt, assets: task.inputs.assets ?? null },
      evidence_required: ['readback'],
      verifier_cap: null,
      deliver_by: publishAt + 30 * MIN,
      parent_id: task.id,
    }, actor, now);
    await env.DB.batch([stmt, ev(env, now, actor, 'TASK_APPROVED', task.id, { publish_task: id })]);
  } else {
    await env.DB.batch([ev(env, now, actor, 'TASK_APPROVED', task.id, {})]);
    await markDone(env, task, actor, now);
  }
}

export async function routeAfterQcPass(env: Env, task: Task, actor: string, now: number): Promise<void> {
  if (task.risk_tier === 'T3') {
    await createDecision(env, {
      question: `Duyệt ${task.row.title} (${task.id})`,
      task_id: task.id,
      tier: 'T3',
      action: { type: 'task_approve', task_id: task.id },
      recommendation: 'QC lớp 2 đã đạt',
      requested_by: actor,
    }, now);
    return;
  }
  await approveTask(env, task, actor, now);
}

/** Trả task về bên sản xuất để sửa; quá số vòng sửa thì leo thang. */
export async function sendBackToProducer(env: Env, task: Task, actor: string, now: number, policy: Policy, reason: string): Promise<'revise' | 'escalated'> {
  const revisions = task.row.revisions + 1;
  const producer = task.row.producer_id;
  if (revisions > policy.max_revisions || !producer) {
    await transition(env, task, ['DELIVERED', 'QC_PASS', 'QC_FAIL'], { state: 'ESCALATED', revisions, owner_id: null, lease_until: null }, now);
    await env.DB.batch([ev(env, now, actor, 'TASK_ESCALATED', task.id, { reason, revisions })]);
    await notify(env, `⛔ ESCALATED ${task.id}: ${task.row.title} — ${reason} (đã sửa ${revisions - 1} vòng)`);
    return 'escalated';
  }
  const ok = await transition(env, task, ['DELIVERED', 'QC_PASS'], {
    state: 'CLAIMED', revisions, owner_id: producer, lease_until: now + policy.lease_minutes * MIN, last_progress_at: now,
  }, now);
  if (!ok) throw new ToolError('state_changed', 'Task vừa đổi trạng thái, thử lại.');
  await env.DB.batch([ev(env, now, actor, 'TASK_REVISE', task.id, { reason, revisions, owner: producer })]);
  return 'revise';
}

export async function scoreOutcome(env: Env, agentId: string, caps: string[], field: 'quality' | 'on_time', outcome: number, countDone = false) {
  const stmts = capScoreStmts(env, agentId, caps, field, outcome, countDone);
  if (stmts.length) await env.DB.batch(stmts);
}
