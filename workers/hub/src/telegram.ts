// Telegram chạy bằng webhook trên Worker → không còn máy nào phải poll, hết lỗi 409.
import type { Env } from './env';
import { applyDecision, chooseOption, recordFreeDecision } from './decisions';
import { founderAssetVerdict, type AssetVerdict } from './review';
import { parseRecommendation, tgCall } from './tg';
import { ev, loadPolicy } from './db';
import { currentStateMd } from './projections';
import { json, timingSafeEqual, vnStamp } from './util';
import { founderBroadcast, parseAllCommand } from './v13';

const HEARTS = new Set(['❤', '❤️', '❤‍🔥']);
const LABEL: Record<string, string> = { approved: '✅ Đã duyệt', changes: '✏️ Yêu cầu sửa', rejected: '❌ Đã loại' };

async function askFeedback(env: Env, chat: string, kind: string, ref: string, prompt: string, now: number) {
  const r = await tgCall(env, 'sendMessage', { chat_id: chat, text: prompt, reply_markup: { force_reply: true, input_field_placeholder: 'Góp ý của anh…', selective: false } });
  if (r?.message_id) {
    await env.DB.prepare('INSERT OR REPLACE INTO tg_pending (chat_id, message_id, kind, ref, created_at) VALUES (?, ?, ?, ?, ?)').bind(chat, r.message_id, kind, ref, now).run();
  }
}

export async function handleTelegram(req: Request, env: Env, now: number): Promise<Response> {
  const secret = req.headers.get('x-telegram-bot-api-secret-token') ?? '';
  if (!env.TG_WEBHOOK_SECRET || !timingSafeEqual(secret, env.TG_WEBHOOK_SECRET)) {
    await env.DB.batch([ev(env, now, 'kernel', 'TG_WEBHOOK_REJECTED', null, {})]).catch(() => null);
    return json({ ok: false }, 401);
  }
  const update = (await req.json().catch(() => null)) as any;
  if (!update) return json({ ok: true });
  // v0.2.3: lỗi bên trong không trả 500 (Telegram sẽ gửi lại mãi, dồn hàng đợi) — ghi sự kiện và trả 200.
  try {
    const r = await handleUpdate(update, env, now);
    await env.DB.batch([ev(env, now, 'kernel', 'TG_UPDATE_OK', null, { kind: update.callback_query ? 'callback' : update.message_reaction ? 'reaction' : 'message' })]).catch(() => null);
    return r;
  } catch (e) {
    console.error('tg_update', e);
    await env.DB.batch([ev(env, now, 'kernel', 'TG_WEBHOOK_ERROR', null, { error: String((e as Error)?.message ?? e).slice(0, 200) })]).catch(() => null);
    return json({ ok: true });
  }
}

async function handleUpdate(update: any, env: Env, now: number): Promise<Response> {
  const founder = String(env.FOUNDER_TG_USER_ID ?? '');

  // 1) Bấm nút: thẻ quyết định (d:…) hoặc thẻ duyệt ảnh (a:…)
  if (update.callback_query) {
    const cq = update.callback_query;
    const data: string = cq.data ?? '';
    const answer = (text: string) => tgCall(env, 'answerCallbackQuery', { callback_query_id: cq.id, text });
    const stamp = async (label: string) => {
      if (!cq.message) return;
      const body = cq.message.text ?? cq.message.caption ?? '';
      const method = cq.message.photo ? 'editMessageCaption' : 'editMessageText';
      const field = cq.message.photo ? 'caption' : 'text';
      await tgCall(env, method, { chat_id: cq.message.chat.id, message_id: cq.message.message_id, [field]: `${body}\n\n${label} · ${vnStamp(now)}`.slice(0, cq.message.photo ? 1000 : 4000) });
    };
    if (!/^[da]:/.test(data)) { await answer('Thẻ cũ, không còn hiệu lực.'); return json({ ok: true }); }
    if (!founder || String(cq.from?.id) !== founder) {
      await env.DB.batch([ev(env, now, 'kernel', 'TG_NOT_FOUNDER', null, { from_id: String(cq.from?.id ?? ''), founder_set: Boolean(founder) })]);
      await answer(founder ? 'Chỉ Founder được duyệt thẻ này.' : 'Hub chưa đặt FOUNDER_TG_USER_ID nên chưa nhận nút.');
      return json({ ok: true });
    }
    const chat = String(cq.message?.chat?.id ?? env.TG_CHAT_ID);
    let m = /^d:([^:]+):o:([A-F])$/.exec(data);
    if (m) {
      const res = await chooseOption(env, m[1], m[2], 'founder', now);
      await answer(res.changed ? `Đã chọn ${m[2]}` : 'Thẻ này đã được xử lý trước đó.');
      if (res.changed && 'option' in res) await stamp(`✅ Founder chọn ${res.option.key}. ${res.option.label}`);
      return json({ ok: true });
    }
    m = /^d:([^:]+):(approved|changes|rejected)$/.exec(data);
    if (m) {
      if (m[2] === 'changes') {
        const open = await env.DB.prepare("SELECT id FROM decisions WHERE id = ? AND status = 'open'").bind(m[1]).first();
        if (!open) { await answer('Thẻ này đã được xử lý trước đó.'); return json({ ok: true }); }
        await askFeedback(env, chat, 'decision_changes', m[1], `✏️ Góp ý / phương án khác cho ${m[1]} (trả lời tin này):`, now);
        await answer('Gõ góp ý vào ô trả lời');
        return json({ ok: true });
      }
      const res = await applyDecision(env, m[1], m[2] as 'approved' | 'rejected', 'founder', now);
      await answer(res.changed ? LABEL[m[2]] : 'Thẻ này đã được xử lý trước đó.');
      if (res.changed) await stamp(LABEL[m[2]]);
      return json({ ok: true });
    }
    m = /^a:([A-Za-z0-9-]+):(ok|no|fix)$/.exec(data);
    if (m) {
      const v = m[2] as AssetVerdict;
      const res = await founderAssetVerdict(env, m[1], v, now);
      if (!res.changed) { await answer(res.reason ?? 'Đã xử lý'); return json({ ok: true }); }
      if (v === 'fix') {
        await askFeedback(env, chat, 'asset_fix', m[1], `✏️ Góp ý sửa ảnh ${m[1]} (trả lời tin này, hub sẽ giao việc sửa):`, now);
        await answer('Gõ góp ý vào ô trả lời');
      } else {
        await answer(v === 'ok' ? '✅ Đã duyệt ảnh' : '🗑 Đã bỏ ảnh');
        await stamp(v === 'ok' ? '✅ Founder duyệt ảnh' : '🗑 Founder bỏ ảnh');
      }
      return json({ ok: true });
    }
    return json({ ok: true });
  }

  // 2) Thả ❤️ lên thẻ quyết định (bot phải là admin và đăng ký message_reaction)
  if (update.message_reaction) {
    const r = update.message_reaction;
    const hearted = (r.new_reaction ?? []).some((x: any) => x.type === 'emoji' && HEARTS.has(x.emoji));
    if (hearted && founder && String(r.user?.id) === founder && String(r.chat?.id) === String(env.TG_CHAT_ID)) {
      const d = await env.DB.prepare("SELECT id, recommendation FROM decisions WHERE tg_message_id = ? AND status = 'open'").bind(r.message_id).first<{ id: string; recommendation: string | null }>();
      if (d) {
        const rec = parseRecommendation(d.recommendation).key;
        if (rec) await chooseOption(env, d.id, rec, 'founder', now);
        else await applyDecision(env, d.id, 'approved', 'founder', now);
      }
    }
    return json({ ok: true });
  }

  // 3) Lệnh chữ của Founder trong room
  const msg = update.message;
  if (msg?.text && founder && String(msg.from?.id) === founder) {
    const t: string = msg.text.trim();
    // Trả lời ô góp ý (ForceReply) của "Sửa lại" ảnh / "Ý khác" quyết định
    const replyTo = msg.reply_to_message?.message_id;
    if (replyTo) {
      const p = await env.DB.prepare('SELECT kind, ref FROM tg_pending WHERE chat_id = ? AND message_id = ? AND done_at IS NULL')
        .bind(String(msg.chat.id), replyTo).first<{ kind: string; ref: string }>().catch(() => null);
      if (p) {
        // v0.2.3: chỉ một lần trả lời được xử lý (Telegram có thể gửi lại update).
        const claim = await env.DB.prepare('UPDATE tg_pending SET done_at = ? WHERE chat_id = ? AND message_id = ? AND done_at IS NULL').bind(now, String(msg.chat.id), replyTo).run();
        if (claim.meta.changes !== 1) return json({ ok: true });
        let reply = '';
        if (p.kind === 'asset_fix') {
          const r = await founderAssetVerdict(env, p.ref, 'fix', now, t.slice(0, 1500));
          reply = r.task_id ? `Đã giao việc sửa ${r.task_id} cho bên làm ảnh ${p.ref}.` : (r.reason ?? 'Không ghi được góp ý.');
        } else if (p.kind === 'decision_changes') {
          const r = await applyDecision(env, p.ref, 'changes', 'founder', now, t.slice(0, 1500));
          reply = r.changed ? `Đã ghi góp ý cho ${p.ref}, báo bên xin quyết định.` : 'Thẻ này đã được xử lý trước đó.';
        }
        await tgCall(env, 'sendMessage', { chat_id: msg.chat.id, reply_to_message_id: msg.message_id, text: reply });
        return json({ ok: true });
      }
    }
    // v0.2.21: "/all <nội dung>" (đầu, giữa hay cuối tin) → thông báo hub cho mọi agent, phải xác nhận.
    const all = parseAllCommand(t);
    if (all) {
      const quoted = msg.reply_to_message ? String(msg.reply_to_message.text ?? msg.reply_to_message.caption ?? '').slice(0, 500) || null : null;
      const body = all.body || (quoted ? 'Founder chuyển tin này cho cả đội.' : '');
      if (!body) {
        await tgCall(env, 'sendMessage', { chat_id: msg.chat.id, reply_to_message_id: msg.message_id, text: 'Lệnh /all cần kèm nội dung, ví dụ: /all Tối nay chốt lịch đăng 2 bài/Page. (Hoặc trả lời một tin bằng /all.)' });
        return json({ ok: true });
      }
      const claim = await env.DB.prepare("INSERT OR IGNORE INTO jobs (name, run_key, ran_at) VALUES ('tg_all', ?, ?)").bind(`${msg.chat.id}:${msg.message_id}`, now).run();
      if (claim.meta.changes !== 1) return json({ ok: true }); // Telegram gửi lại cùng tin.
      const r = await founderBroadcast(env, await loadPolicy(env), body, quoted, now);
      await tgCall(env, 'sendMessage', { chat_id: msg.chat.id, reply_to_message_id: msg.message_id,
        text: r ? `📣 Đã gửi ${r.id} tới ${r.targets.length} agent: ${r.targets.join(', ')}. Hạn xác nhận ${r.ack_by}; quá hạn ai chưa xác nhận hub sẽ báo.`
          : 'Không có agent nào đang chạy (heartbeat 7 ngày) để nhận /all.' });
      return json({ ok: true });
    }
    if (t.startsWith('/chot ')) {
      const id = await recordFreeDecision(env, t.slice(6).trim(), now);
      await tgCall(env, 'sendMessage', { chat_id: msg.chat.id, reply_to_message_id: msg.message_id, text: `Đã ghi quyết định ${id} vào BAN-TIN.` });
    } else if (t === '/trangthai') {
      await tgCall(env, 'sendMessage', { chat_id: msg.chat.id, text: (await currentStateMd(env, now)).slice(0, 4000) });
    }
  }
  return json({ ok: true });
}
