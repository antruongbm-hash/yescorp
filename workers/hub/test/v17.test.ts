// v0.2.17: hạn chót không múi giờ = giờ VN; router không tự giao việc mồ côi cho ghế CEO.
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

before(async () => {
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare("UPDATE agents SET trust_tier = 'trusted' WHERE id IN ('muse','antigravity')").run();
  await tool('muse', 'agent_heartbeat', { note: 'on' });
});
import { toMs, vnIso } from '../src/util';

test('toMs: chuỗi không múi giờ = giờ VN; có Z/offset giữ nguyên; chỉ ngày = 23:59 VN', () => {
  assert.equal(toMs('2026-12-05 12:00'), Date.parse('2026-12-05T05:00:00Z'));
  assert.equal(toMs('2026-12-05T12:00'), Date.parse('2026-12-05T05:00:00Z'));
  assert.equal(toMs('2026-12-05 9:30'), Date.parse('2026-12-05T02:30:00Z'));
  assert.equal(toMs('2026-12-05T12:00:00Z'), Date.parse('2026-12-05T12:00:00Z'));
  assert.equal(toMs('2026-12-05T12:00:00+07:00'), Date.parse('2026-12-05T05:00:00Z'));
  assert.equal(toMs('2026-12-05'), Date.parse('2026-12-05T16:59:00Z'));
  assert.equal(vnIso(Date.parse('2026-12-05T05:00:00Z')), '2026-12-05T12:00:00+07:00');
});

test('task_create/task_update đọc lại deliver_by kèm +07:00', async () => {
  const c = await tool('claude', 'task_create', { type: 'coordinate', title: 'Thử hạn chót giờ VN v17', assignee: 'muse', deliver_by: '2026-12-05 12:00' });
  assert.equal(c.data?.deliver_by, '2026-12-05T12:00:00+07:00', JSON.stringify(c.error));
  const u = await tool('claude', 'task_update', { task_id: c.data.task_id, deliver_by: '2026-12-06 08:00' });
  assert.equal(u.data?.deliver_by, '2026-12-06T08:00:00+07:00', JSON.stringify(u.error));
});
