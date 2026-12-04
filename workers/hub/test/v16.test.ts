// v0.2.16: ghế hỏi đọc được phán quyết quyết định của mình (decision_list + heartbeat).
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

test('agent đọc được phán quyết quyết định mình xin; không thấy của người khác; heartbeat báo', async () => {
  const now = Date.now();
  db.prepare("INSERT INTO decisions (id, question, options, status, requested_by, created_at, action) VALUES ('DEC-T16A','Chọn hướng ảnh?','[]','open','muse',?, ?)").run(now, JSON.stringify({ type: 'route', route: 'ceo' }));
  db.prepare("INSERT INTO decisions (id, question, options, status, requested_by, created_at) VALUES ('DEC-T16B','Việc của antigravity','[]','open','antigravity',?)").run(now);
  const before = await tool('muse', 'decision_list', {});
  assert.equal(before.data?.scope, 'mine', JSON.stringify(before.error));
  assert.deepEqual(before.data.items.map((i: any) => i.id), ['DEC-T16A']);
  db.prepare("UPDATE decisions SET status='approved', decided_by='claude', decided_at=?, note='A: làm theo hướng 1' WHERE id='DEC-T16A'").run(now);
  const after = await tool('muse', 'decision_list', { decision_id: 'DEC-T16A' });
  assert.equal(after.data.items[0].verdict, 'A: làm theo hướng 1');
  const other = await tool('muse', 'decision_list', { decision_id: 'DEC-T16B' });
  assert.equal(other.data.items.length, 0);
  const hb = await tool('muse', 'agent_heartbeat', { note: 'x' });
  assert.equal(hb.data.decisions_answered?.[0]?.id, 'DEC-T16A');
  assert.match(hb.data.next_action, /DEC-T16A/);
  const ceo = await tool('claude', 'decision_list', { status: 'any' });
  assert.equal(ceo.data.scope, 'all');
  assert.ok(ceo.data.items.length >= 2);
});
