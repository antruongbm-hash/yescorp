// v0.2.8: mỗi agent một bot Telegram riêng trong room AI CORP.
// Token: secret TG_BOT_<AGENT_ID viết hoa, '-' → '_'> trên Worker (Founder tự dán, không qua chat/hub).
// Chỉ nhận tin của Founder (FOUNDER_TG_USER_ID) khi Founder tag bot, trả lời tin của bot, gõ /lenh@bot, hoặc nhắn riêng bot.
import type { Env } from './env';
import { ev } from './db';
import { json, sha256Hex, timingSafeEqual } from './util';

export const AGENT_ID_RE = /^[a-z0-9][a-z0-9-]{0,40}$/;

export function botSecretName(agentId: string): string {
  return `TG_BOT_${agentId.toUpperCase().replace(/-/g, '_')}`;
}

export function agentBotToken(env: Env, agentId: string): string | null {
  const v = (env as unknown as Record<string, unknown>)[botSecretName(agentId)];
  return typeof v === 'string' && v.length > 20 ? v : null;
}

/** secret_token cho setWebhook, suy ra từ token (không cần thêm secret). Telegram cho phép A-Z a-z 0-9 _ -. */
export async function hookSecret(token: string): Promise<string> {
  return (await sha256Hex(`aicorp-agentbot:${token}`)).slice(0, 48);
}

export function agentHookPath(agentId: string): string {
  return `/api/tg/agent/${agentId}`;
}

async function botCall(token: string, method: string, body: Record<string, unknown>): Promise<{ ok: boolean; result?: any; description?: string }> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    const text = (await res.text()).split(token).join('<TOKEN>');
    const j = JSON.parse(text);
    return { ok: Boolean(j.ok), result: j.result, description: j.description };
  } catch {
    return { ok: false, description: 'telegram_unreachable' };
  }
}

export interface BotInfo { agent_id: string; bot_id: string | null; bot_username: string | null }

async function botInfo(env: Env, agentId: string): Promise<BotInfo | null> {
  return env.DB.prepare('SELECT agent_id, bot_id, bot_username FROM agent_bots WHERE agent_id = ?').bind(agentId).first<BotInfo>();
}

/** Cron: với mỗi agent có secret token → ghi danh tính bot (getMe) và nối webhook về hub nếu đang trỏ chỗ khác. */
export async function ensureAgentBots(env: Env, now: number): Promise<{ agent_id: string; status: string }[]> {
  if (!env.HUB_PUBLIC_URL) return [];
  const { results: agents } = await env.DB.prepare("SELECT id FROM agents WHERE status = 'active'").all<{ id: string }>();
  const out: { agent_id: string; status: string }[] = [];
  for (const { id } of agents) {
    if (!AGENT_ID_RE.test(id)) continue;
    const token = agentBotToken(env, id);
    if (!token) continue;
    const want = env.HUB_PUBLIC_URL.replace(/\/+$/, '') + agentHookPath(id);
    const known = await env.DB.prepare('SELECT webhook_url, bot_id FROM agent_bots WHERE agent_id = ?').bind(id).first<{ webhook_url: string | null; bot_id: string | null }>();
    if (known?.webhook_url === want && known.bot_id) {
      // Đã nối; kiểm lại mỗi giờ phòng trường hợp token đổi hoặc webhook bị gỡ.
      const checked = await env.DB.prepare('SELECT checked_at FROM agent_bots WHERE agent_id = ?').bind(id).first<{ checked_at: number | null }>();
      if (checked?.checked_at && now - checked.checked_at < 3600_000) { out.push({ agent_id: id, status: 'ok' }); continue; }
    }
    const me = await botCall(token, 'getMe', {});
    if (!me.ok) {
      await env.DB.prepare(`INSERT INTO agent_bots (agent_id, checked_at, last_error) VALUES (?, ?, ?)
        ON CONFLICT(agent_id) DO UPDATE SET checked_at = excluded.checked_at, last_error = excluded.last_error`).bind(id, now, String(me.description ?? 'getMe lỗi').slice(0, 200)).run();
      out.push({ agent_id: id, status: 'bad_token' });
      continue;
    }
    const info = await botCall(token, 'getWebhookInfo', {});
    let err: string | null = null;
    if (!info.ok || info.result?.url !== want) {
      const set = await botCall(token, 'setWebhook', {
        url: want, secret_token: await hookSecret(token), allowed_updates: ['message'], drop_pending_updates: true, max_connections: 1,
      });
      if (!set.ok) err = String(set.description ?? 'setWebhook lỗi').slice(0, 200);
      await env.DB.batch([ev(env, now, 'kernel', 'TG_AGENT_BOT_SET', null, { agent: id, bot: me.result?.username ?? null, ok: set.ok, description: set.description ?? null })]);
    }
    await env.DB.prepare(`INSERT INTO agent_bots (agent_id, bot_id, bot_username, webhook_url, checked_at, last_error) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(agent_id) DO UPDATE SET bot_id = excluded.bot_id, bot_username = excluded.bot_username, webhook_url = excluded.webhook_url,
        checked_at = excluded.checked_at, last_error = excluded.last_error`)
      .bind(id, String(me.result?.id ?? ''), me.result?.username ?? null, err ? null : want, now, err).run();
    out.push({ agent_id: id, status: err ? 'webhook_error' : 'ok' });
  }
  return out;
}

/** Tin này có gọi đúng bot của agent không: tag @bot, nhắc tên kiểu text_mention, trả lời tin của bot, /lenh@bot, hoặc chat riêng. */
export function addressedToBot(msg: any, bot: { bot_id: string | null; bot_username: string | null }): boolean {
  if (!msg) return false;
  if (msg.chat?.type === 'private') return true;
  if (bot.bot_id && String(msg.reply_to_message?.from?.id ?? '') === bot.bot_id) return true;
  const text: string = msg.text ?? msg.caption ?? '';
  const ents: any[] = msg.entities ?? msg.caption_entities ?? [];
  const uname = (bot.bot_username ?? '').toLowerCase();
  for (const e of ents) {
    const part = text.slice(e.offset, e.offset + e.length).toLowerCase();
    if (e.type === 'mention' && uname && part === `@${uname}`) return true;
    if (e.type === 'bot_command' && uname && part.endsWith(`@${uname}`)) return true;
    if (e.type === 'text_mention' && bot.bot_id && String(e.user?.id ?? '') === bot.bot_id) return true;
  }
  return false;
}

export function stripBotMention(text: string, username: string | null): string {
  if (!username) return text.trim();
  return text.replace(new RegExp(`@${username.replace(/[^A-Za-z0-9_]/g, '')}\\b`, 'gi'), '').replace(/\s+/g, ' ').trim();
}

export async function handleAgentBot(req: Request, env: Env, agentId: string, now: number): Promise<Response> {
  if (!AGENT_ID_RE.test(agentId)) return json({ ok: false }, 404);
  const token = agentBotToken(env, agentId);
  if (!token) return json({ ok: false }, 404);
  const got = req.headers.get('x-telegram-bot-api-secret-token') ?? '';
  if (!timingSafeEqual(got, await hookSecret(token))) {
    await env.DB.batch([ev(env, now, 'kernel', 'TG_WEBHOOK_REJECTED', null, { agent: agentId })]).catch(() => null);
    return json({ ok: false }, 401);
  }
  const update = (await req.json().catch(() => null)) as any;
  const msg = update?.message;
  if (!msg) return json({ ok: true });
  try {
    const founder = String(env.FOUNDER_TG_USER_ID ?? '');
    const bot = (await botInfo(env, agentId)) ?? { agent_id: agentId, bot_id: null, bot_username: null };
    if (!addressedToBot(msg, bot)) return json({ ok: true });
    // Chỉ Founder; chỉ room AI CORP (TG_CHAT_ID) hoặc chat riêng của Founder với bot.
    const chatOk = String(msg.chat?.id) === String(env.TG_CHAT_ID) || (msg.chat?.type === 'private' && String(msg.chat?.id) === founder);
    if (!founder || String(msg.from?.id ?? '') !== founder || !chatOk) {
      await env.DB.batch([ev(env, now, 'kernel', 'TG_NOT_FOUNDER', null, { agent: agentId, from_id: String(msg.from?.id ?? ''), chat: String(msg.chat?.id ?? '') })]);
      return json({ ok: true });
    }
    const raw: string = msg.text ?? msg.caption ?? '';
    const text = stripBotMention(raw, bot.bot_username).slice(0, 3000) || '(Founder gọi, không kèm chữ)';
    const replyTo = msg.reply_to_message ? String(msg.reply_to_message.text ?? msg.reply_to_message.caption ?? '').slice(0, 500) : null;
    const ins = await env.DB.prepare(`INSERT OR IGNORE INTO tg_inbox (agent_id, chat_id, message_id, from_id, text, reply_to_text, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(agentId, String(msg.chat.id), msg.message_id, founder, text, replyTo, now).run();
    if (ins.meta.changes !== 1) return json({ ok: true }); // Telegram gửi lại: đã ghi rồi.
    const id = ins.meta.last_row_id;
    await env.DB.batch([ev(env, now, 'founder', 'TG_INBOX', null, { inbox_id: id, agent: agentId, text: text.slice(0, 160) })]);
    // Báo đã nhận bằng 👀 (không thêm tin rác vào room).
    await botCall(token, 'setMessageReaction', { chat_id: msg.chat.id, message_id: msg.message_id, reaction: [{ type: 'emoji', emoji: '👀' }] });
    return json({ ok: true });
  } catch (e) {
    await env.DB.batch([ev(env, now, 'kernel', 'TG_WEBHOOK_ERROR', null, { agent: agentId, error: String((e as Error)?.message ?? e).slice(0, 200) })]).catch(() => null);
    return json({ ok: true });
  }
}

export interface InboxRow { id: number; agent_id: string; chat_id: string; message_id: number; text: string; reply_to_text: string | null; status: string; created_at: number }

export async function openInbox(env: Env, agentId: string, limit = 20): Promise<InboxRow[]> {
  const { results } = await env.DB.prepare("SELECT * FROM tg_inbox WHERE agent_id = ? AND status = 'open' ORDER BY created_at ASC LIMIT ?").bind(agentId, limit).all<InboxRow>();
  return results;
}

export async function countOpenInbox(env: Env, agentId: string): Promise<number> {
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM tg_inbox WHERE agent_id = ? AND status = 'open'").bind(agentId).first<{ n: number }>().catch(() => null);
  return r?.n ?? 0;
}

/** Agent trả lời bằng bot của chính mình. Có inbox_id → trả lời đúng tin đó và đóng nó; không có → đăng vào room. */
export async function agentBotSay(env: Env, agentId: string, text: string, inboxId: number | null, now: number):
  Promise<{ ok: boolean; message_id?: number; error?: string }> {
  const token = agentBotToken(env, agentId);
  if (!token) return { ok: false, error: `Chưa có bot: Founder cần đặt secret ${botSecretName(agentId)} trên Worker.` };
  let chat: string = String(env.TG_CHAT_ID);
  let replyTo: number | undefined;
  if (inboxId !== null) {
    const row = await env.DB.prepare('SELECT * FROM tg_inbox WHERE id = ? AND agent_id = ?').bind(inboxId, agentId).first<InboxRow>();
    if (!row) return { ok: false, error: `Không có tin ${inboxId} của ${agentId}` };
    chat = row.chat_id; replyTo = row.message_id;
  }
  const sent = await botCall(token, 'sendMessage', {
    chat_id: chat, text: text.slice(0, 4000), disable_web_page_preview: true,
    ...(replyTo ? { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } } : {}),
  });
  if (!sent.ok) return { ok: false, error: String(sent.description ?? 'sendMessage lỗi') };
  const mid = sent.result?.message_id as number | undefined;
  if (inboxId !== null) {
    await env.DB.prepare("UPDATE tg_inbox SET status = 'answered', answered_at = ?, answer_message_id = ? WHERE id = ?").bind(now, mid ?? null, inboxId).run();
  }
  await env.DB.batch([ev(env, now, agentId, 'TG_AGENT_REPLY', null, { inbox_id: inboxId, message_id: mid ?? null, text: text.slice(0, 160) })]);
  return { ok: true, message_id: mid };
}
