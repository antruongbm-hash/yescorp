// v0.2.12: thu hồi việc giữ lâu không có task_progress (heartbeat không tính).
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

test('giữ việc 7 giờ không tiến độ (dù heartbeat) → hub thu hồi về NEW, ghi STALE_RECLAIMED; việc có tiến độ gần đây giữ nguyên', async () => {
  const a = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc treo', assignee: 'muse' });
  const b = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc đang chạy', assignee: 'muse' });
  assert.ok(a.data && b.data, JSON.stringify(a.error ?? b.error));
  assert.ok((await tool('muse', 'task_claim', { task_id: a.data.task_id })).data);
  assert.ok((await tool('muse', 'task_claim', { task_id: b.data.task_id })).data);
  db.prepare('UPDATE tasks SET last_progress_at = ?, updated_at = ? WHERE id = ?').run(Date.now() - 7 * H, Date.now() - 7 * H, a.data.task_id);
  db.prepare('UPDATE tasks SET last_progress_at = ? WHERE id = ?').run(Date.now() - 1 * H, b.data.task_id);
  await tool('muse', 'agent_heartbeat', { note: 'vẫn sống' });
  await sweep();
  const ta = db.prepare('SELECT state, owner_id, reclaims, handoff_note FROM tasks WHERE id = ?').get(a.data.task_id) as any;
  const tb = db.prepare('SELECT state, owner_id FROM tasks WHERE id = ?').get(b.data.task_id) as any;
  assert.equal(ta.state, 'NEW');
  assert.equal(ta.owner_id, null);
  assert.equal(ta.reclaims, 1);
  assert.match(ta.handoff_note, /không có task_progress/);
  assert.equal(tb.state, 'CLAIMED');
  const e = db.prepare("SELECT payload FROM events WHERE type = 'STALE_RECLAIMED' AND task_id = ?").get(a.data.task_id) as any;
  assert.ok(e);
  assert.equal(JSON.parse(e.payload).owner, 'muse');
});

test('policy stale_progress_hours = 0 thì tắt', async () => {
  const c = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc dài', assignee: 'muse' });
  await tool('muse', 'task_claim', { task_id: c.data.task_id });
  db.prepare('UPDATE tasks SET last_progress_at = ?, updated_at = ? WHERE id = ?').run(Date.now() - 30 * H, Date.now() - 30 * H, c.data.task_id);
  db.prepare("INSERT OR REPLACE INTO policies (key, value, updated_by, updated_at) VALUES ('stale_progress_hours', '0', 'test', 0)").run();
  await sweep();
  assert.equal((db.prepare('SELECT state FROM tasks WHERE id = ?').get(c.data.task_id) as any).state, 'CLAIMED');
  db.prepare("DELETE FROM policies WHERE key = 'stale_progress_hours'").run();
});
