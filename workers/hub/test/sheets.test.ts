// v0.2.4: bảng CSV cho Google Sheets (/api/sheet/<view>.csv).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import { agentScore, SHEET_VIEWS } from '../src/sheets';
import { extractLinks, uriToLink, looksLocalPath } from '../src/links';
import { needsFileLink } from '../src/tools';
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


const csvRows = (t: string) => t.split('\n').filter(Boolean);
const D1ID = '1xxGzajgVqhuvkZWbFng1XPkvIcIhmkmS';
const D2ID = '1m1SaPQUqlGSX2RKcjn1TbpZXXqQJPNOn';

test('Link: rút link từ bằng chứng lộn xộn', () => {
  const assets = new Map([['AST-8ede009b', `drive:${D2ID}`]]);
  assert.deepEqual(extractLinks(`https://drive.google.com/file/d/${D1ID}/view`), [`https://drive.google.com/file/d/${D1ID}/view`]);
  assert.deepEqual(extractLinks(`drive:${D1ID}`), [`https://drive.google.com/file/d/${D1ID}/view`]);
  assert.deepEqual(extractLinks(D1ID), [`https://drive.google.com/file/d/${D1ID}/view`]);
  assert.deepEqual(extractLinks('TUANH-0212-1: (1080x1350, AST-8ede009b)', assets), [`https://drive.google.com/file/d/${D2ID}/view`]);
  assert.deepEqual(extractLinks('cloudflare:aicorp-hub/version/176f12cc-b02b-466e-a425-9f9c40994cc3'), []);
  assert.deepEqual(extractLinks('KN-20261201-umejvh, 20261201-drill-01-handoff-muse-pu-hwiq'), []);
  assert.deepEqual(extractLinks('C:/Users/andyv/AI-CORP/engine/r23-guard.mjs'), []);
  assert.ok(looksLocalPath('C:/Users/andyv/AI-CORP/engine/r23-guard.mjs'));
  assert.equal(uriToLink('r2:media/x.png'), null);
  assert.equal(needsFileLink({}, 'produce.image', {}), true);
  assert.equal(needsFileLink({}, 'coordinate', {}), false);
  assert.equal(needsFileLink({}, 'produce.image', { require_link: false }), false);
  assert.equal(needsFileLink({ deliver_link_types: ['build'] }, 'build', {}), true);
});

test('Nộp việc produce.* phải kèm link file; Sheet hiện link bấm được', async () => {
  const a = await ok('claude', 'task_create', { type: 'produce.image', title: 'Ảnh có link', assignee: 'antigravity' });
  await ok('antigravity', 'task_claim', { task_id: a.task_id });
  const bad = await tool('antigravity', 'task_deliver', { task_id: a.task_id, evidence: [{ kind: 'file', ref: 'C:/Users/andyv/out/anh.png' }] });
  assert.equal(bad.error?.code ?? bad.error?.error, 'missing_file_link', bad.text);
  assert.match(bad.text, /đường dẫn trên máy/);
  await ok('antigravity', 'task_deliver', { task_id: a.task_id, evidence: [{ kind: 'link thành phẩm', ref: `drive:${D1ID}` }] });

  // Asset đăng ký kèm task_id cũng đủ, kể cả khi bằng chứng chỉ là ghi chú.
  const b = await ok('claude', 'task_create', { type: 'produce.image', title: 'Ảnh qua asset', assignee: 'antigravity' });
  await ok('antigravity', 'task_claim', { task_id: b.task_id });
  const reg = await ok('antigravity', 'asset_register', { sha256: 'ab'.repeat(32), uri: `drive:${D2ID}`, task_id: b.task_id });
  assert.equal(reg.link, `https://drive.google.com/file/d/${D2ID}/view`);
  await ok('antigravity', 'task_deliver', { task_id: b.task_id, evidence: [{ kind: 'ghi chú', ref: 'đã làm 1 ảnh' }] });

  // Việc điều phối không bắt buộc link.
  const c = await ok('claude', 'task_create', { type: 'coordinate', title: 'Việc điều phối', assignee: 'antigravity' });
  await ok('antigravity', 'task_claim', { task_id: c.task_id });
  await ok('antigravity', 'task_deliver', { task_id: c.task_id, evidence: [{ kind: 'knowledge', ref: 'KN-1' }] });

  const tasks = csvRows(await (await call('/api/sheet/tasks.csv?key=rk')).text());
  const H = tasks[0].split(',');
  assert.equal(H[10], 'Link thành phẩm');
  assert.equal(H[18], 'Ghi chú link');
  assert.ok(tasks.find((l) => l.startsWith(a.task_id))!.includes(`https://drive.google.com/file/d/${D1ID}/view`));
  assert.ok(tasks.find((l) => l.startsWith(b.task_id))!.includes(`https://drive.google.com/file/d/${D2ID}/view`));
  assert.ok(tasks.find((l) => l.startsWith(c.task_id))!.includes('Không có file'));
  const ho = csvRows(await (await call('/api/sheet/handoff.csv?key=rk')).text());
  assert.match(ho[0], /Link thành phẩm,Ghi chú link$/);
});


test('Sheet: cần key chỉ-đọc; view lạ trả 404', async () => {
  assert.equal((await call('/api/sheet/tasks.csv')).status, 401);
  assert.equal((await call('/api/sheet/tasks.csv?key=sai')).status, 401);
  assert.equal((await call('/api/sheet/khong_co.csv?key=rk')).status, 404);
});

test('Sheet: mọi view trả CSV có tiêu đề tiếng Việt, chạy được với dữ liệu thật', async () => {
  const a = await ok('claude', 'task_create', { type: 'visual.image', title: 'Ảnh thử, có "ngoặc kép", dấu phẩy', assignee: 'antigravity', verifier_cap: 'qc.visual', deliver_by: Date.now() + 3600_000 });
  await ok('antigravity', 'task_claim', { task_id: a.task_id });
  const d = await ok('antigravity', 'task_deliver', { task_id: a.task_id, evidence: [{ kind: 'asset', ref: 'AST-12345678' }] });
  if (d.qc_tasks?.length) await ok('muse', 'task_claim', { task_id: d.qc_tasks[0] });
  if (d.qc_tasks?.length) await ok('muse', 'qc_verdict', { task_id: d.qc_tasks[0], verdict: 'pass', note: 'Ổn' });
  await ok('muse', 'knowledge_submit', { kind: 'lesson', title: 'Hook câu hỏi tăng bình luận', body: 'Mở bài bằng câu hỏi trực tiếp.', domain: 'ai-kol', niche: 'fitness-nu' }).catch(() => null);
  for (const view of Object.keys(SHEET_VIEWS)) {
    const r = await call(`/api/sheet/${view}.csv?key=rk`);
    assert.equal(r.status, 200, view);
    assert.match(r.headers.get('content-type') ?? '', /text\/csv/);
    const rows = csvRows(await r.text());
    assert.ok(rows.length >= 1, `${view} phải có dòng tiêu đề`);
    assert.doesNotMatch(rows[0], /undefined|null/, view);
  }
  const tasks = csvRows(await (await call('/api/sheet/tasks.csv?key=rk')).text());
  assert.match(tasks[0], /^Mã task,Tiêu đề,Dự án/);
  const line = tasks.find((l) => l.startsWith(a.task_id))!;
  assert.match(line, /"Ảnh thử, có ""ngoặc kép"", dấu phẩy"/);
  const daily = csvRows(await (await call('/api/sheet/daily.csv?key=rk')).text());
  assert.equal(daily.length, 31, '30 ngày + tiêu đề');
  const today = daily[1].split(',');
  assert.ok(Number(today[1]) >= 1, 'hôm nay có task tạo');
  const ag = csvRows(await (await call('/api/sheet/agents.csv?key=rk')).text());
  assert.ok(ag.some((l) => l.startsWith('antigravity,')));
  if (d.qc_tasks?.length) {
    const qc = csvRows(await (await call('/api/sheet/qc.csv?key=rk')).text());
    assert.ok(qc.some((l) => l.includes(a.task_id) && l.includes('ĐẠT')));
  }
});

test('Điểm agent: 40% đúng hạn + 40% QC + 20% giữ việc ổn định', () => {
  assert.equal(agentScore(100, 100, 10, 0), 100);
  assert.equal(agentScore(50, 100, 10, 5), Math.round(0.4 * 50 + 0.4 * 100 + 0.2 * 50));
  assert.equal(agentScore('', '', 0, 0), '');
  assert.equal(agentScore(80, '', 4, 0), Math.round(0.4 * 80 + 0.4 * 80 + 20));
});
