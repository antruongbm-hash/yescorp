// v0.2.20: R-31 khối Muse chốt quyết định sau 90 phút (duyệt chéo / tự chốt khi một mình); coordinate không chiếm sức chứa.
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
const MIN = 60_000;
const NOTE = 'đảo ngược được, không thuộc 6 loại, 0đ, đạt cổng QC chung';

before(async () => {
  db.prepare("INSERT OR IGNORE INTO agents (id, name, vendor, runtime, trust_tier, created_at) VALUES ('muse-2','Muse 2','muse','scheduled-session','member',?)").run(Date.now());
  for (const a of ['claude', 'muse', 'muse-2']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare("UPDATE agents SET trust_tier = 'trusted' WHERE id = 'muse'").run();
});

async function ask(agent: string) {
  const r = await tool(agent, 'decision_request', { question: 'Chọn hook cho bài Minh Thư?', options: [{ key: 'A', label: 'Hook A', consequence: 'x' }, { key: 'B', label: 'Hook B', consequence: 'y' }], recommended: 'A' });
  assert.ok(r.data, JSON.stringify(r.error));
  return r.data.decision_id as string;
}
const age = (id: string, m: number) => db.prepare('UPDATE decisions SET created_at = ? WHERE id = ?').run(Date.now() - m * MIN, id);

test('R-31: chưa đủ 90 phút → từ chối; đủ 90 phút, ghế khác duyệt chéo được, có event R30_APPROVAL', async () => {
  const id = await ask('muse');
  await tool('claude', 'agent_heartbeat', {});
  const early = await tool('muse-2', 'decision_resolve', { decision_id: id, choice: 'A', note: NOTE });
  assert.equal(early.error?.error, 'forbidden');
  age(id, 95);
  const noNote = await tool('muse-2', 'decision_resolve', { decision_id: id, choice: 'A' });
  assert.equal(noNote.error?.error, 'forbidden');
  const ok = await tool('muse-2', 'decision_resolve', { decision_id: id, choice: 'A', note: NOTE });
  assert.equal(ok.data?.r30, 'cross', JSON.stringify(ok.error));
  assert.ok(db.prepare("SELECT id FROM events WHERE type = 'R30_APPROVAL'").get());
});

test('R-31: ghế muse khác còn hoạt động → không tự chốt; ghế kia im → tự chốt', async () => {
  const id = await ask('muse');
  age(id, 95);
  db.prepare("UPDATE agents SET last_heartbeat = ? WHERE id = 'muse-2'").run(Date.now());
  const blocked = await tool('muse', 'decision_resolve', { decision_id: id, choice: 'B', note: NOTE });
  assert.equal(blocked.error?.error, 'forbidden');
  db.prepare("UPDATE agents SET last_heartbeat = ? WHERE id = 'muse-2'").run(Date.now() - 60 * MIN);
  const self = await tool('muse', 'decision_resolve', { decision_id: id, choice: 'B', note: NOTE });
  assert.equal(self.data?.r30, 'self', JSON.stringify(self.error));
});

test('R-31: ghế probation không chốt được; ghế ngoài khối Muse không dùng đường này', async () => {
  const id = await ask('muse');
  age(id, 95);
  db.prepare("UPDATE agents SET trust_tier = 'probation' WHERE id = 'muse-2'").run();
  const p = await tool('muse-2', 'decision_resolve', { decision_id: id, choice: 'A', note: NOTE });
  assert.equal(p.error?.error, 'forbidden');
  db.prepare("UPDATE agents SET trust_tier = 'member' WHERE id = 'muse-2'").run();
});

test('coordinate không chiếm sức chứa: muse đầy việc coordinate vẫn nhận được việc mới', async () => {
  db.prepare("UPDATE agents SET max_concurrent = 1 WHERE id = 'muse'").run();
  const h = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] giấy tờ 1 v20', assignee: 'muse' });
  assert.ok((await tool('muse', 'task_claim', { task_id: h.data.task_id })).data);
  const n = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] giấy tờ 2 v20', assignee: 'muse' });
  const c = await tool('muse', 'task_claim', { task_id: n.data.task_id });
  assert.ok(c.data, JSON.stringify(c.error));
});
