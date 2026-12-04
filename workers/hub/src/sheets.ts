// v0.2.4: các bảng CSV chỉ-đọc cho Google Sheets (=IMPORTDATA). Hub vẫn là nguồn sự thật; Sheet chỉ để xem/review.
// Mỗi view: tiêu đề cột tiếng Việt, đã sắp xếp sẵn, giờ Việt Nam, chữ dài được cắt gọn.
import type { Env } from './env';
import { linksByTask, type TaskLinks } from './links';
import { DAY, parseJSON, vnDate, vnDayStart, vnStamp } from './util';

type Row = Record<string, unknown>;

const STATE_VI: Record<string, string> = {
  NEW: 'Mới', CLAIMED: 'Đang làm', DELIVERED: 'Đã nộp', QC_PASS: 'QC đạt', QC_FAIL: 'QC trượt', APPROVED: 'Đã duyệt',
  PUBLISHED: 'Đã đăng', DONE: 'Xong', BLOCKED: 'Bị chặn', ESCALATED: 'Leo thang', CANCELLED: 'Đã huỷ',
};
const EVENT_VI: Record<string, string> = {
  TASK_CREATED: 'Tạo task', TASK_ASSIGNED: 'Giao task', TASK_CLAIMED: 'Nhận task', TASK_PROGRESS: 'Cập nhật tiến độ',
  TASK_DELIVERED: 'Nộp bài', TASK_DONE: 'Hoàn thành', TASK_BLOCKED: 'Bị chặn', TASK_HANDOFF: 'Bàn giao',
  TASK_RELEASED: 'Nhả task', TASK_CANCELLED: 'Huỷ task', TASK_REQUEUED: 'Đưa lại hàng đợi', TASK_SUPERSEDED: 'Bị thay thế',
  TASK_ESCALATED: 'Leo thang', LEASE_EXPIRED: 'Hết hạn giữ việc', STALE_RECLAIMED: 'Thu hồi vì không tiến độ', SLA_NUDGE: 'Nhắc hạn', SLA_OVERDUE: 'Quá hạn',
  AGENT_SILENT: 'Agent im lặng', QC_VERDICT: 'Chấm QC', QC_SHADOW_VERDICT: 'Chấm QC (thử)',
  DECISION_REQUESTED: 'Xin quyết định', DECISION_REMINDED_30M: 'Nhắc quyết định', DECISION: 'Đã quyết định',
  KNOWLEDGE_SUBMITTED: 'Nộp tri thức', KNOWLEDGE_REVIEWED: 'Duyệt tri thức', ASSET_REGISTERED: 'Đăng ký ảnh/asset',
  ASSET_PUBLISHED: 'Đăng asset', DNA_PROPOSED: 'Đề xuất DNA', DNA_LOCKED: 'Khoá DNA', SYSTEM_LOG: 'Log hệ thống',
  TOKEN_ISSUED: 'Cấp token', IDENTITY_MISMATCH: 'Sai danh tính', DEPLOY_FAILED: 'Deploy lỗi', DEPLOY_OK: 'Deploy xong',
  USAGE_WARNING: 'Cảnh báo dung lượng', COVERAGE_OK: 'Đủ người trực', QUOTA_REPORTED: 'Báo quota', TG_WEBHOOK_ERROR: 'Lỗi Telegram',
};
/** Sự kiện đáng xem trong tab Nhật ký (bỏ các nhịp thường như tiến độ, tạo task). */
const KEY_EVENTS = [
  'TASK_BLOCKED', 'TASK_HANDOFF', 'TASK_ESCALATED', 'TASK_CANCELLED', 'TASK_RELEASED', 'LEASE_EXPIRED', 'STALE_RECLAIMED', 'SLA_OVERDUE',
  'AGENT_SILENT', 'QC_VERDICT', 'DECISION_REQUESTED', 'DECISION', 'SYSTEM_LOG', 'IDENTITY_MISMATCH', 'DEPLOY_FAILED',
  'DEPLOY_OK', 'USAGE_WARNING', 'TOKEN_ISSUED', 'DNA_LOCKED', 'DNA_PROPOSED', 'TG_WEBHOOK_ERROR', 'KNOWLEDGE_REVIEWED',
];
const ACTIVE = ['NEW', 'CLAIMED', 'BLOCKED', 'ESCALATED', 'QC_FAIL'];

function cell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  // IMPORTDATA không chạy công thức trong dữ liệu, nên chỉ cần thoát dấu phẩy/ngoặc kép/xuống dòng.
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""').replace(/\r?\n/g, ' ')}"` : s;
}
function csv(header: string[], rows: unknown[][]): string {
  return [header.map(cell).join(','), ...rows.map((r) => r.map(cell).join(','))].join('\n');
}
const cut = (s: unknown, n: number) => {
  const t = s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
};
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : '');
const assigneeOf = (t: Row) => (t.owner_id as string) || parseJSON<Row>(t.inputs, {}).assignee as string || '';

/** Trạng thái đã nộp trở đi: thiếu link ở đây là thiếu thật. */
const SUBMITTED = ['DELIVERED', 'QC_PASS', 'QC_FAIL', 'APPROVED', 'PUBLISHED', 'DONE'];
const FILE_TYPES = /^(produce|order|design|content)\./;
const firstLink = (l?: TaskLinks) => l?.links[0] ?? '';
const moreLinks = (l?: TaskLinks) => (l && l.links.length > 1 ? l.links.slice(1, 12).join(' | ') : '');
function linkNote(t: Row, l?: TaskLinks): string {
  if (l?.links.length) return l.links.length > 1 ? `${l.links.length} file` : '';
  if (!SUBMITTED.includes(t.state as string)) return '';
  if (l?.localOnly) return 'Chỉ có đường dẫn máy local';
  return FILE_TYPES.test(String(t.type ?? '')) ? 'THIẾU LINK' : 'Không có file';
}

async function all(env: Env, sql: string, ...binds: unknown[]): Promise<Row[]> {
  const st = env.DB.prepare(sql);
  return (await (binds.length ? st.bind(...binds) : st).all<Row>()).results;
}

// ── VẬN HÀNH ────────────────────────────────────────────────────────────────
async function tasks(env: Env, now: number): Promise<string> {
  const rows = await all(env,
    `SELECT t.*, (SELECT COUNT(*) FROM task_evidence e WHERE e.task_id = t.id) AS ev_n
     FROM tasks t WHERE t.state != 'CANCELLED'
     ORDER BY CASE WHEN t.state IN ('BLOCKED','ESCALATED','QC_FAIL') THEN 0 WHEN t.state IN ('CLAIMED','DELIVERED','QC_PASS','APPROVED') THEN 1
                   WHEN t.state = 'NEW' THEN 2 ELSE 3 END,
              CASE WHEN t.deliver_by IS NULL THEN 1 ELSE 0 END, t.deliver_by, t.updated_at DESC LIMIT 3000`);
  const L = await linksByTask(env);
  // v0.2.10: cột K = link file thành phẩm (bấm được). Giữ nguyên vị trí cột để công thức ở Tổng quan không lệch; cột mới thêm cuối.
  return csv(
    ['Mã task', 'Tiêu đề', 'Dự án', 'Loại', 'Trạng thái', 'Người nhận', 'Người làm', 'Hạn', 'Trễ hạn', 'Bằng chứng', 'Link thành phẩm',
      'Lý do chặn', 'Số lần sửa', 'Số lần nhả', 'Task cha', 'Tạo bởi', 'Tạo lúc', 'Cập nhật', 'Ghi chú link', 'Link khác'],
    rows.map((t) => [
      t.id, cut(t.title, 160), t.project ?? '', t.type, STATE_VI[t.state as string] ?? t.state, assigneeOf(t), t.producer_id ?? '',
      vnStamp(t.deliver_by as number), ACTIVE.includes(t.state as string) && t.deliver_by && (t.deliver_by as number) < now ? 'TRỄ' : '',
      t.ev_n, firstLink(L.get(t.id as string)), t.block_code ? `${t.block_code}: ${cut(t.block_note, 140)}` : '', t.revisions, t.reclaims,
      t.parent_id ?? '', t.created_by, vnStamp(t.created_at as number), vnStamp(t.updated_at as number),
      linkNote(t, L.get(t.id as string)), moreLinks(L.get(t.id as string)),
    ]),
  );
}

/** Bàn giao: việc đang nằm giữa hai người (chờ QC, chờ duyệt, chờ đăng, bị nhả kèm ghi chú). */
async function handoff(env: Env, now: number): Promise<string> {
  const rows = await all(env,
    `SELECT * FROM tasks WHERE state IN ('DELIVERED','QC_PASS','APPROVED','QC_FAIL')
        OR (handoff_note IS NOT NULL AND handoff_note != '' AND state IN ('NEW','CLAIMED','BLOCKED','ESCALATED'))
     ORDER BY updated_at DESC LIMIT 500`);
  const step = (s: string) => ({ DELIVERED: 'Chờ QC', QC_PASS: 'Chờ duyệt', APPROVED: 'Chờ đăng', QC_FAIL: 'Trả về sửa' } as Record<string, string>)[s] ?? 'Chờ người nhận tiếp';
  const from = (t: Row) => (t.producer_id as string) || '';
  const to = (t: Row) => t.state === 'DELIVERED' ? (t.verifier_cap ? `QC (${t.verifier_cap})` : 'CEO') : t.state === 'QC_PASS' ? 'Founder/CEO' :
    t.state === 'APPROVED' ? 'Người đăng' : t.state === 'QC_FAIL' ? (t.producer_id as string) || '' : assigneeOf(t) || '(trống — ai nhận cũng được)';
  const L = await linksByTask(env, rows.map((t) => t.id as string));
  return csv(
    ['Bước', 'Mã task', 'Tiêu đề', 'Từ', 'Sang', 'Ghi chú bàn giao', 'Chờ từ', 'Số giờ chờ', 'Hạn', 'Link thành phẩm', 'Ghi chú link'],
    rows.map((t) => [
      step(t.state as string), t.id, cut(t.title, 140), from(t), to(t), cut(t.handoff_note, 300), vnStamp(t.updated_at as number),
      Math.round((now - (t.updated_at as number)) / 3_600_000), vnStamp(t.deliver_by as number),
      firstLink(L.get(t.id as string)), linkNote(t, L.get(t.id as string)),
    ]),
  );
}

async function decisions(env: Env): Promise<string> {
  const rows = await all(env, 'SELECT * FROM decisions ORDER BY CASE status WHEN \'open\' THEN 0 ELSE 1 END, created_at DESC LIMIT 500');
  const st = (s: string) => ({ open: 'Đang chờ', approved: 'Đồng ý', rejected: 'Từ chối', changes: 'Yêu cầu sửa' } as Record<string, string>)[s] ?? s;
  return csv(
    ['Mã', 'Câu hỏi', 'Các phương án', 'Đề xuất', 'Trạng thái', 'Người hỏi', 'Người quyết', 'Task', 'Tạo lúc', 'Quyết lúc', 'Ghi chú'],
    rows.map((d) => [
      d.id, cut(d.question, 200), cut(parseJSON<string[]>(d.options, []).join(' / '), 200), cut(d.recommendation, 120), st(d.status as string),
      d.requested_by, d.decided_by ?? '', d.task_id ?? '', vnStamp(d.created_at as number), vnStamp(d.decided_at as number), cut(d.note, 200),
    ]),
  );
}

// ── BÁO CÁO & CHẤM ĐIỂM ─────────────────────────────────────────────────────
/** Mỗi ngày (giờ VN) một dòng, 30 ngày gần nhất. */
async function daily(env: Env, now: number): Promise<string> {
  const since = vnDayStart(now) - 29 * DAY;
  const ev = await all(env,
    `SELECT date(ts/1000, 'unixepoch', '+7 hours') AS d, type, payload FROM events WHERE ts >= ? AND type IN
     ('TASK_CREATED','TASK_CLAIMED','TASK_DELIVERED','TASK_DONE','QC_VERDICT','LEASE_EXPIRED','SLA_OVERDUE','TASK_BLOCKED',
      'TASK_HANDOFF','KNOWLEDGE_SUBMITTED','ASSET_REGISTERED','ASSET_PUBLISHED','DECISION_REQUESTED','AGENT_SILENT')`, since);
  const days = new Map<string, Record<string, number>>();
  for (let i = 0; i < 30; i++) days.set(vnDate(since + i * DAY), {});
  for (const e of ev) {
    const b = days.get(e.d as string);
    if (!b) continue;
    let k = e.type as string;
    if (k === 'QC_VERDICT') k = parseJSON<Row>(e.payload, {}).verdict === 'pass' ? 'QC_PASS' : 'QC_FAIL';
    b[k] = (b[k] ?? 0) + 1;
  }
  const usage = await all(env, 'SELECT date, requests FROM usage_daily WHERE date >= ?', vnDate(since)).catch(() => [] as Row[]);
  const req = new Map(usage.map((u) => [u.date as string, u.requests as number]));
  const n = (b: Record<string, number>, k: string) => b[k] ?? 0;
  const rows = [...days.entries()].reverse().map(([d, b]) => [
    d, n(b, 'TASK_CREATED'), n(b, 'TASK_CLAIMED'), n(b, 'TASK_DELIVERED'), n(b, 'TASK_DONE'), n(b, 'QC_PASS'), n(b, 'QC_FAIL'),
    pct(n(b, 'QC_PASS'), n(b, 'QC_PASS') + n(b, 'QC_FAIL')), n(b, 'SLA_OVERDUE'), n(b, 'LEASE_EXPIRED'), n(b, 'TASK_BLOCKED'),
    n(b, 'TASK_HANDOFF'), n(b, 'AGENT_SILENT'), n(b, 'DECISION_REQUESTED'), n(b, 'KNOWLEDGE_SUBMITTED'), n(b, 'ASSET_REGISTERED'),
    n(b, 'ASSET_PUBLISHED'), req.get(d) ?? '',
  ]);
  return csv(
    ['Ngày', 'Task tạo', 'Task nhận', 'Task nộp', 'Task xong', 'QC đạt', 'QC trượt', 'QC đạt %', 'Quá hạn', 'Hết hạn giữ việc', 'Bị chặn',
      'Bàn giao', 'Agent im lặng', 'Xin quyết định', 'Tri thức nộp', 'Asset tạo', 'Asset đăng', 'Lượt gọi hub'],
    rows,
  );
}

/** Chấm điểm agent 0–100 (7 ngày): 40% đúng hạn + 40% QC đạt + 20% giữ việc ổn định (không để hết hạn). */
export function agentScore(onTimePct: number | '', qcPct: number | '', claimed: number, leaseLost: number): number | '' {
  if (onTimePct === '' && qcPct === '' && claimed === 0) return '';
  const ot = onTimePct === '' ? (qcPct === '' ? 100 : qcPct) : onTimePct;
  const qc = qcPct === '' ? ot : qcPct;
  const stable = claimed > 0 ? Math.max(0, 1 - leaseLost / claimed) * 100 : 100;
  return Math.round(0.4 * ot + 0.4 * qc + 0.2 * stable);
}

async function agentStats(env: Env, now: number, since: number) {
  const agents = await all(env, `SELECT a.*, q.remaining_pct FROM agents a LEFT JOIN agent_quota_state q ON q.agent_id = a.id
                                 WHERE a.status != 'retired' ORDER BY a.id`);
  const ev = await all(env, `SELECT actor, type, task_id, payload FROM events WHERE ts >= ? AND type IN
    ('TASK_CLAIMED','TASK_DELIVERED','TASK_DONE','QC_VERDICT','LEASE_EXPIRED','KNOWLEDGE_SUBMITTED','TASK_HANDOFF','TASK_BLOCKED')`, since);
  const done = await all(env, `SELECT producer_id, deliver_by, updated_at FROM tasks
    WHERE producer_id IS NOT NULL AND state IN ('DELIVERED','QC_PASS','APPROVED','PUBLISHED','DONE') AND updated_at >= ?`, since);
  const holding = await all(env, "SELECT owner_id, COUNT(*) AS n FROM tasks WHERE state = 'CLAIMED' AND owner_id IS NOT NULL GROUP BY owner_id");
  const producerOf = new Map((await all(env, 'SELECT id, producer_id FROM tasks WHERE producer_id IS NOT NULL')).map((t) => [t.id as string, t.producer_id as string]));
  const S = new Map<string, Record<string, number>>();
  const bump = (a: string, k: string) => { const b = S.get(a) ?? {}; b[k] = (b[k] ?? 0) + 1; S.set(a, b); };
  for (const e of ev) {
    const p = parseJSON<Row>(e.payload, {});
    if (e.type === 'LEASE_EXPIRED') { if (p.owner) bump(p.owner as string, 'lease'); continue; }
    if (e.type === 'QC_VERDICT') {
      const maker = producerOf.get(e.task_id as string);
      if (maker) bump(maker, p.verdict === 'pass' ? 'qc_pass' : 'qc_fail');
      bump(e.actor as string, 'qc_given');
      continue;
    }
    bump(e.actor as string, e.type as string);
  }
  for (const t of done) {
    if (!t.deliver_by) continue;
    bump(t.producer_id as string, (t.updated_at as number) <= (t.deliver_by as number) ? 'on_time' : 'late');
  }
  const hold = new Map(holding.map((h) => [h.owner_id as string, h.n as number]));
  return agents.map((a) => {
    const b = S.get(a.id as string) ?? {};
    const g = (k: string) => b[k] ?? 0;
    const onTime = pct(g('on_time'), g('on_time') + g('late'));
    const qc = pct(g('qc_pass'), g('qc_pass') + g('qc_fail'));
    return { a, g, hold: hold.get(a.id as string) ?? 0, onTime, qc, score: agentScore(onTime, qc, g('TASK_CLAIMED'), g('lease')) };
  });
}

async function agents(env: Env, now: number): Promise<string> {
  const stats = await agentStats(env, now, now - 7 * DAY);
  const avail = (s: string) => ({ available: 'Sẵn sàng', resting: 'Nghỉ (hết quota)', offline: 'Offline' } as Record<string, string>)[s] ?? s;
  return csv(
    ['Agent', 'Tên', 'Hãng', 'Cấp tin cậy', 'Tình trạng', 'Heartbeat cuối', 'Quota còn %', 'Đang giữ', 'Nhận (7 ngày)', 'Nộp (7 ngày)',
      'Xong (7 ngày)', 'Đúng hạn %', 'QC đạt %', 'Đã chấm QC cho người khác', 'Hết hạn giữ việc', 'Bàn giao', 'Bị chặn', 'Tri thức nộp', 'Điểm (0–100)'],
    stats.sort((x, y) => (Number(y.score) || -1) - (Number(x.score) || -1)).map(({ a, g, hold, onTime, qc, score }) => [
      a.id, a.name, a.vendor, a.trust_tier, avail(a.availability as string), vnStamp(a.last_heartbeat as number),
      a.remaining_pct === null || a.remaining_pct === undefined ? '' : Math.round(a.remaining_pct as number), hold, g('TASK_CLAIMED'),
      g('TASK_DELIVERED'), g('TASK_DONE'), onTime, qc, g('qc_given'), g('lease'), g('TASK_HANDOFF'), g('TASK_BLOCKED'), g('KNOWLEDGE_SUBMITTED'), score,
    ]),
  );
}

/** Performance riêng từng agent theo ngày (14 ngày) — để xem xu hướng. */
async function agentDaily(env: Env, now: number): Promise<string> {
  const since = vnDayStart(now) - 13 * DAY;
  const ev = await all(env, `SELECT date(ts/1000,'unixepoch','+7 hours') AS d, actor, type, payload FROM events WHERE ts >= ? AND type IN
    ('TASK_CLAIMED','TASK_PROGRESS','TASK_DELIVERED','TASK_DONE','LEASE_EXPIRED','KNOWLEDGE_SUBMITTED','TASK_HANDOFF','QC_VERDICT')`, since);
  const M = new Map<string, Record<string, number>>();
  for (const e of ev) {
    const who = e.type === 'LEASE_EXPIRED' ? (parseJSON<Row>(e.payload, {}).owner as string) : (e.actor as string);
    if (!who || who === 'kernel') continue;
    const key = `${e.d}|${who}`;
    const b = M.get(key) ?? {};
    b[e.type as string] = (b[e.type as string] ?? 0) + 1;
    M.set(key, b);
  }
  const rows = [...M.entries()].sort((x, y) => (x[0] < y[0] ? 1 : -1)).map(([k, b]) => {
    const [d, who] = k.split('|');
    const n = (t: string) => b[t] ?? 0;
    return [d, who, n('TASK_CLAIMED'), n('TASK_PROGRESS'), n('TASK_DELIVERED'), n('TASK_DONE'), n('QC_VERDICT'), n('LEASE_EXPIRED'), n('TASK_HANDOFF'), n('KNOWLEDGE_SUBMITTED')];
  });
  return csv(['Ngày', 'Agent', 'Nhận', 'Cập nhật tiến độ', 'Nộp', 'Xong', 'Chấm QC', 'Hết hạn giữ việc', 'Bàn giao', 'Tri thức nộp'], rows);
}

async function qc(env: Env): Promise<string> {
  const rows = await all(env, `SELECT e.ts, e.actor, e.type, e.task_id, e.payload, t.title, t.producer_id, t.type AS ttype, t.revisions
    FROM events e LEFT JOIN tasks t ON t.id = e.task_id WHERE e.type IN ('QC_VERDICT','QC_SHADOW_VERDICT') ORDER BY e.ts DESC LIMIT 2000`);
  const L = await linksByTask(env, [...new Set(rows.map((r) => r.task_id as string).filter(Boolean))]);
  return csv(
    ['Lúc', 'Mã task', 'Tiêu đề', 'Loại', 'Người làm', 'Người chấm', 'Kết quả', 'Lượt sửa', 'Chấm thử?', 'Ghi chú', 'Link thành phẩm'],
    rows.map((r) => {
      const p = parseJSON<Row>(r.payload, {});
      return [vnStamp(r.ts as number), r.task_id ?? '', cut(r.title, 140), r.ttype ?? '', r.producer_id ?? '', r.actor,
        p.verdict === 'pass' ? 'ĐẠT' : 'TRƯỢT', r.revisions ?? 0, r.type === 'QC_SHADOW_VERDICT' ? 'Có' : '', cut(p.note, 300),
        firstLink(L.get(r.task_id as string))];
    }),
  );
}

/** Nhật ký tóm tắt: ngày × agent × loại sự kiện (14 ngày). Log thô vẫn ở hub. */
async function logSummary(env: Env, now: number): Promise<string> {
  const since = vnDayStart(now) - 13 * DAY;
  const rows = await all(env, `SELECT date(ts/1000,'unixepoch','+7 hours') AS d, actor, type, COUNT(*) AS n FROM events WHERE ts >= ?
    GROUP BY d, actor, type ORDER BY d DESC, actor, n DESC`, since);
  return csv(['Ngày', 'Ai', 'Sự kiện', 'Mã sự kiện', 'Số lần'], rows.map((r) => [r.d, r.actor, EVENT_VI[r.type as string] ?? r.type, r.type, r.n]));
}

function eventDetail(type: string, p: Row): string {
  if (type === 'LEASE_EXPIRED') return `giữ bởi ${p.owner ?? '?'}, lần nhả ${p.reclaims ?? '?'}${p.escalated ? ', đã leo thang' : ''}`;
  if (type === 'AGENT_SILENT') return `${p.agent ?? '?'} im ${p.silent_min ?? '?'} phút`;
  if (type === 'QC_VERDICT') return `${p.verdict === 'pass' ? 'ĐẠT' : 'TRƯỢT'}${p.note ? ' — ' + p.note : ''}`;
  if (type === 'TASK_BLOCKED') return `${p.code ?? p.block_code ?? ''} ${p.note ?? ''}`.trim();
  if (type === 'TASK_HANDOFF') return String(p.note ?? p.handoff_note ?? '');
  const s = JSON.stringify(p);
  return s === '{}' ? '' : s;
}

async function logKey(env: Env): Promise<string> {
  const marks = KEY_EVENTS.map(() => '?').join(',');
  const rows = await all(env, `SELECT e.*, t.title FROM events e LEFT JOIN tasks t ON t.id = e.task_id
    WHERE e.type IN (${marks}) ORDER BY e.ts DESC LIMIT 300`, ...KEY_EVENTS);
  return csv(['Lúc', 'Ai', 'Sự kiện', 'Mã task', 'Tiêu đề task', 'Chi tiết'],
    rows.map((e) => [vnStamp(e.ts as number), e.actor, EVENT_VI[e.type as string] ?? e.type, e.task_id ?? '', cut(e.title, 120),
      cut(eventDetail(e.type as string, parseJSON<Row>(e.payload, {})), 300)]));
}

// ── KHO TRI THỨC ────────────────────────────────────────────────────────────
const KIND_VI: Record<string, string> = { lesson: 'Bài học', trend: 'Xu hướng', lookalike: 'Mẫu tham khảo', playbook_patch: 'Sửa playbook', fact: 'Dữ kiện', handoff: 'Bàn giao' };
const KSTATUS_VI: Record<string, string> = { draft: 'Chờ duyệt', canonical: 'Chuẩn', stale: 'Cũ', rejected: 'Bỏ', merged: 'Đã gộp' };

async function knowledge(env: Env, pending: boolean): Promise<string> {
  const rows = await all(env, pending
    ? "SELECT * FROM knowledge WHERE status = 'draft' ORDER BY created_at DESC LIMIT 2000"
    : "SELECT * FROM knowledge WHERE status IN ('canonical','stale') ORDER BY CASE status WHEN 'canonical' THEN 0 ELSE 1 END, domain, niche, kind, created_at DESC LIMIT 3000");
  return csv(
    ['Mã', 'Loại', 'Lĩnh vực', 'Ngách', 'Tiêu đề', 'Tóm tắt', 'Nhãn', 'Độ tin cậy %', 'Trạng thái', 'Nguồn', 'Link nguồn', 'Người nộp', 'Người duyệt', 'Ngày tạo', 'Hết hạn', 'Task'],
    rows.map((k) => {
      const tags = parseJSON<Row>(k.tags, {});
      return [k.id, KIND_VI[k.kind as string] ?? k.kind, k.domain ?? '', k.niche ?? '', cut(k.title, 160), cut(k.body, 400),
        Object.entries(tags).map(([a, b]) => `${a}:${Array.isArray(b) ? b.join('/') : b}`).join('; '), Math.round(Number(k.confidence ?? 0) * 100),
        KSTATUS_VI[k.status as string] ?? k.status, k.source_type ?? '', k.source_url ?? '', k.submitted_by, k.reviewed_by ?? '',
        vnStamp(k.created_at as number), vnStamp(k.expires_at as number), k.task_id ?? ''];
    }),
  );
}

async function taxonomy(env: Env): Promise<string> {
  const rows = await all(env, `SELECT coalesce(domain,'(chưa gắn)') AS domain, coalesce(niche,'(chưa gắn)') AS niche, kind,
      SUM(status='canonical') AS chuan, SUM(status='draft') AS cho, SUM(status='stale') AS cu, MAX(created_at) AS last
    FROM knowledge WHERE status NOT IN ('rejected','merged') GROUP BY 1,2,3 ORDER BY 1,2,3`);
  return csv(['Lĩnh vực', 'Ngách', 'Loại', 'Số thẻ chuẩn', 'Chờ duyệt', 'Cũ', 'Cập nhật gần nhất'],
    rows.map((r) => [r.domain, r.niche, KIND_VI[r.kind as string] ?? r.kind, r.chuan, r.cho, r.cu, vnStamp(r.last as number)]));
}

export const SHEET_VIEWS: Record<string, (env: Env, now: number) => Promise<string>> = {
  tasks, handoff, decisions: (e) => decisions(e), daily, agents, agent_daily: agentDaily, qc: (e) => qc(e),
  log_summary: logSummary, log_key: (e) => logKey(e), knowledge: (e) => knowledge(e, false),
  knowledge_pending: (e) => knowledge(e, true), taxonomy: (e) => taxonomy(e),
};

/** /api/sheet/<view>.csv — null nếu không có view đó. */
export async function sheetCsv(env: Env, now: number, view: string): Promise<string | null> {
  const fn = SHEET_VIEWS[view];
  return fn ? fn(env, now) : null;
}
