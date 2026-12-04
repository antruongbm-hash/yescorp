import type { Env } from './env';
import { ev, getTask, loadPolicy } from './db';
import { notify } from './tg';
import { approveTask, sendBackToProducer, transition } from './workflow';
import { parseJSON, shortId, vnDate } from './util';
import { normalizeOptions } from './options';

type Status = 'approved' | 'changes' | 'rejected';

export async function lockDna(env: Env, id: string, version: string, by: string, now: number): Promise<boolean> {
  const res = await env.DB.batch([
    env.DB.prepare("UPDATE dna SET status = 'RETIRED' WHERE id = ? AND status = 'LOCKED' AND version <> ?").bind(id, version),
    env.DB.prepare("UPDATE dna SET status = 'LOCKED', locked_by = ?, locked_at = ? WHERE id = ? AND version = ? AND status IN ('DRAFT','CANDIDATE')")
      .bind(by, now, id, version),
    ev(env, now, by, 'DNA_LOCKED', null, { id, version }),
  ]);
  return res[1].meta.changes === 1;
}

/** Founder chọn phương án theo chữ cái. Phương án có status (thẻ hệ thống) thì theo status đó, còn lại = approved kèm lựa chọn. */
export async function chooseOption(env: Env, decisionId: string, key: string, by: string, now: number) {
  const d = await env.DB.prepare('SELECT options FROM decisions WHERE id = ?').bind(decisionId).first<{ options: string }>();
  if (!d) return { changed: false };
  const opt = normalizeOptions(parseJSON(d.options, [])).find((o) => o.key === key);
  if (!opt) return { changed: false };
  const res = await applyDecision(env, decisionId, opt.status ?? 'approved', by, now, `Chọn ${opt.key}: ${opt.label}`, opt.key);
  return { ...res, option: opt };
}

export async function applyDecision(env: Env, decisionId: string, status: Status, by: string, now: number, note?: string, choice?: string) {
  const d = await env.DB.prepare('SELECT * FROM decisions WHERE id = ?').bind(decisionId).first<Record<string, any>>();
  if (!d) return { changed: false };
  const upd = await env.DB.prepare(
    "UPDATE decisions SET status = ?, decided_by = ?, decided_at = ?, note = ? WHERE id = ? AND status = 'open'",
  ).bind(status, by, now, note ?? null, decisionId).run();
  if (upd.meta.changes !== 1) return { changed: false };
  await env.DB.batch([ev(env, now, by, 'DECISION', d.task_id ?? null, { decision_id: decisionId, status, question: d.question, choice: choice ?? null, note: note ?? null })]);

  const action = parseJSON<Record<string, any> | null>(d.action, null);
  if (!action) return { changed: true };

  if (action.type === 'task_approve') {
    const task = await getTask(env, action.task_id);
    if (!task || task.state !== 'QC_PASS') return { changed: true };
    if (status === 'approved') await approveTask(env, task, by, now);
    else if (status === 'changes') await sendBackToProducer(env, task, by, now, await loadPolicy(env), 'Founder yêu cầu sửa');
    else {
      await transition(env, task, ['QC_PASS'], { state: 'CANCELLED' }, now);
      await env.DB.batch([ev(env, now, by, 'TASK_CANCELLED', task.id, { decision_id: decisionId })]);
    }
  } else if (action.type === 'dna_lock') {
    if (status === 'approved') await lockDna(env, action.id, action.version, by, now);
    else if (status === 'rejected') {
      await env.DB.prepare("UPDATE dna SET status = 'RETIRED' WHERE id = ? AND version = ? AND status <> 'LOCKED'").bind(action.id, action.version).run();
    }
  } else if (action.type === 'grant') {
    if (status === 'approved') {
      await env.DB.batch([
        env.DB.prepare('INSERT OR IGNORE INTO agent_credentials (agent_id, credential) VALUES (?, ?)').bind(action.agent, action.credential),
        ev(env, now, by, 'CREDENTIAL_GRANTED', action.task_id ?? null, { agent: action.agent, credential: action.credential }),
      ]);
      if (action.task_id) {
        const task = await getTask(env, action.task_id);
        if (task && task.state === 'BLOCKED') {
          await transition(env, task, ['BLOCKED'], { state: 'NEW', block_code: null, block_note: null }, now);
          await env.DB.batch([ev(env, now, by, 'TASK_UNBLOCKED', task.id, { credential: action.credential })]);
        }
      }
    } else {
      await notify(env, `Quyền ${action.credential} cho ${action.agent} không được cấp; task ${action.task_id ?? ''} vẫn BLOCKED.`);
    }
  }
  return { changed: true };
}

/** "/chot <nội dung>" — Founder chốt một quyết định tự do, tự vào BAN-TIN. */
export async function recordFreeDecision(env: Env, textBody: string, now: number): Promise<string> {
  const id = `DEC-${vnDate(now).replace(/-/g, '')}-${shortId(5)}`;
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO decisions (id, tier, question, options, status, requested_by, decided_by, decided_at, created_at)
       VALUES (?, 'T3', ?, '[]', 'approved', 'founder', 'founder', ?, ?)`,
    ).bind(id, textBody, now, now),
    ev(env, now, 'founder', 'DECISION', null, { decision_id: id, status: 'approved', question: textBody, free: true }),
  ]);
  return id;
}
