// Gửi tin Telegram (transport). Webhook xử lý ở telegram.ts.
import type { Env } from './env';
import { optionKeyboard, optionLines, type DecisionOption } from './options';

export async function tgCall(env: Env, method: string, body: Record<string, unknown>): Promise<any | null> {
  if (!env.TG_BOT_TOKEN) return null;
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; result?: unknown } | null;
    return data?.ok ? data.result : null;
  } catch {
    return null;
  }
}

/** Gọi Bot API, trả nguyên {ok, result, description}; mọi chuỗi giống token bị che trước khi trả ra ngoài. */
export async function tgRaw(env: Env, method: string, body: Record<string, unknown>): Promise<{ ok: boolean; result?: any; description?: string }> {
  if (!env.TG_BOT_TOKEN) return { ok: false, description: 'no TG_BOT_TOKEN' };
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/${method}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    const text = (await res.text()).split(env.TG_BOT_TOKEN).join('<TOKEN>').replace(/\d{6,12}:[A-Za-z0-9_-]{30,}/g, '<TOKEN>');
    const j = JSON.parse(text);
    return { ok: Boolean(j.ok), result: j.result, description: j.description };
  } catch (e) {
    return { ok: false, description: 'telegram_unreachable' };
  }
}

export async function tgWebhookInfo(env: Env) {
  const r = await tgRaw(env, 'getWebhookInfo', {});
  if (!r.ok) return { ok: false, description: r.description ?? null };
  const i = r.result ?? {};
  return {
    ok: true, url: i.url ?? '', allowed_updates: i.allowed_updates ?? null, pending_update_count: i.pending_update_count ?? 0,
    last_error_date: i.last_error_date ?? null, last_error_message: i.last_error_message ?? null, max_connections: i.max_connections ?? null,
  };
}

export async function notify(env: Env, text: string): Promise<number | null> {
  const r = await tgCall(env, 'sendMessage', { chat_id: env.TG_CHAT_ID, text: text.slice(0, 4000), disable_web_page_preview: true });
  return r?.message_id ?? null;
}

export async function notifyDecisionBot(env: Env, text: string, reply_markup?: unknown): Promise<number | null> {
  // v0.2.3: thẻ có nút phải đi bằng bot có webhook (TG_BOT_TOKEN); bot nhắc riêng không có webhook nên nút sẽ chết.
  const token = reply_markup ? env.TG_BOT_TOKEN : env.TG_DECISION_BOT_TOKEN || env.TG_BOT_TOKEN;
  const chatId = env.TG_DECISION_CHAT_ID || env.TG_CHAT_ID;
  if (!token || !chatId) return null;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 4000), disable_web_page_preview: true, ...(reply_markup ? { reply_markup } : {}) }),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; result?: { message_id?: number } } | null;
    return data?.ok ? (data.result?.message_id ?? null) : null;
  } catch {
    return null;
  }
}

export async function notifyWhatsApp(env: Env, text: string): Promise<boolean> {
  if (!env.WA_ACCESS_TOKEN || !env.WA_PHONE_NUMBER_ID || !env.WA_TO_NUMBER) return false;
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${env.WA_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${env.WA_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: env.WA_TO_NUMBER,
        type: 'text',
        text: { preview_url: false, body: text.slice(0, 4000) },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Báo khẩn: cùng bot sự kiện (TG_BOT_TOKEN), gửi vào TG_ALERT_CHAT_ID nếu có, không thì TG_CHAT_ID. Không đổi webhook. */
export async function notifyAlert(env: Env, text: string): Promise<number | null> {
  const chat = env.TG_ALERT_CHAT_ID || env.TG_CHAT_ID;
  const r = await tgCall(env, 'sendMessage', { chat_id: chat, text: text.slice(0, 4000), disable_web_page_preview: true });
  return r?.message_id ?? null;
}

export async function notifyChannels(env: Env, text: string): Promise<{ telegramMessageId: number | null; whatsappSent: boolean }> {
  const [telegramMessageId, whatsappSent] = await Promise.all([notifyAlert(env, text), notifyWhatsApp(env, text)]);
  return { telegramMessageId, whatsappSent };
}

/** recommendation cột cũ là chuỗi; cột mới là JSON {key, why}. */
export function parseRecommendation(raw: string | null | undefined): { key: string | null; why: string | null } {
  if (!raw) return { key: null, why: null };
  try {
    const j = JSON.parse(raw);
    if (j && typeof j === 'object') return { key: j.key ?? null, why: j.why ?? null };
  } catch { /* chuỗi cũ */ }
  return { key: null, why: raw };
}

export function decisionText(d: { id: string; question: string; options: DecisionOption[]; recommended: string | null; recommendation?: string | null; tier: string; requested_by: string }): string {
  const lines = [`🗳 QUYẾT ĐỊNH ${d.tier} · ${d.id}`, d.question, '', ...optionLines(d.options, d.recommended)];
  if (d.recommended || d.recommendation) lines.push('', `Khuyến nghị: ${d.recommended ?? ''}${d.recommendation ? `${d.recommended ? ' — ' : ''}${d.recommendation}` : ''}`);
  lines.push(`Người xin: ${d.requested_by} · bấm nút chữ cái để chọn${d.recommended ? `, hoặc thả ❤️ = chọn ${d.recommended}` : ''}`);
  return lines.join('\n').slice(0, 4000);
}

export async function sendDecisionCard(
  env: Env,
  d: { id: string; question: string; options: DecisionOption[]; recommended: string | null; recommendation?: string | null; tier: string; requested_by: string },
): Promise<number | null> {
  const r = await tgCall(env, 'sendMessage', { chat_id: env.TG_CHAT_ID, text: decisionText(d), reply_markup: optionKeyboard(d.id, d.options, d.recommended) });
  return r?.message_id ?? null;
}

/** Thẻ duyệt ảnh: ảnh + 3 nút Duyệt / Bỏ / Sửa lại. */
export async function sendAssetCard(env: Env, a: { id: string; uri: string; caption: string }): Promise<number | null> {
  const reply_markup = { inline_keyboard: [[
    { text: '✅ Duyệt', callback_data: `a:${a.id}:ok` },
    { text: '🗑 Bỏ', callback_data: `a:${a.id}:no` },
    { text: '✏️ Sửa lại', callback_data: `a:${a.id}:fix` },
  ]] };
  const caption = a.caption.slice(0, 1000);
  if (/^https:\/\//.test(a.uri)) {
    const r = await tgCall(env, 'sendPhoto', { chat_id: env.TG_CHAT_ID, photo: a.uri, caption, reply_markup });
    if (r?.message_id) return r.message_id;
  }
  const r = await tgCall(env, 'sendMessage', { chat_id: env.TG_CHAT_ID, text: `${caption}\n${a.uri}`, reply_markup });
  return r?.message_id ?? null;
}


export const WEBHOOK_SECRET_RE = /^[A-Za-z0-9_-]{16,256}$/;

/** URL webhook đúng của hub: ưu tiên HUB_PUBLIC_URL, không lấy host của worker đứng trước (rapid-butterfly). */
export function hubHookUrl(env: Env, reqUrl?: string): string {
  const base = (env.HUB_PUBLIC_URL || (reqUrl ? new URL(reqUrl).origin : '')).replace(/\/+$/, '');
  return `${base}/telegram/webhook`;
}

/** v0.2.3: tự kiểm Telegram. Chỉ trả có/không và số đếm, không bao giờ trả giá trị secret hay token. */
export async function tgSelfcheck(env: Env, now: number): Promise<Record<string, unknown>> {
  const founder = String(env.FOUNDER_TG_USER_ID ?? '');
  const out: Record<string, unknown> = {
    secrets: {
      TG_BOT_TOKEN: Boolean(env.TG_BOT_TOKEN),
      TG_WEBHOOK_SECRET: Boolean(env.TG_WEBHOOK_SECRET),
      TG_WEBHOOK_SECRET_valid: Boolean(env.TG_WEBHOOK_SECRET && WEBHOOK_SECRET_RE.test(env.TG_WEBHOOK_SECRET)),
      TG_DECISION_BOT_TOKEN: Boolean(env.TG_DECISION_BOT_TOKEN),
    },
    founder_id_set: /^\d{3,15}$/.test(founder),
    chat_id_set: Boolean(env.TG_CHAT_ID),
    hub_public_url_set: Boolean(env.HUB_PUBLIC_URL),
  };
  const problems: string[] = [];
  if (!env.TG_BOT_TOKEN) problems.push('Thiếu secret TG_BOT_TOKEN');
  if (!env.TG_WEBHOOK_SECRET) problems.push('Thiếu secret TG_WEBHOOK_SECRET → mọi update bị 401');
  else if (!WEBHOOK_SECRET_RE.test(env.TG_WEBHOOK_SECRET)) problems.push('TG_WEBHOOK_SECRET sai định dạng (16–256 ký tự A-Z a-z 0-9 _ -)');
  if (!/^\d{3,15}$/.test(founder)) problems.push('FOUNDER_TG_USER_ID trống → mọi lần bấm nút bị từ chối');
  if (!env.HUB_PUBLIC_URL) problems.push('Chưa đặt var HUB_PUBLIC_URL');
  if (env.TG_BOT_TOKEN) {
    const info = await tgWebhookInfo(env);
    const want = env.HUB_PUBLIC_URL ? hubHookUrl(env) : null;
    out.webhook = { ...info, url_matches_hub: want ? (info as any).url === want : null };
    if (!(info as any).ok) problems.push('Không gọi được getWebhookInfo (token sai hoặc đã bị thu hồi?)');
    else if (!(info as any).url) problems.push('Bot chưa có webhook (đang có app khác poll getUpdates?) → nút không chạy');
    else if (want && (info as any).url !== want) problems.push('Webhook đang trỏ chỗ khác, không phải hub');
    else {
      const au = ((info as any).allowed_updates ?? []) as string[];
      for (const k of ['message', 'callback_query', 'message_reaction']) if (au.length && !au.includes(k)) problems.push(`allowed_updates thiếu ${k}`);
    }
    if ((info as any).last_error_message) problems.push(`Lỗi webhook gần nhất: ${(info as any).last_error_message}`);
  }
  const pend = await env.DB.prepare('SELECT COUNT(*) AS n FROM tg_pending WHERE done_at IS NULL').first<{ n: number }>().catch(() => null);
  out.tg_pending_table = pend !== null;
  out.tg_pending_open = pend?.n ?? null;
  if (pend === null) problems.push('Chưa có bảng tg_pending (chạy migration 0004)');
  const last = await env.DB.prepare("SELECT ts, type FROM events WHERE type IN ('TG_UPDATE_OK','TG_WEBHOOK_REJECTED','TG_WEBHOOK_ERROR','TG_NOT_FOUNDER') ORDER BY id DESC LIMIT 1").first<{ ts: number; type: string }>().catch(() => null);
  out.last_update = last ? { type: last.type, minutes_ago: Math.round((now - last.ts) / 60000) } : null;
  out.ok = problems.length === 0;
  out.problems = problems;
  return out;
}
