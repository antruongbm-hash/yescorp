// Cron 5 phút: thu hồi lease, nhắc/báo quá hạn, phục hồi quota, hết hạn tri thức, việc hằng ngày (chạy đúng một lần).
import { routeKnowledgeReview, sweepAnnouncements } from './v13';
import { archiveKnowledge } from './errorcards';
import type { Env } from './env';
import { capScoreStmts, ev, loadAgentViews, loadPolicy, toTask, type TaskRow } from './db';
import { coverage, leaseExpired, nextTrust, slaCheck, type Policy, type Trust } from './policy';
import { digestText } from './projections';
import { ensureAgentBots } from './agentbots';
import { hubHookUrl, notify, notifyChannels, notifyDecisionBot, parseRecommendation, tgRaw, tgWebhookInfo, WEBHOOK_SECRET_RE } from './tg';
import { normalizeOptions, optionKeyboard, optionLines } from './options';
import { eventLine } from './digest';
import { usageOf, utcDate } from './usage';
import { checkPageStock, escalateSilent, routeOrphans } from './selfheal';
import { DAY, HOUR, MIN, parseJSON, vnDate, vnTime, vnStamp } from './util';
import { createTask, transition } from './workflow';

/** Việc gấp: báo thẳng Founder trong ≤5 phút (một tin gộp mỗi lượt cron), không gọi model AI. */
const URGENT_TYPES = ['DECISION_REQUESTED', 'TASK_BLOCKED', 'SLA_OVERDUE', 'AGENT_SILENT', 'DEPLOY_FAILED', 'TASK_ESCALATED', 'USAGE_WARNING'] as const;
const REPORT_TYPES = ['TASK_DELIVERED', ...URGENT_TYPES] as const;

export interface EventReportResult {
  count: number;
  wakeClaude: boolean;
  telegramMessageId: number | null;
  whatsappSent: boolean;
  text: string | null;
}

export async function reportRecentEvents(env: Env, now: number): Promise<EventReportResult> {
  const cursorRow = await env.DB.prepare(
    "SELECT ran_at FROM jobs WHERE name = 'event_notify_cursor' AND run_key = 'last_id'",
  ).first<{ ran_at: number }>();

  let lastId = cursorRow?.ran_at ?? null;
  if (lastId === null) {
    const baseRow = await env.DB.prepare('SELECT COALESCE(MAX(id), 0) AS max_id FROM events WHERE ts < ?')
      .bind(now - 5 * MIN).first<{ max_id: number }>();
    lastId = baseRow?.max_id ?? 0;
  }

  const { results: evs } = await env.DB.prepare(
    `SELECT id, ts, actor, type, task_id, payload FROM events
     WHERE id > ? AND type IN (${REPORT_TYPES.map((t) => `'${t}'`).join(',')})
     ORDER BY id ASC LIMIT 50`,
  ).bind(lastId).all<{ id: number; ts: number; actor: string; type: string; task_id: string | null; payload: string }>();

  if (!evs.length) {
    if (cursorRow === null) {
      await env.DB.prepare("INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES ('event_notify_cursor', 'last_id', ?)")
        .bind(lastId).run();
    }
    return { count: 0, wakeClaude: false, telegramMessageId: null, whatsappSent: false, text: null };
  }

  const taskIds = [...new Set(evs.map((e) => e.task_id).filter((x): x is string => Boolean(x)))];
  const titles = new Map<string, string>();
  const evidenceLinks = new Map<string, string>();
  if (taskIds.length) {
    const marks = taskIds.map(() => '?').join(',');
    const [tRes, eRes] = await Promise.all([
      env.DB.prepare(`SELECT id, title FROM tasks WHERE id IN (${marks})`).bind(...taskIds).all<{ id: string; title: string }>(),
      env.DB.prepare(`SELECT task_id, ref FROM task_evidence WHERE task_id IN (${marks}) ORDER BY id DESC`).bind(...taskIds).all<{ task_id: string; ref: string }>(),
    ]);
    for (const t of tRes.results) titles.set(t.id, t.title);
    for (const e of eRes.results) if (!evidenceLinks.has(e.task_id)) evidenceLinks.set(e.task_id, e.ref);
  }

  // v0.2.7: quyết định đã định tuyến về CEO không phải việc gấp của Founder → không báo gấp, không in phương án.
  const isCeoDecision = (e: { type: string; payload: string }) =>
    e.type === 'DECISION_REQUESTED' && parseJSON<Record<string, any>>(e.payload, {}).route === 'ceo';
  const shown = evs.filter((e) => !isCeoDecision(e));
  if (!shown.length) {
    await env.DB.prepare(
      `INSERT INTO jobs (name, run_key, ran_at) VALUES ('event_notify_cursor', 'last_id', ?)
       ON CONFLICT(name, run_key) DO UPDATE SET ran_at = excluded.ran_at`,
    ).bind(evs[evs.length - 1].id).run();
    return { count: 0, wakeClaude: false, telegramMessageId: null, whatsappSent: false, text: null };
  }
  const urgent = shown.filter((e) => (URGENT_TYPES as readonly string[]).includes(e.type));
  const wakeClaude = urgent.length > 0;
  const header = wakeClaude
    ? `🚨 VIỆC GẤP AI CORP (${vnTime(now)}) · ${urgent.length} mục`
    : `📌 Báo cáo sự kiện AI CORP (${vnTime(now)})`;

  const lines = [header];
  for (const e of [...urgent, ...shown.filter((x) => !urgent.includes(x))]) {
    const icon = e.type === 'TASK_DELIVERED' ? '✅' : e.type === 'TASK_BLOCKED' ? '🚧' : e.type === 'DECISION_REQUESTED' ? '🗳' : e.type === 'SLA_OVERDUE' ? '🔴'
      : e.type === 'AGENT_SILENT' ? '🔕' : e.type === 'DEPLOY_FAILED' ? '💥' : e.type === 'USAGE_WARNING' ? '💸' : '⛔';
    const link = e.type === 'TASK_DELIVERED' && e.task_id ? evidenceLinks.get(e.task_id) : '';
    lines.push(`• ${icon} ${eventLine(e, e.task_id ? titles.get(e.task_id) ?? null : null)}${link ? ` | ${link}` : ''}`);
    if (e.type === 'DECISION_REQUESTED') {
      const opts = parseJSON<Record<string, any>>(e.payload, {}).options;
      if (Array.isArray(opts)) for (const o of opts.slice(0, 6)) lines.push(`    ${String(o).slice(0, 200)}`);
    }
  }
  if (wakeClaude) {
    const brief = urgent.slice(0, 5).map((e) => eventLine(e, e.task_id ? titles.get(e.task_id) ?? null : null).split(' | ')[0]).join('; ');
    lines.push('', `Chuyển CEO: Hub báo ${urgent.length} việc gấp lúc ${vnStamp(now)}: ${brief}. Gọi ceo_digest rồi xử lý giúp.`);
  }

  const maxId = evs[evs.length - 1].id;
  await env.DB.prepare(
    `INSERT INTO jobs (name, run_key, ran_at) VALUES ('event_notify_cursor', 'last_id', ?)
     ON CONFLICT(name, run_key) DO UPDATE SET ran_at = excluded.ran_at`,
  ).bind(maxId).run();

  const text = lines.join('\n').slice(0, 4000);
  const sent = await notifyChannels(env, text);
  return { count: evs.length, wakeClaude, telegramMessageId: sent.telegramMessageId, whatsappSent: sent.whatsappSent, text };
}

async function runOnce(env: Env, name: string, key: string, now: number, fn: () => Promise<void>) {
  const r = await env.DB.prepare('INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES (?, ?, ?)').bind(name, key, now).run();
  if (r.meta.changes === 1) await fn();
}

export async function ensureWebhook(env: Env, now: number): Promise<{ changed: boolean; reason?: string }> {
  if (!env.TG_BOT_TOKEN) return { changed: false, reason: 'no_bot_token' };
  if (!env.TG_WEBHOOK_SECRET || !WEBHOOK_SECRET_RE.test(env.TG_WEBHOOK_SECRET)) return { changed: false, reason: 'no_webhook_secret' };
  if (!env.HUB_PUBLIC_URL) return { changed: false, reason: 'no_public_url' };
  const want = hubHookUrl(env);
  const info = await tgWebhookInfo(env);
  if (info.ok && (info as any).url === want) return { changed: false, reason: 'already_set' };
  const set = await tgRaw(env, 'setWebhook', {
    url: want, secret_token: env.TG_WEBHOOK_SECRET,
    allowed_updates: ['message', 'callback_query', 'message_reaction'],
    drop_pending_updates: true, max_connections: 1,
  });
  const prev = info.ok ? ((info as any).url ? 'other_url' : 'none_or_polling') : 'unknown';
  await env.DB.batch([ev(env, now, 'kernel', 'TG_WEBHOOK_SET', null, {
    auto: true, url: want, ok: set.ok, description: set.description ?? null, prev, pending_before: info.ok ? (info as any).pending_update_count : null,
  })]);
  return { changed: Boolean(set.ok) };
}

export async function runSweep(env: Env, now: number): Promise<{ alerts: string[]; eventReport: EventReportResult; decisionReminders: { count: number; reminded: string[]; telegramMessageIds: number[] } }> {
  const p = await loadPolicy(env);
  const alerts: string[] = [];

  // 0) v0.2.6: tự nối webhook bot về hub (chỉ khi policy bật, có đủ token + secret, và webhook đang trỏ chỗ khác).
  if (p.tg_webhook_autoset === true) {
    try { await ensureWebhook(env, now); } catch (e) {
      await env.DB.batch([ev(env, now, 'kernel', 'TG_WEBHOOK_ERROR', null, { where: 'autoset', error: String(e).slice(0, 200) })]);
    }
  }

  // 0b) v0.2.8: bot riêng của từng agent (secret TG_BOT_<AGENT>) → ghi danh tính và nối webhook.
  try { await ensureAgentBots(env, now); } catch (e) {
    await env.DB.batch([ev(env, now, 'kernel', 'TG_WEBHOOK_ERROR', null, { where: 'agent_bots', error: String(e).slice(0, 200) })]);
  }

  // 1) Lease hết hạn → trả về bảng (hoặc leo thang nếu đã bị thu hồi quá số lần)
  const { results: expired } = await env.DB.prepare(
    "SELECT * FROM tasks WHERE state = 'CLAIMED' AND lease_until IS NOT NULL AND lease_until < ?",
  ).bind(now).all<TaskRow>();
  for (const row of expired) {
    const t = toTask(row);
    if (!leaseExpired(t.row, now)) continue;
    const openDec = await env.DB.prepare("SELECT id FROM decisions WHERE task_id = ? AND status = 'open' LIMIT 1").bind(row.id).first<{ id: string }>();
    if (openDec) {
      // Đang chờ quyết định → không rơi về NEW mà chuyển BLOCKED và báo (L5 DRILL-01).
      const note = `Lease của ${row.owner_id ?? '?'} hết khi đang chờ quyết định ${openDec.id}`;
      const ok = await transition(env, t, ['CLAIMED'], { state: 'BLOCKED', owner_id: null, lease_until: null, block_code: 'dependency', block_note: note }, now);
      if (ok) {
        await env.DB.batch([
          ev(env, now, 'kernel', 'LEASE_EXPIRED', row.id, { owner: row.owner_id, reclaims: row.reclaims, escalated: false, blocked_on: openDec.id }),
          ev(env, now, 'kernel', 'TASK_BLOCKED', row.id, { code: 'dependency', note }),
        ]);
      }
      continue;
    }
    const reclaims = row.reclaims + 1;
    const escalate = reclaims > p.max_reclaims;
    const ok = await transition(env, t, ['CLAIMED'], escalate
      ? { state: 'ESCALATED', owner_id: null, lease_until: null, reclaims }
      : { state: 'NEW', owner_id: null, lease_until: null, reclaims }, now);
    if (!ok) continue;
    const stmts = [ev(env, now, 'kernel', 'LEASE_EXPIRED', row.id, { owner: row.owner_id, reclaims, escalated: escalate })];
    if (row.owner_id) stmts.push(...capScoreStmts(env, row.owner_id, t.required_caps, 'on_time', 0, false));
    await env.DB.batch(stmts);
    if (escalate) alerts.push(`⛔ ${row.id} bị thu hồi ${reclaims} lần → ESCALATED`);
  }

  // 1b) v0.2.12: giữ việc lâu không có tiến độ → thu hồi (heartbeat gia hạn lease nên bước 1 không bắt được).
  if (p.stale_progress_hours > 0) {
    const cutoff = now - p.stale_progress_hours * HOUR;
    // v0.2.18: lấy cả việc sắp tới mốc (trước 2 giờ) để nhắc chủ; inputs.wait_until (đặt qua task_progress) dời mốc tính.
    const warnMs = 2 * HOUR;
    const { results: near } = await env.DB.prepare(
      "SELECT * FROM tasks WHERE state = 'CLAIMED' AND COALESCE(last_progress_at, updated_at) < ?",
    ).bind(cutoff + warnMs).all<TaskRow>();
    const stale: TaskRow[] = [];
    for (const row of near) {
      const wait = Number(parseJSON<Record<string, unknown>>(row.inputs, {}).wait_until) || 0;
      const base = Math.max(row.last_progress_at ?? row.updated_at, wait);
      if (base < cutoff) { stale.push(row); continue; }
      if (base < cutoff + warnMs) {
        const warned = await env.DB.prepare("SELECT id FROM events WHERE task_id = ? AND type = 'STALE_WARNING' AND ts > ? LIMIT 1").bind(row.id, base).first();
        if (!warned) await env.DB.batch([ev(env, now, 'kernel', 'STALE_WARNING', row.id, { owner: row.owner_id, reclaim_at: base + p.stale_progress_hours * HOUR })]);
      }
    }
    for (const row of stale) {
      const openDec = await env.DB.prepare("SELECT id FROM decisions WHERE task_id = ? AND status = 'open' LIMIT 1").bind(row.id).first<{ id: string }>();
      if (openDec) continue;
      const t = toTask(row);
      const idleH = Math.round((now - Math.max(row.last_progress_at ?? row.updated_at, Number(parseJSON<Record<string, unknown>>(row.inputs, {}).wait_until) || 0)) / HOUR);
      const reclaims = row.reclaims + 1;
      const escalate = reclaims > p.max_reclaims;
      const note = `Hub thu hồi: ${row.owner_id ?? '?'} giữ ${idleH} giờ không có task_progress. Ai nhận lại thì báo tiến độ ít nhất mỗi ${p.stale_progress_hours} giờ.`;
      const ok = await transition(env, t, ['CLAIMED'], escalate
        ? { state: 'ESCALATED', owner_id: null, lease_until: null, reclaims, handoff_note: note }
        : { state: 'NEW', owner_id: null, lease_until: null, reclaims, handoff_note: note }, now);
      if (!ok) continue;
      await env.DB.batch([ev(env, now, 'kernel', 'STALE_RECLAIMED', row.id, { owner: row.owner_id, idle_hours: idleH, reclaims, escalated: escalate })]);
      if (escalate) alerts.push(`⛔ ${row.id} bị thu hồi ${reclaims} lần (giữ không tiến độ) → ESCALATED`);
    }
  }

  // 2) SLA: nhắc ở mốc giữa, báo đỏ khi quá hạn (mỗi task một lần)
  const { results: open } = await env.DB.prepare(
    "SELECT * FROM tasks WHERE state IN ('NEW','CLAIMED','QC_FAIL','BLOCKED') AND deliver_by IS NOT NULL",
  ).all<TaskRow>();
  for (const row of open) {
    const s = slaCheck(row, now, p.nudge_ratio);
    if (s === 'nudge') {
      await env.DB.batch([
        env.DB.prepare('UPDATE tasks SET nudged_at = ? WHERE id = ?').bind(now, row.id),
        ev(env, now, 'kernel', 'SLA_NUDGE', row.id, { owner: row.owner_id }),
      ]);
    } else if (s === 'overdue') {
      await env.DB.batch([
        env.DB.prepare('UPDATE tasks SET overdue_alerted = 1 WHERE id = ?').bind(row.id),
        ev(env, now, 'kernel', 'SLA_OVERDUE', row.id, { owner: row.owner_id, deliver_by: row.deliver_by }),
      ]);
    }
  }

  // 3) Agent hết quota tới giờ dùng lại → available
  await env.DB.prepare(
    "UPDATE agents SET availability = 'available', quota_resets_at = NULL WHERE availability = 'resting' AND quota_resets_at IS NOT NULL AND quota_resets_at <= ?",
  ).bind(now).run();

  // 4) Trend / lookalike hết hạn dùng → stale
  await env.DB.prepare("UPDATE knowledge SET status = 'stale' WHERE status IN ('draft','canonical') AND expires_at IS NOT NULL AND expires_at < ?")
    .bind(now).run();

  // 5) Việc hằng ngày theo giờ Việt Nam
  const today = vnDate(now);
  const hm = vnTime(now);
  // v0.2.20: thẻ 30 ngày không ai trích + ô vượt trần → LƯU TRỮ (stale), mỗi ngày một lần.
  await runOnce(env, 'kn_archive', today, now, async () => {
    const r = await archiveKnowledge(env, p, now);
    if (r.archived.length + r.capped.length) alerts.push(`🗄 Lưu trữ tri thức: ${r.archived.length} thẻ 30 ngày không trích, ${r.capped.length} thẻ vượt trần`);
  });
  if (hm >= p.coverage_time_vn) await runOnce(env, 'morning', today, now, () => morning(env, now, p, alerts));
  if (hm >= p.digest_time_vn) await runOnce(env, 'digest', today, now, async () => { await notify(env, await digestText(env, now)); });

  await detectSilentAgents(env, now, p);
  // v0.2.9: tự phục hồi — việc mồ côi có chủ, agent im lâu còn việc thì báo khẩn, kho fanpage 2 lần/ngày.
  try {
    const routed = await routeOrphans(env, p, now);
    if (routed.length) alerts.push(`🧭 Tự gán việc mồ côi: ${routed.join(', ')}`);
    await escalateSilent(env, p, now);
    // v0.2.13: thông báo quá hạn chưa xác nhận; tri thức chờ duyệt quá lâu → giao người khác duyệt (mỗi giờ một lần).
    alerts.push(...await sweepAnnouncements(env, p, now));
    await runOnce(env, 'kn_review', `${today} ${hm.slice(0, 2)}`, now, async () => { alerts.push(...await routeKnowledgeReview(env, p, now)); });
    for (const [slot, at] of [['am', p.coverage_time_vn], ['pm', '13:00']] as const) {
      if (hm >= at) await runOnce(env, `page_stock_${slot}`, today, now, async () => { alerts.push(...await checkPageStock(env, p, now, slot)); });
    }
  } catch (e) {
    await env.DB.batch([ev(env, now, 'kernel', 'SYSTEM_LOG', null, { level: 'error', line: `selfheal: ${String(e).slice(0, 200)}` })]);
  }
  await checkUsage(env, now);

  if (alerts.length) await notify(env, alerts.slice(0, 30).join('\n'));
  const eventReport = await reportRecentEvents(env, now);
  const decisionReminders = await remindPendingDecisions(env, now);
  return { alerts, eventReport, decisionReminders };
}

/** Chạm 70% (và 90%) giới hạn free tier trong ngày → một sự kiện USAGE_WARNING mỗi mốc/chỉ số/ngày. */
export async function checkUsage(env: Env, now: number): Promise<string[]> {
  const u = await usageOf(env, utcDate(now));
  const out: string[] = [];
  for (const k of ['requests', 'd1_rows_read', 'd1_rows_written'] as const) {
    for (const mark of [90, 70]) {
      if (u.pct[k] < mark) continue;
      const r = await env.DB.prepare("INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES ('usage_warn', ?, ?)").bind(`${utcDate(now)}:${k}:${mark}`, now).run();
      if (r.meta.changes === 1) {
        await env.DB.batch([ev(env, now, 'kernel', 'USAGE_WARNING', null, { metric: k, pct: u.pct[k], used: u[k], limit: u.limits[k], mark })]);
        out.push(k);
      }
      break;
    }
  }
  return out;
}

/** Agent đang 'available' mà im quá silent_alert_min phút → một sự kiện AGENT_SILENT cho mỗi lần im (không lặp lại). */
export async function detectSilentAgents(env: Env, now: number, p: Policy): Promise<string[]> {
  const limit = (p.silent_alert_min ?? 30) * MIN;
  const { results } = await env.DB.prepare(
    `SELECT id, last_heartbeat FROM agents WHERE status = 'active' AND availability = 'available' AND trust_tier NOT IN ('founder','system')
       AND last_heartbeat IS NOT NULL AND last_heartbeat < ? AND last_heartbeat > ?`,
  ).bind(now - limit, now - 12 * HOUR).all<{ id: string; last_heartbeat: number }>();
  const out: string[] = [];
  for (const a of results) {
    const r = await env.DB.prepare("INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES ('agent_silent', ?, ?)").bind(`${a.id}:${a.last_heartbeat}`, now).run();
    if (r.meta.changes !== 1) continue;
    await env.DB.batch([ev(env, now, 'kernel', 'AGENT_SILENT', null, { agent: a.id, last_heartbeat: a.last_heartbeat, silent_min: Math.round((now - a.last_heartbeat) / MIN) })]);
    out.push(a.id);
  }
  return out;
}

/** Nhắc xin lệnh trên Telegram nếu decision_request mở quá 30 phút chưa trả lời (mỗi quyết định nhắc 1 lần). */
export async function remindPendingDecisions(env: Env, now: number): Promise<{ count: number; reminded: string[]; telegramMessageIds: number[] }> {
  const cutoff = now - 30 * MIN;
  const { results } = await env.DB.prepare(
    `SELECT id, tier, question, options, recommendation, requested_by, created_at FROM decisions WHERE status = 'open' AND created_at <= ? ORDER BY created_at ASC LIMIT 10`,
  ).bind(cutoff).all<{ id: string; tier: string; question: string; options: string; recommendation: string | null; requested_by: string; created_at: number }>();

  const reminded: string[] = [];
  const telegramMessageIds: number[] = [];
  for (const d of results) {
    const already = await env.DB.prepare("SELECT ran_at FROM jobs WHERE name = 'decision_remind_30m' AND run_key = ?").bind(d.id).first<{ ran_at: number }>();
    if (already) continue;
    const waitedMin = Math.max(30, Math.round((now - d.created_at) / MIN));
    const text = [
      `⏰ XIN LỆNH BAN QUẢN TRỊ ACE (chờ ${waitedMin} phút chưa trả lời)`,
      `• Mã: ${d.id} (${d.tier}) · Người xin: ${d.requested_by} · Tạo lúc: ${vnStamp(d.created_at)}`,
      `• Nội dung: ${d.question}`,
      '',
      ...optionLines(normalizeOptions(parseJSON(d.options, [])), parseRecommendation(d.recommendation).key),
      '',
      `👉 Bấm chữ cái để chọn.`,
    ].join('\n');
    const rec = parseRecommendation(d.recommendation).key;
    const opts = normalizeOptions(parseJSON(d.options, []));
    const msgId = await notifyDecisionBot(env, text, opts.length >= 2 ? optionKeyboard(d.id, opts, rec) : undefined);
    await env.DB.batch([
      env.DB.prepare("INSERT OR REPLACE INTO jobs (name, run_key, ran_at) VALUES ('decision_remind_30m', ?, ?)").bind(d.id, now),
      ev(env, now, 'kernel', 'DECISION_REMINDED_30M', null, { decision_id: d.id, waited_min: waitedMin, telegram_message_id: msgId }),
    ]);
    reminded.push(d.id);
    if (msgId != null) telegramMessageIds.push(msgId);
  }
  return { count: reminded.length, reminded, telegramMessageIds };
}

async function morning(env: Env, now: number, p: Policy, alerts: string[]) {
  // a) Hệ số phủ năng lực: thiếu người ở năng lực nào?
  const agents = (await loadAgentViews(env)).filter((a) => a.availability !== 'offline');
  const { results: open } = await env.DB.prepare("SELECT required_caps FROM tasks WHERE state IN ('NEW','CLAIMED','QC_FAIL')").all<{ required_caps: string }>();
  const demand: Record<string, number> = {};
  for (const r of open) for (const c of parseJSON<string[]>(r.required_caps, [])) demand[c] = (demand[c] ?? 0) + 1;
  const supply: Record<string, number> = {};
  for (const a of agents) for (const c of Object.keys(a.caps)) supply[c] = (supply[c] ?? 0) + a.max_concurrent;
  const cov = coverage(demand, supply);
  const gaps = Object.entries(cov).filter(([, r]) => r < 0.8);
  await env.DB.batch([ev(env, now, 'kernel', gaps.length ? 'COVERAGE_GAP' : 'COVERAGE_OK', null, { demand, supply, coverage: cov })]);
  if (gaps.length) alerts.push(`👥 Thiếu năng lực: ${gaps.map(([c, r]) => `${c} (phủ ${r})`).join(', ')} — đề xuất mời thêm agent có năng lực này.`);

  // b) Thăng / hạ hạng theo điểm thật
  const { results: rows } = await env.DB.prepare(
    `SELECT a.id, a.trust_tier, COALESCE(SUM(c.tasks_done),0) AS done, COALESCE(AVG(c.quality),0) AS q, COALESCE(AVG(c.on_time),0) AS ot,
            (SELECT COUNT(*) FROM events e WHERE e.actor = a.id AND e.type = 'INCIDENT' AND e.ts >= ?) AS incidents
     FROM agents a LEFT JOIN agent_capabilities c ON c.agent_id = a.id
     WHERE a.status = 'active' AND a.trust_tier IN ('probation','member','trusted') GROUP BY a.id`,
  ).bind(now - 30 * DAY).all<{ id: string; trust_tier: Trust; done: number; q: number; ot: number; incidents: number }>();
  for (const r of rows) {
    const next = nextTrust(r.trust_tier, { tasks_done: r.done, quality: r.q, on_time: r.ot, incidents: r.incidents }, p);
    if (next !== r.trust_tier) {
      await env.DB.batch([
        env.DB.prepare('UPDATE agents SET trust_tier = ? WHERE id = ?').bind(next, r.id),
        ev(env, now, 'kernel', 'TRUST_CHANGED', null, { agent: r.id, from: r.trust_tier, to: next, stats: r }),
      ]);
      alerts.push(`🎖 ${r.id}: ${r.trust_tier} → ${next}`);
    }
  }

  // c) Radar cùng ngách: mỗi ngách có watchlist → một task quét/ngày
  const { results: niches } = await env.DB.prepare(
    'SELECT domain, niche, GROUP_CONCAT(url, \' \') AS urls FROM watchlist WHERE active = 1 GROUP BY domain, niche',
  ).all<{ domain: string; niche: string; urls: string }>();
  for (const n of niches) {
    await runOnce(env, `radar:${n.domain}:${n.niche}`, vnDate(now), now, async () => {
      await createTask(env, {
        id: `RADAR-${n.niche}-${vnDate(now).replace(/-/g, '')}`,
        type: 'radar.scan',
        title: `Radar ngách ${n.niche} (${n.domain})`,
        project: n.domain,
        exec_tier: 'script',
        model_lane: 'volume',
        required_caps: ['radar.scan'],
        inputs: {
          domain: n.domain, niche: n.niche, pages: n.urls.split(' '),
          instructions: 'Chỉ xem công khai hoặc Ad Library, không cào hàng loạt. Rút mẫu hook/format/giờ đăng/độ tương tác, nộp knowledge kind=lookalike hoặc trend bằng lời của mình, không chép nguyên văn hay tải lại ảnh.',
        },
        evidence_required: ['knowledge'],
        deliver_by: now + 12 * HOUR,
      }, 'kernel', now);
    });
  }
}
