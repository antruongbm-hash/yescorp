// v0.2.13 · Founder 03/12: "khi em thông báo, các thành viên khác đều tự update" + "báo cáo / kiểm chéo / linh hoạt nhân sự để không stuck, không chồng chéo".
//  1) Thông báo (announce): CEO ra thông báo → hub gắn vào mọi heartbeat / task_mine / task_list_eligible của agent đích
//     cho tới khi agent (từng tab/phiên = seat) gọi announce_ack kèm "đã sửa gì trong file làm việc". Quá hạn chưa xác nhận →
//     sự kiện ANNOUNCE_UNACKED + nhắc Telegram một lần mỗi agent mỗi thông báo; CEO xem bảng ai chưa xác nhận bằng announce_list.
//  2) Kiểm chéo tri thức: thẻ draft quá kn_review_after_h giờ → hub tự giao một việc duyệt cho agent có knowledge.curate KHÁC người viết
//     (người đang rảnh nhất). Duyệt hết thẻ → việc tự đóng.
//  3) Linh hoạt nhân sự: việc giao đích danh mà người nhận đang đầy tải hoặc dưới ngưỡng quota quá overflow_after_min phút → mở cho
//     agent khác đủ năng lực nhận (người cũ vẫn nhận được nếu còn NEW). Việc gắn inputs.only_agents / no_overflow thì giữ nguyên.
import type { Env } from './env';
import type { Actor } from './auth';
import { hasCapability } from './auth';
import { ev } from './db';
import type { Policy } from './policy';
import { createTask } from './workflow';
import { HOUR, MIN, DAY, parseJSON, shortId, ToolError, vnDate, vnStamp } from './util';

export const V13_DEFAULTS = {
  announce_ack_min: 120,
  announce_keep_days: 7,
  kn_review_after_h: 12,
  kn_review_enabled: true,
  overflow_after_min: 360,
};
function cfg<K extends keyof typeof V13_DEFAULTS>(p: Policy, k: K): (typeof V13_DEFAULTS)[K] {
  const v = (p as unknown as Record<string, unknown>)[k];
  return (v === undefined || v === null ? V13_DEFAULTS[k] : v) as (typeof V13_DEFAULTS)[K];
}

interface Ctx { env: Env; actor: Actor; now: number; policy: Policy }
interface AnnRow { id: string; title: string; body: string; doc_url: string | null; targets: string; ack_within_min: number; status: string; created_by: string; created_at: number }

function need(cond: unknown, code: string, msg: string): asserts cond { if (!cond) throw new ToolError(code, msg); }
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Tab/phiên của agent: tham số seat, hoặc nhãn token phụ (agent_tokens.label) khi không khai. */
export function seatOf(actor: Actor, raw: unknown): string {
  const s = clean(raw, 40).toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  if (s) return s;
  return actor.token_label && actor.token_label !== 'primary' ? actor.token_label.toLowerCase().slice(0, 40) : '';
}

// ───────── 1) Thông báo ─────────
export async function announce(ctx: Ctx, a: any) {
  need(ctx.actor.isFounder || (await hasCapability(ctx.env, ctx.actor.id, ['coordinate'])), 'forbidden', 'Chỉ CEO/Founder (năng lực coordinate) ra thông báo');
  const title = clean(a.title, 160);
  const body = clean(a.body, 4000);
  need(title && body, 'bad_input', 'Cần title và body (body = thay đổi gì + mỗi agent phải sửa gì trong file làm việc của mình)');
  const docUrl = clean(a.doc_url, 500) || null;
  let targets: string[];
  const { results: active } = await ctx.env.DB.prepare(
    "SELECT id, last_heartbeat FROM agents WHERE status = 'active' AND trust_tier <> 'founder'",
  ).all<{ id: string; last_heartbeat: number | null }>();
  if (Array.isArray(a.audience) && a.audience.length) {
    const ids = new Set(active.map((r) => r.id));
    targets = [...new Set(a.audience.map((x: unknown) => String(x).trim().toLowerCase()))].filter((x): x is string => Boolean(x));
    const bad = targets.filter((x) => !ids.has(x));
    need(!bad.length, 'bad_input', `audience không phải agent đang hoạt động: ${bad.join(', ')}`);
  } else {
    // Mặc định: mọi agent còn chạy (heartbeat trong 7 ngày), trừ người ra thông báo.
    targets = active.filter((r) => r.last_heartbeat && r.last_heartbeat > ctx.now - 7 * DAY && r.id !== ctx.actor.id).map((r) => r.id);
  }
  need(targets.length, 'bad_input', 'Không có agent đích nào');
  const ackMin = Math.max(15, Math.min(24 * 60, Number(a.ack_within_min ?? cfg(ctx.policy, 'announce_ack_min')) || 120));
  const id = `ANN-${vnDate(ctx.now).replace(/-/g, '')}-${shortId(4)}`;
  await ctx.env.DB.batch([
    ctx.env.DB.prepare('INSERT INTO announcements (id, title, body, doc_url, targets, ack_within_min, status, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, \'open\', ?, ?)')
      .bind(id, title, body, docUrl, JSON.stringify(targets), ackMin, ctx.actor.id, ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, 'ANNOUNCED', null, { id, title, targets, ack_within_min: ackMin }),
  ]);
  return { announcement_id: id, targets, ack_by: vnStamp(ctx.now + ackMin * MIN),
    note: 'Mỗi agent thấy thông báo ở heartbeat/task_mine/task_list_eligible kế tiếp và phải announce_ack. Xem ai chưa xác nhận: announce_list.' };
}

/** v0.2.21 · Founder 05/12: lệnh "/all <nội dung>" trong room Telegram → thông báo hub cho MỌI agent còn chạy (kể cả CEO),
 *  từng agent phải announce_ack; quá hạn chưa xác nhận → ANNOUNCE_UNACKED như thông báo thường. */
export const ALL_CMD_RE = /(^|\s)\/all(@[A-Za-z0-9_]+)?(?=\s|$)/i;
export function parseAllCommand(text: string): { body: string } | null {
  if (!ALL_CMD_RE.test(text)) return null;
  const body = text.replace(new RegExp(ALL_CMD_RE.source, 'gi'), ' ').replace(/@[A-Za-z0-9_]+bot\b/gi, ' ').replace(/\s+/g, ' ').trim();
  return { body };
}
export async function founderBroadcast(env: Env, p: Policy, body: string, quoted: string | null, now: number) {
  const { results: active } = await env.DB.prepare(
    "SELECT id, last_heartbeat FROM agents WHERE status = 'active' AND trust_tier <> 'founder'",
  ).all<{ id: string; last_heartbeat: number | null }>();
  const targets = active.filter((r) => r.last_heartbeat && r.last_heartbeat > now - 7 * DAY).map((r) => r.id);
  if (!targets.length) return null;
  const full = (quoted ? `${body}\n\n— Trả lời tin: ${quoted}` : body).slice(0, 4000);
  const title = `Founder /all: ${body.slice(0, 120)}${body.length > 120 ? '…' : ''}`;
  const ackMin = Number(cfg(p, 'announce_ack_min')) || 120;
  const id = `ANN-${vnDate(now).replace(/-/g, '')}-${shortId(4)}`;
  await env.DB.batch([
    env.DB.prepare('INSERT INTO announcements (id, title, body, doc_url, targets, ack_within_min, status, created_by, created_at) VALUES (?, ?, ?, NULL, ?, ?, \'open\', \'founder\', ?)')
      .bind(id, title, full, JSON.stringify(targets), ackMin, now),
    ev(env, now, 'founder', 'ANNOUNCED', null, { id, title, targets, ack_within_min: ackMin, via: 'tg_all' }),
  ]);
  return { id, targets, ack_by: vnStamp(now + ackMin * MIN) };
}

export async function announceAck(ctx: Ctx, a: any) {
  const id = clean(a.announcement_id ?? a.id, 40);
  need(id, 'bad_input', 'Thiếu announcement_id');
  const row = await ctx.env.DB.prepare('SELECT * FROM announcements WHERE id = ?').bind(id).first<AnnRow>();
  need(row, 'not_found', `Không có thông báo ${id}`);
  const note = clean(a.note, 600);
  need(note.length >= 10, 'bad_input', 'note bắt buộc: ghi đã áp dụng gì (file/prompt nào đã sửa, hoặc "không cần sửa vì …")');
  const seat = seatOf(ctx.actor, a.seat);
  await ctx.env.DB.batch([
    ctx.env.DB.prepare(`INSERT INTO announcement_acks (announcement_id, agent_id, seat, note, acked_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(announcement_id, agent_id, seat) DO UPDATE SET note = excluded.note, acked_at = excluded.acked_at`)
      .bind(id, ctx.actor.id, seat, note, ctx.now),
    ev(ctx.env, ctx.now, ctx.actor.id, 'ANNOUNCE_ACK', null, { id, seat: seat || null, note: note.slice(0, 200) }),
  ]);
  return { announcement_id: id, agent: ctx.actor.id, seat: seat || null, acked: true };
}

/** Thông báo đang mở mà (agent, seat) này chưa xác nhận. */
export async function pendingAnnouncements(env: Env, agentId: string, seat: string, now: number, keepDays = V13_DEFAULTS.announce_keep_days) {
  const { results } = await env.DB.prepare(
    `SELECT a.* FROM announcements a
      WHERE a.status = 'open' AND a.created_at > ?
        AND EXISTS (SELECT 1 FROM json_each(a.targets) j WHERE j.value = ?)
        AND NOT EXISTS (SELECT 1 FROM announcement_acks k WHERE k.announcement_id = a.id AND k.agent_id = ? AND k.seat = ?)
      ORDER BY a.created_at`,
  ).bind(now - keepDays * DAY, agentId, agentId, seat).all<AnnRow>();
  return results.map((r) => ({ id: r.id, title: r.title, body: r.body.length > 900 ? `${r.body.slice(0, 900)}… (đủ ở doc_url)` : r.body, doc_url: r.doc_url,
    from: r.created_by, at: vnStamp(r.created_at), overdue: now > r.created_at + r.ack_within_min * MIN }));
}

export function announceHint(n: number, firstId: string | undefined): string {
  return n ? `📢 ${n} thông báo CEO chưa xác nhận (${firstId}): đọc → sửa file làm việc/prompt đầu phiên của bạn cho khớp → announce_ack(announcement_id, note = đã sửa gì). ` : '';
}

export async function announceList(ctx: Ctx, a: any) {
  const isCoord = ctx.actor.isFounder || (await hasCapability(ctx.env, ctx.actor.id, ['coordinate']));
  if (!isCoord) {
    const pending = await pendingAnnouncements(ctx.env, ctx.actor.id, seatOf(ctx.actor, a.seat), ctx.now);
    return { pending };
  }
  const days = Math.max(1, Math.min(30, Number(a.days ?? 7)));
  const { results } = await ctx.env.DB.prepare('SELECT * FROM announcements WHERE created_at > ? ORDER BY created_at DESC LIMIT 30').bind(ctx.now - days * DAY).all<AnnRow>();
  const out = [];
  for (const r of results) {
    const { results: acks } = await ctx.env.DB.prepare('SELECT agent_id, seat, note, acked_at FROM announcement_acks WHERE announcement_id = ?').bind(r.id).all<{ agent_id: string; seat: string; note: string; acked_at: number }>();
    const targets = parseJSON<string[]>(r.targets, []);
    const acked = new Set(acks.map((k) => k.agent_id));
    out.push({ id: r.id, title: r.title, status: r.status, at: vnStamp(r.created_at), ack_by: vnStamp(r.created_at + r.ack_within_min * MIN),
      missing: targets.filter((t) => !acked.has(t)),
      acks: acks.map((k) => `${k.agent_id}${k.seat ? `/${k.seat}` : ''} ${vnStamp(k.acked_at)}: ${k.note.slice(0, 120)}`) });
  }
  return { announcements: out };
}

/** Cron: quá hạn chưa xác nhận → sự kiện + dòng nhắc (một lần mỗi agent mỗi thông báo); thông báo cũ hơn announce_keep_days → đóng. */
export async function sweepAnnouncements(env: Env, p: Policy, now: number): Promise<string[]> {
  await env.DB.prepare("UPDATE announcements SET status = 'closed' WHERE status = 'open' AND created_at < ?").bind(now - cfg(p, 'announce_keep_days') * DAY).run();
  const { results } = await env.DB.prepare("SELECT * FROM announcements WHERE status = 'open' AND created_at + ack_within_min * 60000 < ?").bind(now).all<AnnRow>();
  const lines: string[] = [];
  for (const r of results) {
    const { results: acks } = await env.DB.prepare('SELECT DISTINCT agent_id FROM announcement_acks WHERE announcement_id = ?').bind(r.id).all<{ agent_id: string }>();
    const acked = new Set(acks.map((k) => k.agent_id));
    for (const agent of parseJSON<string[]>(r.targets, [])) {
      if (acked.has(agent)) continue;
      const ins = await env.DB.prepare("INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES ('ann_unacked', ?, ?)").bind(`${r.id}:${agent}`, now).run();
      if (ins.meta.changes !== 1) continue;
      await env.DB.batch([ev(env, now, 'kernel', 'ANNOUNCE_UNACKED', null, { id: r.id, agent, title: r.title })]);
      lines.push(`📢 ${agent} chưa xác nhận thông báo ${r.id} "${r.title}" (hạn ${vnStamp(r.created_at + r.ack_within_min * MIN)})`);
    }
  }
  return lines;
}

/** Dòng tóm tắt cho ceo_digest: thông báo còn agent chưa xác nhận. */
export async function announceDigest(env: Env, now: number): Promise<string[]> {
  const { results } = await env.DB.prepare("SELECT * FROM announcements WHERE status = 'open' ORDER BY created_at DESC LIMIT 5").all<AnnRow>();
  const out: string[] = [];
  for (const r of results) {
    const { results: acks } = await env.DB.prepare('SELECT DISTINCT agent_id FROM announcement_acks WHERE announcement_id = ?').bind(r.id).all<{ agent_id: string }>();
    const acked = new Set(acks.map((k) => k.agent_id));
    const missing = parseJSON<string[]>(r.targets, []).filter((t) => !acked.has(t));
    if (missing.length) out.push(`${r.id} "${r.title.slice(0, 50)}": chưa xác nhận ${missing.join(', ')}${now > r.created_at + r.ack_within_min * MIN ? ' (quá hạn)' : ''}`);
  }
  return out;
}

// ───────── 2) Kiểm chéo tri thức ─────────
export async function routeKnowledgeReview(env: Env, p: Policy, now: number): Promise<string[]> {
  if (!cfg(p, 'kn_review_enabled')) return [];
  const lines: string[] = [];
  // Việc duyệt đã hết thẻ draft → tự đóng.
  const { results: openJobs } = await env.DB.prepare(
    "SELECT id, inputs FROM tasks WHERE state IN ('NEW','CLAIMED') AND json_extract(inputs, '$.auto') = 'kn_review'",
  ).all<{ id: string; inputs: string }>();
  const busyAuthors = new Set<string>();
  for (const j of openJobs) {
    const inp = parseJSON<Record<string, unknown>>(j.inputs, {});
    const ids = Array.isArray(inp.knowledge_ids) ? (inp.knowledge_ids as string[]) : [];
    const left = ids.length
      ? await env.DB.prepare(`SELECT COUNT(*) AS n FROM knowledge WHERE status = 'draft' AND id IN (${ids.map(() => '?').join(',')})`).bind(...ids).first<{ n: number }>()
      : { n: 0 };
    if ((left?.n ?? 0) === 0) {
      await env.DB.batch([
        env.DB.prepare("UPDATE tasks SET state = 'DONE', owner_id = NULL, lease_until = NULL, updated_at = ? WHERE id = ? AND state IN ('NEW','CLAIMED')").bind(now, j.id),
        ev(env, now, 'kernel', 'TASK_DONE', j.id, { via: 'kn_review_all_reviewed' }),
      ]);
    } else busyAuthors.add(String(inp.author ?? ''));
  }
  const cutoff = now - cfg(p, 'kn_review_after_h') * HOUR;
  const { results: drafts } = await env.DB.prepare(
    "SELECT id, submitted_by FROM knowledge WHERE status = 'draft' AND created_at < ? ORDER BY created_at LIMIT 200",
  ).bind(cutoff).all<{ id: string; submitted_by: string }>();
  const byAuthor = new Map<string, string[]>();
  for (const d of drafts) byAuthor.set(d.submitted_by, [...(byAuthor.get(d.submitted_by) ?? []), d.id]);
  if (!byAuthor.size) return lines;
  const { results: curators } = await env.DB.prepare(
    `SELECT a.id, a.last_heartbeat,
        (SELECT COUNT(*) FROM tasks t WHERE t.state = 'NEW' AND json_extract(t.inputs, '$.assignee') = a.id) AS backlog
       FROM agents a JOIN agent_capabilities c ON c.agent_id = a.id AND c.capability_id = 'knowledge.curate'
      WHERE a.status = 'active' AND a.trust_tier IN ('trusted','founder') AND a.trust_tier <> 'founder'`,
  ).all<{ id: string; last_heartbeat: number | null; backlog: number }>();
  const ceo = new Set(p.ceo_agents ?? []);
  for (const [author, ids] of byAuthor) {
    if (busyAuthors.has(author)) continue;
    const pool = curators
      .filter((c) => c.id !== author)
      .map((c) => ({ ...c, live: ceo.has(c.id) || Boolean(c.last_heartbeat && c.last_heartbeat > now - DAY) }))
      .filter((c) => c.live)
      .sort((x, y) => x.backlog - y.backlog);
    const reviewer = pool[0]?.id;
    if (!reviewer) { lines.push(`🔁 ${ids.length} thẻ tri thức của ${author} chờ duyệt nhưng không có người duyệt khác người viết`); continue; }
    const batch = ids.slice(0, 25);
    const h = cfg(p, 'kn_review_after_h');
    const id = await createTask(env, {
      type: 'qc.knowledge',
      title: `[${reviewer}] Duyệt chéo ${batch.length} thẻ tri thức của ${author} (chờ quá ${h} giờ)`,
      project: 'HQ',
      required_caps: ['knowledge.curate'],
      inputs: { assignee: reviewer, auto: 'kn_review', author, knowledge_ids: batch, exclude_agents: [author] },
      acceptance: ['knowledge_review từng thẻ trong inputs.knowledge_ids: canonical / rejected / merged (merged_into)', 'Thẻ nào bỏ thì ghi lý do 1 dòng trong note khi deliver'],
      evidence_required: ['id các thẻ đã duyệt'],
      deliver_by: now + 12 * HOUR,
      parent_id: null,
    }, 'kernel', now);
    lines.push(`🔁 Giao ${reviewer} duyệt chéo ${batch.length} thẻ của ${author} (${id})`);
  }
  return lines;
}

// ───────── 3) Linh hoạt nhân sự ─────────
/** Agent đang đầy tải (việc CLAIMED ≥ max_concurrent). */
export async function busyAgents(env: Env): Promise<Set<string>> {
  const { results } = await env.DB.prepare(
    `SELECT a.id FROM agents a WHERE a.status = 'active' AND a.trust_tier <> 'founder'
       AND (SELECT COUNT(*) FROM tasks t WHERE t.owner_id = a.id AND t.state = 'CLAIMED' AND t.type <> 'coordinate') >= a.max_concurrent`,
  ).all<{ id: string }>();
  return new Set(results.map((r) => r.id));
}

/**
 * Tập "người nhận còn giữ việc" cho một task: mới tạo → mọi agent; quá failover → agent còn sống; quá overflow → bỏ người đầy tải/hết quota.
 * Assignee không nằm trong tập trả về → agent khác đủ năng lực thấy và nhận được việc.
 */
export function holdersFor(
  t: { row: { created_at: number }; inputs: Record<string, unknown> }, p: Policy, now: number,
  live: Set<string>, all: Set<string>, busy: Set<string>, low: Set<string>,
): Set<string> {
  const fail = Number((p as unknown as Record<string, unknown>).failover_after_min ?? 120) * MIN;
  if (t.row.created_at > now - fail) return all;
  const pinned = Array.isArray(t.inputs.only_agents) && (t.inputs.only_agents as unknown[]).length > 0 || t.inputs.no_overflow === true;
  if (pinned || t.row.created_at > now - cfg(p, 'overflow_after_min') * MIN) return live;
  return new Set([...live].filter((x) => !busy.has(x) && !low.has(x)));
}
