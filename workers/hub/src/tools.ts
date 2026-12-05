// Công cụ MCP mà mọi agent dùng. Mỗi công cụ tự kiểm quyền; kernel không tin lời agent tự khai.
import type { Env } from './env';
import type { Actor } from './auth';
import { hasCapability } from './auth';
import { ev, getTask, loadAgentView, loadAgentViews, toTask, type TaskRow } from './db';
import { liveAssignees, pageStock } from './selfheal';
import { canActForCeo, ceoIds, delegateCfg, pickReviewer, sheetPack } from './delegate';
import { r30Check } from './r30';
import { compilePack, formatCheck, outfitConflict, packHash, validateForProduction, type DnaKind, type DnaRecord } from './dna';
import { dedupeKey, trendSignal, validateTags } from './knowledge';
import { assigneeOf, eligibility, inferAssignee, rankCandidates, score, taskFingerprint, type Policy, type Risk } from './policy';
import { foldVi } from './policy';
import { notify, sendAssetCard, sendDecisionCard, tgSelfcheck } from './tg';
import {
  asStringArray, DAY, hamming64, HOUR, MIN, parseJSON, randomToken, sha256Hex, shortId, slugify, toMs, ToolError, vnDate, vnIso, vnStamp,
} from './util';
import { chooseOption, lockDna } from './decisions';
import { ceoDigest } from './digest';
import { agentBotSay, agentBotToken, botSecretName, countOpenInbox, openInbox } from './agentbots';
import { normalizeOptions, optionLines, validateOptions } from './options';
import { usageOf } from './usage';
import { announce, announceAck, announceHint, announceList, busyAgents, holdersFor, pendingAnnouncements, seatOf } from './v13';
import { createDecision, createTask, insertTaskStmt, markDone, routeAfterQcPass, scoreOutcome, sendBackToProducer, transition } from './workflow';
import { evidenceHasLink, looksLocalPath, uriToLink } from './links';
import { checkRepeatError, errorSignature, hasErrorCardFor, isErrorCard, isRedo, knCfg, knIdsIn, markCited, readErrorFields, suggestPlacement } from './errorcards';
import { normalizeEvidence, splitLog, validateTaskSpec } from './v14';

export interface Ctx {
  env: Env;
  actor: Actor;
  now: number;
  policy: Policy;
}
type Handler = (ctx: Ctx, args: any) => Promise<unknown>;
export interface ToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: Handler;
}

// ───────── tiện ích kiểm tra ─────────
const str = { type: 'string' };
const num = { type: 'number' };
const strArr = { type: 'array', items: { type: 'string' } };
const anyObj = { type: 'object' };
const bool = { type: 'boolean' };
const schema = (properties: Record<string, unknown>, required: string[] = []) => ({ type: 'object', properties, required });

function need(cond: unknown, code: string, message: string): asserts cond {
  if (!cond) throw new ToolError(code, message);
}
function reqStr(v: unknown, name: string, max = 2000): string {
  need(typeof v === 'string' && v.trim().length > 0, 'bad_input', `Thiếu hoặc sai trường ${name}`);
  need((v as string).length <= max, 'bad_input', `${name} dài quá ${max} ký tự`);
  return (v as string).trim();
}
async function requireAnyCap(ctx: Ctx, caps: string[]) {
  if (ctx.actor.isFounder) return;
  need(await hasCapability(ctx.env, ctx.actor.id, caps), 'forbidden', `Cần một trong các năng lực: ${caps.join(', ')}`);
}
async function mustGetTask(ctx: Ctx, id: unknown) {
  const t = await getTask(ctx.env, reqStr(id, 'task_id', 120));
  need(t, 'not_found', `Không có task ${String(id)}`);
  return t;
}
function brief(t: TaskRow) {
  return {
    id: t.id, type: t.type, title: t.title, state: t.state, risk_tier: t.risk_tier, exec_tier: t.exec_tier, model_lane: t.model_lane,
    owner: t.owner_id, assignee: assigneeOf({ inputs: parseJSON<Record<string, unknown>>(t.inputs, {}) }), deliver_by: vnStamp(t.deliver_by), lease_until: vnStamp(t.lease_until), handoff_note: t.handoff_note,
  };
}
const DRIVE = (env: Env) => env.DRIVE_ROOT ?? 'AI-CORP';

// ───────── vòng đời agent ─────────
const agentInvite: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['coordinate']);
  const id = reqStr(a.id, 'id', 32);
  need(/^[a-z0-9][a-z0-9-]{1,31}$/.test(id), 'bad_input', 'id chỉ gồm chữ thường, số, gạch ngang');
  const token = randomToken();
  const res = await ctx.env.DB.prepare(
    `INSERT OR IGNORE INTO agents (id, name, vendor, runtime, trust_tier, token_hash, max_concurrent, invited_by, created_at)
     VALUES (?, ?, ?, ?, 'probation', ?, ?, ?, ?)`,
  ).bind(id, reqStr(a.name, 'name', 80), reqStr(a.vendor, 'vendor', 40), reqStr(a.runtime, 'runtime', 40), await sha256Hex(token),
    Math.max(1, Math.min(10, Number(a.max_concurrent ?? 2))), ctx.actor.id, ctx.now).run();
  need(res.meta.changes === 1, 'exists', `Agent ${id} đã tồn tại`);
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'AGENT_INVITED', null, { agent: id })]);
  return { agent_id: id, token, note: 'Token chỉ hiện một lần. Agent mới dùng token này gọi agent_join.' };
};

const agentJoin: Handler = async (ctx, a) => {
  need(!ctx.actor.isFounder, 'bad_actor', 'agent_join dành cho agent đã được mời');
  const declared = (a.capabilities ?? {}) as Record<string, unknown>;
  const { results: known } = await ctx.env.DB.prepare('SELECT id FROM capabilities').all<{ id: string }>();
  const knownIds = new Set(known.map((k) => k.id));
  const caps = Object.entries(declared)
    .filter(([c, v]) => knownIds.has(c) && typeof v === 'number')
    .map(([c, v]) => [c, Math.max(0, Math.min(1, v as number))] as const)
    .slice(0, 12);
  need(caps.length > 0, 'bad_input', `Khai ít nhất một năng lực có trong danh mục: ${[...knownIds].join(', ')}`);
  const stmts: D1PreparedStatement[] = caps.map(([c, v]) =>
    ctx.env.DB.prepare(
      `INSERT INTO agent_capabilities (agent_id, capability_id, declared, quality, on_time) VALUES (?, ?, ?, 0.5, 0.5)
       ON CONFLICT(agent_id, capability_id) DO UPDATE SET declared = excluded.declared`,
    ).bind(ctx.actor.id, c, v),
  );
  stmts.push(ctx.env.DB.prepare("UPDATE agents SET card_json = ?, availability = 'available', last_heartbeat = ? WHERE id = ?")
    .bind(JSON.stringify(a), ctx.now, ctx.actor.id));
  const trials: string[] = [];
  if (ctx.actor.trust_tier === 'probation') {
    for (const [cap] of caps.slice(0, 5)) {
      const { id, stmt } = insertTaskStmt(ctx.env, {
        id: `TRIAL-${ctx.actor.id}-${slugify(cap)}`,
        type: `trial.${cap}`,
        title: `Bài thử năng lực ${cap} — ${ctx.actor.id}`,
        required_caps: [cap],
        inputs: { only_agents: [ctx.actor.id], playbook: `${DRIVE(ctx.env)}/10-TRI-THUC/12-playbooks/${cap}.md`, golden: true },
        evidence_required: ['file'],
        verifier_cap: cap,
        deliver_by: ctx.now + DAY,
      }, 'kernel', ctx.now);
      stmts.push(stmt);
      trials.push(id);
    }
  }
  stmts.push(ev(ctx.env, ctx.now, ctx.actor.id, 'AGENT_JOINED', null, { capabilities: Object.fromEntries(caps), trials }));
  await ctx.env.DB.batch(stmts);
  const root = DRIVE(ctx.env);
  return {
    agent_id: ctx.actor.id,
    trust_tier: ctx.actor.trust_tier,
    lifecycle: ['1 Đọc Drive', '2 Join', '3 Nhận việc', '4 Thực thi', '5 Chấm điểm', '6 Nộp tri thức', '7 Hết quota → agent_quota', '8 Bàn giao'],
    read_first: [
      `${root}/00-HIEN-PHAP/CONSTITUTION.md (= 01_SYSTEM_RULES.md, luôn nạp)`,
      ...caps.map(([c]) => `${root}/10-TRI-THUC/12-playbooks/${c}.md`),
      'GET /api/current_state.md (= 02_CURRENT_STATE.md, hub tự sinh)',
    ],
    trial_tasks: trials,
    next: trials.length ? 'Gọi task_list_eligible rồi task_claim các bài thử.' : 'Gọi task_list_eligible để nhận việc.',
  };
};

const agentHeartbeat: Handler = async (ctx, a) => {
  await ctx.env.DB.prepare(
    `UPDATE agents SET last_heartbeat = ?, heartbeat_note = ?,
       availability = CASE WHEN availability = 'resting' AND quota_resets_at IS NOT NULL AND quota_resets_at <= ? THEN 'available' ELSE availability END
     WHERE id = ?`,
  ).bind(ctx.now, typeof a.note === 'string' ? a.note.slice(0, 200) : null, ctx.now, ctx.actor.id).run();
  // v0.2.3: agent còn sống thì việc đang giữ không bị thu hồi giữa chừng (gốc của 12 LEASE_EXPIRED ngày 01/12).
  await ctx.env.DB.prepare("UPDATE tasks SET lease_until = ? WHERE owner_id = ? AND state = 'CLAIMED' AND (lease_until IS NULL OR lease_until < ?)")
    .bind(ctx.now + ctx.policy.lease_minutes * MIN, ctx.actor.id, ctx.now + ctx.policy.lease_minutes * MIN).run();
  return mine(ctx, a.seat);
};

async function mine(ctx: Ctx, seatRaw?: unknown) {
  const { results } = await ctx.env.DB.prepare("SELECT * FROM tasks WHERE owner_id = ? AND state = 'CLAIMED' ORDER BY deliver_by").bind(ctx.actor.id).all<TaskRow>();
  // v0.2.3: việc đang CHỜ mình (giao đích danh, chưa ai nhận) — agent biết có việc ngay khi heartbeat, không phải tự đi tìm.
  const { results: waiting } = await ctx.env.DB.prepare(
    "SELECT * FROM tasks WHERE state = 'NEW' AND json_extract(inputs, '$.assignee') = ? ORDER BY CASE WHEN deliver_by IS NULL THEN 1 ELSE 0 END, deliver_by, created_at LIMIT 10",
  ).bind(ctx.actor.id).all<TaskRow>();
  const assigned_new = waiting.map((t) => ({ id: t.id, title: t.title, deliver_by: vnStamp(t.deliver_by), waiting_h: Math.round((ctx.now - t.created_at) / HOUR) }));
  const claimed = results.map((t) => ({ ...brief(t), nudged: Boolean(t.nudged_at), overdue: Boolean(t.deliver_by && ctx.now > t.deliver_by) }));
  const next_action = claimed.find((c) => c.overdue) ? `Nộp hoặc báo chặn task quá hạn ${claimed.find((c) => c.overdue)!.id}`
    : assigned_new.length ? `Nhận việc: task_claim ${assigned_new[0].id} (${assigned_new.length} việc đang chờ bạn)`
    : claimed.length ? `Làm tiếp ${claimed[0].id}` : 'Không có việc giao đích danh. Gọi task_list_eligible.';
  const tg_inbox_open = await countOpenInbox(ctx.env, ctx.actor.id);
  // v0.2.13: thông báo CEO chưa xác nhận đứng đầu next_action.
  const announcements = await pendingAnnouncements(ctx.env, ctx.actor.id, seatOf(ctx.actor, seatRaw), ctx.now);
  const base = tg_inbox_open ? `Don đang gọi bạn trên Telegram (${tg_inbox_open} tin): tg_inbox rồi tg_reply. Sau đó: ${next_action}` : next_action;
  // v0.2.18: việc sắp bị thu hồi (trong 2 giờ) và việc hub đã thu hồi của mình 24 giờ qua.
  const staleH = ctx.policy.stale_progress_hours ?? 0;
  const reclaim_soon = staleH > 0 ? results.map((t) => {
    const at = Math.max(t.last_progress_at ?? t.updated_at, Number(parseJSON<Record<string, unknown>>(t.inputs, {}).wait_until) || 0) + staleH * HOUR;
    return { id: t.id, reclaim_at: at };
  }).filter((x) => x.reclaim_at - ctx.now < 2 * HOUR).map((x) => ({ id: x.id, reclaim_at: vnStamp(x.reclaim_at) })) : [];
  const { results: rec } = await ctx.env.DB.prepare(
    `SELECT e.task_id, e.type, e.ts, t.title, t.state FROM events e JOIN tasks t ON t.id = e.task_id
     WHERE e.type IN ('STALE_RECLAIMED','LEASE_EXPIRED') AND e.ts > ? AND json_extract(e.payload, '$.owner') = ?
       AND t.state IN ('NEW','ESCALATED','CLAIMED') AND COALESCE(t.owner_id, '') != ? ORDER BY e.ts DESC LIMIT 10`,
  ).bind(ctx.now - 24 * HOUR, ctx.actor.id, ctx.actor.id).all<any>();
  const reclaimed_from_you = rec.map((r) => ({ id: r.task_id, title: String(r.title).slice(0, 120), state: r.state, at: vnStamp(r.ts), reason: r.type === 'STALE_RECLAIMED' ? `không có task_progress quá ${staleH} giờ` : 'hết lease' }));
  const recHint = (reclaim_soon.length ? `Sắp bị thu hồi: ${reclaim_soon.map((x) => `${x.id} lúc ${x.reclaim_at}`).join('; ')} — gửi task_progress (hoặc wait_until). ` : '')
    + (reclaimed_from_you.length ? `Hub đã thu hồi việc của bạn: ${reclaimed_from_you.map((x) => `${x.id} (${x.reason}, ${x.at}, đang ${x.state})`).join('; ').slice(0, 400)} — còn làm thì task_claim lại. ` : '');
  const decisions_answered = await answeredDecisions(ctx.env, ctx.actor.id, ctx.now);
  const decHint = decisions_answered.length ? `Quyết định đã chốt: ${decisions_answered.map((d) => `${d.id} → ${d.verdict}`).join('; ').slice(0, 300)}. ` : '';
  return { claimed, assigned_new, next_action: announceHint(announcements.length, announcements[0]?.id) + recHint + decHint + base, tg_inbox_open, ...(announcements.length ? { announcements } : {}), ...(decisions_answered.length ? { decisions_answered } : {}), ...(reclaim_soon.length ? { reclaim_soon } : {}), ...(reclaimed_from_you.length ? { reclaimed_from_you } : {}) };
}

/** Agent đang dưới ngưỡng quota (tự báo trong 24 giờ qua) hoặc đang nghỉ vì hết quota. */
export async function loadLowQuota(env: Env, policy: Policy, now: number): Promise<Set<string>> {
  const below = policy.build_routing?.below_pct ?? 50;
  const out = new Set<string>();
  const { results: resting } = await env.DB.prepare("SELECT id FROM agents WHERE availability = 'resting'").all<{ id: string }>();
  resting.forEach((r) => out.add(r.id));
  const q = await env.DB.prepare('SELECT agent_id FROM agent_quota_state WHERE remaining_pct < ? AND reported_at > ?')
    .bind(below, now - DAY).all<{ agent_id: string }>().catch(() => ({ results: [] as { agent_id: string }[] }));
  q.results.forEach((r) => out.add(r.agent_id));
  return out;
}

const agentQuota: Handler = async (ctx, a) => {
  const pct = a.remaining_pct === undefined || a.remaining_pct === null ? null : Number(a.remaining_pct);
  need(pct === null || (Number.isFinite(pct) && pct >= 0 && pct <= 100), 'bad_input', 'remaining_pct là số 0–100');
  const state = typeof a.state === 'string' && a.state ? a.state : pct !== null ? 'report' : '';
  need(['exhausted', 'restored', 'report'].includes(state), 'bad_input', "state là 'exhausted' | 'restored' | 'report' (kèm remaining_pct)");
  if (pct !== null || state === 'restored') {
    const value = state === 'restored' && pct === null ? 100 : (pct as number);
    const below = ctx.policy.build_routing?.below_pct ?? 50;
    const prev = await ctx.env.DB.prepare('SELECT remaining_pct FROM agent_quota_state WHERE agent_id = ?').bind(ctx.actor.id).first<{ remaining_pct: number }>();
    await ctx.env.DB.batch([
      ctx.env.DB.prepare(`INSERT INTO agent_quota_state (agent_id, remaining_pct, reported_at) VALUES (?, ?, ?)
        ON CONFLICT(agent_id) DO UPDATE SET remaining_pct = excluded.remaining_pct, reported_at = excluded.reported_at`).bind(ctx.actor.id, value, ctx.now),
      ev(ctx.env, ctx.now, ctx.actor.id, 'QUOTA_REPORTED', null, { remaining_pct: value, state }),
    ]);
    const r = ctx.policy.build_routing;
    const crossedDown = value < below && (prev === null || prev.remaining_pct >= below);
    if (r && ctx.actor.id === r.primary && crossedDown) {
      await ctx.env.DB.batch([ev(ctx.env, ctx.now, 'kernel', 'BUILD_REROUTED', null, { from: r.primary, to: r.backup, remaining_pct: value })]);
      await notify(ctx.env, `🔀 ${r.primary} còn ${value}% quota (< ${below}%) → việc build/code chuyển sang ${r.backup}; ${r.primary} giữ quota cho sản xuất media.`);
    }
  }
  if (state === 'report') {
    const low = await loadLowQuota(ctx.env, ctx.policy, ctx.now);
    return { remaining_pct: pct, build_routed_to_backup: low.has(ctx.actor.id) && ctx.actor.id === ctx.policy.build_routing?.primary };
  }
  if (state === 'restored') {
    await ctx.env.DB.prepare("UPDATE agents SET availability = 'available', quota_resets_at = NULL WHERE id = ?").bind(ctx.actor.id).run();
    return { availability: 'available', remaining_pct: pct ?? 100 };
  }
  const resets = toMs(a.resets_at) ?? ctx.now + 5 * HOUR;
  const notes = new Map<string, string>(
    (Array.isArray(a.handoffs) ? a.handoffs : []).filter((h: any) => typeof h?.task_id === 'string').map((h: any) => [h.task_id, String(h.note ?? '').slice(0, 2000)]),
  );
  await ctx.env.DB.prepare("UPDATE agents SET availability = 'resting', quota_resets_at = ? WHERE id = ?").bind(resets, ctx.actor.id).run();
  const { results } = await ctx.env.DB.prepare("SELECT * FROM tasks WHERE owner_id = ? AND state = 'CLAIMED'").bind(ctx.actor.id).all<TaskRow>();
  const released: string[] = [];
  for (const row of results) {
    const note = notes.get(row.id) || `${ctx.actor.id} hết quota lúc ${vnStamp(ctx.now)}, chưa ghi chú bàn giao.`;
    const ok = await transition(ctx.env, toTask(row), ['CLAIMED'], { state: 'NEW', owner_id: null, lease_until: null, handoff_note: note }, ctx.now);
    if (ok) {
      released.push(row.id);
      await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_HANDOFF', row.id, { note })]);
    }
  }
  // Ai nhận tiếp? Nếu không còn agent đủ điều kiện thì báo Founder ngay.
  const agents = await loadAgentViews(ctx.env);
  const low = await loadLowQuota(ctx.env, ctx.policy, ctx.now);
  const orphan: string[] = [];
  for (const id of released) {
    const t = await getTask(ctx.env, id);
    if (t && rankCandidates(agents, t, ctx.policy, low).length === 0) orphan.push(id);
  }
  if (orphan.length) await notify(ctx.env, `⚠️ ${ctx.actor.id} hết quota. Không còn agent nào đủ điều kiện nhận: ${orphan.join(', ')}`);
  return { availability: 'resting', quota_resets_at: vnStamp(resets), released, unassignable: orphan };
};

// ───────── task ─────────
async function agentIds(ctx: Ctx): Promise<Set<string>> {
  const { results } = await ctx.env.DB.prepare("SELECT id FROM agents WHERE status = 'active'").all<{ id: string }>();
  return new Set(results.map((r) => r.id));
}

/** v0.2.9: việc chờ người được giao tối đa failover_after_min; quá thời gian đó mà người được giao đang im → mở cho agent khác. */
// v0.2.13: thêm tràn việc — người nhận đầy tải/hết quota quá overflow_after_min thì việc mở cho người khác (xem v13.holdersFor).
function knownFor(t: { row: { created_at: number }; inputs: Record<string, unknown> }, ctx: Ctx, live: Set<string>, all: Set<string>, busy: Set<string> = new Set(), low: Set<string> = new Set()): Set<string> {
  return holdersFor(t, ctx.policy, ctx.now, live, all, busy, low);
}

async function capCatalog(ctx: Ctx): Promise<string[]> {
  const { results } = await ctx.env.DB.prepare('SELECT id FROM capabilities ORDER BY id').all<{ id: string }>();
  return results.map((r) => r.id);
}

const taskCreate: Handler = async (ctx, a) => {
  const parentId = typeof a.parent_id === 'string' ? a.parent_id : null;
  const type = reqStr(a.type, 'type', 60);
  // Người nhận thật: trường assignee (ưu tiên) hoặc inputs.assignee cũ.
  // v0.2.14: inputs phải là object, ref có Drive ID + URL, acceptance/evidence_required là mảng — sai thì từ chối kèm lý do.
  const inputs: Record<string, unknown> = validateTaskSpec(a) ?? {};
  const rawAssignee = typeof a.assignee === 'string' && a.assignee.trim() ? a.assignee : typeof inputs.assignee === 'string' ? inputs.assignee : '';
  let assignee = rawAssignee.trim().toLowerCase() || null;
  // v0.2.3: assignee ghi tên persona (tieude, forge…) → đổi về agent id thật.
  if (assignee && ctx.policy.assignee_aliases?.[assignee]) assignee = ctx.policy.assignee_aliases[assignee];
  // v0.2.3: quên ghi assignee nhưng tiêu đề có "[Muse] …" / "[CEO → FORGE] …" → tự gán đúng người.
  const titleIn = typeof a.title === 'string' ? a.title : '';
  if (!assignee) {
    const guessed = inferAssignee(titleIn, ctx.policy.assignee_aliases ?? {}, await agentIds(ctx));
    if (guessed) { assignee = guessed; inputs.assignee_source = 'title'; }
  }
  const force = a.force === true;
  if (assignee) {
    const ag = await ctx.env.DB.prepare("SELECT id FROM agents WHERE id = ? AND status = 'active'").bind(assignee).first();
    if (!ag) {
      const { results } = await ctx.env.DB.prepare("SELECT id FROM agents WHERE status = 'active' AND trust_tier <> 'founder' ORDER BY id").all<{ id: string }>();
      throw new ToolError('bad_input', `assignee '${assignee}' không phải agent đang hoạt động. Hợp lệ: ${results.map((r) => r.id).join(', ')}`);
    }
    inputs.assignee = assignee;
  }
  // v0.2.3: chặn task trùng (cùng người nhận + cùng nội dung tiêu đề, còn mở) và chặn dồn quá nhiều việc chờ một agent.
  if (titleIn && !force) {
    const fp = taskFingerprint(titleIn, assignee);
    const { results: openRows } = await ctx.env.DB.prepare(
      "SELECT id, title, inputs FROM tasks WHERE state NOT IN ('DONE','CANCELLED') AND created_at > ? LIMIT 500",
    ).bind(ctx.now - 14 * DAY).all<{ id: string; title: string; inputs: string }>();
    const dup = openRows.find((r) => taskFingerprint(r.title, assigneeOf({ inputs: parseJSON(r.inputs, {}) })) === fp);
    if (dup) return { task_id: dup.id, duplicate_of: dup.id, created: false, note: 'Đã có task mở cùng nội dung + người nhận. Dùng task này, hoặc gửi force=true nếu thật sự cần task mới.' };
    // v0.2.13: chống chồng chéo — cùng nội dung đang mở ở người khác → không tạo thêm, chỉ ra việc đang có.
    const fp0 = taskFingerprint(titleIn, null).split('|')[1];
    const cross = fp0.length >= 12 ? openRows.find((r) => taskFingerprint(r.title, null).split('|')[1] === fp0) : undefined;
    if (cross) return { task_id: cross.id, duplicate_of: cross.id, created: false, held_by: assigneeOf({ inputs: parseJSON(cross.inputs, {}) }),
      note: 'Việc cùng nội dung đang mở ở agent khác. Phối hợp trên task này (task_progress/handoff) thay vì làm song song; cần tách thật thì force=true.' };
    if (assignee) {
      const cap = ctx.policy.backlog_cap_per_agent ?? 12;
      const n = await ctx.env.DB.prepare("SELECT COUNT(*) AS n FROM tasks WHERE state = 'NEW' AND json_extract(inputs, '$.assignee') = ?").bind(assignee).first<{ n: number }>();
      need((n?.n ?? 0) < cap, 'limit', `${assignee} đang có ${n?.n} việc NEW chờ nhận (trần ${cap}). Gộp, huỷ (task_cancel) hoặc đợi bớt rồi giao tiếp; ép tạo thì gửi force=true.`);
    }
  }
  const isCoordinator = ctx.actor.isFounder || (await hasCapability(ctx.env, ctx.actor.id, ['coordinate', 'plan.weekly']));
  let via = 'coordinate';
  if (parentId) {
    const parent = await mustGetTask(ctx, parentId);
    const holdsParent = parent.row.owner_id === ctx.actor.id || assigneeOf(parent) === ctx.actor.id;
    need(isCoordinator || holdsParent, 'forbidden', 'Chỉ tạo task con cho task mình đang giữ/được giao (hoặc cần năng lực coordinate)');
    if (!isCoordinator) via = 'subtask_of_own';
    const n = await ctx.env.DB.prepare('SELECT COUNT(*) AS n FROM tasks WHERE parent_id = ?').bind(parentId).first<{ n: number }>();
    need((n?.n ?? 0) < ctx.policy.max_subtasks, 'limit', `Tối đa ${ctx.policy.max_subtasks} task con`);
  } else if (!isCoordinator) {
    // Head Social (order.content) lên content/produce order giao bên sản xuất.
    const canOrder = await hasCapability(ctx.env, ctx.actor.id, ['order.content']);
    const prefixes = ctx.policy.order_type_prefixes;
    need(canOrder, 'forbidden', 'Cần năng lực coordinate/plan.weekly, hoặc order.content để lên order sản xuất');
    need(prefixes.some((p) => type.startsWith(p)), 'forbidden', `Order chỉ được type bắt đầu bằng: ${prefixes.join(', ')}`);
    need(assignee && ctx.policy.order_assignees.includes(assignee), 'forbidden', `Order phải ghi assignee là một trong: ${ctx.policy.order_assignees.join(', ')}`);
    via = 'order.content';
  }
  const caps = asStringArray(a.required_caps);
  if (caps.length || a.verifier_cap) {
    const all = [...caps, ...(a.verifier_cap ? [String(a.verifier_cap)] : [])];
    const catalog = await capCatalog(ctx);
    const bad = [...new Set(all)].filter((c) => !catalog.includes(c));
    need(bad.length === 0, 'bad_input', `Năng lực không có trong danh mục: ${bad.join(', ')}. Danh mục hợp lệ: ${catalog.join(', ')}`);
  }
  const risk = (['T0', 'T1', 'T2', 'T3'].includes(a.risk_tier) ? a.risk_tier : 'T0') as Risk;
  const id = await createTask(ctx.env, {
    id: typeof a.id === 'string' ? a.id : undefined,
    type,
    title: reqStr(a.title, 'title', 200),
    project: typeof a.project === 'string' ? a.project : null,
    risk_tier: risk,
    exec_tier: ['api', 'script', 'computer_use', 'human'].includes(a.exec_tier) ? a.exec_tier : 'api',
    model_lane: ['clean', 'volume', 'none'].includes(a.model_lane) ? a.model_lane : 'clean',
    required_caps: caps,
    required_creds: asStringArray(a.required_creds),
    inputs,
    acceptance: asStringArray(a.acceptance),
    evidence_required: asStringArray(a.evidence_required),
    verifier_cap: typeof a.verifier_cap === 'string' ? a.verifier_cap : null,
    deliver_by: toMs(a.deliver_by),
    parent_id: parentId,
    depends_on: asStringArray(a.depends_on),
  }, ctx.actor.id, ctx.now);
  const t = await getTask(ctx.env, id);
  const candidates = t ? rankCandidates(await loadAgentViews(ctx.env), t, ctx.policy, await loadLowQuota(ctx.env, ctx.policy, ctx.now)).slice(0, 3) : [];
  if (t && candidates.length === 0) {
    const why = assignee ? `assignee ${assignee} chưa đủ điều kiện (năng lực/sức chứa/quota)` : `năng lực ${caps.join(', ') || '-'}`;
    await notify(ctx.env, `⚠️ Task mới ${id} chưa có agent nào đủ điều kiện nhận (${why}).`);
  }
  return { task_id: id, assignee, created_via: via, deliver_by: vnIso(t?.row.deliver_by ?? null), top_candidates: candidates };
};

const taskAssign: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['coordinate']);
  const t = await mustGetTask(ctx, a.task_id);
  need(['NEW', 'BLOCKED', 'QC_FAIL'].includes(t.state), 'bad_state', `Chỉ đổi người nhận khi task chưa ai giữ (đang ${t.state})`);
  let assignee = typeof a.assignee === 'string' && a.assignee.trim() ? a.assignee.trim().toLowerCase() : null;
  if (assignee && ctx.policy.assignee_aliases?.[assignee]) assignee = ctx.policy.assignee_aliases[assignee];
  if (assignee) {
    const ag = await ctx.env.DB.prepare("SELECT id FROM agents WHERE id = ? AND status = 'active'").bind(assignee).first();
    need(ag, 'bad_input', `assignee '${assignee}' không phải agent đang hoạt động`);
  }
  const inputs = { ...t.inputs };
  if (assignee) inputs.assignee = assignee; else delete inputs.assignee;
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('UPDATE tasks SET inputs = ?, updated_at = ? WHERE id = ?').bind(JSON.stringify(inputs), ctx.now, t.id),
    ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_ASSIGNED', t.id, { from: assigneeOf(t), to: assignee, note: typeof a.note === 'string' ? a.note.slice(0, 300) : null }),
  ]);
  return { task_id: t.id, assignee };
};

async function isCoord(ctx: Ctx): Promise<boolean> {
  return ctx.actor.isFounder || (await hasCapability(ctx.env, ctx.actor.id, ['coordinate']));
}
function canSee(ctx: Ctx, t: NonNullable<Awaited<ReturnType<typeof getTask>>>): boolean {
  return t.row.created_by === ctx.actor.id || t.row.owner_id === ctx.actor.id || assigneeOf(t) === ctx.actor.id;
}

// v0.2.14: đọc lại task (người tạo, người được giao, người đang giữ, hoặc coordinate).
const taskGet: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  need(canSee(ctx, t) || (await isCoord(ctx)), 'forbidden', 'Chỉ đọc được task bạn tạo, được giao hoặc đang giữ.');
  const { results } = await ctx.env.DB.prepare('SELECT ts, actor, type, payload FROM events WHERE task_id = ? ORDER BY id DESC LIMIT 10')
    .bind(t.id).all<{ ts: number; actor: string; type: string; payload: string }>();
  return {
    task: { id: t.id, type: t.type, title: t.row.title, state: t.state, assignee: assigneeOf(t), owner: t.row.owner_id, created_by: t.row.created_by,
      created_at: vnStamp(t.row.created_at), deliver_by: t.row.deliver_by ? vnStamp(t.row.deliver_by) : null, inputs: t.inputs, acceptance: t.acceptance,
      evidence_required: t.evidence_required, block_code: t.row.block_code, block_note: t.row.block_note, handoff_note: t.row.handoff_note, parent: t.row.parent_id },
    recent_events: results.map((e) => ({ at: vnStamp(e.ts), actor: e.actor, type: e.type, payload: parseJSON(e.payload, {}) })),
  };
};

// v0.2.14: người tạo sửa task của mình khi chưa ai giữ (NEW/BLOCKED/ESCALATED/QC_FAIL); dữ liệu được kiểm như lúc tạo.
const taskUpdate: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  need(t.row.created_by === ctx.actor.id || (await isCoord(ctx)), 'forbidden', 'Chỉ sửa được task do chính bạn tạo (hoặc cần năng lực coordinate).');
  need(['NEW', 'BLOCKED', 'ESCALATED', 'QC_FAIL'].includes(t.state), 'bad_state', `Task đang ${t.state} (có người giữ/đã xong) — không sửa được. Nhắn người giữ qua task_progress hoặc tạo task thay thế.`);
  const patch = validateTaskSpec(a, { partial: true });
  const sets: string[] = []; const vals: unknown[] = []; const changed: string[] = [];
  if (patch) {
    const merged = a.replace_inputs === true ? patch : { ...t.inputs, ...patch };
    if (t.inputs.assignee && !('assignee' in merged)) merged.assignee = t.inputs.assignee;
    sets.push('inputs = ?'); vals.push(JSON.stringify(merged)); changed.push('inputs');
  }
  if (typeof a.title === 'string' && a.title.trim()) { sets.push('title = ?'); vals.push(reqStr(a.title, 'title', 200)); changed.push('title'); }
  for (const k of ['acceptance', 'evidence_required'] as const) {
    if (Array.isArray(a[k])) { sets.push(`${k} = ?`); vals.push(JSON.stringify(a[k])); changed.push(k); }
  }
  if (a.deliver_by !== undefined) { const ms = toMs(a.deliver_by); need(ms, 'bad_input', 'deliver_by không hợp lệ (dạng "2026-12-05 10:00").'); sets.push('deliver_by = ?'); vals.push(ms); changed.push('deliver_by'); }
  need(sets.length > 0, 'bad_input', 'Không có gì để sửa. Gửi một trong: title, inputs, acceptance, evidence_required, deliver_by.');
  const note = typeof a.note === 'string' ? a.note.slice(0, 500) : null;
  await ctx.env.DB.batch([
    ctx.env.DB.prepare(`UPDATE tasks SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`).bind(...vals, ctx.now, t.id),
    ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_UPDATED', t.id, { changed, note }),
  ]);
  return { task_id: t.id, changed, state: t.state,
    ...(changed.includes('deliver_by') ? { deliver_by: vnIso(vals[sets.indexOf('deliver_by = ?')] as number) } : {}),
    next_action: t.state === 'BLOCKED' || t.state === 'ESCALATED' ? `Đã sửa. Đưa lại bảng: task_requeue {task_id:"${t.id}", note:"đã sửa …"}` : undefined };
};

// v0.2.3: đóng task trùng/chết (trước đây không có đường nào để huỷ task NEW).
const taskCancel: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  const reason = reqStr(a.reason, 'reason', 500);
  const by = typeof a.superseded_by === 'string' && a.superseded_by.trim() ? a.superseded_by.trim() : null;
  // v0.2.14: người tạo task được tự huỷ task của mình khi ghi task thay thế (superseded_by); còn lại cần coordinate.
  if (!(await isCoord(ctx))) {
    need(t.row.created_by === ctx.actor.id, 'forbidden', 'Chỉ huỷ được task do chính bạn tạo (hoặc cần năng lực coordinate).');
    need(by, 'bad_input', 'Tự huỷ task của mình phải ghi superseded_by = task thay thế. Không có task thay thế thì nhờ CEO huỷ.');
    need(by !== t.id, 'bad_input', 'superseded_by phải là task khác.');
  }
  if (by) need(await getTask(ctx.env, by), 'not_found', `Không có task ${by}`);
  const inputs = { ...t.inputs, ...(by ? { superseded_by: by } : {}), cancel_reason: reason };
  // v0.2.15: coordinate huỷ được cả task đang CLAIMED/DELIVERED (kẹt cổng, đã xong ngoài hub) — bắt buộc có lý do, ghi chủ cũ vào sự kiện.
  const coordNow = await isCoord(ctx);
  const from = coordNow ? ['NEW', 'BLOCKED', 'ESCALATED', 'QC_FAIL', 'CLAIMED', 'DELIVERED'] : ['NEW', 'BLOCKED', 'ESCALATED', 'QC_FAIL'];
  const prevOwner = t.row.owner_id ?? null;
  const ok = await transition(ctx.env, t, from, { state: 'CANCELLED', owner_id: null, lease_until: null, inputs: JSON.stringify(inputs) }, ctx.now);
  need(ok, 'bad_state', coordNow ? `Không huỷ được task đang ${t.state}` : `Chỉ huỷ task chưa ai giữ (NEW/BLOCKED/ESCALATED/QC_FAIL), đang ${t.state}`);
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, by ? 'TASK_SUPERSEDED' : 'TASK_CANCELLED', t.id, { reason, superseded_by: by, prev_state: t.state, prev_owner: prevOwner })]);
  return { task_id: t.id, state: 'CANCELLED', superseded_by: by };
};

// v0.2.3: đưa task BLOCKED/ESCALATED về bảng khi đã gỡ được chặn (trước đây kẹt vĩnh viễn, phải chờ Founder).
const taskRequeue: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  // v0.2.14: người tạo task được tự đưa task BLOCKED/ESCALATED của mình về bảng sau khi đã sửa (task_update).
  const coord = await isCoord(ctx);
  if (!coord) need(t.row.created_by === ctx.actor.id, 'forbidden', 'Chỉ đưa lại được task do chính bạn tạo (hoặc cần năng lực coordinate).');
  const note = reqStr(a.note, 'note', 1000);
  const open = await ctx.env.DB.prepare("SELECT id FROM decisions WHERE task_id = ? AND status = 'open' LIMIT 1").bind(t.id).first<{ id: string }>();
  need(!open, 'blocked_by_decision', `Còn quyết định ${open?.id} đang mở`);
  const ok = await transition(ctx.env, t, ['BLOCKED', 'ESCALATED'], { state: 'NEW', owner_id: null, lease_until: null, reclaims: 0, handoff_note: note }, ctx.now);
  need(ok, 'bad_state', `Chỉ đưa lại task BLOCKED/ESCALATED, đang ${t.state}`);
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_REQUEUED', t.id, { note })]);
  if (typeof a.assignee === 'string' && a.assignee.trim()) {
    need(coord, 'forbidden', 'Đổi người nhận cần năng lực coordinate; người tạo chỉ đưa lại bảng.');
    await taskAssign(ctx, { task_id: t.id, assignee: a.assignee, note });
  }
  return { task_id: t.id, state: 'NEW', assignee: assigneeOf((await getTask(ctx.env, t.id))!) };
};

// v0.2.3: CEO tự kiểm Telegram (chỉ trả có/không, số đếm; không bao giờ trả giá trị secret).
const tgSelfcheckTool: Handler = async (ctx) => {
  need(ctx.actor.isFounder || ctx.actor.trust_tier === 'trusted', 'forbidden', 'Chỉ agent trusted/Founder');
  return tgSelfcheck(ctx.env, ctx.now);
};

const whoami: Handler = async (ctx) => {
  const me = await loadAgentView(ctx.env, ctx.actor.id);
  return {
    agent_id: ctx.actor.id,
    trust_tier: ctx.actor.trust_tier,
    token_label: ctx.actor.token_label ?? null,
    capabilities: me ? Object.keys(me.caps) : [],
    note: 'Mọi sự kiện bạn tạo sẽ ghi actor = agent_id này. Sai danh tính thì xin token riêng, đừng dùng chung.',
    house_rules: ctx.policy.house_rules,
    telegram_bot: agentBotToken(ctx.env, ctx.actor.id) ? 'có' : `chưa có (secret ${botSecretName(ctx.actor.id)})`,
    tg_inbox_open: await countOpenInbox(ctx.env, ctx.actor.id),
  };
};

const catalog: Handler = async (ctx) => {
  const { results: caps } = await ctx.env.DB.prepare('SELECT id, family, description FROM capabilities ORDER BY id').all();
  const vocab = ctx.policy.knowledge_vocab ?? {};
  return {
    capabilities: caps,
    knowledge_kinds: ['lesson', 'trend', 'lookalike', 'playbook_patch', 'fact', 'handoff'],
    knowledge_vocab: vocab,
    order_type_prefixes: ctx.policy.order_type_prefixes,
    order_assignees: ctx.policy.order_assignees,
  };
};

const taskListEligible: Handler = async (ctx, a) => {
  const me = await loadAgentView(ctx.env, ctx.actor.id);
  need(me, 'not_found', 'Không tìm thấy hồ sơ agent');
  const { results } = await ctx.env.DB.prepare(
    "SELECT * FROM tasks WHERE state = 'NEW' ORDER BY CASE WHEN deliver_by IS NULL THEN 1 ELSE 0 END, deliver_by LIMIT 300",
  ).all<TaskRow>();
  const tasks = results.map(toTask);
  // v0.2.9: assignee đang im quá failover_after_min → việc mở cho agent khác đủ năng lực.
  const live = await liveAssignees(ctx.env, ctx.policy, ctx.now);
  const all = await agentIds(ctx);
  const low = await loadLowQuota(ctx.env, ctx.policy, ctx.now);
  const busy = await busyAgents(ctx.env);
  const deps = [...new Set(tasks.flatMap((t) => t.depends_on))];
  const done = new Set<string>();
  if (deps.length) {
    // v0.2.21: việc đã huỷ vì gộp vào task khác (inputs.superseded_by) không chặn task nhận gộp.
    const r = await ctx.env.DB.prepare(`SELECT id, state, json_extract(inputs, '$.superseded_by') AS sup FROM tasks WHERE state IN ('DONE','CANCELLED') AND id IN (${deps.map(() => '?').join(',')})`)
      .bind(...deps).all<{ id: string; state: string; sup: string | null }>();
    r.results.forEach((x) => done.add(x.state === 'DONE' ? x.id : `${x.id}>${x.sup}`));
  }
  const out = tasks
    .filter((t) => t.depends_on.every((d) => done.has(d) || done.has(`${d}>${t.id}`)))
    .map((t) => ({ t, el: eligibility(me, t, ctx.policy, knownFor(t, ctx, live, all, busy, low), low) }))
    .filter((x) => x.el.ok)
    .map((x) => ({ ...brief(x.t.row), score: score(me, x.t, ctx.policy) }))
    // v0.2.3: việc giao đích danh cho mình lên đầu.
    .sort((x, y) => Number(y.assignee === me.id) - Number(x.assignee === me.id))
    .slice(0, Math.max(1, Math.min(50, Number(a.limit ?? 20))));
  const announcements = await pendingAnnouncements(ctx.env, ctx.actor.id, seatOf(ctx.actor, a.seat), ctx.now);
  return { ...(announcements.length ? { announcements, next_action: announceHint(announcements.length, announcements[0].id).trim() } : {}),
    agent: me.id, availability: me.availability, active: me.active_count, capacity: me.max_concurrent, tasks: out };
};

const taskMine: Handler = async (ctx, a) => mine(ctx, a?.seat);

const taskClaim: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  need(t.state === 'NEW', 'not_available', `Task đang ở ${t.state}`);
  const me = await loadAgentView(ctx.env, ctx.actor.id);
  need(me, 'not_found', 'Không tìm thấy hồ sơ agent');
  const lowQ = await loadLowQuota(ctx.env, ctx.policy, ctx.now);
  const el = eligibility(me, t, ctx.policy, knownFor(t, ctx, await liveAssignees(ctx.env, ctx.policy, ctx.now), await agentIds(ctx), await busyAgents(ctx.env), lowQ), lowQ);
  need(el.ok, 'not_eligible', `Chưa đủ điều kiện: ${el.reasons.join(', ')}`);
  if (t.depends_on.length) {
    // v0.2.21: việc phụ thuộc đã huỷ vì gộp vào chính task này (inputs.superseded_by) thì coi như xong.
    const { results: okDeps } = await ctx.env.DB.prepare(
      `SELECT id FROM tasks WHERE id IN (${t.depends_on.map(() => '?').join(',')})
         AND (state = 'DONE' OR (state = 'CANCELLED' AND json_extract(inputs, '$.superseded_by') = ?))`,
    ).bind(...t.depends_on, t.id).all<{ id: string }>();
    const waiting = t.depends_on.filter((d) => !okDeps.some((r) => r.id === d));
    need(waiting.length === 0, 'blocked_by_dependency', `Còn chờ: ${waiting.join(', ')}`);
  }
  const lease = ctx.now + ctx.policy.lease_minutes * MIN;
  // Câu lệnh có điều kiện: hai agent claim cùng lúc thì chỉ một bên đổi được dòng.
  const res = await ctx.env.DB.prepare(
    "UPDATE tasks SET state = 'CLAIMED', owner_id = ?, lease_until = ?, last_progress_at = ?, updated_at = ? WHERE id = ? AND state = 'NEW'",
  ).bind(ctx.actor.id, lease, ctx.now, ctx.now, t.id).run();
  need(res.meta.changes === 1, 'already_claimed', 'Agent khác vừa nhận task này');
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_CLAIMED', t.id, { lease_until: lease })]);
  return { task_id: t.id, lease_until: vnStamp(lease), handoff_note: t.row.handoff_note, context: 'Gọi context_packet để lấy ngữ cảnh.' };
};

const taskProgress: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  need(t.state === 'CLAIMED' && t.row.owner_id === ctx.actor.id, 'not_owner', 'Bạn không giữ task này');
  const lease = ctx.now + ctx.policy.lease_minutes * MIN;
  // v0.2.18: wait_until = việc đang chờ khung giờ (vd chạy lúc 08:30) → hub không thu hồi trước mốc đó (tối đa 24 giờ).
  let wait: number | null = null;
  if (a.wait_until !== undefined && a.wait_until !== null && a.wait_until !== '') {
    wait = toMs(a.wait_until);
    need(wait && wait > ctx.now && wait <= ctx.now + 24 * HOUR, 'bad_input', 'wait_until phải là mốc trong 24 giờ tới (giờ VN, vd "2026-12-05 08:30").');
  }
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('UPDATE tasks SET lease_until = ?, last_progress_at = ?, updated_at = ? WHERE id = ? AND owner_id = ?').bind(lease, ctx.now, ctx.now, t.id, ctx.actor.id),
    ...(wait ? [ctx.env.DB.prepare("UPDATE tasks SET inputs = json_set(COALESCE(inputs, '{}'), '$.wait_until', ?) WHERE id = ?").bind(wait, t.id)] : []),
    ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_PROGRESS', t.id, { note: String(a.note ?? '').slice(0, 1000), ...(wait ? { wait_until: wait } : {}) }),
  ]);
  return { task_id: t.id, lease_until: vnStamp(lease), ...(wait ? { wait_until: vnIso(wait) } : {}) };
};

/**
 * v0.2.7: evidence_required là câu mô tả tự do (ví dụ "id các thẻ đã duyệt"), trước đây phải gửi kind TRÙNG Y HỆT câu đó
 * nên agent gửi kind "knowledge"/"link" luôn bị từ chối. Giờ: khớp chính xác (bỏ dấu, không phân biệt hoa thường) hoặc qua trường for
 * trước; mục còn lại được nhận bằng các evidence chưa dùng theo thứ tự gửi. Chỉ thiếu khi số evidence có ref không đủ.
 */
/** Loại việc bắt buộc nộp link file thành phẩm. Policy deliver_link_types (tiền tố) ghi đè; inputs.require_link ghi đè từng việc. */
export const DELIVER_LINK_TYPES = ['produce.', 'order.', 'design.', 'content.'];
export function needsFileLink(policy: unknown, type: string, inputs: Record<string, unknown>): boolean {
  if (typeof inputs?.require_link === 'boolean') return inputs.require_link;
  const p = (policy as Record<string, unknown>)?.deliver_link_types;
  const prefixes = Array.isArray(p) ? p.map(String) : DELIVER_LINK_TYPES;
  return prefixes.some((x) => type === x || type.startsWith(x));
}

export const EVIDENCE_FORMAT = 'Việc produce./order./design./content. phải có ít nhất 1 link file thành phẩm (Drive/URL/AST- có uri). Mỗi mục evidence_required cần 1 phần tử {kind, ref}: kind chép đúng chữ của mục (hoặc thêm for = chữ của mục), ref là link/ID thật, không rỗng. Ví dụ mục "id các thẻ đã duyệt" → {"kind":"id các thẻ đã duyệt","ref":"KN-...a, KN-...b"}. Gửi đủ số phần tử theo số mục.';

export function matchEvidence(required: string[], evidence: { kind: string; ref: string; for?: unknown }[]): string[] {
  const norm = (x: string) => foldVi(String(x)).replace(/[^a-z0-9]+/g, ' ').trim();
  const pool = evidence.filter((e) => e.ref.trim().length > 0).map((e) => ({ k: norm(e.kind), f: typeof e.for === 'string' ? norm(e.for) : '', used: false }));
  const left: string[] = [];
  for (const r of required) {
    const n = norm(r);
    const hit = pool.find((e) => !e.used && (e.k === n || (e.f && e.f === n)));
    if (hit) hit.used = true; else left.push(r);
  }
  const missing: string[] = [];
  for (const r of left) {
    // Mã máy một từ (asset, readback, file…) vẫn phải khớp đúng kind; chỉ câu mô tả mới nhận evidence bất kỳ.
    if (!/\s/.test(r.trim())) { missing.push(r); continue; }
    const spare = pool.find((e) => !e.used);
    if (spare) spare.used = true; else missing.push(r);
  }
  return missing;
}

const taskDeliver: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  // v0.2.15: chỉ qc.review (QC sản phẩm của task khác) mới dùng qc_verdict; qc.knowledge, qc.text… nộp bằng task_deliver.
  need(t.type !== 'qc.review', 'wrong_tool', 'Task qc.review nộp bằng qc_verdict');
  // v0.2.3: lease vừa hết mà chưa ai nhận lại → chủ cũ vẫn nộp được (không mất việc đã làm xong).
  if (t.state === 'NEW' && !t.row.owner_id) {
    const last = await ctx.env.DB.prepare("SELECT payload FROM events WHERE task_id = ? AND type IN ('LEASE_EXPIRED','TASK_CLAIMED') ORDER BY id DESC LIMIT 1")
      .bind(t.id).first<{ payload: string }>();
    const prevOwner = last ? parseJSON<Record<string, unknown>>(last.payload, {}).owner : null;
    if (prevOwner === ctx.actor.id) {
      const r = await ctx.env.DB.prepare("UPDATE tasks SET state = 'CLAIMED', owner_id = ?, lease_until = ?, updated_at = ? WHERE id = ? AND state = 'NEW' AND owner_id IS NULL")
        .bind(ctx.actor.id, ctx.now + ctx.policy.lease_minutes * MIN, ctx.now, t.id).run();
      if (r.meta.changes === 1) {
        await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_RECLAIMED_ON_DELIVER', t.id, {})]);
        return taskDeliver(ctx, a);
      }
    }
  }
  need(t.state === 'CLAIMED' && t.row.owner_id === ctx.actor.id, 'not_owner', 'Bạn không giữ task này');
  // v0.2.14: nhận cả evidence dạng chuỗi, ref mảng, {url}/{drive_id} — chuẩn hoá trước khi khớp.
  const evidence = normalizeEvidence(a.evidence);
  const missing = matchEvidence(t.evidence_required, evidence);
  need(missing.length === 0, 'missing_evidence',
    `Thiếu bằng chứng cho: ${missing.map((m) => `"${m}"`).join(', ')}. Mỗi mục cần 1 phần tử evidence {kind, ref} có ref không rỗng; `
    + `kind nên chép đúng chữ của mục (ví dụ {"kind":"${missing[0]}","ref":"<link hoặc id>"}). Không link/id = chưa tính.`);
  // v0.2.10: việc làm ra thành phẩm phải nộp kèm link xem được (Drive/URL/asset có uri) để Sheet và người duyệt mở được file.
  if (needsFileLink(ctx.policy, t.type, t.inputs) && !(await evidenceHasLink(ctx.env, evidence, t.id))) {
    const local = evidence.some((e: any) => looksLocalPath(e.ref));
    need(false, 'missing_file_link',
      (local ? 'Bằng chứng chỉ có đường dẫn trên máy (C:/…), người khác không mở được. ' : 'Chưa có link file thành phẩm. ')
      + 'Tải file lên Drive rồi nộp thêm 1 mục {"kind":"link thành phẩm","ref":"https://drive.google.com/file/d/<id>/view"} '
      + '(hoặc drive:<id>, hoặc AST-xxxxxxxx đã asset_register kèm uri).');
  }

  // v0.2.21: việc làm lại (REDO / QC trả về) chỉ nộp được khi đã có thẻ lỗi gắn task này (hoặc task gốc).
  if (knCfg(ctx.policy).redo_gate && isRedo(t)) {
    const related = [t.id, t.row.parent_id ?? '', typeof t.inputs.source_task === 'string' ? t.inputs.source_task : ''];
    need(await hasErrorCardFor(ctx.env, related), 'missing_error_card',
      'Việc làm lại phải có thẻ lỗi trước khi nộp. Gọi knowledge_submit với title "BUG: …", task_id = '
      + `"${t.id}", loi = {trieu_chung, nguyen_nhan_goc, cach_sua, dau_hieu_som, bang_chung}, ma_loi ngắn; rồi task_deliver lại.`);
  }

  const ok = await transition(ctx.env, t, ['CLAIMED'], { state: 'DELIVERED', producer_id: ctx.actor.id, owner_id: null, lease_until: null }, ctx.now);
  need(ok, 'state_changed', 'Task vừa đổi trạng thái (có thể lease đã hết)');
  await markCited(ctx.env, knIdsIn([a.note ?? '', ...evidence.map((e: any) => `${e.ref} ${e.note ?? ''}`)].join(' ')), ctx.now).catch(() => undefined);
  const onTime = !t.row.deliver_by || ctx.now <= t.row.deliver_by;
  const stmts: D1PreparedStatement[] = evidence.map((e: any) =>
    ctx.env.DB.prepare('INSERT INTO task_evidence (task_id, agent_id, kind, ref, note, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(t.id, ctx.actor.id, e.kind.slice(0, 40), e.ref.slice(0, 500), e.note ? String(e.note).slice(0, 500) : null, ctx.now),
  );
  stmts.push(ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_DELIVERED', t.id, { on_time: onTime, evidence: evidence.length, note: a.note ?? null }));

  const created: string[] = [];
  if (t.row.verifier_cap) {
    const qc = insertTaskStmt(ctx.env, {
      id: `${t.id}-qc${t.row.revisions + 1}`,
      type: 'qc.review',
      title: `QC: ${t.row.title}`,
      project: t.row.project,
      required_caps: [t.row.verifier_cap],
      inputs: { subject_task: t.id, exclude_agents: [ctx.actor.id], acceptance: t.acceptance, pack_hash: t.inputs.pack_hash ?? null },
      deliver_by: ctx.now + ctx.policy.qc_sla_minutes * MIN,
    }, 'kernel', ctx.now);
    stmts.push(qc.stmt);
    created.push(qc.id);
    // QC mù song song (ví dụ để so Art Director): ghi nhận verdict, không đổi trạng thái task gốc.
    for (const shadow of asStringArray(t.inputs.shadow_qc).filter((s) => s !== ctx.actor.id)) {
      const sq = insertTaskStmt(ctx.env, {
        id: `${t.id}-qc${t.row.revisions + 1}-shadow-${shadow}`,
        type: 'qc.review',
        title: `QC mù: ${t.row.title}`,
        project: t.row.project,
        required_caps: [t.row.verifier_cap],
        inputs: { subject_task: t.id, shadow: true, only_agents: [shadow], exclude_agents: [ctx.actor.id] },
        deliver_by: ctx.now + ctx.policy.qc_sla_minutes * MIN,
      }, 'kernel', ctx.now);
      stmts.push(sq.stmt);
      created.push(sq.id);
    }
  }
  await ctx.env.DB.batch(stmts);
  await scoreOutcome(ctx.env, ctx.actor.id, t.required_caps, 'on_time', onTime ? 1 : 0, !t.row.verifier_cap);
  if (!t.row.verifier_cap) await markDone(ctx.env, (await getTask(ctx.env, t.id))!, ctx.actor.id, ctx.now);
  return { task_id: t.id, on_time: onTime, qc_tasks: created, state: t.row.verifier_cap ? 'DELIVERED' : 'DONE' };
};

const taskBlock: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  const code = reqStr(a.code, 'code', 30);
  need(['missing_credential', 'missing_input', 'dependency', 'other'].includes(code), 'bad_input', `code không hợp lệ: "${code}". Chỉ nhận: missing_credential | missing_input | dependency | other (thiếu năng lực/quyền hub → other, ghi rõ trong note)`);
  const isOwner = t.row.owner_id === ctx.actor.id;
  if (!isOwner) await requireAnyCap(ctx, ['coordinate']);
  const note = reqStr(a.note, 'note', 1000);
  const ok = await transition(ctx.env, t, ['NEW', 'CLAIMED'], { state: 'BLOCKED', owner_id: null, lease_until: null, block_code: code, block_note: note }, ctx.now);
  need(ok, 'state_changed', `Không chặn được task ở trạng thái ${t.state}`);
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_BLOCKED', t.id, { code, note })]);
  let decision: string | null = null;
  if (code === 'missing_credential' && typeof a.credential === 'string') {
    // Thiếu quyền → tự tạo thẻ xin cấp quyền cho Founder thay vì để task treo qua đêm.
    decision = await createDecision(ctx.env, {
      question: `Cấp quyền ${a.credential} cho ${a.grant_to ?? ctx.actor.id} để làm ${t.id} (${t.row.title})?`,
      task_id: t.id,
      action: { type: 'grant', agent: a.grant_to ?? ctx.actor.id, credential: a.credential, task_id: t.id },
      requested_by: ctx.actor.id,
    }, ctx.now);
  } else {
    await notify(ctx.env, `🚧 BLOCKED ${t.id} (${code}): ${note}`);
  }
  return { task_id: t.id, state: 'BLOCKED', decision };
};

const taskRelease: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  need(t.state === 'CLAIMED' && t.row.owner_id === ctx.actor.id, 'not_owner', 'Bạn không giữ task này');
  const note = typeof a.handoff_note === 'string' ? a.handoff_note.slice(0, 2000) : null;
  const ok = await transition(ctx.env, t, ['CLAIMED'], { state: 'NEW', owner_id: null, lease_until: null, handoff_note: note ?? t.row.handoff_note }, ctx.now);
  need(ok, 'state_changed', 'Task vừa đổi trạng thái');
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, note ? 'TASK_HANDOFF' : 'TASK_RELEASED', t.id, { note })]);
  return { task_id: t.id, state: 'NEW' };
};

const qcVerdict: Handler = async (ctx, a) => {
  const q = await mustGetTask(ctx, a.task_id);
  need(q.type === 'qc.review', 'wrong_tool', `Task loại ${q.type} không phải qc.review; nộp bằng task_deliver`);
  need(q.state === 'CLAIMED' && q.row.owner_id === ctx.actor.id, 'not_owner', 'Bạn chưa claim task QC này');
  const verdict = reqStr(a.verdict, 'verdict', 10);
  need(verdict === 'pass' || verdict === 'fail', 'bad_input', "verdict là 'pass' hoặc 'fail'");
  const subject = await mustGetTask(ctx, q.inputs.subject_task);
  need(subject.row.producer_id !== ctx.actor.id, 'separation_of_duties', 'Không được QC sản phẩm của chính mình');
  const checklist = Array.isArray(a.checklist) ? a.checklist.slice(0, 30) : [];
  const shadow = q.inputs.shadow === true;
  if (!shadow) need(subject.state === 'DELIVERED', 'state_changed', `Task gốc đang ở ${subject.state}`);

  await transition(ctx.env, q, ['CLAIMED'], { state: 'DONE', producer_id: ctx.actor.id, owner_id: null, lease_until: null }, ctx.now);
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('INSERT INTO task_evidence (task_id, agent_id, kind, ref, note, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(q.id, ctx.actor.id, 'verdict', verdict, JSON.stringify({ checklist, note: a.note ?? null }).slice(0, 4000), ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, shadow ? 'QC_SHADOW_VERDICT' : 'QC_VERDICT', subject.id, { qc_task: q.id, verdict, note: a.note ?? null }),
    ev(ctx.env, ctx.now, ctx.actor.id, 'TASK_DONE', q.id, {}),
  ]);
  await scoreOutcome(ctx.env, ctx.actor.id, q.required_caps, 'on_time', !q.row.deliver_by || ctx.now <= q.row.deliver_by ? 1 : 0, true);
  if (shadow) return { subject: subject.id, verdict, shadow: true };

  await ctx.env.DB.prepare("UPDATE assets SET status = ?, qc = json_set(qc, '$.verdict', ?, '$.qc_by', ?) WHERE task_id = ? AND kind = 'output'")
    .bind(verdict === 'pass' ? 'qc_pass' : 'qc_fail', verdict, ctx.actor.id, subject.id).run();
  const producer = subject.row.producer_id;
  if (verdict === 'pass') {
    const ok = await transition(ctx.env, subject, ['DELIVERED'], { state: 'QC_PASS' }, ctx.now);
    need(ok, 'state_changed', 'Task gốc vừa đổi trạng thái');
    if (producer) await scoreOutcome(ctx.env, producer, subject.required_caps, 'quality', subject.row.revisions === 0 ? 1 : 0, true);
    await routeAfterQcPass(ctx.env, (await getTask(ctx.env, subject.id))!, ctx.actor.id, ctx.now);
    return { subject: subject.id, verdict, next: subject.risk_tier === 'T3' ? 'Chờ Founder duyệt trên Telegram' : 'Đã chuyển bước tiếp' };
  }
  if (producer) await scoreOutcome(ctx.env, producer, subject.required_caps, 'quality', 0);
  const outcome = await sendBackToProducer(ctx.env, subject, ctx.actor.id, ctx.now, ctx.policy, String(a.note ?? 'QC trượt'));
  return { subject: subject.id, verdict, next: outcome === 'revise' ? `Trả về ${producer} sửa` : 'Đã leo thang' };
};

const decisionRequest: Handler = async (ctx, a) => {
  need(ctx.actor.isFounder || ['member', 'trusted'].includes(ctx.actor.trust_tier), 'forbidden', 'Agent probation chưa được xin quyết định');
  const v = validateOptions(a.options, a.recommended);
  const category = typeof a.category === 'string' && a.category.trim() ? a.category.trim().toLowerCase() : null;
  const founderCat = !!category && ctx.policy.founder_decision_categories.includes(category);
  // Founder tự hỏi, CEO hỏi, hoặc việc thuộc 6 nhóm của Founder → Telegram Founder. Còn lại → CEO duyệt.
  const route: 'founder' | 'ceo' = ctx.actor.isFounder || ctx.actor.id === ctx.policy.ceo_decider || founderCat ? 'founder' : 'ceo';
  const id = await createDecision(ctx.env, {
    question: reqStr(a.question, 'question', 1500),
    options: v.options,
    recommended: v.recommended,
    recommendation: typeof a.recommendation === 'string' ? a.recommendation.slice(0, 500) : null,
    task_id: typeof a.task_id === 'string' ? a.task_id : null,
    tier: ['T2', 'T3'].includes(a.tier) ? a.tier : 'T3',
    requested_by: ctx.actor.id,
    route,
    action: { type: 'route', route, category },
  }, ctx.now);
  return {
    decision_id: id, status: 'open', route, category,
    options: optionLines(v.options, v.recommended),
    note: route === 'ceo'
      ? `Đã gửi CEO (${ctx.policy.ceo_decider}) duyệt, không làm phiền Founder. Muốn lên Founder thì ghi category thuộc: ${ctx.policy.founder_decision_categories.join(', ')}.`
      : 'Đã gửi Founder qua Telegram.',
  };
};

// v0.2.5: CEO xem và chốt các quyết định được giao cho mình; việc thuộc nhóm Founder thì đẩy lên.
// v0.2.8: bot Telegram riêng của từng agent. Founder tag bot → tin vào tg_inbox của agent đó.
// v0.2.19: neo \b + độ dài tối thiểu — bản cũ khớp 'sk-' trong TASK-LEDGER, risk-, mask- → secret_detected oan.
const SECRET_RE = /(\bsk-[A-Za-z0-9_-]{20,}|\bghp_[A-Za-z0-9]{30,}|\bxox[bp]-[A-Za-z0-9-]{10,}|\b\d{8,10}:[A-Za-z0-9_-]{30,}|bearer\s+[A-Za-z0-9._-]{20,})/i;
const tgInbox: Handler = async (ctx, a) => {
  const isCeo = ctx.actor.isFounder || ctx.actor.id === ctx.policy.ceo_decider;
  const agent = typeof a.agent === 'string' && a.agent ? a.agent : ctx.actor.id;
  need(agent === ctx.actor.id || isCeo, 'forbidden', 'Chỉ đọc được hộp tin của chính mình');
  const bot = await ctx.env.DB.prepare('SELECT bot_username, last_error FROM agent_bots WHERE agent_id = ?').bind(agent).first<{ bot_username: string | null; last_error: string | null }>().catch(() => null);
  const items = await openInbox(ctx.env, agent, Math.min(Number(a.limit) || 20, 50));
  return {
    agent,
    bot: agentBotToken(ctx.env, agent) ? (bot?.bot_username ? `@${bot.bot_username}` : 'đang nối (chờ cron 5 phút)') : `chưa có (Founder đặt secret ${botSecretName(agent)})`,
    bot_error: bot?.last_error ?? null,
    items: items.map((m) => ({ inbox_id: m.id, text: m.text, reply_to: m.reply_to_text, at: vnStamp(m.created_at), waiting_min: Math.round((ctx.now - m.created_at) / MIN) })),
    how: 'Trả lời từng tin bằng tg_reply {inbox_id, text}. Tin không cần trả lời: tg_reply {inbox_id, dismiss:true}.',
  };
};
const tgReply: Handler = async (ctx, a) => {
  need(['member', 'trusted', 'founder'].includes(ctx.actor.trust_tier) || ctx.actor.isFounder, 'forbidden', 'Agent probation chưa được nói trong room');
  const inboxId = a.inbox_id === undefined || a.inbox_id === null || a.inbox_id === '' ? null : Number(a.inbox_id);
  need(inboxId === null || Number.isInteger(inboxId), 'bad_input', 'inbox_id phải là số');
  if (a.dismiss === true) {
    need(inboxId !== null, 'bad_input', 'dismiss cần inbox_id');
    const r = await ctx.env.DB.prepare("UPDATE tg_inbox SET status = 'dismissed', answered_at = ? WHERE id = ? AND agent_id = ? AND status = 'open'").bind(ctx.now, inboxId, ctx.actor.id).run();
    need(r.meta.changes === 1, 'not_found', `Không có tin mở ${inboxId} của ${ctx.actor.id}`);
    return { inbox_id: inboxId, status: 'dismissed' };
  }
  const text = reqStr(a.text, 'text', 4000);
  need(!SECRET_RE.test(text), 'secret_detected', 'Tin có vẻ chứa token/secret, không gửi.');
  const r = await agentBotSay(ctx.env, ctx.actor.id, text, inboxId, ctx.now);
  need(r.ok, 'telegram_failed', r.error ?? 'Gửi Telegram lỗi');
  return { inbox_id: inboxId, message_id: r.message_id ?? null, status: inboxId === null ? 'posted' : 'answered' };
};

const decisionList: Handler = async (ctx, a) => {
  // v0.2.16: agent khác xem được quyết định CỦA MÌNH (requested_by = mình) kèm phán quyết; CEO/Founder xem tất cả.
  const full = ctx.actor.isFounder || ctx.actor.id === ctx.policy.ceo_decider;
  const status = typeof a.status === 'string' ? a.status : (full ? 'open' : 'any');
  const where: string[] = []; const binds: unknown[] = [];
  if (status !== 'any') { where.push('status = ?'); binds.push(status); }
  if (!full) { where.push('requested_by = ?'); binds.push(ctx.actor.id); }
  if (typeof a.decision_id === 'string' && a.decision_id) { where.push('id = ?'); binds.push(a.decision_id.slice(0, 60)); }
  const { results } = await ctx.env.DB.prepare(
    `SELECT id, task_id, question, options, recommendation, status, requested_by, action, created_at, decided_by, decided_at, note FROM decisions${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 30`,
  ).bind(...binds).all<any>();
  return {
    scope: full ? 'all' : 'mine',
    items: results.map((d) => {
      const act = parseJSON<Record<string, any>>(d.action, {});
      return {
        id: d.id, task_id: d.task_id, question: d.question, status: d.status, requested_by: d.requested_by,
        route: act.type === 'route' ? act.route : 'founder', category: act.category ?? null,
        options: optionLines(normalizeOptions(parseJSON(d.options, [])), parseJSON<any>(d.recommendation, {})?.key ?? null),
        at: vnStamp(d.created_at),
        ...(d.decided_at ? { verdict: d.note ?? d.status, decided_by: d.decided_by, decided_at: vnStamp(d.decided_at) } : {}),
      };
    }),
  };
};

// v0.2.16: quyết định của mình vừa được chốt (48 giờ) — hiện trong heartbeat/task_mine để ghế hỏi biết ngay.
export async function answeredDecisions(env: Env, agentId: string, now: number) {
  const { results } = await env.DB.prepare(
    "SELECT id, task_id, question, status, decided_by, decided_at, note FROM decisions WHERE requested_by = ? AND status != 'open' AND decided_at > ? ORDER BY decided_at DESC LIMIT 5",
  ).bind(agentId, now - 48 * HOUR).all<any>();
  return results.map((d) => ({ id: d.id, task_id: d.task_id, question: String(d.question).slice(0, 160), verdict: d.note ?? d.status, decided_by: d.decided_by, decided_at: vnStamp(d.decided_at) }));
}

const decisionResolve: Handler = async (ctx, a) => {
  const isCeo = ctx.actor.id === ctx.policy.ceo_decider;
  const id = reqStr(a.decision_id, 'decision_id', 60);
  const d = await ctx.env.DB.prepare('SELECT id, task_id, question, options, recommendation, status, requested_by, tier, action, created_at FROM decisions WHERE id = ?').bind(id).first<any>();
  need(d, 'not_found', `Không có quyết định ${id}`);
  const act = parseJSON<Record<string, any>>(d.action, {});
  const route = act.type === 'route' ? act.route : 'founder';
  // v0.2.11: CEO im quá delegate_after_min → agent trusted có năng lực duyệt được chốt thay (không chốt việc mình xin).
  let delegated: { ceo_silent_min: number | null } | null = null;
  let r30: { mode: string; age_min: number | undefined } | null = null;
  if (!ctx.actor.isFounder && !isCeo) {
    need(route === 'ceo', 'forbidden', 'Quyết định này thuộc Founder; chỉ Founder chốt');
    // v0.2.20 R-30: khối Muse chốt sau 90 phút (duyệt chéo; tự chốt khi chỉ còn 1 ghế).
    const r = await r30Check(ctx.env, ctx.policy, ctx.actor, d, a.note, ctx.now);
    if (r.allowed && a.escalate !== true) {
      r30 = { mode: r.mode!, age_min: r.age_min };
    } else {
      const chk = await canActForCeo(ctx.env, ctx.policy, ctx.actor, ctx.now);
      need(chk.allowed, 'forbidden', `Chỉ CEO hoặc Founder chốt quyết định (${chk.reason}${r.reason && r.reason !== 'Không thuộc ghế R-30' ? '; ' + r.reason : ''})`);
      need(d.requested_by !== ctx.actor.id, 'separation_of_duties', 'Không tự chốt quyết định mình xin');
      delegated = { ceo_silent_min: chk.ceo_silent_min };
    }
  }
  need(d.status === 'open', 'bad_state', `Quyết định đã đóng (${d.status})`);
  need(ctx.actor.isFounder || route === 'ceo', 'forbidden', 'Quyết định này thuộc Founder; CEO không chốt thay');
  const logDelegated = async (what: string) => {
    if (!delegated) return;
    await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'DELEGATED_APPROVAL', d.task_id ?? null, { kind: 'decision', decision_id: id, what, ceo_silent_min: delegated.ceo_silent_min })]);
  };
  if (a.escalate === true) {
    need(route === 'ceo', 'bad_state', 'Đã ở chỗ Founder');
    const opts = normalizeOptions(parseJSON(d.options, []));
    const rec = parseJSON<any>(d.recommendation, {});
    await ctx.env.DB.prepare('UPDATE decisions SET action = ? WHERE id = ?').bind(JSON.stringify({ ...act, route: 'founder', escalated_by: ctx.actor.id }), id).run();
    const msgId = await sendDecisionCard(ctx.env, { id, question: d.question, options: opts, recommended: rec?.key ?? null, recommendation: rec?.why ?? null, tier: d.tier, requested_by: d.requested_by });
    if (msgId) await ctx.env.DB.prepare('UPDATE decisions SET tg_message_id = ? WHERE id = ?').bind(msgId, id).run();
    await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'DECISION_ESCALATED', d.task_id ?? null, { decision_id: id, note: typeof a.note === 'string' ? a.note.slice(0, 300) : null })]);
    await logDelegated('escalate');
    return { decision_id: id, route: 'founder', telegram_message_id: msgId };
  }
  const key = reqStr(a.choice, 'choice', 4).toUpperCase();
  const res = await chooseOption(ctx.env, id, key, ctx.actor.id, ctx.now);
  need(res.changed, 'bad_input', `Không chốt được: phương án ${key} không có hoặc quyết định đã đóng`);
  if (typeof a.note === 'string' && a.note.trim()) {
    await ctx.env.DB.prepare('UPDATE decisions SET note = ? WHERE id = ?').bind(`${key}: ${a.note.trim().slice(0, 500)}`, id).run();
  }
  await logDelegated(`choice ${key}`);
  if (r30) {
    await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'R30_APPROVAL', d.task_id ?? null, { decision_id: id, choice: key, mode: r30.mode, requested_by: d.requested_by, age_min: r30.age_min, note: String(a.note).slice(0, 500) })]);
    await notify(ctx.env, `🟡 R-30 ${r30.mode === 'self' ? 'TỰ DUYỆT' : 'DUYỆT CHÉO'} ${id} → ${key} bởi ${ctx.actor.id} (CEO bác trong 24 giờ)`);
  }
  return { decision_id: id, choice: key, status: 'decided', delegated: !!delegated, r30: r30?.mode ?? null };
};

// ───────── Founder duyệt ảnh qua Telegram ─────────
const assetReviewRequest: Handler = async (ctx, a) => {
  need(ctx.actor.isFounder || ['member', 'trusted'].includes(ctx.actor.trust_tier), 'forbidden', 'Agent probation chưa được gửi ảnh duyệt');
  const asset = await ctx.env.DB.prepare('SELECT id, uri, task_id, created_by, status FROM assets WHERE id = ?').bind(reqStr(a.asset_id, 'asset_id', 40)).first<any>();
  need(asset, 'not_found', 'Không có asset');
  const task = asset.task_id ? await getTask(ctx.env, asset.task_id) : null;
  const caption = [
    `🖼 DUYỆT ẢNH ${asset.id}${task ? ` · ${task.row.title}` : ''}`,
    typeof a.note === 'string' && a.note ? a.note.slice(0, 300) : null,
    `Bên làm: ${asset.created_by} · ✅ Duyệt = dùng ảnh · 🗑 Bỏ = loại ảnh · ✏️ Sửa lại = gõ góp ý, hub tạo việc sửa cho ${asset.created_by}`,
  ].filter(Boolean).join('\n');
  const msgId = await sendAssetCard(ctx.env, { id: asset.id, uri: typeof a.preview_url === 'string' && /^https:\/\//.test(a.preview_url) ? a.preview_url : asset.uri, caption });
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'ASSET_REVIEW_REQUESTED', asset.task_id ?? null, { asset: asset.id, telegram_message_id: msgId })]);
  return { asset_id: asset.id, telegram_message_id: msgId };
};

const contextPacket: Handler = async (ctx, a) => {
  const t = await mustGetTask(ctx, a.task_id);
  const [evidence, events] = await Promise.all([
    ctx.env.DB.prepare('SELECT agent_id, kind, ref, note, created_at FROM task_evidence WHERE task_id = ? ORDER BY id').bind(t.id).all(),
    ctx.env.DB.prepare('SELECT ts, actor, type, payload FROM events WHERE task_id = ? ORDER BY id DESC LIMIT 15').bind(t.id).all(),
  ]);
  const domain = typeof t.inputs.domain === 'string' ? t.inputs.domain : null;
  const niche = typeof t.inputs.niche === 'string' ? t.inputs.niche : null;
  const knowledge = await ctx.env.DB.prepare(
    `SELECT id, kind, title, body, tags FROM knowledge WHERE status = 'canonical' AND (? IS NULL OR domain = ?) AND (? IS NULL OR niche = ?)
     ORDER BY created_at DESC LIMIT 5`,
  ).bind(domain, domain, niche, niche).all();
  // v0.2.5: thẻ luật nhà (tags.luat_nha) luôn kèm, bất kể domain/ngách của task.
  const houseCards = await ctx.env.DB.prepare(
    "SELECT id, title, body FROM knowledge WHERE status = 'canonical' AND json_extract(tags, '$.luat_nha') = 1 ORDER BY created_at DESC LIMIT 5",
  ).all();
  await markCited(ctx.env, [...knowledge.results, ...houseCards.results].map((k: any) => String(k.id)), ctx.now).catch(() => undefined);
  const root = DRIVE(ctx.env);
  return {
    memory_tier_1_rules: `${root}/00-HIEN-PHAP/CONSTITUTION.md`,
    memory_tier_2_state: '/api/current_state.md',
    playbooks: t.required_caps.map((c) => `${root}/10-TRI-THUC/12-playbooks/${c}.md`),
    task: { ...brief(t.row), inputs: t.inputs, acceptance: t.acceptance, evidence_required: t.evidence_required, evidence_format: EVIDENCE_FORMAT, revisions: t.row.revisions, parent: t.row.parent_id },
    evidence: evidence.results,
    recent_events: events.results.map((e: any) => ({ ...e, at: vnStamp(e.ts), payload: parseJSON(e.payload, {}) })),
    memory_tier_3_knowledge: knowledge.results,
    house_rules: ctx.policy.house_rules,
    house_rule_cards: houseCards.results,
    rules: { lease_minutes: ctx.policy.lease_minutes, max_revisions: ctx.policy.max_revisions, evidence: 'Không link = chưa tính', exec_order: 'api → script → computer_use → human' },
  };
};

// ───────── DNA hình ảnh ─────────
async function resolveDna(ctx: Ctx, ref: unknown, kind: DnaKind, lab: boolean): Promise<DnaRecord | null> {
  if (ref === undefined || ref === null || ref === '') return null;
  const s = reqStr(ref, kind, 120);
  const [id, version] = s.split('@');
  const row = version
    ? await ctx.env.DB.prepare('SELECT * FROM dna WHERE id = ? AND version = ?').bind(id, version).first<any>()
    : await ctx.env.DB.prepare(
      `SELECT * FROM dna WHERE id = ? AND status ${lab ? "<> 'RETIRED'" : "= 'LOCKED'"} ORDER BY created_at DESC LIMIT 1`,
    ).bind(id).first<any>();
  need(row, 'dna_not_found', `Không có DNA ${s}${lab ? '' : ' ở trạng thái LOCKED'}`);
  return { id: row.id, version: row.version, kind: row.kind, status: row.status, spec: parseJSON(row.spec, {}), refs: parseJSON(row.refs, []) };
}

const dnaGetPack: Handler = async (ctx, a) => {
  const task = typeof a.task_id === 'string' ? await getTask(ctx.env, a.task_id) : null;
  const ti = task?.inputs ?? {};
  const lab = a.lab === true || task?.type === 'lab';
  try {
    return await dnaGetPackStrict(ctx, a, task, ti, lab);
  } catch (e) {
    // v0.2.11: nhân vật chưa có bộ DNA LOCKED đủ (character/recipe/style/format) → gói từ prompt của task hoặc character sheet trong policy.
    if (lab || !(e instanceof ToolError) || !['dna_not_found', 'bad_input', 'dna_invalid'].includes(e.code)) throw e;
    const rawChar = a.character ?? ti.character ?? ti.kol_id;
    const charId = typeof rawChar === 'string' ? rawChar.split('@')[0] : null;
    const fb = delegateCfg(ctx.policy, 'sheet_fallback') ?? {};
    const src = typeof ti.prompt === 'string' && ti.prompt.trim().length > 30 && !/^xem brief/i.test(ti.prompt.trim())
      ? { pack: sheetPack(charId ?? 'unknown', { prompt: ti.prompt, negative: ti.negative, refs: ti.refs }, 'task') }
      : charId && fb[charId]?.prompt ? { pack: sheetPack(charId, fb[charId], 'policy') } : null;
    if (!src || !charId) throw e;
    const pack = src.pack;
    const hash = await packHash(pack as any);
    await ctx.env.DB.batch([
      ctx.env.DB.prepare('INSERT OR IGNORE INTO packs (hash, task_id, spec, created_at) VALUES (?, ?, ?, ?)').bind(hash, task?.id ?? null, JSON.stringify(pack), ctx.now),
      ev(ctx.env, ctx.now, ctx.actor.id, 'DNA_PACK_FALLBACK', task?.id ?? null, { hash, character: charId, source: pack.source, reason: e.message.slice(0, 200) }),
    ]);
    return { pack_hash: hash, lab: false, pack, fallback: true, note: `Chưa có DNA LOCKED cho ${charId} → dùng ${pack.source}. Ghi pack_hash này khi asset_register.` };
  }
};

async function dnaGetPackStrict(ctx: Ctx, a: Record<string, any>, task: any, ti: Record<string, any>, lab: boolean) {
  const character = (await resolveDna(ctx, a.character ?? ti.character, 'character', lab))!;
  need(character, 'bad_input', 'Thiếu character');
  const recipe = await resolveDna(ctx, a.recipe ?? ti.recipe, 'recipe', lab);
  need(recipe, 'bad_input', 'Thiếu recipe');
  const style = await resolveDna(ctx, a.style ?? ti.style ?? character.spec.style_default, 'style', lab);
  need(style, 'bad_input', 'Nhân vật chưa có style_default và không truyền style');
  const format = await resolveDna(ctx, recipe.spec.format, 'format', lab);
  need(format, 'bad_input', 'Recipe chưa gắn format');
  const look = await resolveDna(ctx, a.look ?? ti.look, 'look', lab);
  const scene = await resolveDna(ctx, a.scene ?? ti.scene, 'scene', lab);
  const inp = { style, character, recipe, format, look, scene, mood: typeof (a.mood ?? ti.mood) === 'string' ? (a.mood ?? ti.mood) : null };
  const errors = validateForProduction(inp, lab);
  need(errors.length === 0, 'dna_invalid', errors.join('; '));
  if (look && !lab) {
    const days = Number(character.spec.qc?.outfit_repeat_days ?? ctx.policy.outfit_repeat_days);
    const { results } = await ctx.env.DB.prepare('SELECT look_id, used_on FROM dna_usage WHERE character_id = ? AND look_id = ?').bind(character.id, look.id).all<{ look_id: string; used_on: string }>();
    const c = outfitConflict(results, look.id, vnDate(ctx.now), days);
    need(!c.conflict, 'outfit_repeat', `${look.id} đã dùng cho ${character.id} ngày ${c.last_used} (luật ${days} ngày)`);
  }
  const pack = compilePack(inp);
  const hash = await packHash(pack);
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('INSERT OR IGNORE INTO packs (hash, task_id, spec, created_at) VALUES (?, ?, ?, ?)').bind(hash, task?.id ?? null, JSON.stringify(pack), ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, 'DNA_PACK', task?.id ?? null, { hash, versions: pack.versions, lab }),
  ]);
  return { pack_hash: hash, lab, pack };
}

const dnaPropose: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['art.direct', 'design.brief', 'produce.image', 'produce.video']);
  const kind = reqStr(a.kind, 'kind', 20) as DnaKind;
  need(['style', 'character', 'look', 'scene', 'format', 'recipe'].includes(kind), 'bad_input', 'kind không hợp lệ');
  const id = reqStr(a.id, 'id', 80);
  const version = reqStr(a.version, 'version', 20);
  need(/^\d+\.\d+\.\d+$/.test(version), 'bad_input', 'version theo dạng 1.0.0');
  need(typeof a.spec === 'object' && a.spec, 'bad_input', 'Thiếu spec');
  const family = kind === 'style' ? reqStr(a.family, 'family', 20) : null;
  const res = await ctx.env.DB.prepare(
    `INSERT OR IGNORE INTO dna (id, version, kind, status, family, spec, refs, created_by, created_at) VALUES (?, ?, ?, 'CANDIDATE', ?, ?, ?, ?, ?)`,
  ).bind(id, version, kind, family, JSON.stringify(a.spec), JSON.stringify(asStringArray(a.refs)), ctx.actor.id, ctx.now).run();
  need(res.meta.changes === 1, 'exists', `${id}@${version} đã tồn tại — DNA không sửa đè, hãy tăng version`);
  // v0.2.11: hub tự chọn người duyệt khác người đề xuất; không còn Art Director nào khác → CEO (CEO chuyển thẻ Founder nếu là nhân vật).
  const reviewer = await pickReviewer(ctx.env, ctx.policy, ['art.direct'], [ctx.actor.id]);
  const review = await createTask(ctx.env, {
    id: `DNAREV-${slugify(id, 30)}-${version.replace(/\./g, '-')}`,
    type: 'dna.review',
    title: `Duyệt DNA ${id}@${version}`,
    required_caps: reviewer.has_caps ? ['art.direct'] : [],
    inputs: { dna_id: id, version, kind, reason: a.reason ?? null, exclude_agents: [ctx.actor.id], assignee: reviewer.id },
    deliver_by: ctx.now + DAY,
  }, 'kernel', ctx.now);
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'DNA_PROPOSED', review, { id, version, kind, reason: a.reason ?? null })]);
  return { dna: `${id}@${version}`, status: 'CANDIDATE', review_task: review };
};

const dnaLock: Handler = async (ctx, a) => {
  // v0.2.11: Art Director, CEO, hoặc agent duyệt thay khi CEO im (nhân vật vẫn luôn thành thẻ T3 cho Founder).
  const isArt = ctx.actor.isFounder || (await hasCapability(ctx.env, ctx.actor.id, ['art.direct']));
  const isCeoActor = ceoIds(ctx.policy).includes(ctx.actor.id);
  let delegatedSilent: number | null | undefined;
  if (!isArt && !isCeoActor) {
    const chk = await canActForCeo(ctx.env, ctx.policy, ctx.actor, ctx.now);
    need(chk.allowed, 'forbidden', `Cần art.direct, CEO, hoặc duyệt thay khi CEO im (${chk.reason})`);
    delegatedSilent = chk.ceo_silent_min;
  }
  const id = reqStr(a.id, 'id', 80);
  const version = reqStr(a.version, 'version', 20);
  const row = await ctx.env.DB.prepare('SELECT kind, status, created_by FROM dna WHERE id = ? AND version = ?').bind(id, version).first<any>();
  need(row, 'dna_not_found', `Không có ${id}@${version}`);
  need(row.status === 'CANDIDATE' || row.status === 'DRAFT', 'bad_state', `DNA đang ở ${row.status}`);
  need(ctx.actor.isFounder || row.created_by !== ctx.actor.id, 'separation_of_duties', 'Không tự khóa DNA mình đề xuất');
  if (row.kind === 'character' && !ctx.actor.isFounder) {
    // Khóa gương mặt / persona là việc T3 của Founder.
    const decision = await createDecision(ctx.env, {
      question: `Khóa gương mặt/nhân vật ${id}@${version}? (Art Director ${ctx.actor.id} đã duyệt)`,
      tier: 'T3',
      action: { type: 'dna_lock', id, version },
      recommendation: typeof a.note === 'string' ? a.note : null,
      requested_by: ctx.actor.id,
    }, ctx.now);
    return { dna: `${id}@${version}`, status: 'WAITING_FOUNDER', decision };
  }
  const ok = await lockDna(ctx.env, id, version, ctx.actor.id, ctx.now);
  if (ok && delegatedSilent !== undefined) {
    await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, 'DELEGATED_APPROVAL', null, { kind: 'dna_lock', dna: `${id}@${version}`, ceo_silent_min: delegatedSilent })]);
  }
  return { dna: `${id}@${version}`, status: ok ? 'LOCKED' : row.status };
};

const assetRegister: Handler = async (ctx, a) => {
  const sha = reqStr(a.sha256, 'sha256', 64).toLowerCase();
  need(/^[0-9a-f]{64}$/.test(sha), 'bad_input', 'sha256 phải là 64 ký tự hex');
  const kind = a.kind === 'ref' ? 'ref' : 'output';
  const existing = await ctx.env.DB.prepare('SELECT id, status FROM assets WHERE sha256 = ?').bind(sha).first<{ id: string; status: string }>();
  if (existing) return { asset_id: existing.id, duplicate: true, status: existing.status };
  const phash = typeof a.phash === 'string' && /^[0-9a-f]{16}$/i.test(a.phash) ? a.phash.toLowerCase() : null;
  const width = Number.isFinite(a.width) ? Number(a.width) : null;
  const height = Number.isFinite(a.height) ? Number(a.height) : null;
  const auto: Record<string, unknown> = {};
  if (typeof a.pack_hash === 'string') {
    const p = await ctx.env.DB.prepare('SELECT spec FROM packs WHERE hash = ?').bind(a.pack_hash).first<{ spec: string }>();
    need(p, 'bad_input', `Không có gói DNA ${a.pack_hash}`);
    Object.assign(auto, formatCheck(parseJSON<any>(p.spec, {}).format ?? {}, width, height));
  }
  if (phash) {
    const { results } = await ctx.env.DB.prepare("SELECT id, phash FROM assets WHERE phash IS NOT NULL AND kind = 'output' AND status IN ('qc_pass','published')").all<{ id: string; phash: string }>();
    auto.near_duplicates = results.filter((r) => hamming64(r.phash, phash) <= 6).map((r) => r.id);
  }
  const id = `AST-${sha.slice(0, 8)}`;
  await ctx.env.DB.batch([
    ctx.env.DB.prepare(
      `INSERT INTO assets (id, sha256, phash, kind, uri, mime, width, height, task_id, pack_hash, lineage, qc, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(id, sha, phash, kind, reqStr(a.uri, 'uri', 300), a.mime ?? null, width, height, a.task_id ?? null, a.pack_hash ?? null,
      JSON.stringify(a.lineage ?? {}), JSON.stringify({ auto }), ctx.actor.id, ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, 'ASSET_REGISTERED', a.task_id ?? null, { asset: id, auto }),
  ]);
  const link = uriToLink(String(a.uri));
  return { asset_id: id, auto_qc: auto, link,
    ...(link ? {} : { warning: 'uri không mở được từ máy khác. Dùng drive:<id> hoặc link https để Sheet và người duyệt xem được file.' }),
    ...(a.task_id ? {} : { hint: 'Thêm task_id để file hiện ở cột Link thành phẩm của task trên Sheet.' }) };
};

const assetPublished: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['publish.facebook']);
  const asset = await ctx.env.DB.prepare('SELECT id, pack_hash FROM assets WHERE id = ?').bind(reqStr(a.asset_id, 'asset_id', 40)).first<any>();
  need(asset, 'not_found', 'Không có asset');
  let character = typeof a.character_id === 'string' ? a.character_id : null;
  let look = typeof a.look_id === 'string' ? a.look_id : null;
  if ((!character || !look) && asset.pack_hash) {
    const p = await ctx.env.DB.prepare('SELECT spec FROM packs WHERE hash = ?').bind(asset.pack_hash).first<{ spec: string }>();
    const v = parseJSON<any>(p?.spec, {}).versions ?? {};
    character = character ?? (v.character ? String(v.character).split('@')[0] : null);
    look = look ?? (v.look ? String(v.look).split('@')[0] : null);
  }
  const usedOn = typeof a.used_on === 'string' ? a.used_on : vnDate(ctx.now);
  const stmts = [
    ctx.env.DB.prepare("UPDATE assets SET status = 'published' WHERE id = ?").bind(asset.id),
    ev(ctx.env, ctx.now, ctx.actor.id, 'ASSET_PUBLISHED', null, { asset: asset.id, character, look, used_on: usedOn, url: a.url ?? null }),
  ];
  if (character && look) {
    stmts.push(ctx.env.DB.prepare('INSERT OR REPLACE INTO dna_usage (asset_id, character_id, look_id, used_on) VALUES (?, ?, ?, ?)').bind(asset.id, character, look, usedOn));
  }
  await ctx.env.DB.batch(stmts);
  return { asset_id: asset.id, usage_logged: Boolean(character && look) };
};

// ───────── tri thức tự học ─────────
const knowledgeSubmit: Handler = async (ctx, a) => {
  const titleRaw = typeof a.title === 'string' ? a.title : '';
  // v0.2.21: thẻ BÀI HỌC LỖI — 5 trường bắt buộc, luôn là lesson, có chữ ký lỗi để đếm lặp.
  const errorCard = isErrorCard(a, titleRaw);
  let errorFields: Record<string, string> = {};
  let sig: string | null = null;
  if (errorCard) {
    const r = readErrorFields(a);
    need(r.missing.length === 0, 'missing_error_fields',
      `Thẻ lỗi thiếu: ${r.missing.join(', ')}. Gửi loi = {trieu_chung, nguyen_nhan_goc, cach_sua, dau_hieu_som, bang_chung} (mỗi trường ≥5 ký tự; bang_chung là link/ID), `
      + 'thêm ma_loi ngắn (vd "thieu-link-drive") để hub đếm lỗi lặp.');
    errorFields = r.fields;
    sig = errorSignature(a, r.fields);
    a = { ...a, kind: 'lesson', tags: { ...((a.tags && typeof a.tags === 'object') ? a.tags : {}), loai: 'loi', ma_loi: sig } };
  }
  const kind = reqStr(a.kind, 'kind', 20);
  need(['lesson', 'trend', 'lookalike', 'playbook_patch', 'fact', 'handoff'].includes(kind), 'bad_input', 'kind không hợp lệ. Hợp lệ: lesson, trend, lookalike, playbook_patch, fact, handoff');
  const title = reqStr(a.title, 'title', 200);
  const body = reqStr(a.body, 'body', 4000);
  const domain = typeof a.domain === 'string' ? a.domain : null;
  const niche = typeof a.niche === 'string' ? slugify(a.niche, 40) : null;
  const tags = typeof a.tags === 'object' && a.tags ? a.tags : {};
  const errors = validateTags(tags, domain, ctx.policy.knowledge_vocab);
  need(errors.length === 0, 'bad_tags', `${errors.join('; ')}. Từ điển hợp lệ: ${JSON.stringify(ctx.policy.knowledge_vocab ?? {}).slice(0, 1500)}`);
  const key = dedupeKey({ domain, niche, kind, title });
  const dup = await ctx.env.DB.prepare("SELECT id FROM knowledge WHERE dedupe_key = ? AND status IN ('draft','canonical') LIMIT 1").bind(key).first<{ id: string }>();
  const id = `KN-${vnDate(ctx.now).replace(/-/g, '')}-${shortId(6)}`;
  const ttl = kind === 'trend' || kind === 'lookalike' ? ctx.now + ctx.policy.trend_ttl_days * DAY : null;
  const placement = suggestPlacement({ kind, title, domain, niche, tags: tags as Record<string, any>, error: errorCard });
  const evidenceJson = { ...((a.evidence && typeof a.evidence === 'object') ? a.evidence : {}), placement, ...(errorCard ? { loi: errorFields } : {}) };
  await ctx.env.DB.batch([
    ctx.env.DB.prepare(
      `INSERT INTO knowledge (id, kind, title, body, domain, niche, tags, source_type, source_url, evidence, confidence, status, dedupe_key, task_id, submitted_by, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?)`,
    ).bind(id, kind, title, body, domain, niche, JSON.stringify(tags), a.source_type ?? null, a.source_url ?? null, JSON.stringify(evidenceJson),
      Math.max(0, Math.min(1, Number(a.confidence ?? 0.5))), key, a.task_id ?? null, ctx.actor.id, ttl, ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, 'KNOWLEDGE_SUBMITTED', a.task_id ?? null, { id, kind, domain, niche, possible_duplicate: dup?.id ?? null }),
  ]);
  const repeat = errorCard && sig ? await checkRepeatError(ctx.env, ctx.policy, sig, id, ctx.now) : null;
  return {
    knowledge_id: id, status: 'draft', possible_duplicate: dup?.id ?? null, expires: ttl ? vnStamp(ttl) : null,
    goi_y: placement,
    note: 'Thẻ là ĐỀ XUẤT cho tới khi QC vùng duyệt (knowledge_review canonical) — chỉ khi đó mới vào LEARNED / KNOWLEDGE-MAP.',
    ...(repeat ? { loi_lap: { ma_loi: sig, so_the: repeat.count, so_agent: repeat.agents, decision_id: repeat.decision_id } } : {}),
  };
};

const knowledgeReview: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['knowledge.curate']);
  const k = await ctx.env.DB.prepare('SELECT id, submitted_by, status FROM knowledge WHERE id = ?').bind(reqStr(a.id, 'id', 40)).first<any>();
  need(k, 'not_found', 'Không có mục tri thức');
  need(ctx.actor.isFounder || k.submitted_by !== ctx.actor.id, 'separation_of_duties', 'Không tự duyệt tri thức mình nộp');
  const verdict = reqStr(a.verdict, 'verdict', 20);
  need(['canonical', 'rejected', 'merged'].includes(verdict), 'bad_input', "verdict: canonical | rejected | merged");
  if (verdict === 'merged') need(typeof a.merged_into === 'string', 'bad_input', 'Thiếu merged_into');
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('UPDATE knowledge SET status = ?, merged_into = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?')
      .bind(verdict, a.merged_into ?? null, ctx.actor.id, ctx.now, k.id),
    ev(ctx.env, ctx.now, ctx.actor.id, 'KNOWLEDGE_REVIEWED', null, { id: k.id, verdict, merged_into: a.merged_into ?? null }),
  ]);
  return { knowledge_id: k.id, status: verdict };
};

const KN_STATUSES = ['draft', 'canonical', 'stale', 'rejected', 'merged'];
export function knowledgeStatuses(raw: unknown): string[] {
  if (raw === undefined || raw === null || raw === '') return ['canonical'];
  const s = String(raw).trim().toLowerCase();
  if (['all', 'any', '*'].includes(s)) return KN_STATUSES;
  if (['pending', 'queue', 'cho-duyet', 'review'].includes(s)) return ['draft'];
  const list = s.split(/[,\s|]+/).filter(Boolean);
  const bad = list.filter((x) => !KN_STATUSES.includes(x));
  need(!bad.length, 'bad_input', `status không hợp lệ: ${bad.join(', ')}. Dùng: ${KN_STATUSES.join(', ')}, all, hoặc pending (= draft chờ duyệt)`);
  return list;
}

const knowledgeSearch: Handler = async (ctx, a) => {
  const q = typeof a.q === 'string' && a.q.trim() ? `%${a.q.trim()}%` : null;
  // v0.2.5: trước đây status sai chữ (vd 'all', 'any', 'pending') trả 0 thẻ mà không báo lỗi → agent tưởng kho trống.
  const statuses = knowledgeStatuses(a.status);
  const by = typeof a.submitted_by === 'string' && a.submitted_by.trim() ? (a.submitted_by.trim() === 'me' ? ctx.actor.id : a.submitted_by.trim()) : null;
  const id = typeof a.id === 'string' && a.id.trim() ? a.id.trim() : null;
  const marks = statuses.map(() => '?').join(',');
  const { results } = await ctx.env.DB.prepare(
    `SELECT id, kind, title, body, domain, niche, tags, confidence, status, submitted_by, reviewed_by, created_at FROM knowledge
     WHERE status IN (${marks}) AND (? IS NULL OR id = ?) AND (? IS NULL OR submitted_by = ?)
       AND (? IS NULL OR domain = ?) AND (? IS NULL OR niche = ?) AND (? IS NULL OR kind = ?)
       AND (? IS NULL OR title LIKE ? OR body LIKE ?)
     ORDER BY created_at DESC LIMIT ?`,
  ).bind(...statuses, id, id, by, by, a.domain ?? null, a.domain ?? null, a.niche ?? null, a.niche ?? null, a.kind ?? null, a.kind ?? null, q, q, q,
    Math.max(1, Math.min(50, Number(a.limit ?? 10)))).all();
  const items = results.map((r: any) => ({ ...r, tags: parseJSON(r.tags, {}), at: vnStamp(r.created_at) }));
  if (id) await markCited(ctx.env, items.map((r: any) => r.id), ctx.now).catch(() => undefined);
  let hint: string | undefined;
  if (!items.length && !statuses.includes('draft')) {
    const n = await ctx.env.DB.prepare("SELECT COUNT(*) AS n FROM knowledge WHERE status = 'draft'").first<{ n: number }>();
    if (n?.n) hint = `Không có thẻ canonical khớp; kho còn ${n.n} thẻ nháp chờ duyệt — thử status='all' hoặc 'pending'.`;
  }
  return { statuses, items, ...(hint ? { hint } : {}) };
};

const knowledgeTrends: Handler = async (ctx, a) => {
  const days = Math.max(1, Math.min(30, Number(a.days ?? 7)));
  const { results } = await ctx.env.DB.prepare(
    `SELECT tags, created_at, confidence FROM knowledge WHERE kind IN ('trend','lookalike') AND status IN ('draft','canonical')
       AND created_at >= ? AND (? IS NULL OR domain = ?) AND (? IS NULL OR niche = ?)`,
  ).bind(ctx.now - 2 * days * DAY, a.domain ?? null, a.domain ?? null, a.niche ?? null, a.niche ?? null).all<{ tags: string; created_at: number; confidence: number }>();
  const rows = trendSignal(results.map((r) => ({ tags: parseJSON(r.tags, {}), created_at: r.created_at, confidence: r.confidence })), ctx.now, days);
  return { window_days: days, samples: results.length, uptrends: rows.filter((r) => r.uptrend), all: rows.slice(0, 30) };
};

const watchlistAdd: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['radar.scan', 'coordinate']);
  const domain = reqStr(a.domain, 'domain', 40);
  const niche = slugify(reqStr(a.niche, 'niche', 60), 40);
  const url = reqStr(a.url, 'url', 300);
  need(/^https?:\/\//.test(url), 'bad_input', 'url phải bắt đầu bằng http(s)://');
  const id = `WL-${niche}-${shortId(4)}`;
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('INSERT INTO watchlist (id, domain, niche, platform, url, label, added_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, domain, niche, reqStr(a.platform, 'platform', 20), url, a.label ?? null, ctx.actor.id, ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, 'WATCHLIST_ADDED', null, { id, domain, niche, url }),
  ]);
  return { watchlist_id: id };
};

// ───────── số đo & doanh thu ─────────
const metricReport: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['analyze.social', 'publish.facebook', 'analyze.metrics']);
  const value = Number(a.value);
  need(Number.isFinite(value), 'bad_input', 'value phải là số');
  await ctx.env.DB.prepare('INSERT INTO metrics (ts, kind, subject, value, source, payload) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(toMs(a.ts) ?? ctx.now, reqStr(a.kind, 'kind', 60), reqStr(a.subject, 'subject', 120), value, reqStr(a.source, 'source', 40), JSON.stringify(a.payload ?? {})).run();
  return { ok: true };
};

const revenueAdd: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['coordinate']);
  const date = reqStr(a.date, 'date', 10);
  need(/^\d{4}-\d{2}-\d{2}$/.test(date), 'bad_input', 'date dạng YYYY-MM-DD');
  const line = reqStr(a.line, 'line', 30);
  need(['affiliate', 'client_service', 'media', 'cost'].includes(line), 'bad_input', 'line: affiliate | client_service | media | cost');
  const amount = Number(a.amount_usd);
  need(Number.isFinite(amount), 'bad_input', 'amount_usd phải là số');
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('INSERT INTO revenue (date, line, amount_usd, source, status, note, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(date, line, amount, reqStr(a.source, 'source', 200), a.status === 'confirmed' ? 'confirmed' : 'pending', a.note ?? null, ctx.actor.id, ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, 'REVENUE_ADDED', null, { date, line, amount_usd: amount, status: a.status ?? 'pending' }),
  ]);
  return { ok: true };
};

// ───────── báo cáo ngày chỉ đọc cho CEO/Admin ─────────
const dailyStats: Handler = async (ctx, a) => {
  need(ctx.actor.isFounder || ctx.actor.trust_tier === 'trusted', 'forbidden', 'daily_stats chỉ dành cho agent trusted (CEO/Admin)');
  const date = typeof a.date === 'string' && a.date.trim() ? a.date.trim() : vnDate(ctx.now);
  need(/^\d{4}-\d{2}-\d{2}$/.test(date), 'bad_input', 'date dạng YYYY-MM-DD');
  const startMs = Date.parse(`${date}T00:00:00+07:00`);
  need(Number.isFinite(startMs), 'bad_input', 'date không hợp lệ');
  const endMs = startMs + DAY;

  const [evRows, taskRows, agentRows] = await Promise.all([
    ctx.env.DB.prepare('SELECT id, ts, actor, type, task_id, payload FROM events WHERE ts >= ? AND ts < ? ORDER BY ts ASC')
      .bind(startMs, endMs).all<{ id: number; ts: number; actor: string; type: string; task_id: string | null; payload: string }>(),
    ctx.env.DB.prepare(
      `SELECT id, type, title, project, state, risk_tier, owner_id, created_by, created_at, updated_at, deliver_by
       FROM tasks WHERE (created_at >= ? AND created_at < ?) OR (updated_at >= ? AND updated_at < ?) ORDER BY updated_at DESC`,
    ).bind(startMs, endMs, startMs, endMs).all<any>(),
    ctx.env.DB.prepare('SELECT id, name, trust_tier, status, availability, last_heartbeat, heartbeat_note FROM agents ORDER BY id ASC').all<any>(),
  ]);

  const taskDept = new Map<string, string>();
  const inferDept = (t: any): string => {
    if (t.project && String(t.project).trim()) return String(t.project).trim();
    const s = `${t.type ?? ''} ${t.title ?? ''}`.toLowerCase();
    if (/pulse|social|reach|kol|sheet|content|trend/.test(s)) return 'PULSE';
    if (/aura|dna|image|video|render|art|avatar|cover/.test(s)) return 'AURA';
    if (/forge|hub|bot|script|code|engine|dash|deploy|patch|mission/.test(s)) return 'FORGE';
    if (/trading|q6/.test(s)) return 'TRADING';
    return 'HQ';
  };
  for (const t of taskRows.results) taskDept.set(t.id, inferDept(t));

  type Bucket = { created: number; claimed: number; delivered: number; blocked: number };
  const mkBucket = (): Bucket => ({ created: 0, claimed: 0, delivered: 0, blocked: 0 });
  const byAgent: Record<string, Bucket> = {};
  const byDepartment: Record<string, Bucket> = {};
  const eventCounts: Record<string, number> = {};
  const qcVerdicts: Array<Record<string, unknown>> = [];
  const assetsRegistered: Array<Record<string, unknown>> = [];
  const assetsPublished: Array<Record<string, unknown>> = [];
  const knowledgeSubmitted: Array<Record<string, unknown>> = [];

  for (const e of evRows.results) {
    eventCounts[e.type] = (eventCounts[e.type] ?? 0) + 1;
    const payload = parseJSON<Record<string, unknown>>(e.payload, {});
    const dept = (e.task_id && taskDept.get(e.task_id)) || 'HQ';
    const act = e.actor || 'unknown';
    const mapField = e.type === 'TASK_CREATED' ? 'created'
      : e.type === 'TASK_CLAIMED' ? 'claimed'
      : e.type === 'TASK_DELIVERED' ? 'delivered'
      : e.type === 'TASK_BLOCKED' ? 'blocked'
      : null;
    if (mapField) {
      byAgent[act] ||= mkBucket();
      byAgent[act][mapField]++;
      byDepartment[dept] ||= mkBucket();
      byDepartment[dept][mapField]++;
    }
    if (e.type === 'QC_VERDICT') {
      qcVerdicts.push({ at: vnStamp(e.ts), actor: act, task_id: e.task_id, verdict: payload.verdict ?? null, note: payload.note ?? null });
    } else if (e.type === 'ASSET_REGISTERED') {
      assetsRegistered.push({ at: vnStamp(e.ts), actor: act, task_id: e.task_id, asset_id: payload.asset ?? null });
    } else if (e.type === 'ASSET_PUBLISHED') {
      assetsPublished.push({ at: vnStamp(e.ts), actor: act, asset_id: payload.asset ?? null, character: payload.character ?? null, url: payload.url ?? null });
    } else if (e.type === 'KNOWLEDGE_SUBMITTED') {
      knowledgeSubmitted.push({ at: vnStamp(e.ts), actor: act, id: payload.id ?? null, kind: payload.kind ?? null, domain: payload.domain ?? null, niche: payload.niche ?? null });
    }
  }

  return {
    date,
    generated_at: vnStamp(ctx.now),
    totals: { tasks_touched: taskRows.results.length, events: evRows.results.length },
    by_agent: byAgent,
    by_department: byDepartment,
    event_counts: eventCounts,
    qc_verdicts: qcVerdicts,
    assets: { registered: assetsRegistered, published: assetsPublished },
    knowledge_submitted: knowledgeSubmitted,
    page_stock: await pageStock(ctx.env, ctx.policy),
    cloudflare_usage: await usageOf(ctx.env, date),
    tasks: taskRows.results.map((t: any) => ({
      id: t.id,
      type: t.type,
      title: t.title,
      department: inferDept(t),
      state: t.state,
      owner: t.owner_id,
      created_by: t.created_by,
      deliver_by: vnStamp(t.deliver_by),
      updated_at: vnStamp(t.updated_at),
    })),
    agents: agentRows.results.map((ag: any) => ({
      id: ag.id,
      name: ag.name,
      trust_tier: ag.trust_tier,
      status: ag.status,
      availability: ag.availability,
      last_heartbeat: vnStamp(ag.last_heartbeat),
      heartbeat_note: ag.heartbeat_note ?? null,
    })),
  };
};

// ───────── CEO, nhật ký hệ thống, deploy ─────────
const ceoDigestTool: Handler = async (ctx, a) => {
  need(ctx.actor.isFounder || ctx.policy.ceo_agents.includes(ctx.actor.id), 'forbidden', `ceo_digest chỉ dành cho: ${ctx.policy.ceo_agents.join(', ')}`);
  return ceoDigest(ctx.env, ctx.actor.id, ctx.now, ctx.policy, a.since);
};

const systemLog: Handler = async (ctx, a) => {
  need(ctx.actor.isFounder || ['member', 'trusted'].includes(ctx.actor.trust_tier), 'forbidden', 'Agent probation chưa được ghi SYSTEM-LOG');
  // v0.2.14: dòng dài (≤ 9000 ký tự) tự cắt thành nhiều phần thay vì bị từ chối ở 500.
  const line = reqStr(a.line, 'line', 9000);
  need(!SECRET_RE.test(line), 'secret_detected', 'Dòng log có vẻ chứa token/secret, không ghi.');
  const level = ['info', 'warn', 'error'].includes(a.level) ? a.level : 'info';
  const parts = splitLog(line);
  const tid = typeof a.task_id === 'string' ? a.task_id : null;
  await ctx.env.DB.batch(parts.map((p) => ev(ctx.env, ctx.now, ctx.actor.id, 'SYSTEM_LOG', tid, { line: p, level })));
  return { ok: true, at: vnStamp(ctx.now), parts: parts.length };
};

const deployReport: Handler = async (ctx, a) => {
  await requireAnyCap(ctx, ['engineering', 'coordinate']);
  const status = a.status === 'ok' ? 'ok' : 'failed';
  await ctx.env.DB.batch([ev(ctx.env, ctx.now, ctx.actor.id, status === 'ok' ? 'DEPLOY_OK' : 'DEPLOY_FAILED', null, {
    target: reqStr(a.target, 'target', 60), note: typeof a.note === 'string' ? a.note.slice(0, 300) : '',
  })]);
  return { ok: true, alert: status === 'failed' ? 'Sẽ báo khẩn Telegram trong ≤5 phút' : null };
};

// ───────── danh mục công cụ ─────────
export const TOOLS: ToolDef[] = [
  { name: 'agent_invite', description: 'Mời agent mới (cần năng lực coordinate). Trả token một lần.', handler: agentInvite,
    inputSchema: schema({ id: str, name: str, vendor: str, runtime: str, max_concurrent: num }, ['id', 'name', 'vendor', 'runtime']) },
  { name: 'agent_join', description: 'Agent mới khai Agent Card (năng lực 0–1). Kernel tạo bài thử năng lực và trả gói onboarding.', handler: agentJoin,
    inputSchema: schema({ capabilities: anyObj, description: str, hours: str, model: str }, ['capabilities']) },
  { name: 'agent_heartbeat', description: 'Báo còn sống; trả các task đang giữ kèm cờ nhắc/quá hạn và thông báo CEO chưa xác nhận. seat = tên tab/phiên (vd ky-thuat, content-1) để mỗi tab tự nhận thông báo.', handler: agentHeartbeat, inputSchema: schema({ note: str, seat: str }) },
  { name: 'agent_quota', description: "Báo quota: 'report' kèm remaining_pct (0–100); 'exhausted' (kèm ghi chú bàn giao, task đang giữ tự trả về bảng); 'restored'. Antigravity dưới 50% → việc build/code tự chuyển sang Claude.", handler: agentQuota,
    inputSchema: schema({ state: str, remaining_pct: num, resets_at: str, handoffs: { type: 'array', items: schema({ task_id: str, note: str }, ['task_id']) } }) },
  { name: 'task_create', description: 'Tạo task (coordinate/plan.weekly), task con của task mình đang giữ, hoặc order sản xuất (order.content, type content./produce./… giao assignee bên sản xuất). assignee = agent nhận thật; chỉ agent đó thấy task trong task_list_eligible.', handler: taskCreate,
    inputSchema: schema({ id: str, type: str, title: str, project: str, risk_tier: str, exec_tier: str, model_lane: str, required_caps: strArr, required_creds: strArr,
      assignee: str, inputs: anyObj, acceptance: strArr, evidence_required: strArr, verifier_cap: str, deliver_by: str, parent_id: str, depends_on: strArr, force: { type: 'boolean' } }, ['type', 'title']) },
  { name: 'task_assign', description: 'Đổi người nhận (assignee) của task chưa ai giữ (cần coordinate). Bỏ trống assignee = ai đủ điều kiện cũng nhận.', handler: taskAssign,
    inputSchema: schema({ task_id: str, assignee: str, note: str }, ['task_id']) },
  { name: 'task_get', description: 'Đọc lại một task (người tạo, người được giao, người giữ, hoặc coordinate): inputs, acceptance, trạng thái, lý do chặn, 10 sự kiện gần nhất.', handler: taskGet,
    inputSchema: schema({ task_id: str }, ['task_id']) },
  { name: 'task_update', description: 'Người tạo sửa task của mình khi chưa ai giữ (NEW/BLOCKED/ESCALATED/QC_FAIL): title, inputs (gộp; replace_inputs=true để thay hẳn), acceptance, evidence_required, deliver_by. Dữ liệu được kiểm như lúc tạo. Sửa xong task BLOCKED thì task_requeue.', handler: taskUpdate,
    inputSchema: schema({ task_id: str, title: str, inputs: anyObj, replace_inputs: { type: 'boolean' }, acceptance: strArr, evidence_required: strArr, deliver_by: str, note: str }, ['task_id']) },
  { name: 'task_cancel', description: 'Huỷ task chưa ai giữ (NEW/BLOCKED/ESCALATED/QC_FAIL) vì trùng hoặc không còn cần, kèm lý do; superseded_by = task thay thế. Coordinate huỷ được cả task CLAIMED/DELIVERED đang kẹt; người tạo tự huỷ task của mình khi ghi superseded_by.', handler: taskCancel,
    inputSchema: schema({ task_id: str, reason: str, superseded_by: str }, ['task_id', 'reason']) },
  { name: 'task_requeue', description: 'Đưa task BLOCKED/ESCALATED về bảng (NEW) khi đã gỡ chặn, kèm ghi chú. Người tạo tự đưa lại task của mình; đổi assignee cần coordinate.', handler: taskRequeue,
    inputSchema: schema({ task_id: str, note: str, assignee: str }, ['task_id', 'note']) },
  { name: 'tg_selfcheck', description: 'Kiểm Telegram: secret nào đã đặt (có/không), Founder id, webhook trỏ đúng chưa, lỗi gần nhất, ô góp ý đang chờ. Không trả giá trị secret.', handler: tgSelfcheckTool, inputSchema: schema({}) },
  { name: 'whoami', description: 'Hub đang nhận bạn là ai (agent_id, hạng, nhãn token, năng lực). Gọi đầu phiên để chắc không dùng nhầm token.', handler: whoami, inputSchema: schema({}) },
  { name: 'catalog', description: 'Danh mục hợp lệ: năng lực (caps), loại/từ điển tri thức, tiền tố type của order.', handler: catalog, inputSchema: schema({}) },
  { name: 'ceo_digest', description: 'Chỉ phần thay đổi kể từ lần gọi trước (hub tự nhớ): task mới DELIVERED/BLOCKED/quá hạn, decision, agent im, deploy lỗi, SYSTEM-LOG. Không có gì mới → {changes:0}. Dưới 1.500 ký tự.', handler: ceoDigestTool,
    inputSchema: schema({ since: str }) },
  { name: 'system_log', description: 'Ghi SYSTEM-LOG lên hub (không chứa secret). Dài tới 9000 ký tự, hub tự cắt thành nhiều dòng. CEO thấy trong ceo_digest.', handler: systemLog,
    inputSchema: schema({ line: str, level: str, task_id: str }, ['line']) },
  { name: 'deploy_report', description: "Báo kết quả deploy ('ok' | 'failed'). failed → báo khẩn Telegram cho Founder trong ≤5 phút.", handler: deployReport,
    inputSchema: schema({ target: str, status: str, note: str }, ['target', 'status']) },
  { name: 'task_list_eligible', description: 'Các task bạn đủ điều kiện nhận, xếp theo hạn, kèm điểm phù hợp.', handler: taskListEligible, inputSchema: schema({ limit: num, seat: str }) },
  { name: 'task_mine', description: 'Các task bạn đang giữ (kèm thông báo CEO chưa xác nhận).', handler: taskMine, inputSchema: schema({ seat: str }) },
  { name: 'announce', description: 'CEO/Founder ra thông báo thay đổi (luật, quy trình, prompt). Agent đích thấy ở heartbeat/task_mine/task_list_eligible tới khi announce_ack. body = đổi gì + mỗi agent phải sửa gì trong file làm việc. audience bỏ trống = mọi agent còn chạy.', handler: announce,
    inputSchema: schema({ title: str, body: str, doc_url: str, audience: strArr, ack_within_min: num }, ['title', 'body']) },
  { name: 'announce_ack', description: 'Xác nhận đã đọc + đã áp dụng thông báo CEO. note bắt buộc: đã sửa file/prompt nào (hoặc vì sao không cần sửa). seat = tab/phiên.', handler: announceAck,
    inputSchema: schema({ announcement_id: str, note: str, seat: str }, ['announcement_id', 'note']) },
  { name: 'announce_list', description: 'CEO: các thông báo 7 ngày qua, ai đã/chưa xác nhận (theo tab). Agent khác: thông báo mình còn chờ xác nhận.', handler: announceList,
    inputSchema: schema({ days: num, seat: str }) },
  { name: 'task_claim', description: 'Nhận task (nguyên tử: hai agent cùng claim thì chỉ một bên được). Cấp lease.', handler: taskClaim, inputSchema: schema({ task_id: str }, ['task_id']) },
  { name: 'task_progress', description: 'Báo tiến độ, gia hạn lease. Không báo tiến độ quá stale_progress_hours (6 giờ) thì hub thu hồi việc; heartbeat báo trước 2 giờ. Việc chờ khung giờ: gửi wait_until (giờ VN, ≤24 giờ tới) để hub không thu hồi trước mốc đó.', handler: taskProgress, inputSchema: schema({ task_id: str, note: str, wait_until: str }, ['task_id']) },
  { name: 'task_deliver', description: 'Nộp kết quả kèm bằng chứng [{kind, ref, note}]. ' + EVIDENCE_FORMAT, handler: taskDeliver,
    inputSchema: schema({ task_id: str, evidence: { type: 'array', items: schema({ kind: str, ref: str, note: str }, ['kind', 'ref']) }, note: str }, ['task_id', 'evidence']) },
  { name: 'task_block', description: 'Báo chặn có mã lý do. code ∈ missing_credential | missing_input | dependency | other. Thiếu quyền (kèm credential) → tự tạo thẻ xin quyền gửi Founder.', handler: taskBlock,
    inputSchema: schema({ task_id: str, code: str, note: str, credential: str, grant_to: str }, ['task_id', 'code', 'note']) },
  { name: 'task_release', description: 'Trả task về bảng, kèm ghi chú bàn giao cho agent kế tiếp.', handler: taskRelease, inputSchema: schema({ task_id: str, handoff_note: str }, ['task_id']) },
  { name: 'qc_verdict', description: "Kết luận task QC: 'pass' hoặc 'fail' kèm checklist. Không được QC sản phẩm của chính mình.", handler: qcVerdict,
    inputSchema: schema({ task_id: str, verdict: str, checklist: { type: 'array', items: anyObj }, note: str }, ['task_id', 'verdict']) },
  { name: 'tg_inbox', description: 'Tin Don (Founder) gọi bot Telegram riêng của bạn trong room AI CORP (tag @bot, trả lời tin bot, hoặc nhắn riêng). Gọi đầu phiên và mỗi khi heartbeat báo tg_inbox_open > 0. CEO xem được hộp của agent khác bằng agent.', handler: tgInbox,
    inputSchema: schema({ agent: str, limit: num }) },
  { name: 'tg_reply', description: 'Trả lời Don bằng bot Telegram của chính bạn: inbox_id = tin cần trả lời (đóng tin đó); bỏ inbox_id = đăng một tin vào room. dismiss=true đóng tin không cần trả lời. Không gửi secret/token.', handler: tgReply,
    inputSchema: schema({ inbox_id: num, text: str, dismiss: bool }) },
  { name: 'decision_list', description: 'CEO/Founder: hàng chờ quyết định (mặc định open), kèm route ceo|founder. Agent khác: xem quyết định mình đã xin (mặc định mọi trạng thái) kèm phán quyết (verdict, decided_by). status = open|approved|rejected|changes|any; decision_id để xem một quyết định.', handler: decisionList,
    inputSchema: schema({ status: str, decision_id: str }) },
  { name: 'decision_resolve', description: 'CEO chốt quyết định được giao cho CEO (choice = chữ cái), hoặc escalate=true để đẩy lên Founder qua Telegram.', handler: decisionResolve,
    inputSchema: schema({ decision_id: str, choice: str, escalate: bool, note: str }, ['decision_id']) },
  { name: 'decision_request', description: 'Xin quyết định: ít nhất 2 phương án A/B/C…, mỗi phương án 1 dòng hệ quả, recommended = chữ cái khuyến nghị. Mặc định CEO duyệt. Chỉ lên Founder khi category = secret | money | webhook | delete | first_publish | rule.', handler: decisionRequest,
    inputSchema: schema({ question: str,
      options: { type: 'array', minItems: 2, maxItems: 6, items: { anyOf: [str, schema({ label: str, consequence: str }, ['label', 'consequence'])] } },
      recommended: str, recommendation: str, task_id: str, tier: str, category: str }, ['question', 'options']) },
  { name: 'asset_review_request', description: 'Gửi ảnh cho Founder duyệt trên Telegram: 3 nút ✅ Duyệt / 🗑 Bỏ / ✏️ Sửa lại (mở ô góp ý → hub tạo việc sửa cho bên làm ảnh). preview_url = link https xem được ảnh (nếu uri là drive:).', handler: assetReviewRequest,
    inputSchema: schema({ asset_id: str, preview_url: str, note: str }, ['asset_id']) },
  { name: 'context_packet', description: 'Ngữ cảnh vừa đủ cho một task: luật, trạng thái, playbook, bằng chứng, ghi chú bàn giao, tri thức liên quan.', handler: contextPacket,
    inputSchema: schema({ task_id: str }, ['task_id']) },
  { name: 'dna_get_pack', description: 'Biên dịch gói DNA (prompt, negative, ref, khuôn đăng, checklist QC). Chặn look trùng trong N ngày.', handler: dnaGetPack,
    inputSchema: schema({ task_id: str, character: str, look: str, scene: str, recipe: str, style: str, mood: str, lab: { type: 'boolean' } }) },
  { name: 'dna_propose', description: 'Đề xuất phiên bản DNA mới (CANDIDATE) và tạo task duyệt cho Art Director.', handler: dnaPropose,
    inputSchema: schema({ id: str, kind: str, version: str, family: str, spec: anyObj, refs: strArr, reason: str }, ['id', 'kind', 'version', 'spec']) },
  { name: 'dna_lock', description: 'Art Director khóa DNA. Nhân vật/gương mặt → chuyển thẻ T3 cho Founder.', handler: dnaLock,
    inputSchema: schema({ id: str, version: str, note: str }, ['id', 'version']) },
  { name: 'asset_register', description: 'Đăng ký ảnh/video (sha256, phash, uri = link Drive/https hoặc drive:<id>, task_id = việc làm ra file này, kích thước, pack_hash, lineage). Trả QC tự động: tỉ lệ, kích thước, ảnh gần trùng.', handler: assetRegister,
    inputSchema: schema({ sha256: str, phash: str, kind: str, uri: str, mime: str, width: num, height: num, task_id: str, pack_hash: str, lineage: anyObj }, ['sha256', 'uri']) },
  { name: 'asset_published', description: 'Ghi asset đã đăng và nhật ký dùng look (luật 7 ngày).', handler: assetPublished,
    inputSchema: schema({ asset_id: str, character_id: str, look_id: str, used_on: str, url: str }, ['asset_id']) },
  { name: 'knowledge_submit', description: 'Nộp tri thức: lesson, trend, lookalike, playbook_patch, fact, handoff. Viết bằng lời của mình, không chép nguyên văn. Thẻ lỗi (title "BUG: …" hoặc loai="loi"): bắt buộc loi = {trieu_chung, nguyen_nhan_goc, cach_sua, dau_hieu_som, bang_chung} + ma_loi; lỗi lặp ≥2 lần/7 ngày hoặc ≥2 agent → hub tự gửi CEO đề xuất luật. Trả goi_y {loai, pham_vi, file_dich} theo luật phân luồng.', handler: knowledgeSubmit,
    inputSchema: schema({ kind: str, title: str, body: str, domain: str, niche: str, tags: anyObj, source_type: str, source_url: str, evidence: anyObj, confidence: num, task_id: str }, ['kind', 'title', 'body']) },
  { name: 'knowledge_review', description: 'Knowledge Keeper duyệt: canonical | rejected | merged.', handler: knowledgeReview,
    inputSchema: schema({ id: str, verdict: str, merged_into: str }, ['id', 'verdict']) },
  { name: 'knowledge_search', description: 'Tra tri thức theo từ khóa, id, người nộp (submitted_by, "me" = mình), domain, ngách, loại. status: canonical (mặc định) | draft | pending (= draft chờ duyệt) | all | danh sách cách bằng dấu phẩy. Sai chữ thì báo lỗi.', handler: knowledgeSearch,
    inputSchema: schema({ q: str, id: str, submitted_by: str, domain: str, niche: str, kind: str, status: str, limit: num }) },
  { name: 'knowledge_trends', description: 'Tín hiệu uptrend theo hook/format/style từ quan sát cùng ngách: 7 ngày gần nhất so với 7 ngày trước.', handler: knowledgeTrends,
    inputSchema: schema({ domain: str, niche: str, days: num }) },
  { name: 'watchlist_add', description: 'Thêm Page cùng ngách / look-alike vào radar.', handler: watchlistAdd,
    inputSchema: schema({ domain: str, niche: str, platform: str, url: str, label: str }, ['domain', 'niche', 'platform', 'url']) },
  { name: 'metric_report', description: 'Ghi số đo (bình luận/bài, reach, CTR...).', handler: metricReport,
    inputSchema: schema({ kind: str, subject: str, value: num, source: str, ts: str, payload: anyObj }, ['kind', 'subject', 'value', 'source']) },
  { name: 'revenue_add', description: 'Ghi doanh thu/chi phí (coordinate). Chỉ khoản confirmed được cộng vào North Star.', handler: revenueAdd,
    inputSchema: schema({ date: str, line: str, amount_usd: num, source: str, status: str, note: str }, ['date', 'line', 'amount_usd', 'source']) },
  { name: 'daily_stats', description: 'Báo cáo thống kê trong ngày (chỉ đọc, dành cho agent trusted/CEO): task & event theo agent/phòng ban, qc_verdict, asset, knowledge, heartbeat cuối.', handler: dailyStats,
    inputSchema: schema({ date: str }) },
];
