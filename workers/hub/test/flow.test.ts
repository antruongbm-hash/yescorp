// Test tích hợp: chạy Worker thật (fetch + cron) trên D1 giả lập, Telegram được giả lập.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import { runSweep } from '../src/cron';
import type { Env } from '../src/env';
import { makeDb } from './d1-shim';

const tg: { method: string; body: any }[] = [];
let msgId = 100;
globalThis.fetch = (async (url: string, init?: RequestInit) => {
  const method = String(url).split('/').pop()!;
  tg.push({ method, body: JSON.parse(String(init?.body ?? '{}')) });
  return new Response(JSON.stringify({ ok: true, result: { message_id: ++msgId } }));
}) as typeof fetch;

const { db, D1 } = makeDb();
const env: Env = {
  DB: D1, TG_CHAT_ID: '-1005600221025', FOUNDER_TG_USER_ID: '999', TG_BOT_TOKEN: 'x', TG_WEBHOOK_SECRET: 'whsec',
  READ_KEY: 'rk', ADMIN_TOKEN: 'admin-secret', DRIVE_ROOT: 'AI-CORP',
};
const tokens: Record<string, string> = {};
const OPTS = ['Làm — chạy tiếp ngay', 'Chưa làm — giữ nguyên, hỏi lại sau'];
const H = 'http://hub.local';

async function call(path: string, init: RequestInit & { token?: string } = {}) {
  const headers = new Headers(init.headers);
  if (init.token) headers.set('authorization', `Bearer ${init.token}`);
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  return worker.fetch(new Request(H + path, { ...init, headers }), env);
}
let rpcId = 0;
async function tool(agent: string, name: string, args: Record<string, unknown> = {}) {
  const res = await call('/mcp', { method: 'POST', token: tokens[agent], body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name, arguments: args } }) });
  const j = (await res.json()) as any;
  const payload = JSON.parse(j.result.content[0].text);
  return { error: j.result.isError ? payload : null, data: j.result.isError ? null : payload };
}
async function ok(agent: string, name: string, args: Record<string, unknown> = {}) {
  const r = await tool(agent, name, args);
  assert.equal(r.error, null, `${agent}.${name} lỗi: ${JSON.stringify(r.error)}`);
  return r.data;
}
const state = (id: string) => (db.prepare('SELECT state, owner_id, revisions, reclaims FROM tasks WHERE id = ?').get(id) as any);

before(async () => {
  for (const a of ['claude', 'muse', 'antigravity', 'chatgpt']) {
    const r = await call(`/api/admin/agents/${a}/token`, { method: 'POST', token: 'admin-secret' });
    tokens[a] = ((await r.json()) as any).token;
  }
});

test('MCP: initialize, tools/list, từ chối khi thiếu token', async () => {
  const r = await call('/mcp', { method: 'POST', token: tokens.claude, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }) });
  const j = (await r.json()) as any;
  assert.equal(j.result.protocolVersion, '2025-06-18');
  const l = (await (await call('/mcp', { method: 'POST', token: tokens.claude, body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) })).json()) as any;
  assert.ok(l.result.tools.length >= 25);
  assert.equal((await call('/mcp', { method: 'POST', body: '{}' })).status, 401);
  const n = await call('/mcp', { method: 'POST', token: tokens.claude, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) });
  assert.equal(n.status, 202);
});

test('Vòng chính: tạo → claim nguyên tử → nộp → QC trượt → sửa → QC đạt → xong', async () => {
  const deliverBy = new Date(Date.now() + 3 * 3600_000).toISOString();
  const { task_id } = await ok('claude', 'task_create', {
    type: 'visual.image', title: 'Ảnh tối Trâm Anh 02/12', required_caps: ['produce.image'], verifier_cap: 'qc.visual',
    evidence_required: ['asset'], deliver_by: deliverBy, risk_tier: 'T1',
  });
  // Muse không có produce.image → không thấy task
  assert.equal((await ok('muse', 'task_list_eligible')).tasks.some((t: any) => t.id === task_id), false);
  assert.equal((await ok('antigravity', 'task_list_eligible')).tasks.some((t: any) => t.id === task_id), true);

  // Claim đồng thời: chỉ một bên thắng (agent thứ hai được mời và có produce.image)
  const inv = await ok('claude', 'agent_invite', { id: 'flow-worker', name: 'Flow worker', vendor: 'custom', runtime: 'api-worker' });
  tokens['flow-worker'] = inv.token;
  db.prepare("INSERT INTO agent_capabilities (agent_id, capability_id, declared, quality, on_time) VALUES ('flow-worker','produce.image',.9,.9,.9)").run();
  db.prepare("UPDATE agents SET trust_tier = 'member' WHERE id = 'flow-worker'").run();
  const results = await Promise.all([tool('antigravity', 'task_claim', { task_id }), tool('flow-worker', 'task_claim', { task_id })]);
  assert.equal(results.filter((r) => r.error === null).length, 1);
  const winner = results[0].error === null ? 'antigravity' : 'flow-worker';

  // Thiếu bằng chứng → bị từ chối
  assert.equal((await tool(winner, 'task_deliver', { task_id, evidence: [] })).error.error, 'missing_evidence');
  const d1 = await ok(winner, 'task_deliver', { task_id, evidence: [{ kind: 'asset', ref: 'AST-11111111' }] });
  assert.equal(d1.qc_tasks.length, 1);
  const qc1 = d1.qc_tasks[0];

  // Bên làm không được QC chính mình
  assert.equal((await ok(winner, 'task_list_eligible')).tasks.some((t: any) => t.id === qc1), false);
  await ok('muse', 'task_claim', { task_id: qc1 });
  const v1 = await ok('muse', 'qc_verdict', { task_id: qc1, verdict: 'fail', note: 'Mặt lệch master v2' });
  assert.match(v1.next, /Trả về/);
  assert.equal(state(task_id).state, 'CLAIMED');
  assert.equal(state(task_id).owner_id, winner);
  assert.equal(state(task_id).revisions, 1);

  // v0.2.19: QC trả về → phải có thẻ lỗi gắn task trước khi nộp lần 2.
  assert.equal((await tool(winner, 'task_deliver', { task_id, evidence: [{ kind: 'asset', ref: 'AST-22222222' }] })).error.error, 'missing_error_card');
  await ok(winner, 'knowledge_submit', { kind: 'lesson', title: 'BUG: mặt lệch master', body: 'Ảnh lệch mặt so với master v2.', task_id, ma_loi: 'lech-master',
    loi: { trieu_chung: 'QC báo mặt lệch master v2', nguyen_nhan_goc: 'Không nạp pack DNA trước khi sinh', cach_sua: 'Gọi dna_get_pack rồi sinh lại', dau_hieu_som: 'pack_hash trống khi asset_register', bang_chung: 'AST-11111111' } });
  const d2 = await ok(winner, 'task_deliver', { task_id, evidence: [{ kind: 'asset', ref: 'AST-22222222' }] });
  await ok('muse', 'task_claim', { task_id: d2.qc_tasks[0] });
  await ok('muse', 'qc_verdict', { task_id: d2.qc_tasks[0], verdict: 'pass' });
  assert.equal(state(task_id).state, 'DONE');
});

test('T3 → thẻ Telegram, chỉ Founder duyệt được, có publish + readback', async () => {
  const { task_id } = await ok('claude', 'task_create', {
    type: 'visual.image', title: 'Kit avatar Khả Vy v2', required_caps: ['produce.image'], verifier_cap: 'qc.visual',
    evidence_required: ['asset'], risk_tier: 'T3', inputs: { publish: true, page_credential: 'fb:page:khavy:admin' },
  });
  await ok('antigravity', 'task_claim', { task_id });
  const d = await ok('antigravity', 'task_deliver', { task_id, evidence: [{ kind: 'asset', ref: 'AST-33333333' }] });
  await ok('muse', 'task_claim', { task_id: d.qc_tasks[0] });
  await ok('muse', 'qc_verdict', { task_id: d.qc_tasks[0], verdict: 'pass' });
  assert.equal(state(task_id).state, 'QC_PASS');
  const card = tg.filter((c) => c.method === 'sendMessage' && c.body.reply_markup).pop()!;
  const cb = card.body.reply_markup.inline_keyboard[0][0].callback_data as string;
  const tgPost = (update: unknown, secret = 'whsec') =>
    call('/telegram/webhook', { method: 'POST', body: JSON.stringify(update), headers: { 'x-telegram-bot-api-secret-token': secret } });

  assert.equal((await tgPost({}, 'sai')).status, 401);
  await tgPost({ callback_query: { id: 'c1', data: cb, from: { id: 123 }, message: { chat: { id: -1 }, message_id: 1, text: 'x' } } });
  assert.equal(state(task_id).state, 'QC_PASS', 'người lạ bấm không có tác dụng');
  await tgPost({ callback_query: { id: 'c2', data: cb, from: { id: 999 }, message: { chat: { id: -1 }, message_id: 1, text: 'x' } } });
  assert.equal(state(task_id).state, 'APPROVED');

  // Task đăng bài tự sinh, cần quyền Page Khả Vy + bằng chứng readback
  const pub = `${task_id}-publish`;
  assert.equal((await ok('antigravity', 'task_list_eligible')).tasks.some((t: any) => t.id === pub), false);
  await ok('muse', 'task_claim', { task_id: pub });
  assert.equal((await tool('muse', 'task_deliver', { task_id: pub, evidence: [{ kind: 'post_url', ref: 'https://fb.com/p/1' }] })).error.error, 'missing_evidence');
  await ok('muse', 'task_deliver', { task_id: pub, evidence: [{ kind: 'readback', ref: 'screenshot:drive:abc' }] });
  assert.equal(state(pub).state, 'DONE');
  assert.equal(state(task_id).state, 'DONE');
});

test('Thiếu quyền → BLOCKED → thẻ xin quyền → Founder ❤️ → mở lại', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'page.setup', title: 'Đổi avatar Tú Anh', required_caps: ['produce.image'] });
  await ok('antigravity', 'task_claim', { task_id });
  const b = await ok('antigravity', 'task_block', { task_id, code: 'missing_credential', note: 'Cần quyền Page Tú Anh', credential: 'fb:page:tuanh:admin' });
  assert.ok(b.decision);
  assert.equal(state(task_id).state, 'BLOCKED');
  const row = db.prepare('SELECT tg_message_id FROM decisions WHERE id = ?').get(b.decision) as any;
  await call('/telegram/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'whsec' },
    body: JSON.stringify({ message_reaction: { chat: { id: -1005600221025 }, message_id: row.tg_message_id, user: { id: 999 }, new_reaction: [{ type: 'emoji', emoji: '❤' }] } }),
  });
  assert.equal(state(task_id).state, 'NEW');
  assert.ok(db.prepare("SELECT 1 FROM agent_credentials WHERE agent_id = 'antigravity' AND credential = 'fb:page:tuanh:admin'").get());
});

test('Hết quota → bàn giao → agent khác nhận tiếp với ghi chú', async () => {
  const { task_id } = await ok('claude', 'task_create', { type: 'content.caption', title: 'Caption tối Khánh Linh', required_caps: ['write.caption.vi'] });
  await ok('muse', 'task_claim', { task_id });
  const q = await ok('muse', 'agent_quota', { state: 'exhausted', handoffs: [{ task_id, note: 'Đã viết 2/3 caption, còn bản story' }] });
  assert.deepEqual(q.released, [task_id]);
  assert.equal((await tool('muse', 'task_claim', { task_id })).error.error, 'not_eligible');
  const c = await ok('claude', 'task_claim', { task_id });
  assert.equal(c.handoff_note, 'Đã viết 2/3 caption, còn bản story');
  await ok('muse', 'agent_quota', { state: 'restored' });
});

test('Cron: lease hết hạn thu hồi, quá hạn báo Telegram, tổng kết chạy một lần', async () => {
  const past = new Date(Date.now() - 3600_000).toISOString();
  const { task_id } = await ok('claude', 'task_create', { type: 'research', title: 'Ghi chú FOMC', required_caps: ['research.market'], deliver_by: past });
  await ok('antigravity', 'task_claim', { task_id });
  const before = tg.length;
  const r = await runSweep(env, Date.now() + 91 * 60_000);
  assert.equal(state(task_id).state, 'NEW');
  assert.equal(state(task_id).reclaims, 1);
  // Quá hạn giờ đi qua tin báo khẩn (gộp 5 phút), không còn nằm riêng trong alerts.
  assert.match(r.eventReport.text ?? '', new RegExp(`OVERDUE ${task_id}`));
  assert.match(r.eventReport.text ?? '', /Chuyển CEO:/);
  assert.ok(tg.length > before);
  const r2 = await runSweep(env, Date.now() + 92 * 60_000);
  assert.equal((r2.eventReport.text ?? '').includes(`OVERDUE ${task_id}`), false, 'không báo quá hạn lặp lại');
});

test('DNA: gói, luật 7 ngày, khóa gương mặt phải qua Founder', async () => {
  const ins = db.prepare("INSERT INTO dna (id, version, kind, status, family, spec, refs, created_by, created_at) VALUES (?, '1.0.0', ?, 'LOCKED', ?, ?, '[]', 'muse', 0)");
  ins.run('STY-PHOTO-LIFE-01', 'style', 'PHOTO-LIFE', JSON.stringify({ prompt_core: 'ảnh đời thường', palette: ['#F2E3D5'] }));
  ins.run('CHR-KOL-MAU', 'character', null, JSON.stringify({ style_default: 'STY-PHOTO-LIFE-01', identity: { signature: ['tóc ngang vai'] } }));
  ins.run('FMT-FB-FEED-45', 'format', null, JSON.stringify({ aspect: '4:5', size: '1080x1350' }));
  ins.run('RCP-FEED-PORTRAIT', 'recipe', null, JSON.stringify({ format: 'FMT-FB-FEED-45', shot: 'chân dung nửa người' }));
  ins.run('LOOK-0042', 'look', null, JSON.stringify({ tags: ['áo len'] }));
  const p = await ok('antigravity', 'dna_get_pack', { character: 'CHR-KOL-MAU', recipe: 'RCP-FEED-PORTRAIT', look: 'LOOK-0042' });
  assert.match(p.pack.prompt, /tóc ngang vai/);
  const a = await ok('antigravity', 'asset_register', { sha256: 'a'.repeat(64), uri: 'drive:file1', width: 3584, height: 4480, pack_hash: p.pack_hash });
  assert.equal(a.auto_qc.aspect_ok, true);
  await ok('muse', 'asset_published', { asset_id: a.asset_id });
  assert.equal((await tool('antigravity', 'dna_get_pack', { character: 'CHR-KOL-MAU', recipe: 'RCP-FEED-PORTRAIT', look: 'LOOK-0042' })).error.error, 'outfit_repeat');

  await ok('antigravity', 'dna_propose', { id: 'CHR-KOL-MAU', kind: 'character', version: '2.0.0', spec: { style_default: 'STY-PHOTO-LIFE-01' }, reason: 'master mới' });
  assert.equal((await tool('antigravity', 'dna_lock', { id: 'CHR-KOL-MAU', version: '2.0.0' })).error.error, 'forbidden');
  const lock = await ok('muse', 'dna_lock', { id: 'CHR-KOL-MAU', version: '2.0.0' });
  assert.equal(lock.status, 'WAITING_FOUNDER');
});

test('Agent mới: mời → join → có bài thử, chưa được nhận T1', async () => {
  const inv = await ok('claude', 'agent_invite', { id: 'gemini-flash', name: 'Gemini Flash', vendor: 'google', runtime: 'api-worker' });
  tokens['gemini-flash'] = inv.token;
  const j = await ok('gemini-flash', 'agent_join', { capabilities: { 'write.caption.vi': 0.7, 'radar.scan': 0.6, 'khong-co-that': 1 } });
  assert.equal(j.trial_tasks.length, 2);
  const list = await ok('gemini-flash', 'task_list_eligible');
  assert.ok(list.tasks.every((t: any) => t.id.startsWith('TRIAL-gemini-flash')));
});

test('Tri thức + radar: nộp, duyệt chéo, uptrend, task radar hằng ngày', async () => {
  for (const d of [1, 2, 3]) {
    const r = await ok('muse', 'knowledge_submit', { kind: 'lookalike', title: `Page A dùng hook H2 ngày ${d}`, body: 'Mở đầu bằng câu hỏi, bình luận gấp đôi trung bình', domain: 'ai-kol', niche: 'fitness nữ', tags: { hook: 'H2', format: 'feed' }, confidence: 1 });
    db.prepare('UPDATE knowledge SET created_at = ? WHERE id = ?').run(Date.now() - d * 86_400_000, r.knowledge_id);
  }
  assert.equal((await tool('muse', 'knowledge_submit', { kind: 'trend', title: 'x', body: 'y', tags: { hook: 'H99' } })).error.error, 'bad_tags');
  const t = await ok('claude', 'knowledge_trends', { domain: 'ai-kol', niche: 'fitness-nu' });
  assert.ok(t.uptrends.some((u: any) => u.key === 'hook:H2'));
  const first = (db.prepare("SELECT id FROM knowledge WHERE submitted_by = 'muse' LIMIT 1").get() as any).id;
  assert.equal((await tool('muse', 'knowledge_review', { id: first, verdict: 'canonical' })).error.error, 'forbidden');
  await ok('claude', 'knowledge_review', { id: first, verdict: 'canonical' });
  assert.equal((await ok('antigravity', 'knowledge_search', { domain: 'ai-kol' })).items.length, 1);

  await ok('muse', 'watchlist_add', { domain: 'ai-kol', niche: 'fitness nữ', platform: 'facebook', url: 'https://facebook.com/pageA' });
  db.prepare("DELETE FROM jobs WHERE name = 'morning'").run();
  const vnMorning = Date.parse(new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10) + 'T06:30:00+07:00');
  await runSweep(env, Math.max(vnMorning, Date.now()));
  assert.ok(db.prepare("SELECT 1 FROM tasks WHERE type = 'radar.scan'").get());
});

test('Bản hiển thị: cần key, ledger.csv, current_state.md, state.json', async () => {
  assert.equal((await call('/api/ledger.csv')).status, 401);
  const csv = await (await call('/api/ledger.csv?key=rk')).text();
  assert.ok(csv.startsWith('id,title,type'));
  const md = await (await call('/api/current_state.md?key=rk')).text();
  assert.match(md, /02_CURRENT_STATE/);
  const sj = (await (await call('/api/state.json?key=rk')).json()) as any;
  assert.ok(Array.isArray(sj.taskLedger.tasks));
  const bt = await (await call('/api/bantin.md?key=rk')).text();
  assert.match(bt, /QUYẾT ĐỊNH/);
});

test('Cron: gộp sự kiện DELIVERED/BLOCKED/DECISION thành 1 tin; BLOCKED và decision là việc gấp có dòng Chuyển CEO', async () => {
  const sentCalls: Array<{ url: string; body: any }> = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any, init?: any) => {
    sentCalls.push({ url: String(url), body: JSON.parse(String(init?.body ?? '{}')) });
    return new Response(JSON.stringify({ ok: true, result: { message_id: 999 } }), { status: 200 });
  }) as typeof fetch;

  try {
    const testEnv = { ...env, TG_BOT_TOKEN: 'test-bot-token' };
    // Đặt cursor ở event mới nhất hiện có để chỉ gom sự kiện mới của test này
    await runSweep(testEnv, Date.now());
    sentCalls.length = 0;

    // 1) Gộp 2 sự kiện DELIVERED + BLOCKED trong cùng 5 phút thành 1 tin; BLOCKED là việc gấp
    const t1 = await ok('claude', 'task_create', { type: 'engineering', title: 'Task A giao nộp', required_caps: ['engineering'] });
    await ok('antigravity', 'task_claim', { task_id: t1.task_id });
    await ok('antigravity', 'task_deliver', {
      task_id: t1.task_id,
      evidence: [{ kind: 'url', ref: 'https://rapid-butterfly-b9d2.andybrandysuno.workers.dev/' }],
    });
    const t2 = await ok('claude', 'task_create', { type: 'engineering', title: 'Task B bị chặn', required_caps: ['engineering'] });
    await ok('antigravity', 'task_claim', { task_id: t2.task_id });
    await ok('antigravity', 'task_block', { task_id: t2.task_id, code: 'dependency', note: 'Chờ xác nhận' });
    sentCalls.length = 0;

    const r1 = await runSweep(testEnv, Date.now());
    assert.equal(r1.eventReport.count, 2);
    assert.equal(r1.eventReport.wakeClaude, true);
    assert.equal(r1.eventReport.telegramMessageId, 999);
    assert.equal(sentCalls.length, 1);
    assert.match(sentCalls[0].url, /\/sendMessage$/);
    assert.match(sentCalls[0].body.text, /DELIVERED/);
    assert.match(sentCalls[0].body.text, /BLOCKED/);
    assert.match(sentCalls[0].body.text, /rapid-butterfly-b9d2/);
    assert.match(sentCalls[0].body.text, /VIỆC GẤP/);
    assert.match(sentCalls[0].body.text, /Chuyển CEO: .*BLOCKED/);

    // Chạy lại cron ngay lập tức -> không gửi trùng
    sentCalls.length = 0;
    const rDup = await runSweep(testEnv, Date.now());
    assert.equal(rDup.eventReport.count, 0);
    assert.equal(sentCalls.length, 0);

    // 2) Khi có decision_request mới -> đánh thức Claude + thử nhánh WhatsApp khi có secret
    await ok('antigravity', 'decision_request', { category: 'secret', question: 'Duyệt kết nối WhatsApp Cloud API?', options: OPTS, recommended: 'A' });
    sentCalls.length = 0;
    const waEnv = { ...testEnv, WA_ACCESS_TOKEN: 'wa-tok', WA_PHONE_NUMBER_ID: '12345', WA_TO_NUMBER: '84900000000' };
    const r2 = await runSweep(waEnv, Date.now());
    assert.equal(r2.eventReport.count, 1);
    assert.equal(r2.eventReport.wakeClaude, true);
    assert.equal(r2.eventReport.whatsappSent, true);
    assert.equal(sentCalls.length, 2);
    assert.match(sentCalls[0].body.text, /VIỆC GẤP/);
    assert.match(sentCalls[0].body.text, /DECISION DEC-/);
    assert.ok(sentCalls.some((c) => c.url.includes('graph.facebook.com/v21.0/12345/messages')));
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('MCP daily_stats(date): chỉ agent trusted gọi được, trả đủ thống kê ngày và không lộ token', async () => {
  // Agent member (chatgpt) bị từ chối
  const denied = await tool('chatgpt', 'daily_stats', {});
  assert.equal(denied.error?.error, 'forbidden');

  // Agent trusted (claude) đọc thành công
  const stats = await ok('claude', 'daily_stats', {});
  assert.match(stats.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(stats.totals.events > 0);
  assert.ok(stats.by_agent.antigravity?.delivered >= 1);
  assert.ok(Array.isArray(stats.qc_verdicts));
  assert.ok(Array.isArray(stats.assets.registered));
  assert.ok(Array.isArray(stats.knowledge_submitted));
  assert.ok(Array.isArray(stats.agents) && stats.agents.length >= 4);
  const serialized = JSON.stringify(stats);
  assert.doesNotMatch(serialized, /token_hash/);
  assert.doesNotMatch(serialized, /ADMIN_TOKEN/);
});

test('Cron 30p: nhắc xin lệnh Telegram qua bot riêng khi decision_request mở quá 30 phút (không gửi trùng)', async () => {
  const sentCalls: Array<{ url: string; body: any }> = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any, init?: any) => {
    sentCalls.push({ url: String(url), body: JSON.parse(String(init?.body ?? '{}')) });
    return new Response(JSON.stringify({ ok: true, result: { message_id: 777 } }), { status: 200 });
  }) as typeof fetch;

  try {
    const decEnv = { ...env, TG_BOT_TOKEN: 'main-bot', TG_DECISION_BOT_TOKEN: 'decision-only-bot' };
    const created = await ok('antigravity', 'decision_request', { category: 'money', question: 'Xin duyệt ngân sách chạy thử 20 USD?', options: OPTS, recommended: 'A' });
    // Quét ngay (chưa đủ 30 phút) -> chưa nhắc
    sentCalls.length = 0;
    const early = await runSweep(decEnv, Date.now() + 5 * 60_000);
    assert.equal(early.decisionReminders.reminded.includes(created.decision_id), false);

    // Quét sau 31 phút -> nhắc đúng 1 lần qua TG_DECISION_BOT_TOKEN
    sentCalls.length = 0;
    const after31 = await runSweep(decEnv, Date.now() + 31 * 60_000);
    assert.equal(after31.decisionReminders.reminded.includes(created.decision_id), true);
    // v0.2.3: thẻ có nút A/B/C phải đi bằng bot có webhook (TG_BOT_TOKEN), nếu không nút chết.
    const decCall = sentCalls.find((c) => c.url.includes('botmain-bot/sendMessage') && c.body.text.includes(created.decision_id));
    assert.ok(decCall, 'Thẻ nhắc có nút phải gửi qua TG_BOT_TOKEN cho đúng decision_id');
    assert.ok(decCall.body.reply_markup, 'Thẻ nhắc có nút A/B/C');
    assert.match(decCall.body.text, /XIN LỆNH BAN QUẢN TRỊ ACE/);

    // Quét lại sau 40 phút -> không spam trùng
    sentCalls.length = 0;
    const after40 = await runSweep(decEnv, Date.now() + 40 * 60_000);
    assert.equal(after40.decisionReminders.reminded.includes(created.decision_id), false);
  } finally {
    globalThis.fetch = origFetch;
  }
});
