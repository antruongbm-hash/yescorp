// Thẻ quyết định A/B/C và duyệt ảnh Duyệt/Bỏ/Sửa lại qua Telegram (Huynh 01/12 20:36).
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
  TG_WEBHOOK_SECRET: 'whsec-long-enough-1234', READ_KEY: 'rk', ADMIN_TOKEN: 'admin-secret', DRIVE_ROOT: 'AI-CORP',
};
const tokens: Record<string, string> = {};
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
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await call(`/api/admin/agents/${a}/token`, { method: 'POST', token: 'admin-secret' });
    tokens[a] = ((await r.json()) as any).token;
  }
});

let upd = 1;
const hook = (update: Record<string, unknown>) =>
  call('/telegram/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'whsec-long-enough-1234' }, body: JSON.stringify({ update_id: ++upd, ...update }) });
const press = (data: string, msgId = 500, photo = false) =>
  hook({ callback_query: { id: `cq${upd}`, from: { id: 999 }, data, message: { message_id: msgId, chat: { id: '-100group' }, ...(photo ? { photo: [{}], caption: 'c' } : { text: 't' }) } } });
const replyTo = (msgId: number, text: string) =>
  hook({ message: { message_id: 900 + upd, from: { id: 999 }, chat: { id: '-100group' }, text, reply_to_message: { message_id: msgId } } });
const decision = (id: string) => db.prepare('SELECT status, note FROM decisions WHERE id = ?').get(id) as any;

test('decision_request: bắt buộc ≥2 phương án có hệ quả; thẻ ghi rõ A/B/C, đánh dấu khuyến nghị, nút theo chữ cái', async () => {
  assert.match((await tool('muse', 'decision_request', { question: 'Q?' })).error.message, /ít nhất 2 phương án/);
  assert.match((await tool('muse', 'decision_request', { question: 'Q?', options: ['Chỉ một — x'] })).error.message, /ít nhất 2/);
  assert.match((await tool('muse', 'decision_request', { question: 'Q?', options: ['Có', 'Không'] })).error.message, /thiếu hệ quả/);
  assert.match((await tool('muse', 'decision_request', { question: 'Q?', options: ['A — x', 'B — y'], recommended: 'D' })).error.message, /recommended/);

  sent.length = 0;
  const d = await ok('muse', 'decision_request', { category: 'rule',
    question: 'Giờ đăng bài Ngọc Diệp?',
    options: [{ label: '20:30', consequence: 'Đăng giờ vàng, cạnh tranh cao' }, '11:30 — Giờ trưa, ít bài cạnh tranh', { label: 'Thử cả hai', consequence: 'Mất 2 ngày để so reach' }],
    recommended: 'C', recommendation: 'Có số liệu thật trước khi chốt',
  });
  const card = sent.find((s) => s.url.endsWith('/sendMessage') && s.body.text.includes(d.decision_id))!;
  assert.match(card.body.text, /A\. 20:30 — Đăng giờ vàng/);
  assert.match(card.body.text, /B\. 11:30 — Giờ trưa/);
  assert.match(card.body.text, /C\. Thử cả hai — Mất 2 ngày để so reach ⭐ khuyến nghị/);
  const buttons = card.body.reply_markup.inline_keyboard.flat().map((b: any) => b.callback_data);
  assert.deepEqual(buttons, [`d:${d.decision_id}:o:A`, `d:${d.decision_id}:o:B`, `d:${d.decision_id}:o:C`, `d:${d.decision_id}:changes`]);
  assert.match(card.body.reply_markup.inline_keyboard[1][0].text, /^⭐ C\./);

  // Báo khẩn cũng in đủ A/B/C
  const r = await runSweep(env, Date.now());
  assert.match(r.eventReport.text ?? '', /C\. Thử cả hai — .*⭐/);

  // Founder bấm B → ghi lựa chọn
  sent.length = 0;
  await press(`d:${d.decision_id}:o:B`);
  assert.equal(decision(d.decision_id).status, 'approved');
  assert.equal(decision(d.decision_id).note, 'Chọn B: 11:30');
  assert.equal(JSON.parse(lastEvent('DECISION').payload).choice, 'B');
  assert.ok(sent.some((s) => s.url.endsWith('/editMessageText') && /Founder chọn B/.test(s.body.text)));
  // Bấm lại không đổi
  await press(`d:${d.decision_id}:o:A`);
  assert.equal(decision(d.decision_id).note, 'Chọn B: 11:30');
});

test('Người khác bấm nút không được tính; thả ❤️ = chọn phương án khuyến nghị', async () => {
  const d = await ok('muse', 'decision_request', { category: 'rule', question: 'Q2', options: ['X — x', 'Y — y'], recommended: 'B' });
  await hook({ callback_query: { id: 'cqx', from: { id: 123 }, data: `d:${d.decision_id}:o:A`, message: { message_id: 1, chat: { id: '-100group' }, text: 't' } } });
  assert.equal(decision(d.decision_id).status, 'open');
  const mid = (db.prepare('SELECT tg_message_id FROM decisions WHERE id = ?').get(d.decision_id) as any).tg_message_id;
  await hook({ message_reaction: { chat: { id: '-100group' }, message_id: mid, user: { id: 999 }, new_reaction: [{ type: 'emoji', emoji: '❤' }] } });
  assert.equal(decision(d.decision_id).note, 'Chọn B: Y');
});

test('"Ý khác / sửa" mở ô góp ý; Founder trả lời → quyết định = changes kèm góp ý', async () => {
  const d = await ok('muse', 'decision_request', { category: 'rule', question: 'Q3', options: ['X — x', 'Y — y'] });
  sent.length = 0;
  await press(`d:${d.decision_id}:changes`);
  const prompt = sent.find((s) => s.body.reply_markup?.force_reply)!;
  assert.ok(prompt, 'gửi ForceReply');
  await replyTo(7, 'Làm Z thay vì X/Y'); // mock trả message_id 7
  assert.equal(decision(d.decision_id).status, 'changes');
  assert.equal(decision(d.decision_id).note, 'Làm Z thay vì X/Y');
});

test('Thẻ hệ thống (cấp quyền) cũng có A/B: A = cấp, B = không cấp', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'engineering', title: 'Cần quyền', assignee: 'antigravity' });
  await ok('antigravity', 'task_claim', { task_id });
  sent.length = 0;
  const b = await ok('antigravity', 'task_block', { task_id, code: 'missing_credential', note: 'thiếu', credential: 'fb:page:x' });
  const card = sent.find((s) => s.body.text?.includes(b.decision))!;
  assert.match(card.body.text, /A\. Cấp quyền — .* ⭐ khuyến nghị/);
  assert.match(card.body.text, /B\. Không cấp — /);
  await press(`d:${b.decision}:o:B`);
  assert.equal(decision(b.decision).status, 'rejected');
  assert.equal((db.prepare('SELECT state FROM tasks WHERE id = ?').get(task_id) as any).state, 'BLOCKED');
});

async function newAsset(seed: string) {
  const { task_id } = await ok('claude', 'task_create', { type: 'produce.image', title: `Ảnh ${seed}`, required_caps: ['produce.image'], assignee: 'antigravity' });
  const a = await ok('antigravity', 'asset_register', { sha256: seed.repeat(64).slice(0, 64), uri: 'https://example.com/img.png', task_id });
  return { task_id, asset_id: a.asset_id as string };
}
const asset = (id: string) => db.prepare('SELECT status, qc FROM assets WHERE id = ?').get(id) as any;

test('Duyệt ảnh: ảnh gửi kèm 3 nút Duyệt / Bỏ / Sửa lại; Duyệt và Bỏ ghi vào asset', async () => {
  const x = await newAsset('a1');
  sent.length = 0;
  await ok('antigravity', 'asset_review_request', { asset_id: x.asset_id, note: 'Look quán vỉa hè' });
  const card = sent.find((s) => s.url.endsWith('/sendPhoto'))!;
  assert.equal(card.body.photo, 'https://example.com/img.png');
  assert.deepEqual(card.body.reply_markup.inline_keyboard[0].map((b: any) => b.text), ['✅ Duyệt', '🗑 Bỏ', '✏️ Sửa lại']);
  await press(`a:${x.asset_id}:ok`, 600, true);
  assert.equal(asset(x.asset_id).status, 'qc_pass');
  assert.equal(JSON.parse(asset(x.asset_id).qc).founder, 'approved');
  assert.ok(sent.some((s) => s.url.endsWith('/editMessageCaption')));
  await press(`a:${x.asset_id}:no`, 600, true);
  assert.equal(asset(x.asset_id).status, 'qc_pass', 'đã duyệt thì bấm Bỏ không đổi');

  const y = await newAsset('b2');
  await press(`a:${y.asset_id}:no`, 601, true);
  assert.equal(asset(y.asset_id).status, 'retired');
  assert.equal(lastEvent('ASSET_FOUNDER_VERDICT').actor, 'founder');
});

test('Sửa lại ảnh: mở ô góp ý → Founder gõ → hub tạo việc sửa giao đúng bên làm ảnh', async () => {
  const z = await newAsset('c3');
  sent.length = 0;
  await press(`a:${z.asset_id}:fix`, 602, true);
  const prompt = sent.find((s) => s.body.reply_markup?.force_reply)!;
  assert.match(prompt.body.text, new RegExp(`Góp ý sửa ảnh ${z.asset_id}`));
  await replyTo(7, 'Tóc ngắn hơn, nền quán sáng hơn');
  const t = db.prepare("SELECT id, type, inputs, created_by FROM tasks WHERE type = 'produce.revise' ORDER BY created_at DESC LIMIT 1").get() as any;
  const inputs = JSON.parse(t.inputs);
  assert.equal(inputs.assignee, 'antigravity');
  assert.equal(inputs.asset_id, z.asset_id);
  assert.equal(inputs.founder_feedback, 'Tóc ngắn hơn, nền quán sáng hơn');
  assert.equal(t.created_by, 'founder');
  assert.equal(asset(z.asset_id).status, 'qc_fail');
  assert.ok((await ok('antigravity', 'task_list_eligible', { limit: 50 })).tasks.some((x: any) => x.id === t.id));
  assert.ok(sent.some((s) => /Đã giao việc sửa/.test(s.body.text ?? '')));
  // Trả lời lần 2 vào cùng ô không tạo thêm việc
  await replyTo(7, 'lặp');
  assert.equal((db.prepare("SELECT COUNT(*) n FROM tasks WHERE type = 'produce.revise'").get() as any).n, 1);
});

test('Admin set-webhook: chỉ ADMIN_TOKEN, gọi setWebhook với secret_token + allowed_updates đủ 3 loại, không trả token', async () => {
  assert.equal((await call('/api/admin/tg/set-webhook', { method: 'POST', token: tokens.claude })).status, 401);
  sent.length = 0;
  const r = await call('/api/admin/tg/set-webhook', { method: 'POST', token: 'admin-secret' });
  assert.equal(r.status, 200);
  const body = await r.text();
  assert.equal(body.includes('/botx/'), false);
  const set = sent.find((s) => s.url.endsWith('/setWebhook'))!;
  assert.equal(set.body.url, 'http://hub.local/telegram/webhook');
  assert.equal(set.body.secret_token, 'whsec-long-enough-1234');
  assert.deepEqual(set.body.allowed_updates, ['message', 'callback_query', 'message_reaction']);
  assert.ok(sent.some((s) => s.url.endsWith('/getWebhookInfo')));
  assert.equal(lastEvent('TG_WEBHOOK_SET').actor, 'founder');
  // Thiếu TG_WEBHOOK_SECRET → từ chối, không gọi Telegram
  const saved = env.TG_WEBHOOK_SECRET;
  env.TG_WEBHOOK_SECRET = undefined;
  sent.length = 0;
  assert.equal((await call('/api/admin/tg/set-webhook', { method: 'POST', token: 'admin-secret' })).status, 400);
  assert.equal(sent.length, 0);
  env.TG_WEBHOOK_SECRET = saved;
});
