#!/usr/bin/env node
/**
 * daily-order.mjs — Module sản xuất & nộp Order Daily tự động cho 5 KOL thử nghiệm (ACTIVE_LIVE)
 * Quy trình:
 *   1. Đọc 5 KOL ACTIVE_LIVE từ Phong-PULSE/kol-profiles-10.json
 *   2. Tạo danh sách bài trong ngày (2 bài/KOL = 10 bài) + chạy Tổ Soi Lòng (caption-qc.mjs)
 *   3. Gọi snapgen-kol.mjs tạo ảnh mới cho từng KOL (mặc định 1 ảnh mới/KOL = 5 ảnh/order) + strip-metadata.mjs
 *   4. Xuất Order Daily chuẩn 3 mục: Việc đang làm · Việc stuck · Việc chờ quyết
 *   5. Đẩy báo cáo + ảnh mới sản xuất lên Telegram "Thư Ký Oh Yes" để các anh QC
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { qcCaption } from './caption-qc.mjs';

const execFileAsync = promisify(execFile);
const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SO_TONG = path.join(HQ_ROOT, '00-So-tong');
const PULSE_DIR = path.join(HQ_ROOT, 'Phong-PULSE');
const PROFILES_PATH = path.join(PULSE_DIR, 'kol-profiles-10.json');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');
const SNAPGEN_SCRIPT = path.join(ENGINE_DIR, 'snapgen-kol.mjs');
const STRIP_SCRIPT = path.join(ENGINE_DIR, 'strip-metadata.mjs');
const TG_CFG_PATH = path.join(os.homedir(), '.aicorp-engine', 'telegram.json');

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

function getTodayStr() {
  const now = new Date(Date.now() + 7 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

function buildDailyPrompt(kol, slotIdx) {
  const scenes = slotIdx === 0
    ? ['morning sunlight by window', 'cozy minimalist cafe', 'fresh morning outdoor walk']
    : ['warm evening indoor corner', 'golden hour balcony', 'calm night lifestyle setup'];
  const pillar = kol.contentPillars[slotIdx % kol.contentPillars.length];
  const scene = scenes[Math.floor(Math.random() * scenes.length)];
  return `${pillar}, ${scene} in ${kol.city}, authentic candid moment`;
}

function buildDailyCaption(kol, slotIdx) {
  const pillar = kol.contentPillars[slotIdx % kol.contentPillars.length];
  if (slotIdx === 0) {
    return `${pillar}\n\nSáng nay ${kol.name} ở ${kol.city} giữ thói quen nhỏ 15 phút trước khi bắt đầu công việc. Không cần hoàn hảo ngay, chỉ cần đều đặn hơn hôm qua một chút.\n\n#SayYes #${kol.id} #SongDep`;
  }
  return `${pillar}\n\nTối về ${kol.name} thường dành ít phút ghi lại một điều làm mình nhẹ lòng trong ngày. Chúc bạn tối nay ngủ thật sâu nhé.\n\n#ChuaLanh #${kol.id} #SayYes`;
}

async function runDailyOrder({ skipSnapgen = false, perKolPhotos = 1, retryFailed = false } = {}) {
  const today = getTodayStr();
  const jsonPath = path.join(PULSE_DIR, `daily-order-${today}.json`);
  const { kols } = readJson(PROFILES_PATH);
  const activeKols = kols.filter((k) => k.qualityGateStatus === 'ACTIVE_LIVE');

  let posts = [];
  if (retryFailed && fs.existsSync(jsonPath)) {
    const prev = readJson(jsonPath);
    posts = prev.posts || [];
  } else {
    for (const kol of activeKols) {
      kol.goldenHours.forEach((hour, idx) => {
        const rawCaption = buildDailyCaption(kol, idx);
        const qc = qcCaption(rawCaption);
        posts.push({
          id: `${kol.id}-${today}-${idx + 1}`,
          kolId: kol.id,
          kolName: kol.name,
          city: kol.city,
          slot: idx === 0 ? 'SÁNG' : 'TỐI',
          goldenHour: hour,
          pillar: kol.contentPillars[idx % kol.contentPillars.length],
          caption: qc.cleaned,
          captionQc: { status: qc.status, score: qc.score, warnings: qc.warnings },
          photoPrompt: buildDailyPrompt(kol, idx),
          refImage: kol.refImage,
          generatedImagePath: null,
          metaCleaned: false,
          needsSnapgen: idx < perKolPhotos,
        });
      });
    }
  }

  let photosGenerated = posts.filter((p) => p.generatedImagePath && fs.existsSync(p.generatedImagePath)).length;
  const snapgenErrors = [];

  if (!skipSnapgen) {
    const targets = posts.filter((p) => p.needsSnapgen && (!p.generatedImagePath || !fs.existsSync(p.generatedImagePath)));
    for (const post of targets) {
      if ((post.renderRound || 0) >= 3) {
        snapgenErrors.push(`${post.kolName}: Đã đạt trần 3 vòng render — cần đổi prompt/công thức.`);
        continue;
      }
      let ok = false;
      let lastErr = '';
      for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
        try {
          post.renderRound = (post.renderRound || 0) + 1;
          const { stdout } = await execFileAsync(
            'node',
            [
              SNAPGEN_SCRIPT,
              'generate',
              '--kol',
              post.kolId,
              '--prompt',
              post.photoPrompt,
              '--ref',
              post.refImage,
              '--ratio',
              post.ratio || '4:5',
              '--res',
              '4K',
            ],
            { encoding: 'utf8', timeout: 320000 }
          );
          const parsed = JSON.parse(stdout.trim());
          if (parsed.outFile && fs.existsSync(parsed.outFile)) {
            post.generatedImagePath = parsed.outFile;
            await execFileAsync('node', [STRIP_SCRIPT, parsed.outFile], { encoding: 'utf8' });
            post.metaCleaned = true;
            photosGenerated += 1;
            ok = true;
          }
        } catch (err) {
          lastErr = err.message;
        }
      }
      if (!ok) {
        snapgenErrors.push(`${post.kolName}: ${lastErr}`);
      }
    }
  }

  const qcPassed = posts.filter((p) => p.captionQc.status === 'PASS').length;
  const targetPhotos = posts.filter((p) => p.needsSnapgen).length;

  const statusSummary = {
    doing: [
      `Duy trì sản xuất & QC cho 5 KOL thử nghiệm (${activeKols.map((k) => k.name).join(', ')})`,
      `Order ${today}: ${posts.length} bài (2 bài/KOL), ${qcPassed}/${posts.length} caption đạt PASS (${'>=80'}/100), ${photosGenerated}/${targetPhotos} ảnh Snapgen mới đã xóa metadata`,
    ],
    stuck: [
      ...(snapgenErrors.length > 0 ? [`Snapgen lỗi ${snapgenErrors.length} ảnh: ${snapgenErrors[0]}`] : []),
      'Auto-post Fanpage Meta/IG/TikTok chưa có token page live (chờ nạp hoặc duyệt tay)',
      'Google Drive CLI (`gdrive`) đang cần xác thực lại phiên đăng nhập trên máy chủ',
    ],
    waitingDecision: [
      'Các anh QC duyệt bộ ảnh mới vừa đẩy lên room Telegram "Thư Ký Oh Yes"',
      'Chốt khung giờ chạy tự động daily (đề xuất 06:00 sáng Antigravity xuất ảnh+QC, 06:30 Muse duyệt nội dung, 07:00 nộp Order)',
    ],
  };

  const orderData = {
    date: today,
    generatedAt: new Date().toISOString(),
    activeKolCount: activeKols.length,
    totalPosts: posts.length,
    qcPassed,
    targetPhotos,
    photosGenerated,
    snapgenErrors,
    statusSummary,
    posts,
  };

  const mdPath = path.join(PULSE_DIR, `daily-order-${today}.md`);
  const latestMdPath = path.join(SO_TONG, 'DAILY-ORDER-LATEST.md');

  fs.writeFileSync(jsonPath, JSON.stringify(orderData, null, 2), 'utf8');

  const md = [
    `# ORDER DAILY 5 KOL THỬ NGHIỆM — ${today}`,
    '',
    `- **Tổng bài:** ${posts.length} bài (5 KOL ACTIVE_LIVE × 2 khung giờ vàng)`,
    `- **Ảnh Snapgen mới:** ${photosGenerated}/${targetPhotos} ảnh (đã chạy \`strip-metadata.mjs\`)`,
    `- **Caption QC (Soi Lòng):** ${qcPassed}/${posts.length} bài PASS`,
    '',
    '## 1. VIỆC ĐANG LÀM',
    ...statusSummary.doing.map((x) => `- ${x}`),
    '',
    '## 2. VIỆC STUCK',
    ...statusSummary.stuck.map((x) => `- ${x}`),
    '',
    '## 3. VIỆC CHỜ QUYẾT',
    ...statusSummary.waitingDecision.map((x) => `- ${x}`),
    '',
    '## 4. CHI TIẾT ORDER HÔM NAY',
    '| ID | KOL | Khung giờ | Caption QC | Ảnh Snapgen |',
    '|---|---|---|---|---|',
    ...posts.map((p) => `| \`${p.id}\` | ${p.kolName} | ${p.slot} (${p.goldenHour}) | ${p.captionQc.status} (${p.captionQc.score}) | ${p.generatedImagePath ? path.basename(p.generatedImagePath) : 'CHƯA TẠO'} |`),
    '',
  ].join('\n');

  fs.writeFileSync(mdPath, md, 'utf8');
  // MOD-PHOI-HOP Rule 1: Không ghi đè DAILY-ORDER-LATEST.md của Muse; chỉ lưu bản thực thi cục bộ tại Phong-PULSE/

  return { ok: true, jsonPath, mdPath, latestMdPath, orderData };
}

async function pushTelegram(dateStr) {
  const today = dateStr || getTodayStr();
  const jsonPath = path.join(PULSE_DIR, `daily-order-${today}.json`);
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Chưa có file ${jsonPath}. Hãy chạy 'node engine/daily-order.mjs run' trước.`);
  }
  const cfg = readJson(TG_CFG_PATH);
  const d = readJson(jsonPath);

  const reportHtml = [
    `📦 <b>BÁO CÁO DAILY ORDER 5 KOL (${d.date})</b>`,
    `• <b>Tiến độ:</b> <b>${d.photosGenerated}/${d.targetPhotos}</b> ảnh Snapgen mới · <b>${d.qcPassed}/${d.totalPosts}</b> caption PASS`,
    '',
    `<b>1. Việc đang làm:</b>`,
    ...d.statusSummary.doing.map((x) => `• ${x}`),
    '',
    `<b>2. Việc stuck:</b>`,
    ...d.statusSummary.stuck.map((x) => `• ${x}`),
    '',
    `<b>3. Việc chờ quyết:</b>`,
    ...d.statusSummary.waitingDecision.map((x) => `• ${x}`),
  ].join('\n');

  const msgRes = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: cfg.chatId,
      text: reportHtml.slice(0, 3900),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  }).then((r) => r.json());

  const photosSent = [];
  const photoIndexPath = path.join(PULSE_DIR, 'tg-photo-index.json');
  const photoIndex = fs.existsSync(photoIndexPath) ? readJson(photoIndexPath) : {};
  for (const p of d.posts) {
    if (!p.generatedImagePath || !fs.existsSync(p.generatedImagePath)) continue;
    const buf = fs.readFileSync(p.generatedImagePath);
    const form = new FormData();
    form.append('chat_id', String(cfg.chatId));
    form.append(
      'caption',
      `🖼️ QC ẢNH MỚI — ${p.kolName} (${p.slot} ${p.goldenHour})\nMã bài: ${p.id}\nCaption QC: ${p.captionQc.status} (${p.captionQc.score}/100)\nThả tim ❤️ hoặc reply "duyệt" để tự đẩy lên Drive!`
    );
    form.append('photo', new Blob([buf], { type: 'image/jpeg' }), path.basename(p.generatedImagePath));
    const r = await fetch(`https://api.telegram.org/bot${cfg.token}/sendPhoto`, { method: 'POST', body: form }).then((x) => x.json());
    if (r.ok && r.result?.message_id) {
      photoIndex[String(r.result.message_id)] = {
        date: d.date,
        postId: p.id,
        kolId: p.kolId,
        kolName: p.kolName,
        filePath: p.generatedImagePath,
        uploadedDriveId: null,
      };
    }
    photosSent.push({ kol: p.kolName, ok: r.ok, messageId: r.result?.message_id || null, file: path.basename(p.generatedImagePath) });
  }
  fs.writeFileSync(photoIndexPath, JSON.stringify(photoIndex, null, 2), 'utf8');

  return { ok: true, reportSent: msgRes.ok, photosSent };
}

const args = process.argv.slice(2);
const cmd = args[0] || 'run';
const skipSnapgen = args.includes('--skip-snapgen');
const pushTg = args.includes('--push');
const retryFailed = args.includes('--retry-failed');

if (cmd === 'run') {
  const res = await runDailyOrder({ skipSnapgen, retryFailed });
  let tgRes = null;
  if (pushTg) {
    tgRes = await pushTelegram(res.orderData.date);
  }
  console.log(JSON.stringify({
    ok: true,
    date: res.orderData.date,
    totalPosts: res.orderData.totalPosts,
    qcPassed: res.orderData.qcPassed,
    photosGenerated: res.orderData.photosGenerated,
    snapgenErrors: res.orderData.snapgenErrors,
    latestMdPath: res.latestMdPath,
    tgRes,
  }, null, 2));
} else if (cmd === 'push-telegram') {
  console.log(JSON.stringify(await pushTelegram(), null, 2));
} else {
  console.log('Usage: node engine/daily-order.mjs [run [--skip-snapgen] [--push] | push-telegram]');
}
