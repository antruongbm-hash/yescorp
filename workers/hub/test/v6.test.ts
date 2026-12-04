// v0.2.8: mỗi agent một bot Telegram riêng — Don tag bot → tg_inbox → agent trả lời bằng bot của mình.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';
import type { Env } from '../src/env';
import { runSweep } from '../src/cron';
import { addressedToBot, hookSecret, stripBotMention } from '../src/agentbots';
import { makeDb } from './d1-shim';

const CEO_TOKEN = '8000000001:AAceo-token-for-tests-only-xxxxxxxxxxxx';
const sent: { url: string; body: any }[] = [];
globalThis.fetch = (async (url: string, init?: RequestInit) => {
  const u = String(url);
  const body = JSON.parse(String(init?.body ?? '{}'));
  sent.push({ url: u, body });
  const method = u.split('/').pop();
  const result = method === 'getMe' ? (u.includes(CEO_TOKEN) ? { id: 5551, username: 'AICorpHaiDang_bot', is_bot: true } : { id: 1, username: 'BeDep_bot' })
    : method === 'getWebhookInfo' ? { url: '' }
    : method === 'sendMessage' ? { message_id: 77 } : true;
  return new Response(JSON.stringify({ ok: true, result }));
}) as typeof fetch;

const { db, D1 } = makeDb();
const env = {
  DB: D1, TG_CHAT_ID: '-100group', FOUNDER_TG_USER_ID: '1979266840', TG_BOT_TOKEN: 'x',
  TG_WEBHOOK_SECRET: 'whsec-long-enough-1234', HUB_PUBLIC_URL: 'https://hub.example.dev', READ_KEY: 'rk', ADMIN_TOKEN: 'admin-secret',
  TG_BOT_CLAUDE: CEO_TOKEN,
} as unknown as Env;
const tokens: Record<string, string> = {};
const H = 'http://hub.local';
async function call(path: string, init: RequestInit & { token?: string } = {}) {
  const headers = new Headers(init.headers);
  if (init.token) headers.set('authorization', `Bearer ${init.token}`);
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  return worker.fetch(new Request(H + path, { ...init, headers }), env);
}
let rpc = 0;
async function tool(agent: string, name: string, args: Record<string, unknown> = {}) {
  const res = await call('/mcp', { method: 'POST', token: tokens[agent], body: JSON.stringify({ jsonrpc: '2.0', id: ++rpc, method: 'tools/call', params: { name, arguments: args } }) });
  const j = (await res.json()) as any;
  const payload = JSON.parse(j.result.content[0].text);
  return { error: j.result.isError ? payload : null, data: j.result.isError ? null : payload };
}
let upd = 1;
async function ceoHook(message: Record<string, unknown>, secret?: string) {
  return call('/api/tg/agent/claude', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': secret ?? await hookSecret(CEO_TOKEN) }, body: JSON.stringify({ update_id: ++upd, message }) });
}
let mid = 100;
const groupMsg = (text: string, from = 1979266840, extra: Record<string, unknown> = {}) => {
  const at = text.indexOf('@AICorpHaiDang_bot');
  return {
    message_id: ++mid, chat: { id: -100, type: 'supergroup' }, from: { id: from }, text,
    entities: at >= 0 ? [{ type: 'mention', offset: at, length: '@AICorpHaiDang_bot'.length }] : [], ...extra,
  };
};

before(async () => {
  (env as any).TG_CHAT_ID = '-100';
  for (const a of ['claude', 'muse']) {
    const r = await call(`/api/admin/agents/${a}/token`, { method: 'POST', token: 'admin-secret' });
    tokens[a] = ((await r.json()) as any).token;
  }
  await runSweep(env, Date.now()); // cron: getMe + setWebhook cho bot CEO
});

test('cron nối webhook bot riêng của agent có secret TG_BOT_<AGENT>, bỏ qua agent chưa có', () => {
  const row = db.prepare("SELECT * FROM agent_bots WHERE agent_id = 'claude'").get() as any;
  assert.equal(row.bot_username, 'AICorpHaiDang_bot');
  assert.equal(row.webhook_url, 'https://hub.example.dev/api/tg/agent/claude');
  const set = sent.find((s) => s.url.includes(CEO_TOKEN) && s.url.endsWith('/setWebhook'));
  assert.ok(set);
  assert.deepEqual(set!.body.allowed_updates, ['message']);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM agent_bots WHERE agent_id = 'muse'").get().n, 0);
});

test('nhận diện tin gọi bot: tag, trả lời tin bot, lệnh @bot, chat riêng; tin khác bỏ qua', () => {
  const bot = { bot_id: '5551', bot_username: 'AICorpHaiDang_bot' };
  assert.equal(addressedToBot(groupMsg('@AICorpHaiDang_bot hôm nay sao rồi'), bot), true);
  assert.equal(addressedToBot(groupMsg('em ơi', 1979266840, { reply_to_message: { from: { id: 5551 }, text: 'cũ' } }), bot), true);
  assert.equal(addressedToBot({ chat: { type: 'private' }, text: 'hi' }, bot), true);
  assert.equal(addressedToBot({ chat: { type: 'group' }, text: '/baocao@aicorphaidang_bot', entities: [{ type: 'bot_command', offset: 0, length: 26 }] }, bot), true);
  assert.equal(addressedToBot(groupMsg('chuyện khác'), bot), false);
  assert.equal(addressedToBot(groupMsg('@BeDep_bot ơi', 1979266840, { entities: [{ type: 'mention', offset: 0, length: 10 }] }), bot), false);
  assert.equal(stripBotMention('@AICorpHaiDang_bot  báo cáo đi', 'AICorpHaiDang_bot'), 'báo cáo đi');
});

test('Don tag bot CEO → ghi tg_inbox, thả 👀, CEO thấy trong heartbeat/digest và trả lời bằng bot của mình', async () => {
  const bad = await ceoHook(groupMsg('@AICorpHaiDang_bot x'), 'sai-secret');
  assert.equal(bad.status, 401);

  const m = groupMsg('@AICorpHaiDang_bot Tình hình hub thế nào?');
  assert.equal((await ceoHook(m)).status, 200);
  await ceoHook(m); // Telegram gửi lại → không ghi trùng
  const rows = db.prepare("SELECT * FROM tg_inbox WHERE agent_id = 'claude'").all() as any[];
  assert.equal(rows.length, 1);
  assert.equal(rows[0].text, 'Tình hình hub thế nào?');
  assert.ok(sent.some((s) => s.url.endsWith('/setMessageReaction') && s.body.message_id === m.message_id));

  // Người khác tag bot hoặc Don nói chuyện khác → không vào hộp
  await ceoHook(groupMsg('@AICorpHaiDang_bot làm giúp tôi', 12345));
  await ceoHook(groupMsg('nói chuyện riêng với Bé Đẹp'));
  assert.equal((db.prepare("SELECT COUNT(*) n FROM tg_inbox").get() as any).n, 1);

  const hb = await tool('claude', 'agent_heartbeat', {});
  assert.equal(hb.data.tg_inbox_open, 1);
  assert.match(hb.data.next_action, /Don đang gọi/);
  const digest = await tool('claude', 'ceo_digest', { since: '2000-01-01' });
  assert.match(JSON.stringify(digest.data), /Don gọi claude/);

  const box = await tool('claude', 'tg_inbox', {});
  assert.equal(box.data.bot, '@AICorpHaiDang_bot');
  const id = box.data.items[0].inbox_id;
  const r = await tool('claude', 'tg_reply', { inbox_id: id, text: 'Hub ổn anh, 0 việc kẹt.' });
  assert.equal(r.data.status, 'answered');
  const reply = sent.filter((s) => s.url.includes(CEO_TOKEN) && s.url.endsWith('/sendMessage')).pop()!;
  assert.equal(reply.body.reply_parameters.message_id, m.message_id);
  assert.equal((db.prepare('SELECT status FROM tg_inbox WHERE id = ?').get(id) as any).status, 'answered');
  assert.equal((await tool('claude', 'tg_inbox', {})).data.items.length, 0);
});

test('agent không đọc hộp của agent khác, chưa có bot thì tg_reply báo cần secret, chặn gửi secret', async () => {
  assert.equal((await tool('muse', 'tg_inbox', { agent: 'claude' })).error.error, 'forbidden');
  const box = await tool('muse', 'tg_inbox', {});
  assert.match(box.data.bot, /TG_BOT_MUSE/);
  const r = await tool('muse', 'tg_reply', { text: 'chào room' });
  assert.match(r.error.message, /TG_BOT_MUSE/);
  const s = await tool('claude', 'tg_reply', { text: 'token 8000000001:AAceo-token-for-tests-only-xxxxxxxxxxxx' });
  assert.equal(s.error.error, 'secret_detected');
  assert.ok((await tool('claude', 'whoami', {})).data.telegram_bot === 'có');
});
