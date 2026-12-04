// Các bản hiển thị sinh từ sổ cái. Không ai sửa tay: Sheet, BAN-TIN, 02_CURRENT_STATE, state.json đều đọc từ đây.
import type { Env } from './env';
import { loadPolicy, type TaskRow } from './db';
import { DAY, MIN, parseJSON, vnDate, vnDayStart, vnStamp } from './util';

interface Summary {
  generatedAt: string;
  agents: { id: string; name: string; trust: string; availability: string; last_heartbeat: string; fresh: boolean; active: number }[];
  counts: Record<string, number>;
  overdue: { id: string; title: string; owner: string | null; deliver_by: string }[];
  blocked: { id: string; title: string; code: string | null; note: string | null }[];
  escalated: { id: string; title: string }[];
  decisionsOpen: { id: string; question: string; since: string }[];
  next24h: { id: string; title: string; owner: string | null; deliver_by: string }[];
  doneToday: number;
  doneWeek: number;
  onTimeRatePct: number | null;
  revenue: { today: number; last7: number; dailyTarget: number; pace7Pct: number | null };
}

export async function summary(env: Env, now: number): Promise<Summary> {
  const policy = await loadPolicy(env);
  const dayStart = vnDayStart(now);
  const [agents, active, counts, open, decisions, done, delivered, rev] = await Promise.all([
    env.DB.prepare("SELECT id, name, trust_tier, availability, last_heartbeat FROM agents WHERE status = 'active' AND trust_tier <> 'founder' ORDER BY id").all<any>(),
    env.DB.prepare("SELECT owner_id, COUNT(*) AS n FROM tasks WHERE state = 'CLAIMED' GROUP BY owner_id").all<{ owner_id: string; n: number }>(),
    env.DB.prepare('SELECT state, COUNT(*) AS n FROM tasks GROUP BY state').all<{ state: string; n: number }>(),
    env.DB.prepare("SELECT * FROM tasks WHERE state NOT IN ('DONE','CANCELLED') ORDER BY deliver_by").all<TaskRow>(),
    env.DB.prepare("SELECT id, question, created_at FROM decisions WHERE status = 'open' ORDER BY created_at").all<any>(),
    env.DB.prepare("SELECT ts FROM events WHERE type = 'TASK_DONE' AND ts >= ?").bind(now - 7 * DAY).all<{ ts: number }>(),
    env.DB.prepare("SELECT payload FROM events WHERE type = 'TASK_DELIVERED' AND ts >= ?").bind(now - 7 * DAY).all<{ payload: string }>(),
    env.DB.prepare("SELECT date, SUM(amount_usd) AS s FROM revenue WHERE status = 'confirmed' AND date >= ? GROUP BY date").bind(vnDate(now - 6 * DAY)).all<{ date: string; s: number }>(),
  ]);
  const stale = policy.heartbeat_stale_min * MIN;
  const onTime = delivered.results.map((d) => parseJSON<any>(d.payload, {}).on_time).filter((x) => typeof x === 'boolean');
  const today = vnDate(now);
  const revToday = rev.results.find((r) => r.date === today)?.s ?? 0;
  const rev7 = rev.results.reduce((a, r) => a + (r.s ?? 0), 0);
  return {
    generatedAt: new Date(now).toISOString(),
    agents: agents.results.map((a) => ({
      id: a.id, name: a.name, trust: a.trust_tier, availability: a.availability,
      last_heartbeat: vnStamp(a.last_heartbeat), fresh: Boolean(a.last_heartbeat && now - a.last_heartbeat <= stale),
      active: active.results.find((r) => r.owner_id === a.id)?.n ?? 0,
    })),
    counts: Object.fromEntries(counts.results.map((c) => [c.state, c.n])),
    overdue: open.results.filter((t) => t.deliver_by && now > t.deliver_by && ['NEW', 'CLAIMED', 'QC_FAIL', 'BLOCKED'].includes(t.state))
      .map((t) => ({ id: t.id, title: t.title, owner: t.owner_id, deliver_by: vnStamp(t.deliver_by) })),
    blocked: open.results.filter((t) => t.state === 'BLOCKED').map((t) => ({ id: t.id, title: t.title, code: t.block_code, note: t.block_note })),
    escalated: open.results.filter((t) => t.state === 'ESCALATED').map((t) => ({ id: t.id, title: t.title })),
    decisionsOpen: decisions.results.map((d) => ({ id: d.id, question: d.question, since: vnStamp(d.created_at) })),
    next24h: open.results.filter((t) => t.deliver_by && t.deliver_by >= now && t.deliver_by <= now + DAY)
      .map((t) => ({ id: t.id, title: t.title, owner: t.owner_id, deliver_by: vnStamp(t.deliver_by) })),
    doneToday: done.results.filter((d) => d.ts >= dayStart).length,
    doneWeek: done.results.length,
    onTimeRatePct: onTime.length ? Math.round((onTime.filter(Boolean).length / onTime.length) * 100) : null,
    revenue: {
      today: Math.round(revToday * 100) / 100,
      last7: Math.round(rev7 * 100) / 100,
      dailyTarget: policy.daily_target_usd,
      pace7Pct: policy.daily_target_usd ? Math.round((rev7 / 7 / policy.daily_target_usd) * 100) : null,
    },
  };
}

/** 02_CURRENT_STATE.md — hub tự sinh, thay cho việc CEO ghi đè bằng tay sau mỗi phiên. */
export async function currentStateMd(env: Env, now: number): Promise<string> {
  const s = await summary(env, now);
  const L: string[] = [`# 02_CURRENT_STATE — ${vnStamp(now)} (hub tự sinh, không sửa tay)`, ''];
  L.push('## Agent');
  for (const a of s.agents) L.push(`- ${a.id} · ${a.trust} · ${a.availability} · ${a.fresh ? 'online' : 'OFFLINE'} (hb ${a.last_heartbeat || 'chưa có'}) · đang giữ ${a.active}`);
  L.push('', '## Task theo trạng thái', Object.entries(s.counts).map(([k, v]) => `${k}: ${v}`).join(' · ') || 'chưa có task');
  L.push('', `## Quá hạn (${s.overdue.length})`, ...s.overdue.map((t) => `- ${t.id} — ${t.title} · ${t.owner ?? 'chưa ai giữ'} · hạn ${t.deliver_by}`));
  L.push('', `## Bị chặn (${s.blocked.length})`, ...s.blocked.map((t) => `- ${t.id} — ${t.code}: ${t.note ?? ''}`));
  L.push('', `## Leo thang (${s.escalated.length})`, ...s.escalated.map((t) => `- ${t.id} — ${t.title}`));
  L.push('', `## Chờ quyết định (${s.decisionsOpen.length})`, ...s.decisionsOpen.map((d) => `- ${d.id} — ${d.question} (từ ${d.since})`));
  L.push('', '## Hạn trong 24 giờ tới', ...s.next24h.map((t) => `- ${t.deliver_by} · ${t.id} — ${t.title} · ${t.owner ?? 'chưa ai giữ'}`));
  L.push('', '## Số liệu');
  L.push(`- Xong hôm nay: ${s.doneToday} · 7 ngày: ${s.doneWeek} · đúng hạn 7 ngày: ${s.onTimeRatePct ?? 'chưa đo được'}%`);
  L.push(`- Doanh thu xác nhận hôm nay: ${s.revenue.today} USD · 7 ngày: ${s.revenue.last7} USD · nhịp ${s.revenue.pace7Pct ?? 'chưa đo được'}% của ${s.revenue.dailyTarget} USD/ngày`);
  return L.join('\n');
}

/** BAN-TIN: quyết định + sự kiện chính, mục mới ở đầu. */
export async function bantinMd(env: Env, now: number, days = 3): Promise<string> {
  const types = ['DECISION', 'TASK_ESCALATED', 'LEASE_EXPIRED', 'DNA_LOCKED', 'AGENT_JOINED', 'AGENT_INVITED', 'TRUST_CHANGED', 'CREDENTIAL_GRANTED', 'COVERAGE_GAP', 'KNOWLEDGE_REVIEWED'];
  const { results } = await env.DB.prepare(
    `SELECT ts, actor, type, task_id, payload FROM events WHERE ts >= ? AND type IN (${types.map(() => '?').join(',')}) ORDER BY id DESC LIMIT 500`,
  ).bind(now - days * DAY, ...types).all<any>();
  const L = [`# BAN-TIN (hub tự sinh) — cập nhật ${vnStamp(now)}`, ''];
  let day = '';
  for (const e of results) {
    const d = vnDate(e.ts);
    if (d !== day) L.push('', `## ${d}`), (day = d);
    const p = parseJSON<any>(e.payload, {});
    const what = e.type === 'DECISION' ? `QUYẾT ĐỊNH ${p.status?.toUpperCase?.() ?? ''}: ${p.question ?? ''}` : `${e.type} ${e.task_id ?? ''} ${JSON.stringify(p)}`;
    L.push(`- [${vnStamp(e.ts).slice(11)}] ${e.actor}: ${what}`);
  }
  return L.join('\n');
}

const CSV_COLS = ['id', 'title', 'type', 'project', 'state', 'risk_tier', 'owner_id', 'producer_id', 'deliver_by', 'updated_at', 'evidence', 'last_evidence'];
function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
/** Cho Google Sheet: =IMPORTDATA("https://<hub>/api/ledger.csv?key=...") — Sheet thành bản chỉ đọc. */
export async function ledgerCsv(env: Env): Promise<string> {
  const { results } = await env.DB.prepare(
    `SELECT t.*, (SELECT COUNT(*) FROM task_evidence e WHERE e.task_id = t.id) AS evidence,
            (SELECT ref FROM task_evidence e WHERE e.task_id = t.id ORDER BY id DESC LIMIT 1) AS last_evidence
     FROM tasks t ORDER BY t.updated_at DESC LIMIT 2000`,
  ).all<any>();
  const rows = results.map((t) => CSV_COLS.map((c) => csvCell(c === 'deliver_by' || c === 'updated_at' ? vnStamp(t[c]) : t[c])).join(','));
  return [CSV_COLS.join(','), ...rows].join('\n');
}

/** state.json tương thích dashboard hiện có (taskLedger + agents + heartbeats). */
export async function stateJson(env: Env, now: number) {
  const s = await summary(env, now);
  const { results } = await env.DB.prepare("SELECT * FROM tasks WHERE state NOT IN ('CANCELLED') ORDER BY updated_at DESC LIMIT 300").all<TaskRow>();
  return {
    generatedAt: s.generatedAt,
    source: 'aicorp-hub',
    agents: s.agents,
    heartbeats: s.agents.map((a) => ({ id: a.id, last: a.last_heartbeat, fresh: a.fresh, status: a.fresh ? 'ONLINE' : 'OFFLINE' })),
    taskLedger: {
      tasks: results.map((t) => ({ id: t.id, title: t.title, owner: t.owner_id ?? t.producer_id, status: t.state, deadline: vnStamp(t.deliver_by), lastUpdate: vnStamp(t.updated_at) })),
      summary: { onTimeRatePct: s.onTimeRatePct, doneToday: s.doneToday, doneThisWeek: s.doneWeek, overdueTasks: s.overdue.map((o) => o.id) },
    },
    decisionsOpen: s.decisionsOpen,
    revenue: s.revenue,
  };
}

/** Tin tổng kết tối gửi Telegram (khung ĐÃ XONG · SỐ LIỆU THẬT · BƯỚC TIẾP THEO). */
export async function digestText(env: Env, now: number): Promise<string> {
  const s = await summary(env, now);
  const { results } = await env.DB.prepare("SELECT task_id FROM events WHERE type = 'TASK_DONE' AND ts >= ? ORDER BY id DESC LIMIT 20")
    .bind(vnDayStart(now)).all<{ task_id: string }>();
  return [
    `📋 TỔNG KẾT ${vnDate(now)} — Claude CEO (hub tự tổng hợp)`,
    '',
    `ĐÃ XONG (${s.doneToday}): ${results.map((r) => r.task_id).join(', ') || 'không có'}`,
    '',
    'SỐ LIỆU THẬT:',
    `· Đúng hạn 7 ngày: ${s.onTimeRatePct ?? 'chưa đo được'}%`,
    `· Doanh thu xác nhận hôm nay: ${s.revenue.today} USD · nhịp 7 ngày ${s.revenue.pace7Pct ?? 'chưa đo được'}% của ${s.revenue.dailyTarget} USD/ngày`,
    `· Quá hạn: ${s.overdue.length} · Bị chặn: ${s.blocked.length} · Leo thang: ${s.escalated.length} · Chờ anh quyết: ${s.decisionsOpen.length}`,
    '',
    'BƯỚC TIẾP THEO:',
    ...s.next24h.slice(0, 8).map((t) => `· ${t.deliver_by} ${t.id} (${t.owner ?? 'chưa ai giữ'})`),
    ...s.overdue.slice(0, 5).map((t) => `· Gỡ quá hạn: ${t.id} (${t.owner ?? 'chưa ai giữ'})`),
  ].join('\n');
}
