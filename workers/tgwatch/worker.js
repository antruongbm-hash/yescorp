// aicorp-tgwatch v0.1 — watchdog room Telegram cho CEO (Claude). Cron mỗi phút.
// Bindings: DB (D1 hub 9b9039fc…), secret CEO_BOT_TOKEN (Founder đặt). Không route công khai.
// 1) Tin tag CEO mới (tg_inbox agent=claude, open) → bot CEO trả lời nhận ngay.
// 2) Quá ESCALATE_MIN phút vẫn open → đăng room tag Muse (@tieude_aicorp_bot) xử lý tạm theo luật phó (02/12), ghi event.
const ESCALATE_MIN = 15;
const MUSE = '@tieude_aicorp_bot';
async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.CEO_BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}
export default {
  async scheduled(_e, env) {
    if (!env.CEO_BOT_TOKEN) return; // chờ Founder đặt secret
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS tg_watch (inbox_id INTEGER PRIMARY KEY, acked_at INTEGER, escalated_at INTEGER)`).run();
    const now = Date.now();
    const { results } = await env.DB.prepare(
      `SELECT i.id, i.chat_id, i.message_id, i.text, i.created_at, w.acked_at, w.escalated_at
       FROM tg_inbox i LEFT JOIN tg_watch w ON w.inbox_id = i.id
       WHERE i.agent_id = 'claude' AND i.status = 'open' AND i.created_at > ?`).bind(now - 86400000).all();
    for (const m of results) {
      if (!m.acked_at) {
        await tg(env, 'sendMessage', { chat_id: m.chat_id, reply_to_message_id: m.message_id,
          text: '👀 CEO đã nhận. Phiên CEO xử lý trong vòng 60 phút; việc gấp Muse sẽ đỡ trước sau 15 phút.' });
        await env.DB.prepare(`INSERT INTO tg_watch (inbox_id, acked_at) VALUES (?, ?) ON CONFLICT(inbox_id) DO UPDATE SET acked_at=excluded.acked_at`).bind(m.id, now).run();
      } else if (!m.escalated_at && now - m.created_at > ESCALATE_MIN * 60000) {
        const snippet = (m.text || '').slice(0, 300);
        await tg(env, 'sendMessage', { chat_id: m.chat_id, reply_to_message_id: m.message_id,
          text: `${MUSE} CEO chưa xử lý tin này sau ${ESCALATE_MIN} phút. Đệ đỡ tạm theo luật phó: trả lời/điều phối việc thường, ghi system_log; việc thuộc 6 nhóm Founder thì chỉ ghi nhận, chờ CEO.\n— Tin: ${snippet}` });
        await env.DB.prepare(`UPDATE tg_watch SET escalated_at=? WHERE inbox_id=?`).bind(now, m.id).run();
      }
    }
  },
};
