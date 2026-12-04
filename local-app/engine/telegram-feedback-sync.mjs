#!/usr/bin/env node
/**
 * telegram-feedback-sync.mjs — Autonomous Telegram Feedback, QC Verdict & Request Sync Module
 *
 * Tự động hóa 100% luồng từ nhóm Telegram ("Thư Ký Oh Yes") về AI CORP:
 *  1. Ghi nhận mọi góp ý / yêu cầu từ Huynh Đài & Muse (kể cả KHÔNG tag bot) vào:
 *     - 00-So-tong/TELEGRAM-FEEDBACK-INBOX.md (và đẩy lên Drive 00-So-tong)
 *     - Phong-PULSE/tg-feedback-events.json
 *     - bus/lenh/ (nếu là lệnh/yêu cầu mới)
 *  2. Bắt tự động Verdict duyệt ảnh & yêu cầu sửa:
 *     - Reaction ❤️👍🔥 hoặc reply "đạt/ok/duyệt" hoặc nhắn "ĐẠT <CODE>" -> cập nhật MANIFEST.json + status QC-PASS
 *     - Reaction 👎❌😢🤔 hoặc reply chê/yêu cầu sửa hoặc nhắn "SỬA <CODE>: <lý do>"
 *       -> ghi bài học vào LESSONS-LEARNED-AUTO.md, lưu hint vào tg-redo-hints.json,
 *          xóa mã bài khỏi delivered-items-YYYY-MM-DD.json, ghi status QC-REDO trên bus,
 *          và tự kích hoạt auto-task-runner render lại bản sửa (trong trần 2 vòng/bài).
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile, execFileSync } from 'node:child_process';

const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SO_TONG = path.join(HQ_ROOT, '00-So-tong');
const PULSE_DIR = path.join(HQ_ROOT, 'Phong-PULSE');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');
const CLI = path.join(ENGINE_DIR, 'aicorp-cli.mjs');
const AUTO_RUNNER = path.join(ENGINE_DIR, 'auto-task-runner.mjs');
const KNOWLEDGE_SYNC = path.join(ENGINE_DIR, 'knowledge-sync.mjs');

const HUB_A_ID = '1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo';
const DRIVE_LENH_ID = '10kYVpQ3BhVlbYbt1O4hsbr0GQEvhnV9J';

const INBOX_MD_PATH = path.join(SO_TONG, 'TELEGRAM-FEEDBACK-INBOX.md');
const EVENTS_JSON_PATH = path.join(PULSE_DIR, 'tg-feedback-events.json');
const PHOTO_INDEX_PATH = path.join(PULSE_DIR, 'tg-photo-index.json');
const REDO_HINTS_PATH = path.join(PULSE_DIR, 'tg-redo-hints.json');

const GDRIVE_ENV = { ...process.env };
let _inboxDriveId = '';

function readJsonSafe(p, def = {}) {
  if (!fs.existsSync(p)) return def;
  try { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); } catch { return def; }
}

function nowVnStr() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return d.toISOString().replace('T', ' ').slice(0, 19) + '+07:00';
}

function todayStr() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

export function registerSentTelegramMessage({ messageId, code, taskId, kolName, driveId, filePath, dateStr }) {
  if (!messageId) return;
  fs.mkdirSync(PULSE_DIR, { recursive: true });
  const idx = readJsonSafe(PHOTO_INDEX_PATH, {});
  idx[String(messageId)] = {
    code,
    taskId,
    kolName,
    uploadedDriveId: driveId || '',
    filePath: filePath || '',
    date: dateStr || todayStr(),
    sentAt: new Date().toISOString(),
  };
  fs.writeFileSync(PHOTO_INDEX_PATH, JSON.stringify(idx, null, 2), 'utf8');
}

function findTaskIdByCode(code) {
  const c = String(code || '').toUpperCase();
  if (/^(TA|KV|KL)-3011-1$/.test(c)) return '20261130-anh-trua-01';
  if (/^KL-COVER/.test(c)) return '20261130-cover-kl-01';
  if (/^KL-PANEL4/.test(c)) return '20261130-panel4-kl-01';
  if (/^(TA|KV)-3011-2$|^KL-3011-2[ABC]?$/.test(c)) return '20261130-anh-toi-01';
  return null;
}

function appendFeedbackToMarkdownAndDrive(sender, text, category = 'FEEDBACK') {
  const ts = nowVnStr();
  const entryLine = `- **[${ts}] [${category}] ${sender}:** ${text.replace(/\r?\n+/g, ' ')}`;
  let existing = fs.existsSync(INBOX_MD_PATH)
    ? fs.readFileSync(INBOX_MD_PATH, 'utf8').replace(/^\uFEFF/, '')
    : '# FEEDBACK & LỆNH TỪ ROOM THƯ KÝ OH YES (ĐỒNG BỘ MUSE ↔ ANTIGRAVITY)\n\n';
  const lines = existing.split(/\r?\n/);
  const header = lines[0] || '# FEEDBACK & LỆNH TỪ ROOM THƯ KÝ OH YES (ĐỒNG BỘ MUSE ↔ ANTIGRAVITY)';
  const rest = lines.slice(1).join('\n').trimStart();
  const updated = `${header}\n\n${entryLine}\n${rest}\n`;
  fs.writeFileSync(INBOX_MD_PATH, updated, 'utf8');

  // Record structured event JSON
  const evs = readJsonSafe(EVENTS_JSON_PATH, []);
  evs.unshift({ timestamp: ts, category, sender, text });
  fs.writeFileSync(EVENTS_JSON_PATH, JSON.stringify(evs.slice(0, 200), null, 2), 'utf8');

  // Async non-blocking Drive upsert for TELEGRAM-FEEDBACK-INBOX.md
  setTimeout(() => {
    try {
      if (!_inboxDriveId) {
        const raw = execFileSync('gdrive', ['readonly', 'ls', HUB_A_ID, '--max', '150', '--json'], { encoding: 'utf8', shell: true, env: GDRIVE_ENV });
        const hit = (JSON.parse(raw || '[]')).find((f) => f.name === 'TELEGRAM-FEEDBACK-INBOX.md');
        if (hit?.id) _inboxDriveId = hit.id;
      }
      if (_inboxDriveId) {
        execFileSync('gdrive', ['mutate', 'update', _inboxDriveId, INBOX_MD_PATH], { encoding: 'utf8', shell: true, env: GDRIVE_ENV });
      } else {
        const out = execFileSync('gdrive', ['mutate', 'upload', INBOX_MD_PATH, '--parent', HUB_A_ID], { encoding: 'utf8', shell: true, env: GDRIVE_ENV });
        const m = out.match(/ID:\s*([A-Za-z0-9_-]+)/);
        if (m) _inboxDriveId = m[1];
      }
    } catch {}
  }, 500);
}

function updateManifestQcVerdict(code, verdict, reason, reviewer) {
  const mLatest = path.join(SO_TONG, 'MANIFEST.json');
  const mDay = path.join(PULSE_DIR, `manifest-${todayStr()}.json`);
  for (const fp of [mLatest, mDay]) {
    if (!fs.existsSync(fp)) continue;
    const m = readJsonSafe(fp, null);
    if (!m || !Array.isArray(m.posts)) continue;
    let touched = false;
    for (const p of m.posts) {
      if (String(p.code).toUpperCase() === String(code).toUpperCase()) {
        p.qc = p.qc || {};
        p.qc.telegram_verdict = verdict;
        p.qc.telegram_reviewer = reviewer;
        p.qc.telegram_note = reason || '';
        p.qc.telegram_at = nowVnStr();
        if (/MUSE/i.test(reviewer)) p.qc.muse = verdict;
        touched = true;
      }
    }
    if (touched) fs.writeFileSync(fp, JSON.stringify(m, null, 2), 'utf8');
  }
}

function triggerAutoRedo({ code, taskId, reason, reviewer }) {
  const today = todayStr();
  // 1. Record sanitized redo prompt hint so next batch render applies Huynh/Muse correction cleanly
  const cleanHint = String(reason || '').replace(/@[a-zA-Z0-9_]+/g, '').replace(/[\r\n]+/g, ' ').trim();
  const hints = readJsonSafe(REDO_HINTS_PATH, {});
  hints[code] = { reason: cleanHint, reviewer, updatedAt: nowVnStr() };
  fs.writeFileSync(REDO_HINTS_PATH, JSON.stringify(hints, null, 2), 'utf8');

  // 2. Evict cached delivered item so auto-task-runner re-renders ONLY this code
  const cachePath = path.join(PULSE_DIR, `delivered-items-${today}.json`);
  if (fs.existsSync(cachePath)) {
    const cache = readJsonSafe(cachePath, {});
    if (cache[code]) {
      delete cache[code];
      fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
    }
  }

  // 3. Emit QC-REDO status on bus -> feeds knowledge-sync LESSONS-LEARNED-AUTO.md
  if (taskId) {
    try {
      execFileSync('node', [CLI, 'status', taskId, 'QC-REDO', `[Telegram Feedback ${reviewer}] ${code}: ${reason}`, '-'], { encoding: 'utf8', env: GDRIVE_ENV });
    } catch {}
  }
  try { execFileSync('node', [KNOWLEDGE_SYNC], { encoding: 'utf8', env: GDRIVE_ENV }); } catch {}

  // 4. Spawn auto-task-runner --force async to fix & re-send to Telegram automatically
  execFile('node', [AUTO_RUNNER, '--no-pull', '--force'], { encoding: 'utf8', env: GDRIVE_ENV, timeout: 900000 }, () => {});
}

export async function processTelegramMessageEvent({ msg, sender }) {
  const raw = String(msg?.text || msg?.caption || '').trim();
  if (!raw || msg?.from?.is_bot) return { handled: false };

  const idx = readJsonSafe(PHOTO_INDEX_PATH, {});
  const repliedEntry = msg?.reply_to_message?.message_id ? idx[String(msg.reply_to_message.message_id)] : null;

  // Case 1: Explicit verdict "ĐẠT <CODE>" or "SỬA <CODE>: <lý do>"
  const datMatch = raw.match(/^(?:ĐẠT|DAT|OK|DUYỆT|DUYET)\s+([A-Z]{2,}-[A-Z0-9-]+)/i);
  if (datMatch) {
    const code = datMatch[1].toUpperCase();
    const taskId = findTaskIdByCode(code);
    updateManifestQcVerdict(code, 'DAT', raw, sender);
    appendFeedbackToMarkdownAndDrive(sender, raw, `QC-DAT ${code}`);
    if (taskId) {
      try { execFileSync('node', [CLI, 'status', taskId, 'QC-PASS', `${sender} duyệt ĐẠT ${code} qua Telegram.`, '-'], { encoding: 'utf8', env: GDRIVE_ENV }); } catch {}
    }
    return { handled: true, replyHtml: `✅ Đã ghi nhận <b>ĐẠT</b> cho mã <code>${code}</code> từ <b>${sender}</b> và cập nhật <code>MANIFEST.json</code> + bus <code>QC-PASS</code>!` };
  }

  const suaMatch = raw.match(/^(?:SỬA|SUA|REDO|LỖI|LOI)\s+([A-Z]{2,}-[A-Z0-9-]+)[:\s-]*(.*)$/i);
  if (suaMatch) {
    const code = suaMatch[1].toUpperCase();
    const reason = (suaMatch[2] || raw).trim() || 'Yêu cầu render lại';
    const taskId = findTaskIdByCode(code) || repliedEntry?.taskId;
    updateManifestQcVerdict(code, 'CHUA_DAT', reason, sender);
    appendFeedbackToMarkdownAndDrive(sender, raw, `QC-REDO ${code}`);
    triggerAutoRedo({ code, taskId, reason, reviewer: sender });
    return { handled: true, replyHtml: `🔁 Đã nhận lệnh <b>SỬA [${code}]</b> từ <b>${sender}</b> ("<i>${reason}</i>").\nĐã khóa bài học lỗi & tự động kích hoạt render lại bản mới!` };
  }

  // Case 2: Reply directly on a delivered photo in Telegram
  if (repliedEntry && repliedEntry.code) {
    const isApprove = /^(ok|duyệt|duyet|đạt|dat|đẹp|dep|chuẩn|chuan|tốt|tot|❤️|👍|🔥)$/i.test(raw);
    const isRedo = /(sửa|sua|lỗi|loi|lệch|lech|mờ|mo|thấp|thap|cắt|cat|mất đầu|mat dau|xấu|xau|chưa đạt|sai|redo|ngắn|ngan|cụt|cut|già|gia|trẻ hơn|trang điểm|biến dạng|thừa ngón)/i.test(raw);
    if (isApprove) {
      updateManifestQcVerdict(repliedEntry.code, 'DAT', raw, sender);
      appendFeedbackToMarkdownAndDrive(sender, `[Reply ${repliedEntry.code}] ${raw}`, `QC-DAT ${repliedEntry.code}`);
      return { handled: true, replyHtml: `✅ Đã ghi nhận <b>ĐẠT [${repliedEntry.code}]</b> từ <b>${sender}</b>!` };
    }
    if (isRedo) {
      updateManifestQcVerdict(repliedEntry.code, 'CHUA_DAT', raw, sender);
      appendFeedbackToMarkdownAndDrive(sender, `[Reply ${repliedEntry.code}] ${raw}`, `QC-REDO ${repliedEntry.code}`);
      triggerAutoRedo({ code: repliedEntry.code, taskId: repliedEntry.taskId, reason: raw, reviewer: sender });
      return { handled: true, replyHtml: `🔁 Đã nhận feedback sửa cho ảnh <b>[${repliedEntry.code}]</b> ("<i>${raw}</i>") → Tự động học lỗi & xếp hàng render lại ngay!` };
    }
    // General comment on photo -> log without breaking flow
    appendFeedbackToMarkdownAndDrive(sender, `[Comment ${repliedEntry.code}] ${raw}`, 'PHOTO-COMMENT');
    return { handled: true, replyHtml: null };
  }

  // Case 3: General message/request/feedback (tagged OR untagged!)
  const isTaggedOrCmd = /^\/(feedback|yeucau)/i.test(raw) || /@bedepsayyes_bot/i.test(raw) || Boolean(msg?.reply_to_message?.from?.is_bot);
  const looksLikeDirectiveOrFeedback = isTaggedOrCmd || /(làm thêm|cần|yêu cầu|chỉnh|sửa|lỗi|phân giải|ảnh|task|báo cáo|kiểm tra|ưu tiên|nhớ|tạo module|tự động)/i.test(raw);

  if (!looksLikeDirectiveOrFeedback) return { handled: false };

  const clean = raw.replace(/^\/(feedback|yeucau)\s*/i, '').replace(/@bedepsayyes_bot/gi, '').trim();
  if (clean.length < 3) return { handled: false };

  appendFeedbackToMarkdownAndDrive(sender, clean, isTaggedOrCmd ? 'LENH-TAG' : 'AUTO-CAPTURE');

  // Write to bus/lenh for Muse + Antigravity visibility
  const busLenhDir = path.join(HQ_ROOT, 'bus', 'lenh');
  fs.mkdirSync(busLenhDir, { recursive: true });
  const safeTs = new Date().toISOString().replace(/[:.]/g, '-');
  const lenhFile = path.join(busLenhDir, `lenh-${safeTs}.md`);
  fs.writeFileSync(lenhFile, `# LỆNH / FEEDBACK TELEGRAM TỰ ĐỘNG\n- **Thời gian:** ${nowVnStr()}\n- **Người gửi:** ${sender}\n- **Nội dung:** ${clean}\n`, 'utf8');
  setTimeout(() => {
    try { execFileSync('gdrive', ['mutate', 'upload', lenhFile, '--parent', DRIVE_LENH_ID], { encoding: 'utf8', shell: true, env: GDRIVE_ENV }); } catch {}
    try { execFileSync('node', [CLI, 'sync-cloud'], { encoding: 'utf8', env: GDRIVE_ENV }); } catch {}
  }, 1000);

  // Follow room rule: only reply in chat when tagged, /feedback, /yeucau, or replying to bot
  return {
    handled: true,
    replyHtml: isTaggedOrCmd
      ? `🌷 Em đã tự động ghi nhận góp ý/yêu cầu từ <b>${sender}</b> vào <code>TELEGRAM-FEEDBACK-INBOX.md</code> + <code>bus/lenh</code> & đồng bộ lên Drive/Dashboard rồi ạ!`
      : null,
  };
}

export function processTelegramReactionEvent({ mr, approver }) {
  const idx = readJsonSafe(PHOTO_INDEX_PATH, {});
  const entry = idx[String(mr.message_id)];
  if (!entry) return null;
  const emojis = (mr.new_reaction || []).map((r) => r.emoji).filter(Boolean);
  const NEGATIVE = new Set(['👎', '❌', '😢', '🤔', '😡', '💩']);
  if (emojis.some((e) => NEGATIVE.has(e))) {
    const reason = `Reaction ${emojis.join(' ')} trên Telegram`;
    updateManifestQcVerdict(entry.code || entry.kolName, 'CHUA_DAT', reason, approver);
    appendFeedbackToMarkdownAndDrive(approver, `[Reaction ${entry.code || entry.kolName}] ${reason}`, `QC-REDO ${entry.code || ''}`);
    if (entry.code) {
      triggerAutoRedo({ code: entry.code, taskId: entry.taskId, reason, reviewer: approver });
    }
    return { action: 'REDO', entry, reason };
  }
  return { action: 'APPROVE_CANDIDATE', entry };
}
