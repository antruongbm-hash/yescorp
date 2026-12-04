// v0.2.9: tự phục hồi — failover khi agent im, việc mồ côi có chủ, báo khẩn agent im lâu, Founder duyệt là đóng QC, kho fanpage.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import type { Env } from '../src/env';
import { loadPolicy } from '../src/db';
import { checkPageStock, escalateSilent, liveAssignees, routeOrphans } from '../src/selfheal';
import { founderAssetVerdict } from '../src/review';
import { makeDb } from './d1-shim';

const sent: any[] = [];
globalThis.fetch = (async (url: string, init?: RequestInit) => {
  sent.push({ url: String(url), body: JSON.parse(String(init?.body ?? '{}')) });
  return new Response(JSON.stringify({ ok: true, result: { message_id: 9 } }));
}) as typeof fetch;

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
const NOW = Date.now();
const MIN = 60_000;
function task(id: string, type: string, caps: string[], inputs: Record<string, unknown>, createdAgo = 0, project: string | null = null, state = 'NEW') {
  db.prepare(`INSERT INTO tasks (id, type, title, project, state, required_caps, inputs, sla_start, deliver_by, created_by, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'claude', ?, ?)`)
    .run(id, type, `T ${id}`, project, state, JSON.stringify(caps), JSON.stringify(inputs), NOW, NOW + 60 * MIN, NOW - createdAgo, NOW - createdAgo);
}
const hb = (id: string, ago: number | null) => db.prepare('UPDATE agents SET last_heartbeat = ? WHERE id = ?').run(ago === null ? null : NOW - ago, id);

before(async () => {
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare("INSERT INTO agents (id, name, vendor, runtime, trust_tier, max_concurrent, card_json, created_at) VALUES ('antigravity-2','AG2','google','ide','member',3,'{}',0)").run();
  db.prepare("INSERT INTO agent_capabilities (agent_id, capability_id) VALUES ('antigravity-2','produce.image')").run();
});

test('liveAssignees: agent heartbeat gần đây + CEO + Founder; agent im lâu hoặc chưa từng vào thì không', async () => {
  hb('antigravity', 5 * MIN); hb('muse', 300 * MIN); hb('antigravity-2', null); hb('claude', null);
  const live = await liveAssignees(env, await loadPolicy(env), NOW);
  assert.ok(live.has('antigravity')); assert.ok(live.has('claude')); assert.ok(live.has('founder'));
  assert.ok(!live.has('muse')); assert.ok(!live.has('antigravity-2'));
});

test('failover: việc giao cho agent im lâu → agent khác đủ năng lực thấy và nhận được; agent sống thì không', async () => {
  hb('antigravity', 1 * MIN);
  task('fo-img', 'produce.image', ['produce.image'], { assignee: 'antigravity-2' }, 150 * MIN);
  task('fo-img-live', 'produce.image', ['produce.image'], { assignee: 'muse' }); // muse không có produce.image
  const el = await tool('antigravity', 'task_list_eligible', { limit: 50 });
  const ids = el.data.tasks.map((t: any) => t.id);
  assert.ok(ids.includes('fo-img'), 'antigravity thấy việc của antigravity-2 (chưa từng vào hub)');
  const c = await tool('antigravity', 'task_claim', { task_id: 'fo-img' });
  assert.equal(c.error, null);
  // agent đang sống giữ quyền: muse vừa heartbeat → claude không nhận được việc caption giao muse
  hb('muse', 1 * MIN);
  task('fo-cap', 'write.caption', ['write.caption.vi'], { assignee: 'muse' }, 150 * MIN);
  const c2 = await tool('claude', 'task_claim', { task_id: 'fo-cap' });
  assert.ok(c2.error, 'muse còn sống thì việc vẫn của muse');
  // muse im 3 giờ → claude (có write.caption.vi) nhận được
  hb('muse', 180 * MIN);
  const c3 = await tool('claude', 'task_claim', { task_id: 'fo-cap' });
  assert.equal(c3.error, null);
  // việc mới giao (chưa quá 2 giờ) vẫn chờ đúng người dù họ đang im
  task('fo-fresh', 'write.caption', ['write.caption.vi'], { assignee: 'muse' }, 10 * MIN);
  assert.ok((await tool('claude', 'task_claim', { task_id: 'fo-fresh' })).error);
});

test('việc mồ côi: QC art.direct không người nhận → về muse; việc không ai đủ năng lực → về CEO; việc mới tạo chưa đụng', async () => {
  task('orph-qc', 'qc.review', ['art.direct'], { subject_task: 'x', exclude_agents: ['antigravity'] }, 90 * MIN);
  task('orph-none', 'coordinate', ['publish.tiktok'], {}, 90 * MIN);
  task('orph-new', 'coordinate', ['coordinate'], {}, 5 * MIN);
  const routed = await routeOrphans(env, await loadPolicy(env), NOW);
  const asg = (id: string) => JSON.parse((db.prepare('SELECT inputs FROM tasks WHERE id = ?').get(id) as any).inputs).assignee;
  assert.equal(asg('orph-qc'), 'muse');
  assert.equal(asg('orph-none'), 'claude');
  assert.equal(asg('orph-new'), undefined);
  assert.ok(routed.length >= 2);
  assert.equal((await routeOrphans(env, await loadPolicy(env), NOW)).filter((r) => r.startsWith('orph-')).length, 0, 'không gán lại lần hai');
});

test('agent im quá 2 giờ mà còn việc → báo khẩn đúng 1 lần mỗi đợt im; agent im mà không có việc thì không báo', async () => {
  hb('antigravity', 150 * MIN);
  task('esc-1', 'produce.image', ['produce.image'], { assignee: 'antigravity' });
  hb('muse', 150 * MIN);
  db.prepare("UPDATE tasks SET state = 'DONE' WHERE json_extract(inputs, '$.assignee') = 'muse'").run();
  const p = await loadPolicy(env);
  const before = sent.length;
  assert.deepEqual(await escalateSilent(env, p, NOW), ['antigravity']);
  assert.ok(sent.slice(before).some((s) => String(s.body.text).includes('antigravity im')));
  assert.deepEqual(await escalateSilent(env, p, NOW + 5 * MIN), []);
});

test('Founder bấm Duyệt ảnh sửa → đóng QC + việc sửa + việc gốc', async () => {
  task('src-img', 'produce.image', ['produce.image'], {}, 0, 'kol-diep', 'DELIVERED');
  task('src-img-qc1', 'qc.review', ['art.direct'], { subject_task: 'src-img' });
  db.prepare("INSERT INTO assets (id, sha256, kind, uri, task_id, status, qc, created_by, created_at) VALUES ('AST-a','a','output','drive:a','src-img','qc_fail','{\"founder\":\"revise\"}','antigravity',0)").run();
  task('rev-1', 'produce.revise', ['produce.image'], { source_task: 'src-img', asset_id: 'AST-a' }, 0, 'kol-diep', 'DELIVERED');
  task('rev-1-qc1', 'qc.review', ['art.direct'], { subject_task: 'rev-1' });
  db.prepare("INSERT INTO assets (id, sha256, kind, uri, task_id, status, qc, created_by, created_at) VALUES ('AST-b','b','output','drive:b','rev-1','registered','{}','antigravity',0)").run();
  const r = await founderAssetVerdict(env, 'AST-b', 'ok', NOW);
  assert.equal(r.changed, true);
  const st = (id: string) => (db.prepare('SELECT state FROM tasks WHERE id = ?').get(id) as any).state;
  assert.equal(st('rev-1-qc1'), 'DONE'); assert.equal(st('rev-1'), 'DONE');
  assert.equal(st('src-img-qc1'), 'DONE'); assert.equal(st('src-img'), 'DONE');
});

test('kho fanpage: thiếu ảnh duyệt → PAGE_STOCK_LOW + order cho muse (1 lần/buổi); đủ thì không', async () => {
  db.prepare("INSERT OR REPLACE INTO policies (key, value, updated_by, updated_at) VALUES ('page_auto_order', 'true', 'founder', 0)").run();
  db.prepare("INSERT OR REPLACE INTO policies (key, value, updated_by, updated_at) VALUES ('pages', ?, 'founder', 0)").run(JSON.stringify([
    { kol_id: 'diep', name: 'Nhà Có Diệp', posts_per_day: 1, min_days: 3 },
    { kol_id: 'vy', name: 'Khả Vy', posts_per_day: 1, min_days: 1 },
  ]));
  task('vy-img', 'produce.image', ['produce.image'], { kol_id: 'vy' }, 0, null, 'DONE');
  db.prepare("INSERT INTO assets (id, sha256, kind, uri, task_id, status, created_by, created_at) VALUES ('AST-v','v','output','drive:v','vy-img','qc_pass','antigravity',0)").run();
  const p = await loadPolicy(env);
  const lines = await checkPageStock(env, p, NOW, 'am');
  assert.equal(lines.length, 1);
  assert.match(lines[0], /Nhà Có Diệp: còn 1\/3/); // AST-b (rev-1, kol-diep) đã duyệt ở test trước
  const order = db.prepare("SELECT * FROM tasks WHERE type = 'produce.image' AND project = 'kol-diep' AND json_extract(inputs,'$.auto') = 'page_stock'").get() as any;
  assert.equal(JSON.parse(order.inputs).assignee, 'muse');
  assert.equal((await checkPageStock(env, p, NOW, 'am')).length, 0);
  const ds = await tool('claude', 'daily_stats', {});
  assert.equal(ds.data.page_stock.find((x: any) => x.kol_id === 'vy').ok, true);
});
