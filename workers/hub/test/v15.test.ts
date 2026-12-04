// v0.2.15: task qc.knowledge nộp bằng task_deliver; coordinate huỷ task CLAIMED kẹt; page_stock đếm số ảnh.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import type { Env } from '../src/env';
import { makeDb } from './d1-shim';
import { inflightImages } from '../src/selfheal';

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

test('inflightImages: inputs.missing > "N ảnh" trong tiêu đề > 1', () => {
  assert.equal(inflightImages('Bổ sung kho Tú Anh: 1 ảnh', JSON.stringify({ missing: 2 })), 2);
  assert.equal(inflightImages('[Xưởng ảnh] Bổ sung kho Tú Anh: 2 ảnh 4:5 (kho đang 1/3)', '{}'), 2);
  assert.equal(inflightImages('Việc ảnh', 'not json'), 1);
});

test('qc.knowledge: task_deliver không bị đẩy sang qc_verdict; qc_verdict báo dùng task_deliver', async () => {
  const c = await tool('claude', 'task_create', { type: 'qc.knowledge', title: 'Duyệt chéo 3 thẻ tri thức thử', assignee: 'muse' });
  assert.ok(c.data?.task_id, JSON.stringify(c.error));
  const id = c.data.task_id;
  db.prepare("UPDATE tasks SET state = 'CLAIMED', owner_id = 'muse', lease_until = ? WHERE id = ?").run(Date.now() + 3_600_000, id);
  const v = await tool('muse', 'qc_verdict', { task_id: id, verdict: 'pass' });
  assert.equal(v.error?.error, 'wrong_tool');
  assert.match(v.error.message, /task_deliver/);
  const d = await tool('muse', 'task_deliver', { task_id: id, evidence: [{ kind: 'id các thẻ đã duyệt', ref: 'KN-a, KN-b, KN-c' }] });
  assert.notEqual(d.error?.error, 'wrong_tool', JSON.stringify(d.error));
});

test('coordinate huỷ được task CLAIMED đang kẹt (ghi chủ cũ); agent thường thì không', async () => {
  const c = await tool('claude', 'task_create', { type: 'coordinate', title: 'Việc kẹt cổng thử v15', assignee: 'muse' });
  const id = c.data.task_id;
  db.prepare("UPDATE tasks SET state = 'CLAIMED', owner_id = 'muse' WHERE id = ?").run(id);
  const no = await tool('muse', 'task_cancel', { task_id: id, reason: 'thử', superseded_by: id });
  assert.ok(no.error);
  const ok = await tool('claude', 'task_cancel', { task_id: id, reason: 'đã xong ngoài hub, kẹt cổng deliver' });
  assert.equal(ok.data?.state, 'CANCELLED', JSON.stringify(ok.error));
  const evr = db.prepare("SELECT payload FROM events WHERE task_id = ? AND type = 'TASK_CANCELLED'").get(id) as any;
  assert.equal(JSON.parse(evr.payload).prev_owner, 'muse');
});
