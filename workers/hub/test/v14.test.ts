// v0.2.14: 4 điểm tối ưu Muse.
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
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare("UPDATE agents SET trust_tier = 'trusted' WHERE id IN ('muse','antigravity')").run();
  db.prepare("INSERT OR IGNORE INTO agent_capabilities (agent_id, capability_id, declared, quality, on_time, tasks_done) VALUES ('muse','knowledge.curate',.6,.6,.6,0)").run();
  await tool('muse', 'agent_heartbeat', { note: 'on' });
  await tool('antigravity', 'agent_heartbeat', { note: 'on' });
});

const DRIVE = 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view';
let ord = 0;
async function creatorTask(extra: Record<string, unknown> = {}) {
  ord++;
  return tool('muse', 'task_create', { type: 'produce.image', title: `[Antigravity] Ảnh thử lane v14 số ${ord}`, assignee: 'antigravity', ...extra });
}

before(() => {
  db.prepare("INSERT OR IGNORE INTO agent_capabilities (agent_id, capability_id, declared, quality, on_time, tasks_done) VALUES ('muse','order.content',.6,.6,.6,0)").run();
});

test('validate lúc tạo: inputs chữ, ref thiếu Drive ID, đường dẫn máy, acceptance chuỗi → từ chối có lý do; link Drive chuỗi → chuẩn hoá', async () => {
  const r1 = await creatorTask({ inputs: 'ảnh mẫu ở thư mục Drive' });
  assert.equal(r1.error?.error, 'bad_input');
  assert.match(r1.error.message, /inputs phải là object/);
  const r2 = await creatorTask({ inputs: { refs: [{ url: 'https://example.com/a.png' }] } });
  assert.equal(r2.error?.error, 'bad_input');
  assert.match(r2.error.message, /drive_id/);
  const r3 = await creatorTask({ inputs: { prompt_file: 'C:\\Users\\muse\\prompt.txt' } });
  assert.match(r3.error.message, /đường dẫn trên máy/);
  const r4 = await creatorTask({ acceptance: 'đủ 3 ảnh' });
  assert.match(r4.error.message, /acceptance phải là mảng/);
  const ok = await creatorTask({ inputs: { refs: [DRIVE] }, acceptance: ['đủ 3 ảnh'] });
  assert.ok(ok.data?.task_id, JSON.stringify(ok.error));
  const row = db.prepare('SELECT inputs FROM tasks WHERE id = ?').get(ok.data.task_id) as any;
  assert.deepEqual(JSON.parse(row.inputs).refs, [{ drive_id: '1AbCdEfGhIjKlMnOpQrStUv', url: DRIVE }]);
});

test('người tạo đọc + sửa task của mình; người khác không sửa được; task đang giữ thì không sửa', async () => {
  const c = await creatorTask({ inputs: { kol_id: 'tram-anh' } });
  const id = c.data.task_id;
  const g = await tool('muse', 'task_get', { task_id: id });
  assert.equal(g.data.task.created_by, 'muse');
  const u = await tool('muse', 'task_update', { task_id: id, inputs: { refs: [{ drive_id: 'x1234567890abcdefXYZ', url: DRIVE }] }, note: 'bổ sung ref' });
  assert.deepEqual(u.data.changed, ['inputs']);
  const inp = JSON.parse((db.prepare('SELECT inputs FROM tasks WHERE id = ?').get(id) as any).inputs);
  assert.equal(inp.kol_id, 'tram-anh');
  assert.equal(inp.assignee, 'antigravity');
  const badU = await tool('muse', 'task_update', { task_id: id, inputs: 'chữ' });
  assert.equal(badU.error?.error, 'bad_input');
  // antigravity (không phải người tạo, không coordinate) đọc được vì được giao, nhưng không sửa được
  assert.ok((await tool('antigravity', 'task_get', { task_id: id })).data);
  assert.equal((await tool('antigravity', 'task_update', { task_id: id, title: 'x đổi tên' })).error?.error, 'forbidden');
  db.prepare("UPDATE tasks SET state = 'CLAIMED', owner_id = 'antigravity' WHERE id = ?").run(id);
  assert.equal((await tool('muse', 'task_update', { task_id: id, title: 'đổi khi đang giữ' })).error?.error, 'bad_state');
});

test('người tạo tự huỷ (bắt buộc superseded_by) và tự đưa lại bảng task của mình; không đụng task người khác', async () => {
  const a = await creatorTask();
  const b = await creatorTask();
  const noBy = await tool('muse', 'task_cancel', { task_id: a.data.task_id, reason: 'làm lại bản v2' });
  assert.equal(noBy.error?.error, 'bad_input');
  const ok = await tool('muse', 'task_cancel', { task_id: a.data.task_id, reason: 'làm lại bản v2', superseded_by: b.data.task_id });
  assert.equal(ok.data.state, 'CANCELLED');
  db.prepare("UPDATE tasks SET state = 'BLOCKED', block_note = 'thiếu ref' WHERE id = ?").run(b.data.task_id);
  const rq = await tool('muse', 'task_requeue', { task_id: b.data.task_id, note: 'đã bổ sung ref Drive' });
  assert.equal(rq.data.state, 'NEW');
  const other = await tool('claude', 'task_create', { type: 'coordinate', title: 'Việc của CEO không ai được huỷ v14', assignee: 'muse' });
  const x = await tool('muse', 'task_cancel', { task_id: other.data.task_id, reason: 'thử', superseded_by: b.data.task_id });
  assert.equal(x.error?.error, 'forbidden');
});

test('system_log dài tự cắt nhiều dòng; evidence dạng chuỗi/ref mảng vẫn qua cổng', async () => {
  const long = 'Báo cáo ca tối. '.repeat(250);
  const r = await tool('muse', 'system_log', { line: long });
  assert.ok(r.data.parts >= 2, JSON.stringify(r));
  const id = (await tool('claude', 'task_create', { type: 'coordinate', title: 'Duyệt thẻ thử cổng bằng chứng v14', assignee: 'muse', evidence_required: ['id các thẻ đã duyệt', 'link biên bản'] })).data.task_id;
  assert.ok((await tool('muse', 'task_claim', { task_id: id })).data);
  const d = await tool('muse', 'task_deliver', { task_id: id, evidence: [{ kind: 'id các thẻ đã duyệt', ref: ['KN-1', 'KN-2'] }, DRIVE] });
  assert.ok(d.data, JSON.stringify(d.error));
});
