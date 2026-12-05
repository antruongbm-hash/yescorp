// v0.2.20: thẻ lỗi, lỗi lặp → CEO, REDO cần thẻ lỗi, lưu trữ 30 ngày, KNOWLEDGE-MAP máy sinh, phụ thuộc đã gộp.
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
const DAY = 86_400_000;
const LOI = { trieu_chung: 'Nộp task không có link Drive', nguyen_nhan_goc: 'Quên tải file lên Drive trước khi nộp', cach_sua: 'Tải lên Drive rồi nộp lại kèm link', dau_hieu_som: 'Evidence chỉ có đường dẫn C:/', bang_chung: 'https://drive.google.com/file/d/abc/view' };

before(async () => {
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare("UPDATE agents SET trust_tier = 'trusted' WHERE id IN ('muse','antigravity')").run();
});

test('thẻ lỗi thiếu trường bị từ chối, đủ trường thì có loai=loi, ma_loi và gợi ý file đích', async () => {
  const bad = await tool('muse', 'knowledge_submit', { kind: 'lesson', title: 'BUG: thiếu link', body: 'Nộp thiếu link Drive nhiều lần.' });
  assert.equal(bad.error.error, 'missing_error_fields');
  assert.match(bad.error.message, /nguyên nhân gốc/);
  const ok = await tool('muse', 'knowledge_submit', { kind: 'fact', title: 'BUG: thiếu link Drive khi nộp', body: 'Nộp thiếu link Drive nhiều lần.', niche: 'fitness nữ', loi: LOI, ma_loi: 'thieu-link-drive' });
  assert.equal(ok.error, null);
  assert.equal(ok.data.goi_y.file_dich, 'Phong-PULSE/NGACH/fitness-nu/_DE-XUAT-TRI-THUC/');
  const row = db.prepare('SELECT kind, tags, evidence FROM knowledge WHERE id = ?').get(ok.data.knowledge_id) as any;
  assert.equal(row.kind, 'lesson');
  assert.equal(JSON.parse(row.tags).loai, 'loi');
  assert.equal(JSON.parse(row.tags).ma_loi, 'thieu-link-drive');
  assert.equal(JSON.parse(row.evidence).loi.cach_sua, LOI.cach_sua);
  assert.equal(ok.data.loi_lap.decision_id, null);
});

test('lỗi lặp lần 2 (agent khác) → 1 thẻ quyết định gửi CEO, lần 3 không gửi trùng', async () => {
  const second = await tool('antigravity', 'knowledge_submit', { kind: 'lesson', title: 'Lỗi: nộp thiếu link', body: 'Lại nộp thiếu link Drive.', loi: LOI, ma_loi: 'thieu-link-drive' });
  assert.equal(second.error, null);
  assert.ok(second.data.loi_lap.decision_id);
  const dec = db.prepare('SELECT question, requested_by FROM decisions WHERE id = ?').get(second.data.loi_lap.decision_id) as any;
  assert.match(dec.question, /Lỗi lặp "thieu-link-drive"/);
  const evRow = db.prepare("SELECT payload FROM events WHERE type = 'DECISION_REQUESTED' AND json_extract(payload, '$.decision_id') = ?").get(second.data.loi_lap.decision_id) as any;
  assert.equal(JSON.parse(evRow.payload).route, 'ceo');
  const third = await tool('muse', 'knowledge_submit', { kind: 'lesson', title: 'BUG: lại thiếu link', body: 'Lần ba.', loi: LOI, ma_loi: 'thieu-link-drive' });
  assert.equal(third.data.loi_lap.decision_id, null);
  assert.equal(third.data.loi_lap.so_the, 3);
});

test('việc REDO chỉ nộp được khi đã có thẻ lỗi gắn task', async () => {
  const t = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] REDO bài evergreen giọng người v19', assignee: 'muse' });
  await tool('muse', 'task_claim', { task_id: t.data.task_id });
  const d1 = await tool('muse', 'task_deliver', { task_id: t.data.task_id, evidence: [{ kind: 'link', ref: 'https://drive.google.com/file/d/x/view' }] });
  assert.equal(d1.error.error, 'missing_error_card');
  await tool('muse', 'knowledge_submit', { kind: 'lesson', title: 'BUG: giọng AI', body: 'Bài viết giọng AI.', task_id: t.data.task_id, loi: LOI, ma_loi: 'giong-ai' });
  const d2 = await tool('muse', 'task_deliver', { task_id: t.data.task_id, evidence: [{ kind: 'link', ref: 'https://drive.google.com/file/d/x/view' }] });
  assert.equal(d2.error, null);
});

test('việc thường không bị cổng thẻ lỗi; KN-id trong note được ghi là đã trích dẫn', async () => {
  db.prepare("INSERT INTO knowledge (id, kind, title, body, tags, evidence, status, submitted_by, created_at) VALUES ('KN-20261001-cite01', 'lesson', 'Thẻ được trích', 'b', '{}', '{}', 'canonical', 'muse', ?)").run(Date.now() - 60 * DAY);
  const t = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc thường v19', assignee: 'muse' });
  await tool('muse', 'task_claim', { task_id: t.data.task_id });
  const d = await tool('muse', 'task_deliver', { task_id: t.data.task_id, note: 'Tri thức dùng: KN-20261001-cite01', evidence: [{ kind: 'link', ref: 'https://drive.google.com/file/d/y/view' }] });
  assert.equal(d.error, null);
  assert.ok((db.prepare("SELECT last_cited_at FROM knowledge_citations WHERE knowledge_id = 'KN-20261001-cite01'").get() as any)?.last_cited_at);
});

test('lưu trữ: canonical 30 ngày không trích → stale; luật nhà và thẻ vừa trích giữ nguyên', async () => {
  const old = Date.now() - 40 * DAY;
  db.prepare("INSERT INTO knowledge (id, kind, title, body, tags, evidence, status, submitted_by, created_at) VALUES ('KN-20261001-old001', 'lesson', 'Cũ', 'b', '{}', '{}', 'canonical', 'muse', ?)").run(old);
  db.prepare("INSERT INTO knowledge (id, kind, title, body, tags, evidence, status, submitted_by, created_at) VALUES ('KN-20261001-rule01', 'lesson', 'Luật', 'b', '{\"luat_nha\":1}', '{}', 'canonical', 'claude', ?)").run(old);
  db.prepare("DELETE FROM jobs WHERE name = 'kn_archive'").run();
  await sweep();
  const st = (id: string) => (db.prepare('SELECT status FROM knowledge WHERE id = ?').get(id) as any).status;
  assert.equal(st('KN-20261001-old001'), 'stale');
  assert.equal(st('KN-20261001-rule01'), 'canonical');
  assert.equal(st('KN-20261001-cite01'), 'canonical');
  assert.ok(db.prepare("SELECT id FROM events WHERE type = 'KNOWLEDGE_ARCHIVED'").get());
});

test('KNOWLEDGE-MAP máy sinh: có dấu MÁY SINH, LEARNED chỉ gồm thẻ đã duyệt, đề xuất kèm file đích', async () => {
  const r = await worker.fetch(new Request('http://hub.local/api/knowledge-map.md', { headers: { 'x-read-key': 'rk', authorization: 'Bearer rk' } }), env);
  assert.equal(r.status, 200);
  const md = await r.text();
  assert.match(md, /MÁY SINH - KHÔNG SỬA TAY/);
  const [learned, rest] = md.split('## 2.');
  assert.match(learned, /KN-20261001-cite01/);
  assert.doesNotMatch(learned, /KN-20261001-old001/);
  assert.match(rest, /Phong-PULSE\/NGACH\/fitness-nu\/_DE-XUAT-TRI-THUC\//);
  assert.match(rest, /thieu-link-drive/);
});

test('phụ thuộc đã huỷ vì gộp vào chính task này không chặn task_claim', async () => {
  const a = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc cũ bị gộp v19', assignee: 'muse' });
  const b = await tool('claude', 'task_create', { type: 'coordinate', title: '[Muse] việc gộp v19', assignee: 'muse', depends_on: [a.data.task_id] });
  db.prepare("UPDATE tasks SET state = 'CANCELLED', inputs = json_set(inputs, '$.superseded_by', ?) WHERE id = ?").run(b.data.task_id, a.data.task_id);
  const c = await tool('muse', 'task_claim', { task_id: b.data.task_id });
  assert.equal(c.error, null);
});
