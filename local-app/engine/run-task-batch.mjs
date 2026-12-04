#!/usr/bin/env node
/**
 * run-task-batch.mjs — Bộ thực thi sản xuất tự động theo TASK từ bus/viec + ORDER 30/11
 * Chuẩn MOD-PHOI-HOP v1 + PIPELINE V2:
 *   - Hỗ trợ đầy đủ: anh-trua-01, cover-kl-01, panel4-kl-01, anh-toi-01
 *   - Auto-fallback model khi Snapgen kẹt hàng đợi: nano-banana-pro (2K) -> nano-banana-2 (2K)
 *   - Strip metadata + chuẩn hóa tỉ lệ thật (4:5 = 0.8, cover = 851/315, 1:1 = 1.0)
 *   - Upload lên Media-QC-OUTBOX (1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8) với AGY_ACCOUNT chuẩn
 *   - Gửi ngay từng ảnh qua Telegram (sendPhoto) để Huynh Đài + Muse duyệt tức thời
 *   - Cập nhật MANIFEST.json + MANIFEST-LATEST.md + status DELIVERED + sync-cloud
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { buildManifest, readImageDimensions } from './mod-manifest.mjs';
import { qcCaption } from './caption-qc.mjs';
import { registerSentTelegramMessage } from './telegram-feedback-sync.mjs';
import { visionQcCheck } from './vision-qc.mjs';
import { uploadCleanToOutbox } from './drive-outbox-helper.mjs';

const HQ = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');
const SNAPGEN = path.join(ENGINE_DIR, 'snapgen-kol.mjs');
const STRIP = path.join(ENGINE_DIR, 'strip-metadata.mjs');
const CLI = path.join(ENGINE_DIR, 'aicorp-cli.mjs');
const OUTBOX_DRIVE_ID = '1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8';
const TG_CFG_PATH = path.join(os.homedir(), '.aicorp-engine', 'telegram.json');
const GDRIVE_ENV = { ...process.env };

export const TASKS = {
  'anh-trua-01': {
    taskId: '20261130-anh-trua-01',
    date: '2026-11-30',
    items: [
      {
        code: 'TA-3011-1',
        kolId: 'tramanh',
        kol: 'Trâm Anh',
        pageId: 'PENDING_PAGE_ID',
        slot: '11:30',
        format: 'single',
        ratio: '4:5',
        refDrive: '1GV2QZxhxpIE70eat0tY9P2n2nvsb7Q9K',
        outfitFormula: 12,
        shot: 'medium-closeup',
        angle: 'eye-level',
        lighting: 'light-airy',
        camera: 'canon-r5',
        pose: 'workout',
        expression: 'radiant',
        prompt: 'CT12 pastel form-fitting activewear set, gentle shoulder stretch break in sunlit modern Hanoi office space, frontal 3/4 face smiling brightly toward camera showing round face, fair skin and subtle natural freckles matching master-v3 reference, natural window light, NO text or overlay',
        caption: 'Ngồi máy tính 3 tiếng thấy cổ vai gáy cứng đơ thì đứng dậy 60 giây thử 3 động tác mở vai nhẹ này cùng Trâm Anh nhé.\n\nKhông cần phòng tập, ngay cạnh bàn làm việc là đủ để cơ thể thở lại một nhịp rồi.\n\n#TramAnh #FitnessVanPhong #SayYes #SongKhoe',
      },
      {
        code: 'KV-3011-1',
        kolId: 'khavy',
        kol: 'Khả Vy',
        pageId: 'PENDING_PAGE_ID',
        slot: '11:45',
        format: 'single',
        ratio: '4:5',
        refDrive: '1_2vQ9zVfF3S96cyDPSOR0PaqbcvxN56U',
        outfitFormula: 13,
        shot: 'medium',
        angle: 'eye-level',
        lighting: 'clamshell',
        camera: 'canon-r5',
        pose: 's-curve',
        expression: 'gentle-smile',
        prompt: 'CT13 sleek ultra form-fitting pastel activewear showing hourglass curves (prominent full bust, tiny cinched waist, shapely rounded hips) seated at sunlit wooden desk with laptop in Saigon apartment, gracefully resting relaxed open slender hands on desk with natural long delicate fingers (NEVER clasping fingers together, NEVER short fingers), 3/4 frontal radiant 20yo face 100% identical to [Image 1] and [Image 2] khavy-sheet with spotless glowing porcelain skin and soft Korean beauty makeup (STRICTLY NO moles or beauty marks anywhere on face, cheek or chin), soft flowing hair, natural light, NO text overlay',
        caption: 'Cổ tay mỏi nhừ vì gõ phím cả sáng? Dành 30 giây xoay nhẹ và giãn ngược lòng bàn tay trước khi ăn trưa nha.\n\nCơ thể nhắc khéo từ những khớp nhỏ nhất, đừng đợi tới lúc tê mới nghỉ.\n\n#KhaVy #FlexibleGirl #GianCoVanPhong #SayYes',
      },
      {
        code: 'KL-3011-1',
        kolId: 'khanhlinh',
        kol: 'Khánh Linh',
        pageId: '1494713677055605',
        slot: '12:00',
        format: 'single',
        ratio: '4:5',
        refDrive: '1MCAmesRRAsGh-3Vb1j21TMoF9SYxIxk4',
        outfitFormula: 5,
        shot: 'medium-closeup',
        angle: 'eye-level',
        lighting: 'golden-hour',
        camera: 'fuji-astia',
        pose: 'nature-touch',
        expression: 'peaceful',
        prompt: 'CT5 pastel mint green off-shoulder top sitting calmly at cozy Da Lat wooden tea table, holding a warm clear glass cup of chrysanthemum red jujube goji berry herbal tea (gold chrysanthemum flower and red dates visible inside cup), delicate white frangipani flower hair clip tucked behind her right ear, soft gentle 3/4 face smiling toward camera matching panels 1-3, morning mist window light, STRICTLY NO TEXT ON IMAGE',
        caption: 'Giữa trưa chầm chậm lại một chút bên tách trà hoa cúc táo đỏ ấm nóng.\n\n"Tách trà cúc ấm ban trưa,\nGửi lòng nhẹ tênh giữa mùa vội đi."\n\nChúc bạn buổi trưa thật êm nhé.\n\n#KhanhLinh #TraHoaCuc #DaLat #ChuaLanh #SayYes',
        firstComment: 'Trà Hoa Cúc – Táo Đỏ – Kỷ Tử 3 vị Linh đang uống: https://shopee.vn/Trà-Hoa-Cúc-Táo-Đỏ-Kỷ-Tử.-Trà-thảo-mộc-3-vị-mix-thanh-nhiệt-giải-độc-thanh-lọc-cơ-thể-i.38717034.16073899896',
      },
    ],
  },
  'cover-kl-01': {
    taskId: '20261130-cover-kl-01',
    date: '2026-11-30',
    items: [
      {
        code: 'KL-COVER-3011',
        kolId: 'khanhlinh',
        kol: 'Khánh Linh (Cover Page)',
        pageId: '1494713677055605',
        slot: 'cover-page',
        format: 'cover',
        ratio: '16:9',
        cropRatio: 'cover',
        refDrive: '1MCAmesRRAsGh-3Vb1j21TMoF9SYxIxk4',
        outfitFormula: 5,
        shot: 'medium',
        angle: 'eye-level',
        lighting: 'golden-hour',
        camera: 'fuji-astia',
        pose: 'nature-touch',
        expression: 'radiant',
        prompt: 'Wide horizontal Facebook Page cover banner composition, subject positioned cleanly on the RIGHT side leaving open dreamy blurry flower shop background on the BOTTOM-LEFT corner for avatar safe zone. Warm misty Da Lat flower stall morning, pastel cream knit cardigan with fresh white daisies and hydrangeas, white frangipani flower hair clip clearly tucked behind right ear, fresh youthful 20-year-old pretty smiling face with dewy Korean beauty makeup and bright joyful radiant vibe EXACTLY matching [Image 1] panels 1-3 of khanhlinh-sheet (NEVER aged 30+, NEVER braided brown hair, soft dark wavy hair), NO text or watermark',
        caption: 'Ảnh bìa mới cho Page Khánh Linh (đối chiếu panel 1-3 + chừa vùng an toàn avatar góc trái dưới).',
      },
    ],
  },
  'panel4-kl-01': {
    taskId: '20261130-panel4-kl-01',
    date: '2026-11-30',
    items: [
      {
        code: 'KL-PANEL4-3011',
        kolId: 'khanhlinh',
        kol: 'Khánh Linh (Panel 4 Ref)',
        pageId: '1494713677055605',
        slot: 'sheet-panel4',
        format: 'character-panel',
        ratio: '1:1',
        cropRatio: '1:1',
        refDrive: '1MCAmesRRAsGh-3Vb1j21TMoF9SYxIxk4',
        outfitFormula: 1,
        shot: 'full-body',
        angle: 'eye-level',
        lighting: 'clamshell',
        camera: 'canon-r5',
        pose: 's-curve',
        expression: 'gentle-smile',
        prompt: 'Clean character reference Panel 4 on pure bright studio white background matching [Image 1] panels 1-3 of khanhlinh-sheet EXACTLY in youthful 20yo facial features, dewy Korean makeup, soft dark hair, bright warm smile, white frangipani flower hair clip behind right ear, wearing a stylish pastel cream fitted athletic sports crop-top and matching high-waisted fitted beachwear shorts standing full-body S-curve pose, crisp studio lighting, natural fingers, NO text or grid lines',
        caption: 'Panel 4 thay thế chuẩn mặt theo panel 1-3 cho khanhlinh-sheet.',
      },
    ],
  },
  'anh-toi-01': {
    taskId: '20261130-anh-toi-01',
    date: '2026-11-30',
    items: [
      {
        code: 'TA-3011-2',
        kolId: 'tramanh',
        kol: 'Trâm Anh',
        pageId: 'PENDING_PAGE_ID',
        slot: '20:00',
        format: 'single',
        ratio: '4:5',
        refDrive: '1GV2QZxhxpIE70eat0tY9P2n2nvsb7Q9K',
        outfitFormula: 12,
        shot: 'medium-closeup',
        angle: 'eye-level',
        lighting: 'soft-rembrandt',
        camera: 'canon-r5',
        pose: 'workout',
        expression: 'gentle-smile',
        prompt: 'CT12 soft pastel lavender fitted home activewear set on yoga mat in cozy warm-lit Hanoi bedroom at night, gentle seated breathing and slow stretching routine for tired/period evenings, frontal 3/4 face matching master-v3 reference (round face, fair skin, light freckles), warm soft lamp light, NO text overlay',
        caption: 'Những ngày cơ thể mệt rã rời hay đến kỳ, không cần ép bản thân tập nặng làm gì.\n\nChỉ cần trải thảm ngồi thở chậm và giãn nhẹ 10 phút thế này là đủ thương mình rồi.\n\n#TramAnh #TapNheBuoiToi #ChuaLanhCoThe #SayYes',
      },
      {
        code: 'KV-3011-2',
        kolId: 'khavy',
        kol: 'Khả Vy',
        pageId: 'PENDING_PAGE_ID',
        slot: '20:15',
        format: 'single',
        ratio: '4:5',
        refDrive: '1_2vQ9zVfF3S96cyDPSOR0PaqbcvxN56U',
        outfitFormula: 13,
        shot: 'cowboy',
        angle: 'eye-level',
        lighting: 'loop-rim',
        camera: 'sony-a7rv',
        pose: 's-curve',
        expression: 'smize',
        prompt: 'CT13 sleek ultra form-fitting evening lounge/flexible co-ord set accentuating hourglass body (full chest, tiny cinched waist, curvy toned hips and glutes) in warm evening Saigon apartment with soft golden rim lamp light, graceful S-curve posture, frontal 3/4 face 100% identical to [Image 1] and [Image 2] khavy-sheet with spotless clear skin (STRICTLY NO moles or beauty marks anywhere on face or chin), soft flowing hair, NO text overlay',
        caption: 'Đầu óc có thể tự dối mình là vẫn ổn, nhưng cổ vai và lưng thì luôn thật thà hơn tâm trí rất nhiều.\n\nTối nay bạn đã buông điện thoại xuống để hỏi cơ thể mình đang cần gì chưa?\n\n#KhaVy #CoTheThatTha #EveningVibe #SayYes',
      },
      {
        code: 'KL-3011-2A',
        kolId: 'khanhlinh',
        kol: 'Khánh Linh (Album 1/3)',
        pageId: '1494713677055605',
        slot: '20:30',
        format: 'album',
        ratio: '4:5',
        refDrive: '1MCAmesRRAsGh-3Vb1j21TMoF9SYxIxk4',
        outfitFormula: 4,
        shot: 'medium-closeup',
        angle: 'eye-level',
        lighting: 'soft-rembrandt',
        camera: 'fuji-astia',
        pose: 'old-money',
        expression: 'peaceful',
        prompt: 'CT4 soft cream silk pajamas sitting by Da Lat wooden window at quiet late evening with soft warm desk lamp and mist outside, white frangipani hair clip behind right ear, 3/4 frontal face matching panels 1-3, calm nostalgic mood holding phone loosely, NO text overlay',
        caption: 'Có những đêm muộn mở danh bạ lên rồi lại khóa màn hình, nhận ra cả trăm người quen nhưng chẳng biết nhắn cho ai.\n\nNếu đêm nay bạn cũng đang thức cùng một câu chuyện chưa kể, thử nối tiếp một câu thơ dưới bình luận với Linh nhé.\n\n#KhanhLinh #DemMuon #ThoChuaLanh #DaLat #SayYes',
      },
      {
        code: 'KL-3011-2B',
        kolId: 'khanhlinh',
        kol: 'Khánh Linh (Album 2/3)',
        pageId: '1494713677055605',
        slot: '20:30',
        format: 'album',
        ratio: '4:5',
        refDrive: '1MCAmesRRAsGh-3Vb1j21TMoF9SYxIxk4',
        outfitFormula: 15,
        shot: 'closeup',
        angle: 'eye-level',
        lighting: 'loop-rim',
        camera: 'fuji-chrome',
        pose: 'nature-touch',
        expression: 'gentle-smile',
        prompt: 'CT15 close-up warm portrait in cream cozy evening knit/pajama resting chin gently beside open notebook and warm teacup on wooden desk, white frangipani hair clip behind right ear clearly visible, soft rim light, frontal face matching panels 1-3, NO text overlay',
        caption: 'Ảnh 2/3 Album Đêm muộn (Khánh Linh 20:30)',
      },
      {
        code: 'KL-3011-2C',
        kolId: 'khanhlinh',
        kol: 'Khánh Linh (Album 3/3)',
        pageId: '1494713677055605',
        slot: '20:30',
        format: 'album',
        ratio: '4:5',
        refDrive: '1MCAmesRRAsGh-3Vb1j21TMoF9SYxIxk4',
        outfitFormula: 4,
        shot: 'medium',
        angle: 'high-angle',
        lighting: 'soft-rembrandt',
        camera: 'fuji-astia',
        pose: 'daily-life',
        expression: 'peaceful',
        prompt: 'CT4 soft cream silk pajamas leaning calmly against cozy warm bed pillows with dried wildflowers and warm night light in wooden Da Lat attic room, white frangipani hair clip behind right ear, 3/4 frontal face matching panels 1-3, serene peaceful evening mood, NO text overlay',
        caption: 'Ảnh 3/3 Album Đêm muộn (Khánh Linh 20:30)',
      },
    ],
  },
};

function cropToTargetRatio(filePath, targetSpec) {
  let targetR = null;
  if (targetSpec === '4:5') targetR = 0.8;
  else if (targetSpec === '1:1') targetR = 1.0;
  else if (targetSpec === 'cover') targetR = 851 / 315;
  if (!targetR) return;

  const dim = readImageDimensions(filePath);
  if (!dim.width || !dim.height) return;
  const r = dim.width / dim.height;
  if (Math.abs(r - targetR) <= 0.02) return;

  const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${filePath.replace(/'/g, "''")}')
$targetR = ${targetR.toFixed(6)}
$curR = $src.Width / $src.Height
if ($curR -lt $targetR) {
  $cw = $src.Width
  $ch = [int][Math]::Round($src.Width / $targetR)
  $cx = 0
  # Portrait/square: anchor TOP ($cy = 0) to never crop off head/hair; Cover: slight 20% headroom crop
  $cy = ${targetSpec === 'cover' ? '[int][Math]::Round(($src.Height - $ch) * 0.20)' : '0'}
} else {
  $ch = $src.Height
  $cw = [int][Math]::Round($src.Height * $targetR)
  $cx = [int][Math]::Round(($src.Width - $cw) / 2)
  $cy = 0
}
if ($cy -lt 0) { $cy = 0 }
if ($cy + $ch -gt $src.Height) { $cy = $src.Height - $ch }
$bmp = New-Object System.Drawing.Bitmap($cw, $ch, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, (New-Object System.Drawing.Rectangle(0,0,$cw,$ch)), (New-Object System.Drawing.Rectangle($cx,$cy,$cw,$ch)), [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
$src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 100L)
$tmp = '${filePath.replace(/'/g, "''")}.crop.jpg'
$bmp.Save($tmp, $codec, $ep)
$bmp.Dispose()
Move-Item $tmp '${filePath.replace(/'/g, "''")}' -Force
`;
  const encoded = Buffer.from(ps, 'utf16le').toString('base64');
  execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', encoded], { encoding: 'utf8' });
}

const DELIVERED_CACHE_FILE = (dateStr) => path.join(HQ, 'Phong-PULSE', `delivered-items-${dateStr}.json`);

function loadDeliveredCache(dateStr) {
  const p = DELIVERED_CACHE_FILE(dateStr);
  if (!fs.existsSync(p)) return {};
  try { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); } catch { return {}; }
}

function saveDeliveredCache(dateStr, map) {
  const p = DELIVERED_CACHE_FILE(dateStr);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(map, null, 2), 'utf8');
}

async function safeTgFetch(url, options) {
  for (let i = 0; i < 2; i++) {
    try { return await fetch(url, options); } catch { await new Promise((r) => setTimeout(r, 2500)); }
  }
  return null;
}

export async function runBatch(batchKey) {
  const batch = TASKS[batchKey];
  if (!batch) throw new Error(`Unknown batch: ${batchKey}. Valid: ${Object.keys(TASKS).join(', ')}`);
  const tgCfg = JSON.parse(fs.readFileSync(TG_CFG_PATH, 'utf8').replace(/^\uFEFF/, ''));
  const cacheMap = loadDeliveredCache(batch.date);

  const completedItems = [];
  const errors = [];

  for (let idx = 0; idx < batch.items.length; idx++) {
    const it = batch.items[idx];
    const cached = cacheMap[it.code];
    if (cached && cached.generatedImagePath && fs.existsSync(cached.generatedImagePath) && cached.driveId) {
      completedItems.push(cached);
      continue;
    }

    const capQc = qcCaption(it.caption);
    const redoPath = path.join(HQ, 'Phong-PULSE', 'tg-redo-hints.json');
    let promptToUse = it.prompt;
    if (fs.existsSync(redoPath)) {
      try {
        const hints = JSON.parse(fs.readFileSync(redoPath, 'utf8').replace(/^\uFEFF/, ''));
        if (hints[it.code]?.reason) {
          const cleanHint = String(hints[it.code].reason).replace(/@[a-zA-Z0-9_]+/g, '').replace(/[\r\n]+/g, ' ').trim().slice(0, 180);
          if (cleanHint) promptToUse = `${it.prompt}. IMPORTANT QC CORRECTION: ${cleanHint}`;
          delete hints[it.code];
          fs.writeFileSync(redoPath, JSON.stringify(hints, null, 2), 'utf8');
        }
      } catch {}
    }

    let outFile = null;
    let modelUsed = 'nano-banana-pro';
    let renderRound = 1;
    let visionQc = null;
    const refLocalPath = path.join(HQ, 'Phong-AURA-Studio', 'ref-cache', `${it.refDrive}.jpg`);

    // Tối đa 3 vòng render + đối chiếu Character Sheet (lỗi mặt hoặc lỗi body -> tự tạo lại tối đa 3 lần)
    const attempts = [
      { model: 'nano-banana-2', res: '4K' },
      { model: 'nano-banana-2', res: '4K' },
      { model: 'nano-banana-pro', res: '4K' },
    ];

    for (let a = 0; a < attempts.length && !outFile; a++) {
      renderRound = a + 1;
      modelUsed = attempts[a].model;
      try {
        const out = execFileSync(
          'node',
          [
            SNAPGEN,
            'generate',
            '--kol', it.kolId,
            '--prompt', promptToUse,
            '--ref-drive', it.refDrive,
            '--ratio', it.ratio,
            '--res', attempts[a].res,
            '--model', attempts[a].model,
            '--shot', it.shot,
            '--angle', it.angle,
            '--lighting', it.lighting,
            '--camera', it.camera,
            '--pose', it.pose,
            '--expression', it.expression,
          ],
          { encoding: 'utf8', timeout: 240000, env: GDRIVE_ENV }
        );
        const parsed = JSON.parse(out.trim());
        if (parsed.outFile && fs.existsSync(parsed.outFile)) {
          execFileSync('node', [STRIP, parsed.outFile], { encoding: 'utf8' });
          cropToTargetRatio(parsed.outFile, it.cropRatio || it.ratio);
          visionQc = await visionQcCheck({ kolId: it.kolId, refPath: refLocalPath, imagePath: parsed.outFile });
          if (!visionQc.pass && a < attempts.length - 1) {
            promptToUse = `${promptToUse}. STRICT QC FIX: ${visionQc.fixHint || visionQc.reason}`;
            continue;
          }
          if (!visionQc.pass) {
            errors.push(`${it.code} Vision QC FAIL (${visionQc.reason})`);
            continue;
          }
          outFile = parsed.outFile;
        }
      } catch (e) {
        if (a === attempts.length - 1) errors.push(`${it.code} (${attempts[a].model}): ${e.message}`);
      }
    }

    if (!outFile) continue;

    const dim = readImageDimensions(outFile);
    const bytes = fs.statSync(outFile).size;
    const kolFolderMap = { tramanh: 'Tram-Anh', khavy: 'Kha-Vy', khanhlinh: 'Khanh-Linh', minhthu: 'Minh-Thu', tuanh: 'Tu-Anh' };
    const oldDriveId = cached?.driveId && !String(cached.driveId).startsWith('LOCAL_') ? cached.driveId : '';
    const oldLocalPath = cached?.generatedImagePath && cached.generatedImagePath !== outFile ? cached.generatedImagePath : '';
    let driveId = '';
    for (let uTry = 0; uTry < 2 && !driveId; uTry++) {
      try {
        const upRes = uploadCleanToOutbox({
          filePath: outFile,
          project: 'AI-KOL-Affiliate',
          targetName: kolFolderMap[it.kolId] || it.kolId,
          dateStr: batch.date,
          replaceFileIds: oldDriveId ? [oldDriveId] : [],
        });
        driveId = upRes.driveId;
        if (oldLocalPath && fs.existsSync(oldLocalPath)) {
          try { fs.unlinkSync(oldLocalPath); } catch {}
        }
      } catch {
        await new Promise((r) => setTimeout(r, 8000));
      }
    }
    if (!driveId) driveId = 'LOCAL_ONLY_RATE_LIMIT';

    // Push preview to Telegram + uncompressed original document so 4K pixels aren't shrunk by Telegram preview compression
    const form = new FormData();
    form.append('chat_id', String(tgCfg.chatId));
    form.append(
      'caption',
      `🖼️ DELIVERED QC (4K) — [${it.code}] ${it.kol} (${it.slot})\n• Model: ${modelUsed} (vòng ${renderRound}) · Pixel: ${dim.pixel} (${dim.ratioActual}) · ${(bytes / (1024 * 1024)).toFixed(2)} MB\n• Caption QC: ${capQc.status} (${capQc.score}/100)\n• Drive ID: ${driveId}\n👉 Huynh Đài / Muse duyệt bản 4K file đính kèm bên dưới: trả lời "ĐẠT ${it.code}" hoặc ❤️`
    );
    const imgBuf = fs.readFileSync(outFile);
    form.append('photo', new Blob([imgBuf], { type: 'image/jpeg' }), path.basename(outFile));
    const pRes = await safeTgFetch(`https://api.telegram.org/bot${tgCfg.token}/sendPhoto`, { method: 'POST', body: form });
    try {
      const pj = pRes ? await pRes.json() : null;
      if (pj?.result?.message_id) {
        registerSentTelegramMessage({ messageId: pj.result.message_id, code: it.code, taskId: batch.taskId, kolName: it.kol, driveId, filePath: outFile, dateStr: batch.date });
      }
    } catch {}

    const docForm = new FormData();
    docForm.append('chat_id', String(tgCfg.chatId));
    docForm.append('caption', `📎 File gốc 4K không nén [${it.code}] (${dim.pixel})`);
    docForm.append('document', new Blob([imgBuf], { type: 'image/jpeg' }), `${it.code}-${path.basename(outFile)}`);
    const dRes = await safeTgFetch(`https://api.telegram.org/bot${tgCfg.token}/sendDocument`, { method: 'POST', body: docForm });
    try {
      const dj = dRes ? await dRes.json() : null;
      if (dj?.result?.message_id) {
        registerSentTelegramMessage({ messageId: dj.result.message_id, code: it.code, taskId: batch.taskId, kolName: it.kol, driveId, filePath: outFile, dateStr: batch.date });
      }
    } catch {}

    const doneEntry = {
      ...it,
      modelUsed,
      generatedImagePath: outFile,
      driveId,
      metaCleaned: true,
      captionQc: capQc,
      museVerdict: 'PENDING_QC',
      renderRound,
      pixel: dim.pixel,
      ratioActual: dim.ratioActual,
      sizeBytes: bytes,
    };
    completedItems.push(doneEntry);
    cacheMap[it.code] = doneEntry;
    saveDeliveredCache(batch.date, cacheMap);
  }

  let mRes = null;
  if (completedItems.length > 0) {
    // Merge all delivered items from the entire day into MANIFEST.json
    const allDayItems = Object.values(loadDeliveredCache(batch.date));
    const mergedMap = new Map(allDayItems.map((x) => [x.code, x]));
    for (const c of completedItems) mergedMap.set(c.code, c);
    mRes = buildManifest({ dateStr: batch.date, itemsOverride: Array.from(mergedMap.values()) });
    try { execFileSync('node', [CLI, 'manifest'], { encoding: 'utf8', env: GDRIVE_ENV }); } catch {}
  }

  const state = completedItems.length === batch.items.length ? 'DELIVERED' : (completedItems.length > 0 ? 'DOING' : 'BLOCKED');
  const note = `${completedItems.length}/${batch.items.length} ảnh đã strip metadata, upload Media-QC-OUTBOX + MANIFEST.json + gửi Telegram duyệt.${errors.length ? ' Lỗi: ' + errors.join('; ') : ''}`;
  const statusRes = execFileSync('node', [CLI, 'status', batch.taskId, state, note, `https://drive.google.com/drive/folders/${OUTBOX_DRIVE_ID}`], { encoding: 'utf8', env: GDRIVE_ENV }).trim();

  await safeTgFetch(`https://api.telegram.org/bot${tgCfg.token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: tgCfg.chatId,
      text: `📦 <b>[${batch.taskId}] ${state} (${completedItems.length}/${batch.items.length})</b>\n📂 <a href="https://drive.google.com/drive/folders/${OUTBOX_DRIVE_ID}">Media-QC-OUTBOX + MANIFEST.json</a>\n${completedItems.map((c) => `• <code>${c.code}</code> (${c.modelUsed || 'cached'}): ${c.pixel} (${c.ratioActual})`).join('\n')}${errors.length ? `\n⚠️ ${errors.join(' | ')}` : ''}\n👉 <i>Đã gửi ảnh lên room, chờ Huynh Đài & Muse duyệt!</i>`,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });

  try { execFileSync('node', [CLI, 'sync-cloud'], { encoding: 'utf8', env: GDRIVE_ENV }); } catch {}
  return { ok: errors.length === 0, taskId: batch.taskId, state, delivered: completedItems.length, total: batch.items.length, manifest: mRes, statusRes, errors };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  const key = process.argv[2] || 'anh-trua-01';
  console.log(JSON.stringify(await runBatch(key), null, 2));
}
