// v0.2.11: duyệt thay khi CEO im 2 giờ (theo vai/năng lực), tự chọn người duyệt DNA khác người đề xuất, gói DNA từ character sheet.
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
const ceoActive = (agoMin: number) => {
  db.prepare("DELETE FROM events WHERE actor = 'claude'").run();
  db.prepare('UPDATE agents SET last_heartbeat = ? WHERE id = ?').run(Date.now() - agoMin * MIN, 'claude');
};

before(async () => {
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare("UPDATE agents SET trust_tier = 'trusted' WHERE id IN ('muse','antigravity')").run();
});

test('CEO còn trực (<2h): agent khác không chốt được quyết định của CEO', async () => {
  const d = await tool('antigravity', 'decision_request', { question: 'Watcher 5 hay 10 phút?', options: ['5 phút — nhanh', '10 phút — đỡ quota'] });
  assert.equal(d.data.route, 'ceo');
  ceoActive(30);
  const r = await tool('muse', 'decision_resolve', { decision_id: d.data.decision_id, choice: 'A' });
  assert.equal(r.error.error, 'forbidden');
  assert.match(r.error.message, /CEO mới im 30 phút/);
});

test('CEO im quá 2h: agent trusted có năng lực duyệt chốt thay, ghi DELEGATED_APPROVAL; không tự chốt việc mình xin', async () => {
  const d = await tool('antigravity', 'decision_request', { question: 'Render 2K hay 4K?', options: ['2K — nhanh', '4K — nét'] });
  ceoActive(150);
  const own = await tool('antigravity', 'decision_request', { question: 'Nghỉ 10 phút?', options: ['Có — nghỉ', 'Không — làm tiếp'] });
  ceoActive(150);
  const r = await tool('muse', 'decision_resolve', { decision_id: d.data.decision_id, choice: 'B', note: 'CEO offline' });
  assert.equal(r.data.status, 'decided');
  assert.equal(r.data.delegated, true);
  const e = db.prepare("SELECT payload FROM events WHERE type = 'DELEGATED_APPROVAL' AND actor = 'muse'").get() as any;
  assert.ok(e, 'có log duyệt thay');
  assert.ok(JSON.parse(e.payload).ceo_silent_min >= 150);
  // antigravity chỉ có năng lực sản xuất (không thuộc delegate_caps) → không duyệt thay
  const ag = await tool('antigravity', 'decision_resolve', { decision_id: own.data.decision_id, choice: 'A' });
  assert.equal(ag.error.error, 'forbidden');
  // muse xin thì muse không tự chốt
  const m = await tool('muse', 'decision_request', { question: 'Đăng tối nay?', options: ['Đăng — 21h', 'Chưa — mai'] });
  ceoActive(150);
  const self = await tool('muse', 'decision_resolve', { decision_id: m.data.decision_id, choice: 'A' });
  assert.equal(self.error.error, 'separation_of_duties');
});

test('Việc thuộc Founder: không ai duyệt thay kể cả khi CEO im', async () => {
  const d = await tool('antigravity', 'decision_request', { question: 'Đổi token bot?', options: ['Đổi — mới', 'Giữ — cũ'], category: 'secret' });
  assert.equal(d.data.route, 'founder');
  ceoActive(300);
  const r = await tool('muse', 'decision_resolve', { decision_id: d.data.decision_id, choice: 'A' });
  assert.equal(r.error.error, 'forbidden');
});

test('DNA: hub tự giao việc duyệt cho người khác người đề xuất; chỉ có Art Director đề xuất → về CEO; CEO khóa nhân vật = thẻ Founder', async () => {
  await tool('muse', 'dna_propose', { id: 'kolx', kind: 'character', version: '1.0.0', spec: { name: 'X' } });
  const t = db.prepare("SELECT required_caps, inputs FROM tasks WHERE id = 'DNAREV-kolx-1-0-0'").get() as any;
  assert.equal(JSON.parse(t.inputs).assignee, 'claude');
  assert.deepEqual(JSON.parse(t.required_caps), []);
  const el = await tool('claude', 'task_list_eligible', { limit: 50 });
  assert.ok(el.data.tasks.some((x: any) => x.id === 'DNAREV-kolx-1-0-0'), 'CEO thấy việc duyệt');
  const lock = await tool('claude', 'dna_lock', { id: 'kolx', version: '1.0.0' });
  assert.equal(lock.data.status, 'WAITING_FOUNDER');
  const ag = await tool('antigravity', 'dna_lock', { id: 'kolx', version: '1.0.0' });
  assert.equal(ag.error.error, 'forbidden');
});

test('dna_get_pack: nhân vật chưa có DNA LOCKED + task có prompt → gói sheet_exception dùng được cho asset_register', async () => {
  db.prepare(`INSERT INTO tasks (id, type, title, state, required_caps, inputs, sla_start, created_by, created_at, updated_at)
              VALUES ('img-1','produce.image','Ảnh','NEW','["produce.image"]',?,0,'claude',0,0)`)
    .run(JSON.stringify({ kol_id: 'khavy', assignee: 'antigravity', prompt: 'realistic candid iPhone 4:5 photo of Kha Vy in a sunlit Saigon cafe, natural light', negative: 'child, text' }));
  const p = await tool('antigravity', 'dna_get_pack', { task_id: 'img-1' });
  assert.equal(p.data.fallback, true);
  assert.equal(p.data.pack.source, 'sheet_exception:task');
  assert.deepEqual(p.data.pack.negative, ['child', 'text']);
  const reg = await tool('antigravity', 'asset_register', { sha256: 'a'.repeat(64), uri: 'drive://x', width: 1080, height: 1350, task_id: 'img-1', pack_hash: p.data.pack_hash });
  assert.ok(reg.data.asset_id, JSON.stringify(reg));
  // không có prompt, không có policy → vẫn báo lỗi như cũ
  const none = await tool('antigravity', 'dna_get_pack', { character: 'tuanh' });
  assert.equal(none.error.error, 'dna_not_found');
  // policy sheet_fallback theo kol_id
  db.prepare("INSERT INTO policies (key, value, updated_by, updated_at) VALUES ('sheet_fallback', ?, 'claude', 0)").run(JSON.stringify({ tuanh: { prompt: 'realistic candid iPhone photo of Tu Anh with curly hair at a street food stall' } }));
  const pol = await tool('antigravity', 'dna_get_pack', { character: 'tuanh' });
  assert.equal(pol.data.pack.source, 'sheet_exception:policy');
});
