import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const CFG_PATH = path.join(os.homedir(), '.aicorp-engine', 'telegram.json');
const SO_TONG = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ', '00-So-tong');

function loadTelegramConfig() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (token && chatId) return { token, chatId };
  if (fs.existsSync(CFG_PATH)) {
    return JSON.parse(fs.readFileSync(CFG_PATH, 'utf8').replace(/^\uFEFF/, ''));
  }
  return null;
}

const todayStr = new Date().toISOString().slice(0, 10);
const reportPath = path.join(SO_TONG, `BAO-CAO-DAILY-${todayStr}.md`);
const text = fs.existsSync(reportPath)
  ? fs.readFileSync(reportPath, 'utf8')
  : `AI CORP Daily Report (${todayStr}): Chưa tìm thấy file ${reportPath}`;

const tg = loadTelegramConfig();
if (!tg || !tg.token || !tg.chatId) {
  console.log(JSON.stringify({
    ok: false,
    reason: 'TELEGRAM_NOT_CONFIGURED',
    hint: `Tạo file ${CFG_PATH} với {"token":"<BOT_TOKEN>","chatId":"<CHAT_ID>"} để gửi báo cáo daily tự động qua Telegram.`,
    previewLength: text.length,
  }, null, 2));
  process.exit(0);
}

const res = await fetch(`https://api.telegram.org/bot${tg.token}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: tg.chatId,
    text: text.slice(0, 4000),
  }),
});
const json = await res.json();
console.log(JSON.stringify({ ok: Boolean(json.ok), result: json }, null, 2));
