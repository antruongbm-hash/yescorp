// ceo_digest: chỉ trả phần thay đổi kể từ lần gọi trước, gọn dưới 1.500 ký tự để CEO quét tốn ít token.
import type { Env } from './env';
import type { Policy } from './policy';
import { parseJSON, toMs, vnStamp } from './util';
import { announceDigest } from './v13';

export const DIGEST_TYPES = [
  'TASK_DELIVERED', 'TASK_BLOCKED', 'SLA_OVERDUE', 'DECISION_REQUESTED', 'TASK_ESCALATED',
  'AGENT_SILENT', 'DEPLOY_FAILED', 'SYSTEM_LOG', 'IDENTITY_MISMATCH', 'USAGE_WARNING', 'LEASE_EXPIRED', 'TG_WEBHOOK_ERROR', 'TG_INBOX', 'ANNOUNCE_UNACKED',
] as const;
const TAG: Record<string, string> = {
  TASK_DELIVERED: 'DELIVERED', TASK_BLOCKED: 'BLOCKED', SLA_OVERDUE: 'OVERDUE', DECISION_REQUESTED: 'DECISION',
  TASK_ESCALATED: 'ESCALATED', AGENT_SILENT: 'SILENT', DEPLOY_FAILED: 'DEPLOY_FAIL', SYSTEM_LOG: 'LOG', IDENTITY_MISMATCH: 'ID_MISMATCH', USAGE_WARNING: 'USAGE',
  LEASE_EXPIRED: 'LEASE_LOST', TG_WEBHOOK_ERROR: 'TG_ERR', TG_INBOX: 'DON_GOI', ANNOUNCE_UNACKED: 'CHUA_XAC_NHAN',
};

/**
 * v0.2.3: sức khoẻ dòng việc — luôn trả, kể cả khi không có sự kiện mới.
 * 24h: tạo vs xong, số lần mất lease; việc NEW chưa gán ai; mỗi agent: đang giữ / đang chờ / chờ lâu nhất (giờ).
 */
export async function flowHealth(env: Env, now: number): Promise<string[]> {
  const since = now - 24 * 3600_000;
  const { results: ev24 } = await env.DB.prepare(
    "SELECT type, COUNT(*) AS n FROM events WHERE ts >= ? AND type IN ('TASK_CREATED','TASK_DONE','LEASE_EXPIRED','TASK_HANDOFF','TASK_CANCELLED','TASK_SUPERSEDED') GROUP BY type",
  ).bind(since).all<{ type: string; n: number }>();
  const c = Object.fromEntries(ev24.map((r) => [r.type, r.n])) as Record<string, number>;
  const un = await env.DB.prepare("SELECT COUNT(*) AS n FROM tasks WHERE state = 'NEW' AND json_extract(inputs, '$.assignee') IS NULL").first<{ n: number }>();
  const { results: per } = await env.DB.prepare(
    `SELECT a.id AS id,
       (SELECT COUNT(*) FROM tasks t WHERE t.owner_id = a.id AND t.state = 'CLAIMED') AS wip,
       (SELECT COUNT(*) FROM tasks t WHERE t.state = 'NEW' AND json_extract(t.inputs, '$.assignee') = a.id) AS waiting,
       (SELECT MIN(t.created_at) FROM tasks t WHERE t.state = 'NEW' AND json_extract(t.inputs, '$.assignee') = a.id) AS oldest,
       (SELECT MAX(e.ts) FROM events e WHERE e.actor = a.id AND e.type <> 'AGENT_HEARTBEAT') AS last_ev
     FROM agents a WHERE a.status = 'active' AND a.trust_tier <> 'founder' ORDER BY a.id`,
  ).all<{ id: string; wip: number; waiting: number; oldest: number | null; last_ev: number | null }>();
  const lines = [
    `24h: tạo ${c.TASK_CREATED ?? 0} · xong ${c.TASK_DONE ?? 0} · huỷ/gộp ${(c.TASK_CANCELLED ?? 0) + (c.TASK_SUPERSEDED ?? 0)} · mất lease ${c.LEASE_EXPIRED ?? 0} · bàn giao ${c.TASK_HANDOFF ?? 0} · NEW chưa gán ${un?.n ?? 0}`,
  ];
  for (const r of per) {
    if (!r.wip && !r.waiting) continue;
    // v0.2.5: "lên hub" = lần cuối agent ghi gì đó lên hub (progress/deliver/log…). Lâu → có thể đang báo riêng ngoài hub.
    const quiet = r.last_ev ? Math.round((now - r.last_ev) / 3600_000) : null;
    lines.push(`${r.id}: giữ ${r.wip} · chờ ${r.waiting}${r.oldest ? ` · lâu nhất ${Math.round((now - r.oldest) / 3600_000)}h` : ''}${quiet === null ? ' · chưa lên hub' : quiet >= 2 ? ` · ${quiet}h chưa lên hub` : ''}`);
  }
  return lines;
}
export const DIGEST_MAX_CHARS = 1500;

const cut = (s: unknown, n: number) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};

interface EvRow { id: number; ts: number; actor: string; type: string; task_id: string | null; payload: string }

export function eventLine(e: EvRow, title: string | null): string {
  const p = parseJSON<Record<string, any>>(e.payload, {});
  const tag = TAG[e.type] ?? e.type;
  switch (e.type) {
    case 'DECISION_REQUESTED':
      return `${tag}${p.route === 'ceo' ? '→CEO' : ''} ${p.decision_id ?? '-'} | ${cut(p.question, 80)} | ${e.actor}`;
    case 'AGENT_SILENT':
      return `${tag} ${p.agent} | im ${p.silent_min ?? '?'} phút (heartbeat cuối ${vnStamp(p.last_heartbeat ?? null)})`;
    case 'DEPLOY_FAILED':
      return `${tag} ${cut(p.target, 30)} | ${cut(p.note, 80)}`;
    case 'TG_INBOX':
      return `${tag} Don gọi ${p.agent} trên Telegram (tin #${p.inbox_id}): ${cut(p.text, 100)} → tg_inbox rồi tg_reply`;
    case 'SYSTEM_LOG':
      return `${tag} ${e.actor} | ${cut(p.line, 100)}`;
    case 'USAGE_WARNING':
      return `${tag} ${p.metric} ${p.pct}% free tier hôm nay (${p.used}/${p.limit}) · vượt 100% thì request lỗi chứ không tính phí`;
    case 'IDENTITY_MISMATCH':
      return `${tag} token của ${e.actor} bị dùng như '${cut(p.claimed, 20)}'`;
    default: {
      const note = e.type === 'TASK_BLOCKED' ? [p.code, p.note].filter(Boolean).join(': ')
        : e.type === 'SLA_OVERDUE' ? `hạn ${vnStamp(p.deliver_by ?? null)} · ${p.owner ?? 'chưa ai nhận'}`
        : e.type === 'TASK_ESCALATED' ? p.reason
        : p.note;
      const who = e.type === 'SLA_OVERDUE' ? '' : ` | ${e.actor}`;
      return `${tag} ${e.task_id ?? '-'} | ${cut(title ?? e.task_id, 80)}${who}${note ? ` | ${cut(note, 70)}` : ''}`;
    }
  }
}

export async function loadTitles(env: Env, ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const uniq = [...new Set(ids)];
  if (!uniq.length) return out;
  const { results } = await env.DB.prepare(`SELECT id, title FROM tasks WHERE id IN (${uniq.map(() => '?').join(',')})`).bind(...uniq).all<{ id: string; title: string }>();
  for (const r of results) out.set(r.id, r.title);
  return out;
}

export async function ceoDigest(env: Env, actorId: string, now: number, _p: Policy, since?: unknown): Promise<Record<string, unknown>> {
  const cursorRow = await env.DB.prepare("SELECT ran_at FROM jobs WHERE name = 'ceo_digest_cursor' AND run_key = ?").bind(actorId).first<{ ran_at: number }>();
  const atRow = await env.DB.prepare("SELECT ran_at FROM jobs WHERE name = 'ceo_digest_at' AND run_key = ?").bind(actorId).first<{ ran_at: number }>();
  const sinceMs = toMs(since);
  const maxRow = await env.DB.prepare('SELECT COALESCE(MAX(id), 0) AS m FROM events').first<{ m: number }>();
  const maxId = maxRow?.m ?? 0;

  let where: string;
  let bind: unknown;
  let fromLabel: string;
  if (sinceMs !== null) {
    where = 'ts >= ?'; bind = sinceMs; fromLabel = vnStamp(sinceMs);
  } else if (cursorRow) {
    where = 'id > ?'; bind = cursorRow.ran_at; fromLabel = vnStamp(atRow?.ran_at ?? null) || 'lần trước';
  } else {
    // Lần đầu: lấy 24 giờ gần nhất.
    where = 'ts >= ?'; bind = now - 24 * 3600_000; fromLabel = vnStamp(now - 24 * 3600_000);
  }
  const marks = DIGEST_TYPES.map(() => '?').join(',');
  const { results: evs } = await env.DB.prepare(
    `SELECT id, ts, actor, type, task_id, payload FROM events WHERE ${where} AND id <= ? AND type IN (${marks}) ORDER BY id ASC LIMIT 200`,
  ).bind(bind, maxId, ...DIGEST_TYPES).all<EvRow>();

  await env.DB.batch([
    env.DB.prepare("INSERT INTO jobs (name, run_key, ran_at) VALUES ('ceo_digest_cursor', ?, ?) ON CONFLICT(name, run_key) DO UPDATE SET ran_at = excluded.ran_at").bind(actorId, maxId),
    env.DB.prepare("INSERT INTO jobs (name, run_key, ran_at) VALUES ('ceo_digest_at', ?, ?) ON CONFLICT(name, run_key) DO UPDATE SET ran_at = excluded.ran_at").bind(actorId, now),
  ]);
  const flow = await flowHealth(env, now);
  // v0.2.13: thông báo còn agent chưa xác nhận luôn hiện cho CEO.
  const ann = await announceDigest(env, now);
  if (ann.length) flow.push(...ann.map((x) => `📢 ${x}`));
  if (!evs.length) return { changes: 0, since: fromLabel, flow };

  const { results: counts } = await env.DB.prepare("SELECT state, COUNT(*) AS n FROM tasks WHERE state NOT IN ('DONE','CANCELLED') GROUP BY state").all<{ state: string; n: number }>();
  const titles = await loadTitles(env, evs.map((e) => e.task_id).filter((x): x is string => Boolean(x)));
  // Mỗi task chỉ giữ sự kiện mới nhất, ưu tiên việc cần CEO xử lý trước.
  const rank = (t: string) => ['DECISION_REQUESTED', 'TASK_BLOCKED', 'DEPLOY_FAILED', 'TG_WEBHOOK_ERROR', 'TASK_ESCALATED', 'SLA_OVERDUE', 'LEASE_EXPIRED', 'AGENT_SILENT', 'USAGE_WARNING', 'IDENTITY_MISMATCH', 'TASK_DELIVERED', 'SYSTEM_LOG'].indexOf(t);
  const seen = new Set<string>();
  const picked: EvRow[] = [];
  for (const e of [...evs].reverse()) {
    const key = e.task_id && e.type !== 'DECISION_REQUESTED' && e.type !== 'SYSTEM_LOG' ? `t:${e.task_id}` : `e:${e.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(e);
  }
  picked.sort((x, y) => rank(x.type) - rank(y.type) || y.id - x.id);

  const out: Record<string, unknown> = {
    changes: evs.length,
    since: fromLabel,
    open: Object.fromEntries(counts.map((c) => [c.state, c.n])),
    flow,
    items: [] as string[],
  };
  const items = out.items as string[];
  for (const e of picked) {
    items.push(eventLine(e, e.task_id ? titles.get(e.task_id) ?? null : null));
    if (JSON.stringify(out, null, 2).length > DIGEST_MAX_CHARS - 40) {
      items.pop();
      break;
    }
  }
  if (items.length < picked.length) out.more = picked.length - items.length;
  return out;
}
