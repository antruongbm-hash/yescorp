// v0.2.3: gỡ tắc dòng việc (gán theo tiêu đề, chống trùng, trần backlog, lease theo heartbeat, huỷ/đưa lại task) + Telegram an toàn hơn.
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
  TG_WEBHOOK_SECRET: 'whsec-long-enough-1234', HUB_PUBLIC_URL: 'https://aicorp-hub.example.dev', READ_KEY: 'rk', ADMIN_TOKEN: 'admin-secret', DRIVE_ROOT: 'AI-CORP',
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
const st = (id: string) => db.prepare('SELECT state, owner_id, inputs, lease_until FROM tasks WHERE id = ?').get(id) as any;
let upd = 1;
const hook = (update: Record<string, unknown>) =>
  call('/telegram/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'whsec-long-enough-1234' }, body: JSON.stringify({ update_id: ++upd, ...update }) });

before(async () => {
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await call(`/api/admin/agents/${a}/token`, { method: 'POST', token: 'admin-secret' });
    tokens[a] = ((await r.json()) as any).token;
  }
});

test('Gán người nhận theo tiêu đề: [Muse], [CEO → FORGE], [DRILL · Muse]; assignee ghi rõ luôn thắng; persona tieude → muse', async () => {
  const a = await ok('claude', 'task_create', { type: 'coordinate', title: '[Muse] Rà 17 task treo' });
  assert.equal(a.assignee, 'muse');
  const b = await ok('claude', 'task_create', { type: 'coordinate', title: '[CEO → FORGE] Token riêng cho Antigravity' });
  assert.equal(b.assignee, 'antigravity');
  const c = await ok('claude', 'task_create', { type: 'coordinate', title: '[DRILL-01 · Muse] Diễn tập ghế Head' });
  assert.equal(c.assignee, 'muse');
  const d = await ok('claude', 'task_create', { type: 'coordinate', title: '[Ai Đó] Việc lạ' });
  assert.equal(d.assignee, null);
  const e = await ok('claude', 'task_create', { type: 'coordinate', title: '[Muse] Nhưng giao Claude', assignee: 'claude' });
  assert.equal(e.assignee, 'claude');
  const f = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc của Tiểu Đệ', assignee: 'tieude' });
  assert.equal(f.assignee, 'muse');
  // claude không còn thấy việc [Muse] trong danh sách của mình
  const mineList = (await ok('claude', 'task_list_eligible', { limit: 50 })).tasks.map((t: any) => t.id);
  assert.equal(mineList.includes(a.task_id), false);
  // muse thấy việc giao đích danh lên đầu
  const museList = (await ok('muse', 'task_list_eligible', { limit: 50 })).tasks;
  assert.equal(museList[0].assignee, 'muse');
});

test('Chống trùng: cùng nội dung + cùng người nhận trả lại task cũ; force=true mới tạo mới', async () => {
  const a = await ok('claude', 'task_create', { type: 'coordinate', title: 'Tiểu Đệ duyệt 7 thẻ tri thức tâm lý đám đông', assignee: 'muse' });
  const b = await ok('claude', 'task_create', { type: 'coordinate', title: '[Muse] Tiểu Đệ duyệt 7 thẻ tri thức tâm lý đám đông!', assignee: 'muse' });
  assert.equal(b.duplicate_of, a.task_id);
  assert.equal(b.created, false);
  const c = await ok('claude', 'task_create', { type: 'coordinate', title: 'Tiểu Đệ duyệt 7 thẻ tri thức tâm lý đám đông', assignee: 'muse', force: true });
  assert.notEqual(c.task_id, a.task_id);
});

test('Trần backlog: quá 12 việc NEW chờ một agent thì task_create từ chối (trừ force)', async () => {
  const n = (db.prepare("SELECT COUNT(*) AS n FROM tasks WHERE state = 'NEW' AND json_extract(inputs, '$.assignee') = 'antigravity'").get() as any).n;
  for (let i = n; i < 12; i++) await ok('claude', 'task_create', { type: 'coordinate', title: `Việc build số ${i}`, assignee: 'antigravity' });
  const over = await tool('claude', 'task_create', { type: 'coordinate', title: 'Việc thứ 13', assignee: 'antigravity' });
  assert.equal(over.error?.error ?? over.error?.code, 'limit');
  await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc thứ 13 ép', assignee: 'antigravity', force: true });
});

test('Heartbeat: gia hạn lease việc đang giữ + báo việc đang chờ mình (assigned_new, next_action)', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc heartbeat giữ lease', assignee: 'muse' });
  await ok('muse', 'task_claim', { task_id });
  db.prepare('UPDATE tasks SET lease_until = ? WHERE id = ?').run(Date.now() - 1000, task_id);
  const hb = await ok('muse', 'agent_heartbeat', { note: 'còn sống' });
  assert.ok(st(task_id).lease_until > Date.now() + 80 * 60_000, 'heartbeat gia hạn lease');
  assert.ok(hb.assigned_new.length > 0, 'có danh sách việc đang chờ');
  assert.match(hb.next_action, /task_claim|Làm tiếp|Nộp/);
  await runSweep(env, Date.now());
  assert.equal(st(task_id).state, 'CLAIMED');
});

test('Nộp muộn: lease vừa hết, chưa ai nhận lại → chủ cũ vẫn nộp được; người khác đã nhận thì không', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc nộp muộn', assignee: 'muse' });
  await ok('muse', 'task_claim', { task_id });
  await runSweep(env, Date.now() + 91 * 60_000);
  assert.equal(st(task_id).state, 'NEW');
  const d = await ok('muse', 'task_deliver', { task_id, evidence: [{ kind: 'url', ref: 'https://x/1' }] });
  assert.equal(d.state, 'DONE');
  assert.ok(lastEvent('TASK_RECLAIMED_ON_DELIVER'));
  const t2 = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc nộp muộn 2' });
  await ok('muse', 'task_claim', { task_id: t2.task_id });
  await runSweep(env, Date.now() + 91 * 60_000);
  // v0.2.17: router không còn tự giao việc mồ côi cho ghế CEO → bỏ người nhận tự động để claude nhận lại được.
  db.prepare("UPDATE tasks SET inputs = json_remove(inputs, '$.assignee') WHERE id = ?").run(t2.task_id);
  await ok('claude', 'task_claim', { task_id: t2.task_id });
  const late = await tool('muse', 'task_deliver', { task_id: t2.task_id, evidence: [{ kind: 'url', ref: 'https://x/2' }] });
  assert.ok(late.error);
});

test('task_cancel gộp task trùng; task_requeue đưa task BLOCKED về bảng và đổi người nhận', async () => {
  const keep = await ok('claude', 'task_create', { type: 'coordinate', title: 'Trang Mission Control', assignee: 'antigravity', force: true });
  const old = await ok('claude', 'task_create', { type: 'coordinate', title: 'Dash thời gian thực cũ', assignee: 'antigravity', force: true });
  const c = await ok('claude', 'task_cancel', { task_id: old.task_id, reason: 'gộp vào Mission Control', superseded_by: keep.task_id });
  assert.equal(c.state, 'CANCELLED');
  assert.equal(st(old.task_id).state, 'CANCELLED');
  assert.ok(lastEvent('TASK_SUPERSEDED'));
  const denied = await tool('muse', 'task_cancel', { task_id: keep.task_id, reason: 'x' });
  assert.ok(denied.error, 'muse không có coordinate');

  const b = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc bị chặn', assignee: 'claude' });
  await ok('claude', 'task_block', { task_id: b.task_id, code: 'dependency', note: 'chờ L1' });
  const r = await ok('claude', 'task_requeue', { task_id: b.task_id, note: 'L1 đã sửa, làm tiếp', assignee: 'muse' });
  assert.equal(r.state, 'NEW');
  assert.equal(r.assignee, 'muse');
});

test('ceo_digest có dòng sức khoẻ dòng việc theo agent', async () => {
  const d = await ok('claude', 'ceo_digest');
  assert.ok(Array.isArray(d.flow));
  assert.match(d.flow[0], /24h: tạo \d+ · xong \d+/);
  assert.ok(d.flow.some((l: string) => /^muse: giữ \d+ · chờ \d+/.test(l)));
  assert.ok(JSON.stringify(d, null, 2).length <= 1500);
});

test('Telegram: chưa đặt Founder id → bấm nút được trả lời rõ + ghi sự kiện; nút lạ vẫn được trả lời', async () => {
  const noFounder = { ...env, FOUNDER_TG_USER_ID: '' };
  sent.length = 0;
  await worker.fetch(new Request('http://hub.local/telegram/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': 'whsec-long-enough-1234' },
    body: JSON.stringify({ update_id: 1, callback_query: { id: 'q1', from: { id: 5 }, data: 'd:DEC-1:o:A', message: { message_id: 1, chat: { id: '-100group' }, text: 't' } } }) }), noFounder);
  const ans = sent.find((s) => s.url.endsWith('/answerCallbackQuery'));
  assert.match(ans!.body.text, /FOUNDER_TG_USER_ID/);
  assert.ok(lastEvent('TG_NOT_FOUNDER'));
  sent.length = 0;
  await hook({ callback_query: { id: 'q2', from: { id: 999 }, data: 'zz:old', message: { message_id: 2, chat: { id: '-100group' }, text: 't' } } });
  assert.ok(sent.some((s) => s.url.endsWith('/answerCallbackQuery')), 'nút lạ không treo vòng xoay');
});

test('Telegram: lỗi bên trong không trả 500 (tránh Telegram gửi lại mãi); trả lời ô góp ý trùng chỉ xử lý 1 lần', async () => {
  const broken = { ...env, DB: new Proxy(env.DB, { get(t, k) { if (k === 'prepare') return (sql: string) => { if (/FROM decisions/.test(sql)) throw new Error('d1 down'); return (t as any).prepare(sql); }; return (t as any)[k]; } }) } as Env;
  const res = await worker.fetch(new Request('http://hub.local/telegram/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': 'whsec-long-enough-1234' },
    body: JSON.stringify({ update_id: 3, callback_query: { id: 'q3', from: { id: 999 }, data: 'd:DEC-X:changes', message: { message_id: 3, chat: { id: '-100group' }, text: 't' } } }) }), broken);
  assert.equal(res.status, 200);

  db.prepare("INSERT INTO tg_pending (chat_id, message_id, kind, ref, created_at) VALUES ('-100group', 4242, 'decision_changes', 'DEC-NONE', ?)").run(Date.now());
  sent.length = 0;
  const reply = { message: { message_id: 5000, from: { id: 999 }, chat: { id: '-100group' }, text: 'ý khác', reply_to_message: { message_id: 4242 } } };
  await hook(reply);
  await hook(reply);
  assert.equal(sent.filter((s) => s.url.endsWith('/sendMessage')).length, 1, 'chỉ 1 lần trả lời');
});

test('set-webhook trỏ về HUB_PUBLIC_URL (không theo host gọi vào), bỏ update cũ, 1 kết nối; tg_selfcheck không lộ secret', async () => {
  sent.length = 0;
  const r = await worker.fetch(new Request('http://rapid-butterfly.local/api/admin/tg/set-webhook', { method: 'POST', headers: { authorization: 'Bearer admin-secret', 'content-type': 'application/json' }, body: '{}' }), env);
  assert.equal(r.status, 200);
  const set = sent.find((s) => s.url.endsWith('/setWebhook'))!;
  assert.equal(set.body.url, 'https://aicorp-hub.example.dev/telegram/webhook');
  assert.equal(set.body.drop_pending_updates, true);
  assert.equal(set.body.max_connections, 1);
  const sc = await ok('claude', 'tg_selfcheck');
  const text = JSON.stringify(sc);
  assert.equal(text.includes('whsec-long-enough-1234'), false);
  assert.equal(text.includes('admin-secret'), false);
  assert.equal(sc.secrets.TG_WEBHOOK_SECRET_valid, true);
  assert.equal(sc.founder_id_set, true);
  const sc2 = await ok('claude', 'tg_selfcheck');
  assert.ok(Array.isArray(sc2.problems));
});

test('Sửa lại ảnh: tới vòng thứ 6 thì gửi thẻ quyết định thay vì giao sửa tiếp (trần 5 vòng)', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'produce.image', title: 'Ảnh thử trần sửa', assignee: 'antigravity', force: true });
  db.prepare("UPDATE tasks SET inputs = json_set(inputs, '$.revise_round', 5, '$.root_asset', 'AST-root') WHERE id = ?").run(task_id);
  db.prepare("INSERT INTO assets (id, task_id, sha256, created_by, kind, uri, qc, created_at) VALUES ('AST-r6', ?, 'sha-r6', 'antigravity', 'output', 'drive:x', '{}', ?)").run(task_id, Date.now());
  const { founderAssetVerdict } = await import('../src/review');
  const r = await founderAssetVerdict(env, 'AST-r6', 'fix', Date.now(), 'mặt chưa giống');
  assert.match(r.reason ?? '', /quá 5 vòng/);
  assert.equal(r.task_id, undefined);
  assert.ok(lastEvent('DECISION_REQUESTED'));
});
