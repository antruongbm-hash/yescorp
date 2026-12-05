// v0.2.9 · Hệ thống tự phục hồi (Founder 02/12: "task không bị bỏ khi agent offline", "fanpage luôn đủ media + bài").
//  1) Failover: việc giao đích danh cho agent đang im (quá failover_after_min) thì agent khác đủ năng lực cũng thấy và nhận được.
//     Agent cũ online lại mà việc vẫn NEW thì việc vẫn là của họ (không mất gì).
//  2) Việc mồ côi (NEW, không ai được giao, quá orphan_after_min) → hub tự gán người hợp nhất; không ai đủ điều kiện → về CEO.
//  3) Agent im quá silent_escalate_min mà còn việc chờ → báo khẩn Telegram một lần mỗi đợt im, kèm cách khởi động lại.
//  4) Founder bấm Duyệt trên Telegram → đóng QC + việc gốc khi mọi ảnh của việc đã có kết luận.
//  5) Kho từng fanpage: ảnh đã duyệt chưa đăng + việc ảnh đang làm so với nhu cầu N ngày; thiếu → báo + tự đặt order cho Muse.
import type { Env } from './env';
import { ev, getTask, loadAgentViews, toTask, type TaskRow } from './db';
import { assigneeOf, eligibility, score, type Policy } from './policy';
import { markDone, transition, createTask } from './workflow';
import { notify } from './tg';
import { HOUR, MIN, parseJSON, vnDate, vnStamp } from './util';

export interface PageCfg { kol_id: string; name: string; posts_per_day?: number; min_days?: number; active?: boolean; projects?: string[] }

export const SELFHEAL_DEFAULTS = {
  failover_after_min: 120,
  orphan_after_min: 60,
  silent_escalate_min: 120,
  orphan_owner: 'claude',
  page_order_owner: 'muse',
  /** Bật sau khi CEO đối chiếu số kho thật lần đầu; tắt thì chỉ báo PAGE_STOCK_LOW. */
  page_auto_order: false,
  pages: [] as PageCfg[],
  restart_hints: {
    antigravity: 'Mở lại máy/Antigravity, dán Khối chung + khối tab trong PROMPT-ANTIGRAVITY-2-TAB-TU-CHAY-2026-12-02.md',
    muse: 'Mở lại phiên Muse, dán MUSE-BAT-DAU-PHIEN.md',
  } as Record<string, string>,
};

function cfg<K extends keyof typeof SELFHEAL_DEFAULTS>(p: Policy, k: K): (typeof SELFHEAL_DEFAULTS)[K] {
  const v = (p as unknown as Record<string, unknown>)[k];
  return (v === undefined || v === null ? SELFHEAL_DEFAULTS[k] : v) as (typeof SELFHEAL_DEFAULTS)[K];
}

/**
 * Agent được coi là "đang giữ việc": heartbeat trong failover_after_min, hoặc là CEO/Founder (CEO chạy theo lịch, không heartbeat liên tục).
 * Dùng thay danh sách agent khi xét assigned_to: assignee không nằm trong tập này → việc mở cho người khác đủ năng lực.
 */
export async function liveAssignees(env: Env, p: Policy, now: number): Promise<Set<string>> {
  const limit = now - cfg(p, 'failover_after_min') * MIN;
  const { results } = await env.DB.prepare(
    `SELECT id FROM agents WHERE status = 'active' AND (trust_tier = 'founder'
       OR (availability = 'available' AND last_heartbeat IS NOT NULL AND last_heartbeat >= ?))`,
  ).bind(limit).all<{ id: string }>();
  const s = new Set(results.map((r) => r.id));
  for (const id of p.ceo_agents ?? []) s.add(id);
  if (p.ceo_decider) s.add(p.ceo_decider);
  return s;
}

/** 2) Việc mồ côi → người hợp nhất (kể cả đang đầy tải, vì việc có chủ vẫn hơn việc không ai nhìn) → không ai thì CEO. */
export async function routeOrphans(env: Env, p: Policy, now: number): Promise<string[]> {
  const cutoff = now - cfg(p, 'orphan_after_min') * MIN;
  const { results } = await env.DB.prepare(
    "SELECT * FROM tasks WHERE state = 'NEW' AND created_at < ? ORDER BY CASE WHEN deliver_by IS NULL THEN 1 ELSE 0 END, deliver_by LIMIT 60",
  ).bind(cutoff).all<TaskRow>();
  const orphans = results.map(toTask).filter((t) => !assigneeOf(t) && !(Array.isArray(t.inputs.only_agents) && t.inputs.only_agents.length));
  if (!orphans.length) return [];
  const live = await liveAssignees(env, p, now);
  // v0.2.17: ghế CEO là điều phối, không phải người làm — không tự giao việc mồ côi cho CEO (CEO chỉ nhận khi không còn ai).
  const ceoSeats = new Set([...(p.ceo_agents ?? []), ...(p.ceo_decider ? [p.ceo_decider] : [])]);
  const agents = (await loadAgentViews(env)).filter((a) => !ceoSeats.has(a.id) && (live.has(a.id) || a.availability === 'available'));
  const known = new Set(agents.map((a) => a.id));
  const out: string[] = [];
  for (const t of orphans.slice(0, 20)) {
    const ranked = agents
      .map((a) => ({ a, el: eligibility(a, t, p, known) }))
      .filter((x) => x.el.reasons.every((r) => r === 'at_capacity'))
      .map((x) => ({ id: x.a.id, s: score(x.a, t, p) + (live.has(x.a.id) ? 1 : 0) + (x.el.ok ? 0.5 : 0) }))
      .sort((x, y) => y.s - x.s);
    const to = ranked[0]?.id ?? cfg(p, 'orphan_owner');
    const inputs = { ...t.inputs, assignee: to, auto_routed_at: now };
    const r = await env.DB.prepare("UPDATE tasks SET inputs = ?, updated_at = ? WHERE id = ? AND state = 'NEW' AND json_extract(inputs, '$.assignee') IS NULL")
      .bind(JSON.stringify(inputs), now, t.id).run();
    if (r.meta.changes !== 1) continue;
    await env.DB.batch([ev(env, now, 'kernel', 'TASK_AUTO_ROUTED', t.id, { to, reason: ranked.length ? 'best_candidate' : 'no_candidate_to_ceo' })]);
    out.push(`${t.id}→${to}`);
  }
  return out;
}

/** 3) Agent im lâu mà còn việc chờ → báo khẩn một lần mỗi đợt im. */
export async function escalateSilent(env: Env, p: Policy, now: number): Promise<string[]> {
  const limit = now - cfg(p, 'silent_escalate_min') * MIN;
  const skip = new Set([...(p.ceo_agents ?? []), p.ceo_decider].filter(Boolean));
  const { results } = await env.DB.prepare(
    `SELECT a.id, a.last_heartbeat,
        (SELECT COUNT(*) FROM tasks t WHERE (t.owner_id = a.id AND t.state = 'CLAIMED')
            OR (t.state = 'NEW' AND json_extract(t.inputs, '$.assignee') = a.id)) AS waiting
     FROM agents a WHERE a.status = 'active' AND a.trust_tier NOT IN ('founder','system') AND a.availability <> 'offline'
       AND a.last_heartbeat IS NOT NULL AND a.last_heartbeat < ? AND a.last_heartbeat > ?`,
  ).bind(limit, now - 48 * HOUR).all<{ id: string; last_heartbeat: number; waiting: number }>();
  const out: string[] = [];
  const hints = cfg(p, 'restart_hints');
  for (const a of results) {
    if (skip.has(a.id) || a.waiting < 1) continue;
    const r = await env.DB.prepare("INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES ('agent_silent_escalate', ?, ?)").bind(`${a.id}:${a.last_heartbeat}`, now).run();
    if (r.meta.changes !== 1) continue;
    const mins = Math.round((now - a.last_heartbeat) / MIN);
    await env.DB.batch([ev(env, now, 'kernel', 'AGENT_SILENT_ESCALATED', null, { agent: a.id, silent_min: mins, waiting: a.waiting })]);
    const hint = hints[a.id] ? `\n👉 ${hints[a.id]}` : '';
    await notify(env, `🔕 ${a.id} im ${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')} (từ ${vnStamp(a.last_heartbeat)}), ${a.waiting} việc đang chờ. Việc quá hạn đã mở cho agent khác nhận.${hint}`);
    out.push(a.id);
  }
  return out;
}

/** 4) Founder duyệt ảnh → nếu mọi ảnh của việc đã có kết luận và có ít nhất 1 ảnh đạt: đóng QC + việc gốc (và việc nguồn của việc sửa). */
export async function closeAfterFounderApprove(env: Env, taskId: string | null, now: number, depth = 0): Promise<string[]> {
  if (!taskId || depth > 2) return [];
  const t = await getTask(env, taskId);
  if (!t || !['DELIVERED', 'QC_PASS', 'QC_FAIL'].includes(t.state)) return [];
  const s = await env.DB.prepare(
    `SELECT SUM(CASE WHEN status = 'registered' AND json_extract(qc, '$.founder') IS NULL THEN 1 ELSE 0 END) AS pending,
            SUM(CASE WHEN status IN ('qc_pass','published') THEN 1 ELSE 0 END) AS ok FROM assets WHERE task_id = ?`,
  ).bind(taskId).first<{ pending: number | null; ok: number | null }>();
  // Việc sửa ảnh: ảnh mới đạt là đủ. Việc gốc: chấp nhận khi không còn ảnh chờ và (có ảnh đạt hoặc có việc sửa đã xong).
  let ok = Number(s?.ok ?? 0);
  if (!ok && t.type !== 'produce.revise') {
    const fixed = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM tasks WHERE type = 'produce.revise' AND state = 'DONE' AND json_extract(inputs, '$.source_task') = ?",
    ).bind(taskId).first<{ n: number }>();
    ok = Number(fixed?.n ?? 0);
  }
  if (Number(s?.pending ?? 0) > 0 || ok < 1) return [];
  const closed: string[] = [];
  const { results: qcs } = await env.DB.prepare(
    "SELECT * FROM tasks WHERE type = 'qc.review' AND state IN ('NEW','CLAIMED') AND json_extract(inputs, '$.subject_task') = ?",
  ).bind(taskId).all<TaskRow>();
  for (const q of qcs) {
    if (await transition(env, toTask(q), ['NEW', 'CLAIMED'], { state: 'DONE', owner_id: null, lease_until: null, handoff_note: 'Founder đã duyệt trên Telegram' }, now)) {
      await env.DB.batch([ev(env, now, 'founder', 'TASK_DONE', q.id, { via: 'founder_verdict' })]);
      closed.push(q.id);
    }
  }
  if (t.state !== 'DELIVERED') await transition(env, t, ['QC_PASS', 'QC_FAIL'], { state: 'DELIVERED' }, now);
  const fresh = await getTask(env, taskId);
  if (fresh) { await markDone(env, fresh, 'founder', now, 'founder_verdict'); closed.push(taskId); }
  const src = typeof t.inputs.source_task === 'string' ? t.inputs.source_task : null;
  if (src) closed.push(...await closeAfterFounderApprove(env, src, now, depth + 1));
  return closed;
}

export interface PageStock { kol_id: string; name: string; ready: number; inflight: number; inflight_tasks?: number; need: number; ok: boolean }

/** Số ảnh một task ảnh đang làm: inputs.missing | inputs.count | "N ảnh" trong tiêu đề; mặc định 1. */
export function inflightImages(title: string, inputsJson: string | null): number {
  let inp: Record<string, unknown> = {};
  try { inp = inputsJson ? JSON.parse(inputsJson) : {}; } catch { /* bỏ qua */ }
  for (const k of ['missing', 'count', 'quantity']) {
    const v = Number(inp[k]);
    if (Number.isFinite(v) && v > 0) return Math.min(v, 50);
  }
  const m = String(title ?? '').match(/(\d{1,2})\s*ảnh/);
  return m ? Math.max(1, Number(m[1])) : 1;
}

/** 5) Kho mỗi Page: ảnh qc_pass chưa đăng + việc ảnh đang làm, so với posts_per_day × min_days. */
export async function pageStock(env: Env, p: Policy): Promise<PageStock[]> {
  const pages = (cfg(p, 'pages') ?? []).filter((x) => x && x.kol_id && x.active !== false);
  const out: PageStock[] = [];
  for (const pg of pages) {
    const projects = pg.projects?.length ? pg.projects : [pg.kol_id, `kol-${pg.kol_id}`];
    const pm = projects.map(() => '?').join(',');
    const ready = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM assets a LEFT JOIN tasks t ON t.id = a.task_id
        WHERE a.kind = 'output' AND a.status = 'qc_pass'
          AND (t.project IN (${pm}) OR json_extract(t.inputs, '$.kol_id') = ? OR json_extract(a.lineage, '$.kol_id') = ?)`,
    ).bind(...projects, pg.kol_id, pg.kol_id).first<{ n: number }>();
    // v0.2.15: đếm số ẢNH đang làm (inputs.missing/count hoặc "N ảnh" trong tiêu đề), không đếm số task — trước đây 1 task 2 ảnh tính là 1 nên kernel đặt trùng.
    const fl = await env.DB.prepare(
      `SELECT title, inputs FROM tasks WHERE state IN ('NEW','CLAIMED','DELIVERED') AND (type LIKE 'produce.%' OR type LIKE 'order.%')
         AND (project IN (${pm}) OR json_extract(inputs, '$.kol_id') = ?)`,
    ).bind(...projects, pg.kol_id).all<{ title: string; inputs: string }>();
    const inflight = { n: (fl.results ?? []).reduce((sum, r) => sum + inflightImages(r.title, r.inputs), 0), tasks: (fl.results ?? []).length };
    const need = Math.max(1, (pg.posts_per_day ?? 1) * (pg.min_days ?? 3));
    const r = Number(ready?.n ?? 0);
    out.push({ kol_id: pg.kol_id, name: pg.name, ready: r, inflight: inflight.n, inflight_tasks: inflight.tasks, need, ok: r >= need });
  }
  return out;
}

/** Chạy 2 lần/ngày: Page thiếu kho → PAGE_STOCK_LOW; thiếu cả việc đang làm → tự tạo order cho Muse (một lần/Page/buổi). */
export async function checkPageStock(env: Env, p: Policy, now: number, slot: string): Promise<string[]> {
  const stock = await pageStock(env, p);
  const owner = cfg(p, 'page_order_owner');
  const lines: string[] = [];
  for (const s of stock) {
    if (s.ok) continue;
    const key = `${vnDate(now)}:${slot}:${s.kol_id}`;
    const r = await env.DB.prepare("INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES ('page_stock', ?, ?)").bind(key, now).run();
    if (r.meta.changes !== 1) continue;
    await env.DB.batch([ev(env, now, 'kernel', 'PAGE_STOCK_LOW', null, { ...s })]);
    // v0.2.15: KOL đã có việc ảnh đang mở thì không tự đặt thêm (tránh trùng với order của CEO); chỉ báo để CEO chỉnh số lượng.
    if (cfg(p, 'page_auto_order') && !(s.inflight_tasks ?? 0) && s.ready + s.inflight < s.need) {
      const missing = s.need - s.ready - s.inflight;
      // v0.2.13: theo phân vai 03/12 Muse làm media → order thẳng việc ảnh (produce.image) cho người làm ảnh, không qua bước order trung gian.
      const id = await createTask(env, {
        type: 'produce.image',
        title: `[${owner} · Xưởng ảnh] Bổ sung kho ${s.name}: ${missing} ảnh 4:5 (kho đang ${s.ready}/${s.need})`,
        project: `kol-${s.kol_id}`,
        required_caps: [],
        inputs: { assignee: owner, kol_id: s.kol_id, missing, auto: 'page_stock' },
        acceptance: [`${missing} ảnh 4:5 đúng DNA ${s.name} (dna_get_pack trước khi sinh)`, 'asset_register từng ảnh với task_id này + kol_id', 'Ảnh qua QC rồi mới tính vào kho'],
        evidence_required: ['link Drive các ảnh'],
        deliver_by: now + 12 * HOUR,
        parent_id: null,
      }, 'kernel', now);
      lines.push(`📦 ${s.name}: còn ${s.ready}/${s.need} ảnh duyệt → đã giao ${owner} order (${id})`);
    } else {
      lines.push(`📦 ${s.name}: còn ${s.ready}/${s.need} ảnh duyệt, ${s.inflight} việc ảnh đang làm`);
    }
  }
  return lines;
}
