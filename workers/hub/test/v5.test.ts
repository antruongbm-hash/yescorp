// v0.2.5: quyết định về CEO duyệt, knowledge_search không còn trả 0 âm thầm, luật nhà trong whoami/context_packet, digest báo agent lâu chưa lên hub.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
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


const tgSends = () => sent.filter((s) => s.url.includes('/sendMessage')).length;

test('decision_request của agent không thuộc 6 nhóm → về CEO, không gửi Telegram; CEO chốt được', async () => {
  const before = tgSends();
  const d = await ok('antigravity', 'decision_request', { question: 'Làm watcher 5 hay 10 phút?', options: ['5 phút — watcher chạy 5 phút/lần', '10 phút — đỡ tốn quota'], recommended: 'A' });
  assert.equal(d.route, 'ceo');
  assert.equal(tgSends(), before, 'không được gửi thẻ cho Founder');
  const list = await ok('claude', 'decision_list', {});
  assert.ok(list.items.some((x: any) => x.id === d.decision_id && x.route === 'ceo'));
  const r = await ok('claude', 'decision_resolve', { decision_id: d.decision_id, choice: 'a', note: 'chạy 5 phút' });
  assert.equal(r.choice, 'A');
  const row = db.prepare('SELECT status, decided_by, note FROM decisions WHERE id = ?').get(d.decision_id) as any;
  assert.equal(row.status, 'approved');
  assert.equal(row.decided_by, 'claude');
  assert.match(row.note, /chạy 5 phút/);
  const again = await tool('claude', 'decision_resolve', { decision_id: d.decision_id, choice: 'B' });
  assert.equal(again.error.error, 'bad_state');
});

test('category thuộc nhóm Founder → gửi Telegram; CEO không chốt thay được', async () => {
  const before = tgSends();
  const d = await ok('antigravity', 'decision_request', { question: 'Đổi token bot?', options: ['Đổi — bot mới', 'Giữ — không đổi'], category: 'secret' });
  assert.equal(d.route, 'founder');
  assert.equal(tgSends(), before + 1);
  const r = await tool('claude', 'decision_resolve', { decision_id: d.decision_id, choice: 'A' });
  assert.equal(r.error.error, 'forbidden');
  // quyết định cũ (trước v0.2.5, action null) cũng coi là của Founder
  db.prepare("INSERT INTO decisions (id, question, options, status, requested_by, created_at) VALUES ('DEC-OLD-1', 'cũ', '[\"A\",\"B\"]', 'open', 'muse', 1)").run();
  const o = await tool('claude', 'decision_resolve', { decision_id: 'DEC-OLD-1', choice: 'A' });
  assert.equal(o.error.error, 'forbidden');
});

test('CEO đẩy lên Founder (escalate) → gửi Telegram, sau đó CEO hết quyền chốt; agent khác không gọi được decision_resolve', async () => {
  const d = await ok('muse', 'decision_request', { question: 'Đăng bài này?', options: ['Đăng — lên Page ngay', 'Chưa — để mai'] });
  assert.equal(d.route, 'ceo');
  const no = await tool('muse', 'decision_resolve', { decision_id: d.decision_id, choice: 'A' });
  assert.equal(no.error.error, 'forbidden');
  const before = tgSends();
  const e = await ok('claude', 'decision_resolve', { decision_id: d.decision_id, escalate: true, note: 'đăng công khai lần đầu' });
  assert.equal(e.route, 'founder');
  assert.equal(tgSends(), before + 1);
  assert.ok(lastEvent('DECISION_ESCALATED'));
  const r = await tool('claude', 'decision_resolve', { decision_id: d.decision_id, choice: 'A' });
  assert.equal(r.error.error, 'forbidden');
});

test('CEO tự hỏi → lên Founder', async () => {
  const d = await ok('claude', 'decision_request', { question: 'Deploy?', options: ['Có — deploy tối nay', 'Không — để mai'] });
  assert.equal(d.route, 'founder');
});

test('knowledge_search: draft/pending/all/me thấy thẻ nháp; status sai chữ báo lỗi thay vì trả 0', async () => {
  const k = await ok('muse', 'knowledge_submit', { kind: 'lesson', title: 'Bài học thử v5', body: 'Nội dung bài học thử nghiệm đủ dài để qua kiểm tra.' });
  const def = await ok('muse', 'knowledge_search', { q: 'thử v5' });
  assert.equal(def.items.length, 0, 'mặc định chỉ canonical');
  assert.match(def.hint, /thẻ nháp/);
  for (const status of ['draft', 'pending', 'all', 'draft,canonical']) {
    const r = await ok('muse', 'knowledge_search', { q: 'thử v5', status });
    assert.equal(r.items.length, 1, `status=${status}`);
  }
  const mine = await ok('muse', 'knowledge_search', { submitted_by: 'me', status: 'all' });
  assert.ok(mine.items.some((x: any) => x.id === k.knowledge_id));
  const byId = await ok('claude', 'knowledge_search', { id: k.knowledge_id, status: 'all' });
  assert.equal(byId.items[0].submitted_by, 'muse');
  const bad = await tool('muse', 'knowledge_search', { status: 'every' });
  assert.equal(bad.error.error, 'bad_input');
});

test('Luật nhà: whoami trả house_rules; context_packet kèm thẻ luật canonical bất kể domain', async () => {
  const w = await ok('antigravity', 'whoami');
  assert.ok(Array.isArray(w.house_rules) && w.house_rules.some((r: string) => /Hỏi CEO/.test(r)));
  const k = await ok('muse', 'knowledge_submit', { kind: 'playbook_patch', title: 'LUẬT thử', body: 'Luật nhà thử nghiệm áp dụng mọi agent trong hệ thống.', tags: { luat_nha: true } });
  await ok('claude', 'knowledge_review', { id: k.knowledge_id, verdict: 'canonical' });
  const t = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc có domain riêng', assignee: 'antigravity', inputs: { domain: 'ai-kol' } });
  const p = await ok('antigravity', 'context_packet', { task_id: t.task_id });
  assert.ok(p.house_rules.length >= 3);
  assert.ok(p.house_rule_cards.some((c: any) => c.id === k.knowledge_id));
});

test('ceo_digest flow: agent lâu chưa lên hub bị ghi "Xh chưa lên hub"', async () => {
  const t = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc chờ antigravity', assignee: 'antigravity' });
  db.prepare("UPDATE events SET ts = ts - 5 * 3600000 WHERE actor = 'antigravity'").run();
  const d = await ok('claude', 'ceo_digest');
  const line = d.flow.find((l: string) => l.startsWith('antigravity:'));
  assert.ok(line, JSON.stringify(d.flow));
  assert.match(line, /chưa lên hub/);
  assert.ok(t.task_id);
});

test('v0.2.6 ensureWebhook: tắt mặc định; bật thì setWebhook về HUB_PUBLIC_URL một lần, lần sau bỏ qua', async () => {
  const { ensureWebhook } = await import('../src/cron');
  const calls: any[] = [];
  let currentUrl = '';
  const prevFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? '{}'));
    calls.push({ url: String(url), body });
    if (String(url).endsWith('/getWebhookInfo')) return new Response(JSON.stringify({ ok: true, result: { url: currentUrl, pending_update_count: 3 } }));
    if (String(url).endsWith('/setWebhook')) { currentUrl = body.url; return new Response(JSON.stringify({ ok: true, result: true })); }
    return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }));
  }) as typeof fetch;
  try {
    const e2 = { ...env, TG_BOT_TOKEN: '123456:test-token-not-in-url' } as any;
    const r1 = await ensureWebhook(e2, Date.now());
    assert.equal(r1.changed, true);
    const set = calls.find((c) => c.url.endsWith('/setWebhook'));
    assert.equal(set.body.url, 'https://aicorp-hub.example.dev/telegram/webhook');
    assert.equal(set.body.secret_token, 'whsec-long-enough-1234');
    assert.equal(lastEvent('TG_WEBHOOK_SET') && JSON.parse(lastEvent('TG_WEBHOOK_SET').payload).prev, 'none_or_polling');
    const r2 = await ensureWebhook(e2, Date.now());
    assert.equal(r2.reason, 'already_set');
    const noSecret = await ensureWebhook({ ...env, TG_WEBHOOK_SECRET: 'short' } as any, Date.now());
    assert.equal(noSecret.reason, 'no_webhook_secret');
  } finally { globalThis.fetch = prevFetch; }
});

test('v0.2.7 báo sự kiện: quyết định về CEO không lên room Telegram; quyết định Founder vẫn báo gấp', async () => {
  const { reportRecentEvents } = await import('../src/cron');
  const t0 = Date.now() + 60_000;
  await reportRecentEvents(env, t0); // xả hàng chờ cũ
  await ok('antigravity', 'decision_request', { question: 'TEST duyệt qua CEO', options: OPTS, recommended: 'A' });
  const r1 = await reportRecentEvents(env, t0 + 1000);
  assert.equal(r1.text, null, 'quyết định về CEO không được báo lên room');
  await ok('antigravity', 'decision_request', { question: 'Chi tiền quảng cáo?', options: OPTS, recommended: 'A', category: 'money' });
  const r2 = await reportRecentEvents(env, t0 + 2000);
  assert.equal(r2.wakeClaude, true);
  assert.match(String(r2.text), /VIỆC GẤP/);
  assert.match(String(r2.text), /Chi tiền quảng cáo/);
  assert.doesNotMatch(String(r2.text), /TEST duyệt qua CEO/);
});

test('v0.2.7 task_deliver: evidence_required là câu mô tả → nhận kind khác chữ nếu đủ số mục; thiếu thì báo rõ mẫu', async () => {
  const { matchEvidence } = await import('../src/tools');
  const req = ['link Drive LUAT-NHA.md đã có R-25', 'id các thẻ đã duyệt'];
  assert.deepEqual(matchEvidence(req, [{ kind: 'drive', ref: 'https://drive/x' }, { kind: 'knowledge', ref: 'KN-a, KN-b' }]), []);
  assert.deepEqual(matchEvidence(req, [{ kind: 'ID CAC THE DA DUYET', ref: 'KN-a' }, { kind: 'x', ref: 'y' }]), []);
  assert.deepEqual(matchEvidence(req, [{ kind: 'knowledge', ref: 'KN-a' }]), ['id các thẻ đã duyệt']);
  assert.deepEqual(matchEvidence(req, [{ kind: 'a', ref: ' ' }, { kind: 'b', ref: 'ok' }]), ['id các thẻ đã duyệt']);
  const t = await ok('claude', 'task_create', { type: 'coordinate', title: 'Duyệt thẻ thử', assignee: 'muse', evidence_required: ['danh sách knowledge_id + verdict'] });
  await ok('muse', 'task_claim', { task_id: t.task_id ?? t.id });
  const bad = await tool('muse', 'task_deliver', { task_id: t.task_id ?? t.id, evidence: [] });
  assert.equal(bad.error.error, 'missing_evidence');
  assert.match(bad.error.message ?? bad.text, /danh sách knowledge_id \+ verdict/);
  const good = await ok('muse', 'task_deliver', { task_id: t.task_id ?? t.id, evidence: [{ kind: 'knowledge', ref: 'KN-1 canonical, KN-2 canonical' }] });
  assert.equal(good.state, 'DONE');
});
