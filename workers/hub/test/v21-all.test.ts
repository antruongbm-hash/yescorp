// v0.2.21: lệnh "/all <nội dung>" của Founder trong room → thông báo hub cho mọi agent, phải xác nhận (Don 05/12).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import type { Env } from '../src/env';
import { makeDb } from './d1-shim';
import { parseAllCommand } from '../src/v13';

const sent: any[] = [];
globalThis.fetch = (async (_u: string, init?: RequestInit) => { sent.push(JSON.parse(String(init?.body ?? '{}'))); return new Response(JSON.stringify({ ok: true, result: { message_id: 9 } })); }) as typeof fetch;
const { db, D1 } = makeDb();
const env = { DB: D1, TG_CHAT_ID: '-100group', TG_BOT_TOKEN: 'x', TG_WEBHOOK_SECRET: 'whsec-long-enough-1234', READ_KEY: 'rk', ADMIN_TOKEN: 'admin-secret', FOUNDER_TG_USER_ID: '999' } as unknown as Env;
const tokens: Record<string, string> = {};
let rpc = 0, upd = 1, mid = 100;
async function tool(agent: string, name: string, args: Record<string, unknown> = {}) {
  const headers = new Headers({ authorization: `Bearer ${tokens[agent]}`, 'content-type': 'application/json' });
  const res = await worker.fetch(new Request('http://hub.local/mcp', { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: ++rpc, method: 'tools/call', params: { name, arguments: args } }) }), env);
  const j = (await res.json()) as any;
  return JSON.parse(j.result.content[0].text);
}
const hook = (message: Record<string, unknown>) => worker.fetch(new Request('http://hub.local/telegram/webhook', { method: 'POST',
  headers: { 'x-telegram-bot-api-secret-token': 'whsec-long-enough-1234', 'content-type': 'application/json' }, body: JSON.stringify({ update_id: ++upd, message }) }), env);
const say = (text: string, from = 999, extra: Record<string, unknown> = {}) => hook({ message_id: ++mid, from: { id: from }, chat: { id: '-100group' }, text, ...extra });

before(async () => {
  for (const a of ['claude', 'muse', 'antigravity']) {
    const r = await worker.fetch(new Request(`http://hub.local/api/admin/agents/${a}/token`, { method: 'POST', headers: { authorization: 'Bearer admin-secret' } }), env);
    tokens[a] = ((await r.json()) as any).token;
  }
  db.prepare('UPDATE agents SET last_heartbeat = ? WHERE id IN (\'claude\',\'muse\',\'antigravity\')').run(Date.now());
});

test('parseAllCommand: /all đầu, cuối, /all@bot; bỏ tag bot; không nhận /allow hay a/all', () => {
  assert.equal(parseAllCommand('/all @tieude_aicorp_bot @bedepsayyes_bot Antigravity nghiên cứu sâu ok')?.body, 'Antigravity nghiên cứu sâu ok');
  assert.equal(parseAllCommand('Thử 1 tuần rồi update /all @tieude_aicorp_bot')?.body, 'Thử 1 tuần rồi update');
  assert.equal(parseAllCommand('/all@AICorpHaiDang_bot họp 9h')?.body, 'họp 9h');
  assert.equal(parseAllCommand('/allow x'), null);
  assert.equal(parseAllCommand('xem https://a/all nhé'), null);
});

test('Founder gõ /all → 1 thông báo cho mọi agent đang chạy, bot đọc lại, Telegram gửi lại không tạo trùng', async () => {
  sent.length = 0;
  const upd0 = upd + 1;
  await say('/all Tối nay chốt lịch 2 bài/Page @tieude_aicorp_bot');
  const rows = db.prepare('SELECT * FROM announcements').all() as any[];
  assert.equal(rows.length, 1);
  assert.deepEqual(JSON.parse(rows[0].targets).sort(), ['antigravity', 'claude', 'muse']);
  assert.equal(rows[0].created_by, 'founder');
  assert.equal(rows[0].body, 'Tối nay chốt lịch 2 bài/Page');
  assert.match(sent.at(-1).text, /Đã gửi ANN-.* tới 3 agent/);
  // Telegram gửi lại đúng update đó
  await worker.fetch(new Request('http://hub.local/telegram/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'whsec-long-enough-1234', 'content-type': 'application/json' },
    body: JSON.stringify({ update_id: upd0, message: { message_id: mid, from: { id: 999 }, chat: { id: '-100group' }, text: '/all Tối nay chốt lịch 2 bài/Page @tieude_aicorp_bot' } }) }), env);
  assert.equal((db.prepare('SELECT COUNT(*) n FROM announcements').get() as any).n, 1);
  // Agent thấy ở heartbeat và xác nhận được
  const hb = await tool('muse', 'agent_heartbeat', {});
  assert.equal(hb.announcements?.[0]?.id, rows[0].id);
  const ack = await tool('muse', 'announce_ack', { announcement_id: rows[0].id, note: 'Đã cập nhật lịch đăng trong file làm việc' });
  assert.equal(ack.acked, true);
});

test('/all trống thì hướng dẫn; trả lời 1 tin bằng /all thì chuyển tin đó; người khác gõ /all thì bỏ qua', async () => {
  sent.length = 0;
  await say('/all');
  assert.match(sent.at(-1).text, /cần kèm nội dung/);
  await say('/all', 999, { reply_to_message: { message_id: 5, text: 'Báo cáo traffic 10 Page hôm qua' } });
  const r = db.prepare('SELECT body FROM announcements ORDER BY created_at DESC, rowid DESC LIMIT 1').get() as any;
  assert.match(r.body, /Trả lời tin: Báo cáo traffic 10 Page/);
  const before = (db.prepare('SELECT COUNT(*) n FROM announcements').get() as any).n;
  await say('/all ai đó khác', 12345);
  assert.equal((db.prepare('SELECT COUNT(*) n FROM announcements').get() as any).n, before);
});
