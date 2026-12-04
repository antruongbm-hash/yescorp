// Luật Huynh 01/12 20:24: Antigravity dưới 50% quota → việc build/code chuyển sang Claude.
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

const sees = async (agent: string, id: string) => (await ok(agent, 'task_list_eligible', { limit: 50 })).tasks.some((t: any) => t.id === id);

test('Antigravity dưới 50% quota: việc build sang Claude, việc media vẫn ở Antigravity; hồi quota thì trả lại', async () => {
  const build = await ok('claude', 'task_create', { type: 'engineering', title: 'Patch hub', required_caps: ['engineering'], assignee: 'antigravity' });
  const free = await ok('claude', 'task_create', { type: 'build.script', title: 'Script chưa giao ai' });
  const media = await ok('claude', 'task_create', { type: 'produce.image', title: 'Ảnh Ngọc Diệp', required_caps: ['produce.image'], assignee: 'antigravity' });
  assert.equal(await sees('claude', build.task_id), false);
  assert.equal(await sees('antigravity', build.task_id), true);

  sent.length = 0;
  const rep = await ok('antigravity', 'agent_quota', { remaining_pct: 42 });
  assert.equal(rep.build_routed_to_backup, true);
  assert.ok(sent.some((s) => /antigravity còn 42% quota/.test(s.body.text ?? '')), 'báo Telegram khi vừa xuống dưới ngưỡng');
  assert.equal(lastEvent('BUILD_REROUTED').actor, 'kernel');

  assert.equal(await sees('claude', build.task_id), true, 'Claude thấy việc build');
  assert.equal(await sees('claude', free.task_id), true);
  assert.equal(await sees('antigravity', build.task_id), false, 'Antigravity không bị kéo vào build');
  const c = await tool('antigravity', 'task_claim', { task_id: free.task_id });
  assert.match(c.error.message, /quota_reserved_for_media/);
  assert.equal(await sees('antigravity', media.task_id), true, 'media vẫn của Antigravity');
  assert.equal(await sees('claude', media.task_id), false);
  // Báo lại 40% không gửi Telegram lặp
  sent.length = 0;
  await ok('antigravity', 'agent_quota', { remaining_pct: 40 });
  assert.equal(sent.filter((s) => /quota/.test(s.body.text ?? '')).length, 0);

  // Hồi quota → về luật thường
  await ok('antigravity', 'agent_quota', { state: 'restored' });
  assert.equal(await sees('claude', build.task_id), false);
  assert.equal(await sees('antigravity', build.task_id), true);
});

test('Antigravity hết quota (resting): việc build giao Antigravity cũng chuyển sang Claude', async () => {
  const build = await ok('claude', 'task_create', { type: 'engineering', title: 'Sửa cron', assignee: 'antigravity' });
  await ok('antigravity', 'agent_quota', { state: 'exhausted', resets_at: new Date(Date.now() + 3600_000).toISOString() });
  assert.equal(await sees('claude', build.task_id), true);
  await ok('antigravity', 'agent_quota', { state: 'restored' });
});
