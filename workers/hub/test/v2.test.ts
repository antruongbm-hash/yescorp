// Test đợt 01/12: định danh token, order của Muse, assignee thật, ceo_digest, báo khẩn Telegram.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import { runSweep } from '../src/cron';
import type { Env } from '../src/env';
import { makeDb } from './d1-shim';

const sent: { url: string; body: any }[] = [];
globalThis.fetch = (async (url: string, init?: RequestInit) => {
  sent.push({ url: String(url), body: JSON.parse(String(init?.body ?? '{}')) });
  return new Response(JSON.stringify({ ok: true, result: { message_id: 7 } }));
}) as typeof fetch;

const { db, D1 } = makeDb();
const env: Env = {
  DB: D1, TG_CHAT_ID: '-100group', TG_ALERT_CHAT_ID: '999founder', FOUNDER_TG_USER_ID: '999', TG_BOT_TOKEN: 'x',
  TG_WEBHOOK_SECRET: 'whsec', READ_KEY: 'rk', ADMIN_TOKEN: 'admin-secret', DRIVE_ROOT: 'AI-CORP',
};
const tokens: Record<string, string> = {};
const OPTS = ['Làm — chạy tiếp ngay', 'Chưa làm — giữ nguyên, hỏi lại sau'];
const H = 'http://hub.local';
async function call(path: string, init: RequestInit & { token?: string } = {}) {
  const headers = new Headers(init.headers);
  if (init.token) headers.set('authorization', `Bearer ${init.token}`);
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  return worker.fetch(new Request(H + path, { ...init, headers }), env);
}
let rpc = 0;
async function rawTool(token: string, name: string, args: Record<string, unknown> = {}, headers: Record<string, string> = {}) {
  const res = await call('/mcp', { method: 'POST', token, headers, body: JSON.stringify({ jsonrpc: '2.0', id: ++rpc, method: 'tools/call', params: { name, arguments: args } }) });
  return res;
}
async function tool(agent: string, name: string, args: Record<string, unknown> = {}) {
  const j = (await (await rawTool(tokens[agent], name, args)).json()) as any;
  const text = j.result.content[0].text as string;
  const payload = JSON.parse(text);
  return { error: j.result.isError ? payload : null, data: j.result.isError ? null : payload, text };
}
async function ok(agent: string, name: string, args: Record<string, unknown> = {}) {
  const r = await tool(agent, name, args);
  assert.equal(r.error, null, `${agent}.${name} lỗi: ${JSON.stringify(r.error)}`);
  return r.data;
}
const lastEvent = (type: string) => db.prepare('SELECT actor, task_id, payload FROM events WHERE type = ? ORDER BY id DESC LIMIT 1').get(type) as any;

before(async () => {
  for (const a of ['claude', 'muse', 'chatgpt']) {
    const r = await call(`/api/admin/agents/${a}/token`, { method: 'POST', token: 'admin-secret' });
    tokens[a] = ((await r.json()) as any).token;
  }
  // Antigravity nhận token PHỤ có nhãn (không thu hồi token khác).
  const r = await call('/api/admin/agents/antigravity/tokens', { method: 'POST', token: 'admin-secret', body: JSON.stringify({ label: 'ide-pc-huynh' }) });
  const j = (await r.json()) as any;
  assert.equal(j.agent_id, 'antigravity');
  tokens.antigravity = j.token;
});

test('L2 định danh: mỗi token ra đúng agent, sự kiện ghi actor đúng, dùng chung token bị chặn', async () => {
  const me = await ok('antigravity', 'whoami');
  assert.equal(me.agent_id, 'antigravity');
  assert.equal(me.token_label, 'ide-pc-huynh');
  assert.equal((await ok('claude', 'whoami')).agent_id, 'claude');

  const { task_id } = await ok('claude', 'task_create', { type: 'engineering', title: 'Thử định danh', required_caps: ['engineering'], assignee: 'antigravity' });
  await ok('antigravity', 'task_claim', { task_id });
  await ok('antigravity', 'task_progress', { task_id, note: 'đang làm' });
  await ok('antigravity', 'task_deliver', { task_id, evidence: [{ kind: 'url', ref: 'https://example.com/pr/1' }] });
  const actors = db.prepare("SELECT type, actor FROM events WHERE task_id = ? AND type IN ('TASK_CLAIMED','TASK_PROGRESS','TASK_DELIVERED')").all(task_id) as any[];
  assert.equal(actors.length, 3);
  assert.ok(actors.every((e) => e.actor === 'antigravity'), JSON.stringify(actors));

  // Antigravity cầm nhầm token của Claude mà tự khai X-Agent-Id → bị chặn và ghi IDENTITY_MISMATCH
  const res = await rawTool(tokens.claude, 'whoami', {}, { 'x-agent-id': 'antigravity' });
  assert.equal(res.status, 403);
  assert.equal(lastEvent('IDENTITY_MISMATCH').actor, 'claude');

  // Thu hồi token phụ → mất quyền ngay
  await call('/api/admin/agents/antigravity/tokens/revoke', { method: 'POST', token: 'admin-secret', body: JSON.stringify({ label: 'ide-pc-huynh' }) });
  assert.equal((await rawTool(tokens.antigravity, 'whoami')).status, 401);
  const again = await call('/api/admin/agents/antigravity/tokens', { method: 'POST', token: 'admin-secret', body: JSON.stringify({ label: 'ide-pc-huynh-2' }) });
  tokens.antigravity = ((await again.json()) as any).token;
  assert.equal((await ok('antigravity', 'whoami')).agent_id, 'antigravity');
});

test('Muse lên content order giao Antigravity; ngoài phạm vi order thì bị chặn', async () => {
  const o = await ok('muse', 'task_create', {
    type: 'content.order', title: 'Order 3 ảnh Tú Anh La Cà quán vỉa hè', assignee: 'antigravity', required_caps: ['produce.image'],
    inputs: { brief: 'xem sheet' }, deliver_by: new Date(Date.now() + 6 * 3600_000).toISOString(),
  });
  assert.equal(o.assignee, 'antigravity');
  assert.equal(o.created_via, 'order.content');
  assert.ok((await ok('antigravity', 'task_list_eligible')).tasks.some((t: any) => t.id === o.task_id && t.assignee === 'antigravity'));

  const noAssignee = await tool('muse', 'task_create', { type: 'content.order', title: 'Thiếu người nhận' });
  assert.equal(noAssignee.error?.error, 'forbidden');
  const toClaude = await tool('muse', 'task_create', { type: 'produce.image', title: 'Giao nhầm', assignee: 'claude' });
  assert.equal(toClaude.error?.error, 'forbidden');
  const wrongType = await tool('muse', 'task_create', { type: 'engineering', title: 'Không phải order', assignee: 'antigravity' });
  assert.equal(wrongType.error?.error, 'forbidden');
  // ChatGPT không có order.content
  const gpt = await tool('chatgpt', 'task_create', { type: 'content.order', title: 'x', assignee: 'antigravity' });
  assert.equal(gpt.error?.error, 'forbidden');
  // Muse không có agent_invite (không cấp cả coordinate)
  assert.equal((await tool('muse', 'agent_invite', { id: 'x-bot', name: 'x', vendor: 'v', runtime: 'r' })).error?.error, 'forbidden');
});

test('L1: Muse tạo task con cho task mình được giao', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'plan.social', title: 'Plan tuần PULSE', assignee: 'muse' });
  await ok('muse', 'task_claim', { task_id });
  const sub = await ok('muse', 'task_create', { type: 'engineering', title: 'Task con cho Antigravity', parent_id: task_id, assignee: 'antigravity' });
  assert.equal(sub.created_via, 'subtask_of_own');
});

test('assignee thật: chỉ đúng agent thấy và nhận được; task_assign đổi người nhận', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'engineering', title: 'Việc của Antigravity', assignee: 'antigravity' });
  assert.equal((await ok('claude', 'task_list_eligible')).tasks.some((t: any) => t.id === task_id), false);
  assert.equal((await ok('antigravity', 'task_list_eligible')).tasks.some((t: any) => t.id === task_id), true);
  const c = await tool('claude', 'task_claim', { task_id });
  assert.equal(c.error?.error, 'not_eligible');
  assert.match(c.error.message, /assigned_to:antigravity/);
  // assignee cũ trong inputs vẫn được tôn trọng
  const legacy = await ok('claude', 'task_create', { type: 'engineering', title: 'Kiểu cũ', inputs: { assignee: 'antigravity' } });
  assert.equal((await ok('claude', 'task_list_eligible')).tasks.some((t: any) => t.id === legacy.task_id), false);
  // Đổi người nhận
  await ok('claude', 'task_assign', { task_id, assignee: 'claude', note: 'Antigravity nghẽn' });
  assert.equal((await ok('claude', 'task_list_eligible')).tasks.some((t: any) => t.id === task_id), true);
  assert.equal(lastEvent('TASK_ASSIGNED').actor, 'claude');
  // assignee không tồn tại → lỗi kèm danh sách hợp lệ
  const bad = await tool('claude', 'task_create', { type: 'x', title: 'y', assignee: 'gemini' });
  assert.match(bad.error.message, /Hợp lệ: .*antigravity/);
});

test('L3: lỗi năng lực trả kèm danh mục hợp lệ; tool catalog', async () => {
  const r = await tool('claude', 'task_create', { type: 'x', title: 'y', required_caps: ['khong-co'] });
  assert.match(r.error.message, /khong-co.*Danh mục hợp lệ: .*coordinate/);
  const cat = await ok('muse', 'catalog');
  assert.ok(cat.capabilities.some((c: any) => c.id === 'order.content'));
});

test('ceo_digest: lần 2 liên tiếp trả {changes:0}; dữ liệu nhiều vẫn dưới 1.500 ký tự; chỉ CEO gọi được', async () => {
  assert.equal((await tool('muse', 'ceo_digest')).error?.error, 'forbidden');
  for (let i = 0; i < 40; i++) {
    const { task_id } = await ok('claude', 'task_create', { type: 'engineering', title: `Việc dài số ${i} ${'rất dài '.repeat(20)}`, assignee: 'antigravity' });
    await ok('antigravity', 'task_claim', { task_id });
    if (i % 2) await ok('antigravity', 'task_deliver', { task_id, evidence: [{ kind: 'url', ref: 'https://x.y/' + i }] });
    else await ok('antigravity', 'task_block', { task_id, code: 'dependency', note: 'chờ ' + 'thông tin '.repeat(15) });
  }
  await ok('muse', 'decision_request', { category: 'first_publish', question: 'Duyệt concept page mới?', options: OPTS, recommended: 'A' });
  await ok('antigravity', 'system_log', { line: 'deploy aicorp-hub v0.2.0 ok' });
  const d1 = await tool('claude', 'ceo_digest');
  assert.equal(d1.error, null);
  assert.ok(d1.data.changes > 0);
  assert.ok(d1.text.length < 1500, `digest dài ${d1.text.length}`);
  assert.match(d1.data.items[0], /^DECISION DEC-/, 'decision lên đầu');
  assert.ok(d1.data.more > 0);
  const d2 = await tool('claude', 'ceo_digest');
  assert.deepEqual({ ...d2.data, flow: undefined }, { changes: 0, since: d2.data.since, flow: undefined });
  assert.ok(Array.isArray(d2.data.flow) && /24h: tạo/.test(d2.data.flow[0]), 'v0.2.3: luôn có dòng sức khoẻ dòng việc');
  // Có việc mới → chỉ trả đúng việc mới
  await ok('muse', 'decision_request', { category: 'first_publish', question: 'Câu hỏi mới', options: OPTS, recommended: 'A' });
  const d3 = await ok('claude', 'ceo_digest');
  assert.equal(d3.changes, 1);
  assert.equal(d3.items.length, 1);
  // system_log chặn secret
  assert.equal((await tool('antigravity', 'system_log', { line: 'token=123456789:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' })).error?.error, 'secret_detected');
});

test('Báo khẩn: decision_request → Founder nhận Telegram ở lượt cron kế tiếp (≤5 phút), có dòng Chuyển CEO, không trùng', async () => {
  await runSweep(env, Date.now()); // xả sự kiện cũ
  sent.length = 0;
  await ok('muse', 'decision_request', { category: 'first_publish', question: 'Duyệt mở page Ngọc Diệp?', options: OPTS, recommended: 'A' });
  sent.length = 0; // bỏ thẻ duyệt gửi ngay lúc tạo
  const r = await runSweep(env, Date.now() + 60_000);
  assert.equal(r.eventReport.wakeClaude, true);
  const msgs = sent.filter((s) => s.url.endsWith('/sendMessage') && /VIỆC GẤP/.test(s.body.text));
  assert.equal(msgs.length, 1);
  assert.equal(msgs[0].body.chat_id, '999founder');
  assert.match(msgs[0].body.text, /DECISION DEC-/);
  assert.match(msgs[0].body.text, /Chuyển CEO: /);
  assert.ok(msgs[0].url.includes('/botx/'), 'dùng bot sự kiện TG_BOT_TOKEN');
  sent.length = 0;
  await runSweep(env, Date.now() + 2 * 60_000);
  assert.equal(sent.filter((s) => /VIỆC GẤP/.test(s.body.text ?? '')).length, 0, 'không gửi lặp');
  assert.equal(sent.filter((s) => s.url.includes('setWebhook')).length, 0, 'không đụng webhook');
});

test('Báo khẩn: agent im > 30 phút (một lần mỗi đợt im) và deploy lỗi', async () => {
  const now = Date.now();
  await runSweep(env, now);
  db.prepare("UPDATE agents SET last_heartbeat = ?, availability = 'available' WHERE id = 'chatgpt'").run(now - 45 * 60_000);
  sent.length = 0;
  await call('/api/admin/deploy_report', { method: 'POST', token: 'admin-secret', body: JSON.stringify({ status: 'failed', target: 'aicorp-hub', note: 'wrangler deploy exit 1' }) });
  const r = await runSweep(env, now + 60_000);
  assert.match(r.eventReport.text ?? '', /SILENT chatgpt/);
  assert.match(r.eventReport.text ?? '', /DEPLOY_FAIL aicorp-hub/);
  const r2 = await runSweep(env, now + 6 * 60_000);
  assert.equal((r2.eventReport.text ?? '').includes('SILENT chatgpt'), false);
  // heartbeat lại rồi im tiếp → báo đợt mới
  db.prepare("UPDATE agents SET last_heartbeat = ? WHERE id = 'chatgpt'").run(now - 31 * 60_000);
  const r3 = await runSweep(env, now + 7 * 60_000);
  assert.match(r3.eventReport.text ?? '', /SILENT chatgpt/);
});

test('L5: lease hết khi task có decision đang mở → BLOCKED và báo, không rơi về NEW', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'engineering', title: 'DRILL chờ duyệt', assignee: 'muse' });
  await ok('muse', 'task_claim', { task_id });
  await ok('muse', 'decision_request', { category: 'first_publish', question: 'Chọn A hay B?', options: OPTS, recommended: 'A', task_id });
  await runSweep(env, Date.now());
  const r = await runSweep(env, Date.now() + 91 * 60_000);
  const st = db.prepare('SELECT state, block_note FROM tasks WHERE id = ?').get(task_id) as any;
  assert.equal(st.state, 'BLOCKED');
  assert.match(st.block_note, /DEC-/);
  assert.match(r.eventReport.text ?? '', new RegExp(`BLOCKED ${task_id}`));
});

test('assignee cũ ghi sai (không phải agent) thì không làm kẹt task', async () => {
  const now = Date.now();
  db.prepare(`INSERT INTO tasks (id, type, title, state, inputs, sla_start, created_by, created_at, updated_at)
    VALUES ('LEGACY-1', 'coordinate', 'Task cũ ghi tên người', 'NEW', ?, ?, 'claude', ?, ?)`).run(JSON.stringify({ assignee: 'Huynh Đài' }), now, now, now);
  assert.equal((await ok('claude', 'task_list_eligible', { limit: 50 })).tasks.some((t: any) => t.id === 'LEGACY-1'), true);
  await ok('claude', 'task_claim', { task_id: 'LEGACY-1' });
});

test('Đo free tier: đếm request + dòng D1, daily_stats trả mức dùng, chạm 70% thì báo khẩn một lần', async () => {
  const today = new Date().toISOString().slice(0, 10);
  const before = db.prepare('SELECT requests, rows_read, rows_written FROM usage_daily WHERE date = ?').get(today) as any;
  await ok('claude', 'whoami');
  const after = db.prepare('SELECT requests, rows_read, rows_written FROM usage_daily WHERE date = ?').get(today) as any;
  assert.equal(after.requests, before.requests + 1);
  assert.ok(after.rows_read > before.rows_read);
  const st = await ok('claude', 'daily_stats', { date: today });
  assert.ok(st.cloudflare_usage.requests > 0);
  assert.equal(st.cloudflare_usage.limits.requests, 100000);

  await runSweep(env, Date.now());
  db.prepare('UPDATE usage_daily SET rows_written = 72000 WHERE date = ?').run(today);
  const r = await runSweep(env, Date.now());
  assert.match(r.eventReport.text ?? '', /USAGE d1_rows_written 7\d(\.\d)?% free tier/);
  const r2 = await runSweep(env, Date.now());
  assert.equal((r2.eventReport.text ?? '').includes('USAGE d1_rows_written'), false, 'không báo lặp');
});
