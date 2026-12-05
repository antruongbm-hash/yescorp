// v0.2.13: thông báo tự cập nhật + xác nhận; duyệt chéo tri thức tự giao; tràn việc khi người nhận đầy tải; chống chồng chéo.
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

test('announce: agent thấy ở heartbeat theo từng tab tới khi ack; CEO thấy ai chưa xác nhận; quá hạn → nhắc một lần', async () => {
  const bad = await tool('muse', 'announce', { title: 'x', body: 'y' });
  assert.equal(bad.error?.error, 'forbidden');
  const a = await tool('claude', 'announce', { title: 'Luật R-29: báo tiến độ mỗi 3 giờ', body: 'Mọi agent: thêm dòng R-29 vào file đầu phiên.' });
  assert.ok(a.data, JSON.stringify(a.error));
  assert.deepEqual(a.data.targets.sort(), ['antigravity', 'muse']);
  const hb = await tool('antigravity', 'agent_heartbeat', { seat: 'ky-thuat' });
  assert.equal(hb.data.announcements.length, 1);
  assert.match(hb.data.next_action, /announce_ack/);
  const short = await tool('antigravity', 'announce_ack', { announcement_id: a.data.announcement_id, note: 'ok', seat: 'ky-thuat' });
  assert.equal(short.error?.error, 'bad_input');
  assert.ok((await tool('antigravity', 'announce_ack', { announcement_id: a.data.announcement_id, note: 'đã thêm R-29 vào PROMPT tab kỹ thuật', seat: 'ky-thuat' })).data);
  assert.equal((await tool('antigravity', 'agent_heartbeat', { seat: 'ky-thuat' })).data.announcements, undefined);
  // Tab khác của cùng agent vẫn phải tự cập nhật.
  assert.equal((await tool('antigravity', 'task_list_eligible', { seat: 'content-1' })).data.announcements.length, 1);
  const list = await tool('claude', 'announce_list', {});
  assert.deepEqual(list.data.announcements[0].missing, ['muse']);
  db.prepare('UPDATE announcements SET created_at = ? WHERE id = ?').run(Date.now() - 3 * H, a.data.announcement_id);
  await sweep();
  await sweep();
  const un = db.prepare("SELECT payload FROM events WHERE type = 'ANNOUNCE_UNACKED'").all() as any[];
  assert.equal(un.length, 1);
  assert.equal(JSON.parse(un[0].payload).agent, 'muse');
  const dg = await tool('claude', 'ceo_digest', {});
  assert.ok(JSON.stringify(dg.data).includes('chưa xác nhận muse'));
});

test('tri thức draft quá 12 giờ → giao người khác người viết duyệt; duyệt hết → việc tự đóng', async () => {
  const k = await tool('claude', 'knowledge_submit', { kind: 'lesson', title: 'Bài học thử v13', body: 'Nội dung bài học đủ dài để hợp lệ cho hub.', domain: 'multiagent' });
  assert.ok(k.data, JSON.stringify(k.error));
  const kid = k.data.knowledge_id ?? k.data.id;
  db.prepare('UPDATE knowledge SET created_at = ? WHERE id = ?').run(Date.now() - 13 * H, kid);
  db.prepare("DELETE FROM jobs WHERE name = 'kn_review'").run();
  await sweep();
  const t = db.prepare("SELECT id, inputs FROM tasks WHERE json_extract(inputs,'$.auto') = 'kn_review'").get() as any;
  assert.ok(t);
  const inp = JSON.parse(t.inputs);
  assert.equal(inp.author, 'claude');
  assert.equal(inp.assignee, 'muse');
  assert.ok(inp.knowledge_ids.includes(kid));
  assert.ok((await tool('muse', 'knowledge_review', { id: kid, verdict: 'canonical' })).data);
  db.prepare("DELETE FROM jobs WHERE name = 'kn_review'").run();
  await sweep();
  assert.equal((db.prepare('SELECT state FROM tasks WHERE id = ?').get(t.id) as any).state, 'DONE');
});

test('tràn việc: người nhận đầy tải quá 6 giờ → agent khác đủ năng lực nhận được; việc only_agents thì không', async () => {
  db.prepare("UPDATE agents SET max_concurrent = 1 WHERE id = 'muse'").run();
  const hold = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc đang giữ v13', assignee: 'muse' });
  assert.ok((await tool('muse', 'task_claim', { task_id: hold.data.task_id })).data);
  // v0.2.20: coordinate không chiếm sức chứa → giả lập việc sản xuất đang giữ.
  db.prepare("UPDATE tasks SET type = 'produce.image' WHERE id = ?").run(hold.data.task_id);
  const a = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc chờ lâu v13', assignee: 'muse' });
  const b = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc riêng Muse v13', assignee: 'muse', inputs: { only_agents: ['muse'] } });
  db.prepare('UPDATE tasks SET created_at = ? WHERE id IN (?, ?)').run(Date.now() - 7 * H, a.data.task_id, b.data.task_id);
  await tool('muse', 'agent_heartbeat', {});
  const el = await tool('antigravity', 'task_list_eligible', { limit: 50 });
  const ids = el.data.tasks.map((x: any) => x.id);
  assert.ok(ids.includes(a.data.task_id));
  assert.ok(!ids.includes(b.data.task_id));
  assert.ok((await tool('antigravity', 'task_claim', { task_id: a.data.task_id })).data);
});

test('chống chồng chéo: cùng nội dung đang mở ở agent khác → trả việc cũ, không tạo thêm', async () => {
  const a = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] Viết bộ text style spec cho tuyến KOL', assignee: 'muse' });
  const b = await tool('claude', 'task_create', { type: 'coordinate', title: '[Antigravity] Viết bộ text style spec cho tuyến KOL', assignee: 'antigravity' });
  assert.equal(b.data.created, false);
  assert.equal(b.data.duplicate_of, a.data.task_id);
  assert.equal(b.data.held_by, 'muse');
});
