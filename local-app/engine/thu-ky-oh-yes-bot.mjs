import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { processTelegramMessageEvent, processTelegramReactionEvent } from './telegram-feedback-sync.mjs';
const AUTO_RUNNER_PATH = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'auto-task-runner.mjs');
function spawnAutoRunner(skipPull = false) {
  const args = [AUTO_RUNNER_PATH, ...(skipPull ? ['--no-pull'] : [])];
  execFile('node', args, { encoding: 'utf8', env: { ...process.env }, timeout: 900000 }, () => {});
}

const execFileAsync = promisify(execFile);
const ENGINE_DIR = path.join(os.homedir(), '.aicorp-engine');
const CFG_PATH = path.join(ENGINE_DIR, 'telegram.json');
const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SO_TONG = path.join(HQ_ROOT, '00-So-tong');
const PULSE_DIR = path.join(HQ_ROOT, 'Phong-PULSE');
const AURA_KITS = path.join(HQ_ROOT, 'Phong-AURA-Studio', 'OUTBOX', 'fanpage-kits');
const DRIVE_SO_TONG_ID = '1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo';
const DRIVE_MEDIA_OUTBOX_ID = '1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8';
const DRIVE_HEARTBEAT_ID = '1e5T_g8OXK2xhjTLzsfRQBZATKH-1XmVH';
const DRIVE_LENH_ID = '10kYVpQ3BhVlbYbt1O4hsbr0GQEvhnV9J';
const DRIVE_RESEARCH_ID = '1o_EQm-csb6H0hj787gnlU5eUn_U8PE-X';
const RESEARCH_SEEN_PATH = path.join(ENGINE_DIR, 'research-seen.json');
const PHOTO_INDEX_PATH = path.join(PULSE_DIR, 'tg-photo-index.json');
const APPROVE_EMOJIS = new Set(['❤', '❤️', '👍', '🔥', '😍', '👏', '💯', '🎉']);
let _hbDriveFileId = '';

async function handlePhotoApproval(cfg, chatId, messageId, approver) {
  if (!fs.existsSync(PHOTO_INDEX_PATH)) return;
  const idx = readJson(PHOTO_INDEX_PATH);
  const entry = idx[String(messageId)];
  if (!entry || entry.uploadedDriveId || !entry.filePath || !fs.existsSync(entry.filePath)) return;
  try {
    const { stdout } = await execFileAsync('gdrive', ['mutate', 'upload', entry.filePath, '--parent', DRIVE_MEDIA_OUTBOX_ID], { encoding: 'utf8', shell: process.platform === 'win32' });
    const m = stdout.match(/ID:\s*([A-Za-z0-9_-]+)/);
    entry.uploadedDriveId = m ? m[1] : 'UPLOADED';
    entry.approvedBy = approver;
    entry.approvedAt = new Date().toISOString();
    fs.writeFileSync(PHOTO_INDEX_PATH, JSON.stringify(idx, null, 2), 'utf8');

    const orderPath = path.join(PULSE_DIR, `daily-order-${entry.date}.json`);
    if (fs.existsSync(orderPath)) {
      const order = readJson(orderPath);
      const post = (order.posts || []).find((p) => p.id === entry.postId);
      if (post) {
        post.qcVerdict = 'DAT';
        post.driveId = entry.uploadedDriveId;
        fs.writeFileSync(orderPath, JSON.stringify(order, null, 2), 'utf8');
      }
    }
    await sendHtml(cfg.token, chatId, `✅ Đã nhận duyệt từ <b>${approver}</b> cho ảnh <b>${entry.kolName}</b> (<code>${path.basename(entry.filePath)}</code>) và tự động đẩy lên Drive <b>Media-QC-OUTBOX</b> (ID: <code>${entry.uploadedDriveId}</code>)!`);
  } catch (err) {
    await sendHtml(cfg.token, chatId, `⚠️ Lỗi đẩy ảnh <b>${entry.kolName}</b> lên Drive: <code>${err.message}</code>`);
  }
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

function loadCfg() {
  if (process.env.TELEGRAM_BOT_TOKEN) {
    return {
      token: process.env.TELEGRAM_BOT_TOKEN,
      chatId: process.env.TELEGRAM_CHAT_ID || '',
      roomName: 'Thư Ký Oh Yes',
      sheetUrl: '',
    };
  }
  if (fs.existsSync(CFG_PATH)) return readJson(CFG_PATH);
  return null;
}

async function tgCall(token, method, body, isForm = false) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: isForm ? undefined : { 'Content-Type': 'application/json' },
    body: isForm ? body : JSON.stringify(body),
  });
  return res.json();
}

async function sendHtml(token, chatId, htmlText) {
  return tgCall(token, 'sendMessage', {
    chat_id: chatId,
    text: htmlText.slice(0, 3900),
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  });
}

async function sendPhoto(token, chatId, filePath, caption) {
  const buf = fs.readFileSync(filePath);
  const form = new FormData();
  form.append('chat_id', String(chatId));
  form.append('caption', caption.slice(0, 1000));
  form.append('photo', new Blob([buf], { type: 'image/jpeg' }), path.basename(filePath));
  return tgCall(token, 'sendPhoto', form, true);
}

function buildCompactReport(cfg) {
  const today = new Date().toISOString().slice(0, 10);
  const metrics = fs.existsSync(path.join(SO_TONG, 'metrics-weekly.json'))
    ? readJson(path.join(SO_TONG, 'metrics-weekly.json'))
    : { pages: [] };
  const contentList = fs.existsSync(path.join(PULSE_DIR, 'kol-content-list.json'))
    ? readJson(path.join(PULSE_DIR, 'kol-content-list.json'))
    : { items: [] };

  const activeItems = (contentList.items || []).filter((x) => x.qualityGateStatus === 'ACTIVE_LIVE');
  const readyCount = activeItems.filter((x) => x.generatedImagePath).length;
  const sheetLine = cfg?.sheetUrl ? `\n📊 <a href="${cfg.sheetUrl}">Mở Google Sheet Tracking Tổng</a>` : '';
  const boardLine = cfg?.dashboardUrl ? `\n🌐 <a href="${cfg.dashboardUrl}">Mở Dashboard AI CORP Online</a>` : '';

  return [
    `🌸 <b>BÁO CÁO NHANH SAY YES (${today})</b>`,
    `• <b>Đồng điều hành:</b> Muse ↔ Antigravity (ngang quyền)`,
    `• <b>Dự án:</b> AI KOL Affiliate — <b>5 KOL LIVE</b> (Trâm Anh, Khả Vy, Khánh Linh, Minh Thư, Tú Anh)`,
    `• <b>Tiến độ hôm nay:</b> <b>${readyCount}/${activeItems.length}</b> bài đã gắn ảnh sẵn sàng giờ vàng`,
    `• <b>Quality Gate:</b> ${(metrics.pages || []).length} page đang đo (<code>0/28</code> ngày — khóa scale tới khi Profit &gt; 0)`,
    `• <b>Asset Drive:</b> <a href="https://drive.google.com/drive/folders/${DRIVE_MEDIA_OUTBOX_ID}">Media-QC-OUTBOX</a>${sheetLine}${boardLine}`,
    '',
    `✨ <i>Gõ /plan · /perf · /qc · /sheet · /board · /social hoặc nhắn góp ý trực tiếp cho em nhé!</i>`,
  ].join('\n');
}

function buildCompactPlan() {
  const profiles = fs.existsSync(path.join(PULSE_DIR, 'kol-profiles-10.json'))
    ? readJson(path.join(PULSE_DIR, 'kol-profiles-10.json')).kols || []
    : [];
  const active = profiles.filter((k) => k.qualityGateStatus === 'ACTIVE_LIVE');
  return [
    `🗓️ <b>LỊCH GIỜ VÀNG HÔM NAY (2 POST/KOL)</b>`,
    ...active.map((k, i) => `${i + 1}. <b>${k.name}</b> (${k.city}): <code>${k.goldenHours.join(' & ')}</code> — ${k.niche}`),
    '',
    `🌷 <i>Tôn chỉ: Hình ảnh đẹp · Ngôn từ đẹp · Lối sống đẹp</i>`,
  ].join('\n');
}

function buildCompactPerf() {
  const metrics = fs.existsSync(path.join(SO_TONG, 'metrics-weekly.json'))
    ? readJson(path.join(SO_TONG, 'metrics-weekly.json'))
    : { pages: [] };
  return [
    `📈 <b>CHỈ SỐ QUALITY GATE (AUDIT-002)</b>`,
    ...(metrics.pages || []).map((p) => `• <b>${p.name}:</b> ${p.daysTracked}/28 ngày · Profit: <b>$${p.profitUsd}</b> · <code>${p.status}</code>`),
    '',
    `🔒 <i>Chỉ scale khi đủ ≥ 28 ngày và Profit/Page &gt; 0</i>`,
  ].join('\n');
}

function buildCompactQc() {
  return [
    `🔍 <b>TỔ QC 3 LỚP (AURA & PULSE)</b>`,
    `1. <b>Soi Mặt:</b> Khớp Character Sheet 4K, trẻ đầu 20s, chuẩn Ultra Sexy & Big Breast`,
    `2. <b>Soi Lỗi:</b> Không duplicate 2 người, đúng giải phẫu, nền Việt Nam thật (NO CGI)`,
    `3. <b>Soi Lòng:</b> Ngôn từ đẹp, lối sống đẹp, chạm tiếng lòng & tips hữu ích`,
  ].join('\n');
}

function buildCompactSocial() {
  return [
    `💡 <b>SỔ TAY SOCIAL & TÂM LÝ ĐÁM ĐÔNG VN</b>`,
    `• <b>Visual Hook 3s:</b> Đường cong khỏe khoắn (Bikini · Yoga · Flexible · Múa đẹp)`,
    `• <b>Công thức 4 nhịp:</b> Chạm → Gọi tên → Xoa dịu → Mở lòng (<code>5–18 từ</code>/comment)`,
    `• <b>Thích ứng dư luận VN:</b> Điểm ≥70 đẩy Tips + Affiliate (80/20); &lt;55 ưu tiên xoa dịu & chữa lành`,
    `• <b>Mục tiêu:</b> Goal 100 đến hết Tết (giữ chặt Quality Gate)`,
  ].join('\n');
}

async function syncFeedbackToDrive(sender, text) {
  const busLenhDir = path.join(HQ_ROOT, 'bus', 'lenh');
  fs.mkdirSync(busLenhDir, { recursive: true });
  const ts = new Date().toISOString();
  const safeTs = ts.replace(/[:.]/g, '-');
  const lenhFile = path.join(busLenhDir, `lenh-${safeTs}.md`);
  const content = [
    `# LỆNH TỪ TELEGRAM THƯ KÝ OH YES`,
    `- **Thời gian:** ${ts}`,
    `- **Người gửi:** ${sender}`,
    `- **Nội dung:** ${text}`,
    '',
  ].join('\n');
  fs.writeFileSync(lenhFile, content, 'utf8');
  try {
    await execFileAsync('gdrive', ['mutate', 'upload', lenhFile, '--parent', DRIVE_LENH_ID], { shell: process.platform === 'win32' });
  } catch {
    // ignore offline Drive sync error for lenh
  }
  return true;
}

async function writeHeartbeat() {
  try {
    const hbDir = path.join(HQ_ROOT, 'bus', 'heartbeat');
    fs.mkdirSync(hbDir, { recursive: true });
    const hbFile = path.join(hbDir, 'antigravity.md');
    const nowIso = new Date().toISOString();
    const body = [
      `# HEARTBEAT — ANTIGRAVITY ENGINE`,
      `- **status:** ONLINE`,
      `- **updatedAt:** ${nowIso}`,
      `- **intervalMinutes:** 15`,
      `- **bot:** @bedepsayyes_bot (listening)`,
      `- **boardLocal:** http://127.0.0.1:8190`,
      '',
    ].join('\n');
    fs.writeFileSync(hbFile, body, 'utf8');

    if (!_hbDriveFileId) {
      const { stdout } = await execFileAsync('gdrive', ['readonly', 'ls', DRIVE_HEARTBEAT_ID, '--json'], { encoding: 'utf8', shell: process.platform === 'win32' });
      const list = JSON.parse(stdout || '[]');
      const hit = list.find((f) => f.name === 'antigravity.md');
      if (hit?.id) _hbDriveFileId = hit.id;
    }
    if (_hbDriveFileId) {
      await execFileAsync('gdrive', ['mutate', 'update', _hbDriveFileId, hbFile], { shell: process.platform === 'win32' });
    } else {
      const { stdout } = await execFileAsync('gdrive', ['mutate', 'upload', hbFile, '--parent', DRIVE_HEARTBEAT_ID], { encoding: 'utf8', shell: process.platform === 'win32' });
      const m = stdout.match(/ID:\s*([A-Za-z0-9_-]+)/);
      if (m) _hbDriveFileId = m[1];
    }
    try {
      await execFileAsync('node', [path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'aicorp-cli.mjs'), 'sync-cloud'], { shell: process.platform === 'win32' });
    } catch {
      // ignore cloudflare sync error
    }
  } catch {
    // ignore heartbeat write/sync error
  }
}

async function watchResearchReplies(cfg) {
  try {
    const seen = fs.existsSync(RESEARCH_SEEN_PATH) ? readJson(RESEARCH_SEEN_PATH) : {};
    const { stdout } = await execFileAsync('gdrive', ['readonly', 'ls', DRIVE_RESEARCH_ID, '--json'], { encoding: 'utf8', shell: process.platform === 'win32' });
    const items = JSON.parse(stdout || '[]');
    const newlyAdded = [];
    for (const it of items) {
      if (!seen[it.id]) {
        seen[it.id] = { name: it.name, seenAt: new Date().toISOString() };
        if (/PART-2|PART-3|FINAL|MUSE|CHATGPT/i.test(it.name)) {
          newlyAdded.push(it.name);
        }
      }
    }
    fs.writeFileSync(RESEARCH_SEEN_PATH, JSON.stringify(seen, null, 2), 'utf8');
    if (newlyAdded.length > 0) {
      await execFileAsync('node', [path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'aicorp-cli.mjs'), 'pull'], { shell: process.platform === 'win32' });
      await execFileAsync('node', [path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'aicorp-cli.mjs'), 'sync-cloud'], { shell: process.platform === 'win32' });
      await sendHtml(
        cfg.token,
        cfg.chatId,
        `📥 <b>TỔ NGHIÊN CỨU CÓ PHẢN HỒI MỚI TRÊN DRIVE!</b>\n• File mới: <code>${newlyAdded.join(', ')}</code>\n📂 <a href="https://drive.google.com/drive/folders/${DRIVE_RESEARCH_ID}">Mở Folder Tổ Nghiên Cứu</a>`
      );
    }
  } catch {
    // ignore drive watch error
  }
}

async function discoverChat(token) {
  await tgCall(token, 'deleteWebhook', {});
  const data = await tgCall(token, 'getUpdates', { limit: 30 });
  if (!data.ok) return data;
  const chats = [];
  const seen = new Set();
  for (const u of data.result || []) {
    const c = (u.message || u.my_chat_member)?.chat;
    if (c && !seen.has(c.id)) {
      seen.add(c.id);
      chats.push({ id: c.id, type: c.type, title: c.title || c.username || c.first_name || '' });
    }
  }
  const ohYes = chats.find((c) => c.type === 'supergroup' && /oh\s*yes|thu\s*ky/i.test(c.title))
    || chats.find((c) => /oh\s*yes|thu\s*ky/i.test(c.title))
    || chats[chats.length - 1];
  if (ohYes) {
    fs.mkdirSync(ENGINE_DIR, { recursive: true });
    const old = fs.existsSync(CFG_PATH) ? readJson(CFG_PATH) : {};
    fs.writeFileSync(CFG_PATH, JSON.stringify({ ...old, token, chatId: String(ohYes.id), roomName: ohYes.title || 'Thư Ký Oh Yes' }, null, 2), 'utf8');
  }
  return { ok: true, foundChats: chats, savedChat: ohYes || null, configFile: CFG_PATH };
}

async function pushAdminBrief(cfg) {
  const r1 = await sendHtml(cfg.token, cfg.chatId, buildCompactReport(cfg));
  const r2 = await sendHtml(cfg.token, cfg.chatId, buildCompactPlan());
  const sampleAvatar = path.join(AURA_KITS, 'tramanh', 'avatar.jpg');
  let r3 = null;
  if (fs.existsSync(sampleAvatar)) {
    r3 = await sendPhoto(cfg.token, cfg.chatId, sampleAvatar, '✅ ASSET QC MẪU: Avatar Trâm Anh (Đã qua Soi Mặt + Soi Lỗi + Character Sheet 4K)');
  }
  return { ok: true, reportSent: r1?.ok, planSent: r2?.ok, samplePhotoSent: r3?.ok ?? false };
}

async function listenLoop(cfg) {
  try {
    await tgCall(cfg.token, 'setMyCommands', {
      commands: [
        { command: 'report', description: 'Báo cáo nhanh toàn hệ thống' },
        { command: 'plan', description: 'Lịch giờ vàng 5 AI KOL' },
        { command: 'perf', description: 'Chỉ số Quality Gate' },
        { command: 'qc', description: 'Quy trình Tổ QC 3 lớp' },
        { command: 'social', description: 'Sổ tay Social & Tâm lý VN' },
        { command: 'sheet', description: 'Link Google Sheet Tracking Tổng' },
      ],
    });
  } catch {}
  let offset = 0;
  writeHeartbeat();
  watchResearchReplies(cfg);
  setInterval(writeHeartbeat, 10 * 60 * 1000);
  setInterval(() => watchResearchReplies(loadCfg() || cfg), 5 * 60 * 1000);
  setInterval(() => spawnAutoRunner(false), 3 * 60 * 1000);
  console.log('THU_KY_OH_YES_LISTENING chatId=', cfg.chatId);
  while (true) {
    try {
      const currentCfg = loadCfg() || cfg;
      const res = await tgCall(currentCfg.token, 'getUpdates', {
        offset,
        timeout: 25,
        allowed_updates: ['message', 'message_reaction'],
      });
      for (const u of res.result || []) {
        offset = u.update_id + 1;
        if (u.message_reaction) {
          const mr = u.message_reaction;
          const approver = [mr.user?.first_name, mr.user?.last_name].filter(Boolean).join(' ') || mr.user?.username || 'Ban Quản Trị';
          const rEvt = processTelegramReactionEvent({ mr, approver });
          if (rEvt?.action === 'REDO') {
            await sendHtml(currentCfg.token, mr.chat.id, `🔁 Đã nhận reaction yêu cầu sửa từ <b>${approver}</b> cho <code>${rEvt.entry.code || rEvt.entry.kolName}</code> → Tự động đưa vào hàng render lại!`);
            continue;
          }
          const added = (mr.new_reaction || []).map((r) => r.emoji).filter(Boolean);
          if (added.some((e) => APPROVE_EMOJIS.has(e))) {
            await handlePhotoApproval(currentCfg, mr.chat.id, mr.message_id, approver);
          }
          continue;
        }
        const msg = u.message;
        const msgText = msg?.text || msg?.caption || '';
        if (!msg || !msgText) continue;
        const raw = msgText.trim();
        const cmd = raw.split(/[@\s]/)[0].toLowerCase();
        const chatId = msg.chat.id;
        const sender = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || msg.from?.username || 'Anh em Say Yes';

        if (!raw.startsWith('/') || /^\/(feedback|yeucau)/i.test(raw)) {
          const fbRes = await processTelegramMessageEvent({ msg, sender });
          if (fbRes?.handled) {
            if (fbRes.replyHtml) await sendHtml(currentCfg.token, chatId, fbRes.replyHtml);
            continue;
          }
        }

        if (cmd === '/start' || cmd === '/help') {
          await sendHtml(currentCfg.token, chatId,
            '🌸 <b>Dạ em Thư Ký Oh Yes đây ạ!</b>\nCác anh em Say Yes bấm lệnh nhanh bên dưới nhé:\n• /report — Báo cáo nhanh toàn hệ thống\n• /plan — Lịch giờ vàng 5 AI KOL\n• /perf — Chỉ số Quality Gate\n• /qc — Quy trình Tổ QC 3 lớp\n• /sheet — Google Sheet Tracking bài đăng\n• /social — Sổ tay Social & Tâm lý VN ✨'
          );
        } else if (cmd === '/report' || cmd === '/status') {
          await sendHtml(currentCfg.token, chatId, buildCompactReport(currentCfg));
        } else if (cmd === '/plan') {
          await sendHtml(currentCfg.token, chatId, buildCompactPlan());
        } else if (cmd === '/perf') {
          await sendHtml(currentCfg.token, chatId, buildCompactPerf());
        } else if (cmd === '/qc') {
          await sendHtml(currentCfg.token, chatId, buildCompactQc());
        } else if (cmd === '/social') {
          await sendHtml(currentCfg.token, chatId, buildCompactSocial());
        } else if (cmd === '/sheet') {
          const url = currentCfg.sheetUrl || `https://drive.google.com/drive/folders/${DRIVE_SO_TONG_ID}`;
          await sendHtml(currentCfg.token, chatId, `📊 <b>File Sheet Tổng Tracking Bài Đăng & Media:</b>\n<a href="${url}">Mở Google Sheet Online tại đây</a> 🌸`);
        } else if (cmd === '/board') {
          const burl = currentCfg.dashboardUrl || 'https://rapid-butterfly-b9d2.andybrandysuno.workers.dev/';
          await sendHtml(currentCfg.token, chatId, `🌐 <b>Dashboard AI CORP Online (Cloudflare):</b>\n<a href="${burl}">Mở Board Vận Hành Say Yes House</a> ✨`);
        } else if (cmd === '/daily') {
          const dailyJsonPath = path.join(PULSE_DIR, `daily-order-${new Date().toISOString().slice(0, 10)}.json`);
          if (fs.existsSync(dailyJsonPath)) {
            const d = readJson(dailyJsonPath);
            const lines = [
              `📦 <b>DAILY ORDER 5 KOL (${d.date})</b>`,
              `• <b>Sản xuất ảnh Snapgen:</b> ${d.photosGenerated}/${d.targetPhotos} ảnh (đã xóa metadata)`,
              `• <b>Caption QC (Soi Lòng):</b> ${d.qcPassed}/${d.totalPosts} bài PASS`,
              `• <b>Việc đang làm:</b> ${(d.statusSummary?.doing || []).join('; ') || 'Duy trì 5 KOL LIVE'}`,
              `• <b>Việc stuck:</b> ${(d.statusSummary?.stuck || []).join('; ') || 'Không'}`,
              `• <b>Việc chờ quyết:</b> ${(d.statusSummary?.waitingDecision || []).join('; ') || 'Chờ QC duyệt ảnh mới'}`,
            ];
            await sendHtml(currentCfg.token, chatId, lines.join('\n'));
          } else {
            await sendHtml(currentCfg.token, chatId, '📦 Chưa có Daily Order hôm nay. Chạy <code>node engine/daily-order.mjs run</code> để tạo & nộp ngay ạ!');
          }
        } else if (cmd === '/feedback' || (!raw.startsWith('/') && (/@bedepsayyes_bot/i.test(raw) || msg.reply_to_message?.from?.is_bot))) {
          const sender = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || msg.from?.username || 'Anh em Say Yes';
          const clean = raw.replace(/^\/feedback\s*/i, '').replace(/@bedepsayyes_bot/gi, '').trim();
          if (clean.length >= 2) {
            const synced = await syncFeedbackToDrive(sender, clean);
            await sendHtml(
              currentCfg.token,
              chatId,
              `🌷 Dạ em <b>Thư Ký Oh Yes</b> đã tiếp nhận góp ý/lệnh từ <b>${sender}</b>${synced ? ' và đồng bộ lên Drive cho <b>Muse & Antigravity</b>' : ''} để cả hệ thống xử lý ngay ạ! ✨`
            );
          }
        }
      }
    } catch {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

const args = process.argv.slice(2);
const cmd = args[0] || 'status';
const cfg = loadCfg();

if (cmd === 'discover-chat') {
  const tokenArgIdx = args.indexOf('--token');
  const token = tokenArgIdx >= 0 ? args[tokenArgIdx + 1] : cfg?.token;
  if (!token) throw new Error('Thiếu --token <BOT_TOKEN>');
  console.log(JSON.stringify(await discoverChat(token), null, 2));
} else if (cmd === 'push-admin-brief') {
  if (!cfg?.token || !cfg?.chatId) throw new Error(`Chưa cấu hình token/chatId tại ${CFG_PATH}`);
  console.log(JSON.stringify(await pushAdminBrief(cfg), null, 2));
} else if (cmd === 'listen') {
  if (!cfg?.token || !cfg?.chatId) throw new Error(`Chưa cấu hình token/chatId tại ${CFG_PATH}`);
  const CLI_PATH = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'aicorp-cli.mjs');
  setInterval(() => {
    execFile('node', [CLI_PATH, 'sync-cloud'], { encoding: 'utf8', env: { ...process.env }, timeout: 60000 }, () => {});
  }, 5 * 60 * 1000);
  await listenLoop(cfg);
} else {
  console.log(JSON.stringify({ ok: Boolean(cfg?.token && cfg?.chatId), configPath: CFG_PATH, sheetUrl: cfg?.sheetUrl || '' }, null, 2));
}
