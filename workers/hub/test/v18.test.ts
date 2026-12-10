// v0.2.18: báo chủ cũ khi hub thu hồi việc; nhắc trước 2 giờ; wait_until hoãn thu hồi.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import type { Env } from '../src/env';
import { makeDb } from './d1-shim';

globalThis.fetch = (async () => new Response(JSON.stringify({ ok: true, result: { message_id: 9 } }))) as typeof fetch;
const { db, D1 } = makeDb();
const env = { DB: D1, TG_CHAT_ID: '-100', TG_BOT_TOKEN: 'x', READ_KEY: 'rk', ADMIN_TOKEN: 'admin-secret', FOUNDER_TG_USER_ID: '1' } as unknown as Env;
const tokens: Record<string, string> = {};
let rpc = 0;
async function tool(agent: string, name: string, args: Record<string, unknown> = {}) {
  const headers = new Headers({ authorization: `Bearer ${tokens[agent]}`, 'content-type': 'application/json' });
  const res = await worker.fetch(new Request('http://hub.local/mcp', { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: ++rpc, method: 'tools/call', params: { name, arguments: args } }) }), env);
  const j = (await res.json()) as any;
  const payload = JSON.parse(j.result.content[0].text);
  return { error: j.result.isError ? payload : null, data: j.result.isError ? null : payload };
}
const sweep = () => worker.fetch(new Request('http://hub.local/api/admin/sweep', { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
const H = 3_600_000;

before(async () => {
  for (const a of ['claude', 'muse']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare("UPDATE agents SET trust_tier = 'trusted' WHERE id = 'muse'").run();
});

test('sắp tới mốc → STALE_WARNING + heartbeat báo reclaim_soon; quá mốc → thu hồi và heartbeat báo reclaimed_from_you', async () => {
  const a = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc sắp treo v18', assignee: 'muse' });
  await tool('muse', 'task_claim', { task_id: a.data.task_id });
  db.prepare('UPDATE tasks SET last_progress_at = ?, updated_at = ? WHERE id = ?').run(Date.now() - 5 * H, Date.now() - 5 * H, a.data.task_id);
  await sweep();
  assert.equal((db.prepare('SELECT state FROM tasks WHERE id = ?').get(a.data.task_id) as any).state, 'CLAIMED');
  assert.ok(db.prepare("SELECT id FROM events WHERE type = 'STALE_WARNING' AND task_id = ?").get(a.data.task_id));
  await sweep();
  assert.equal((db.prepare("SELECT COUNT(*) n FROM events WHERE type = 'STALE_WARNING' AND task_id = ?").get(a.data.task_id) as any).n, 1);
  const hb1 = await tool('muse', 'agent_heartbeat', {});
  assert.equal(hb1.data.reclaim_soon?.[0]?.id, a.data.task_id);
  assert.match(hb1.data.next_action, /Sắp bị thu hồi/);
  db.prepare('UPDATE tasks SET last_progress_at = ?, updated_at = ? WHERE id = ?').run(Date.now() - 7 * H, Date.now() - 7 * H, a.data.task_id);
  await sweep();
  assert.equal((db.prepare('SELECT state FROM tasks WHERE id = ?').get(a.data.task_id) as any).state, 'NEW');
  const hb2 = await tool('muse', 'agent_heartbeat', {});
  assert.equal(hb2.data.reclaimed_from_you?.[0]?.id, a.data.task_id);
  assert.match(hb2.data.next_action, /Hub đã thu hồi việc của bạn/);
  await tool('muse', 'task_claim', { task_id: a.data.task_id });
  const hb3 = await tool('muse', 'agent_heartbeat', {});
  assert.equal(hb3.data.reclaimed_from_you, undefined);
});

test('task_progress wait_until: hub không thu hồi trước mốc; quá 24 giờ bị từ chối', async () => {
  const c = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] xuất traffic 08:30 v18', assignee: 'muse' });
  await tool('muse', 'task_claim', { task_id: c.data.task_id });
  const bad = await tool('muse', 'task_progress', { task_id: c.data.task_id, note: 'chờ', wait_until: new Date(Date.now() + 30 * H).toISOString() });
  assert.equal(bad.error?.error, 'bad_input');
  const ok = await tool('muse', 'task_progress', { task_id: c.data.task_id, note: 'chờ khung 08:30', wait_until: new Date(Date.now() + 10 * H).toISOString() });
  assert.match(ok.data?.wait_until ?? '', /\+07:00$/, JSON.stringify(ok.error));
  db.prepare('UPDATE tasks SET last_progress_at = ?, updated_at = ? WHERE id = ?').run(Date.now() - 9 * H, Date.now() - 9 * H, c.data.task_id);
  await sweep();
  assert.equal((db.prepare('SELECT state FROM tasks WHERE id = ?').get(c.data.task_id) as any).state, 'CLAIMED');
});
