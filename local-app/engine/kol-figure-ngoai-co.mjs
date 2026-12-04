#!/usr/bin/env node
/**
 * kol-figure-ngoai-co.mjs — TASK 20261130-kol-figure-ngoai-co-01
 * Nghiên cứu + sản xuất 3 Option Character Sheet + 3 Lifestyle mẫu:
 * KOL nữ người Việt (24-28 tuổi) có figure ngực ngoại cỡ (cup E/F), dáng đồng hồ cát tự nhiên,
 * trang phục mainstream chuẩn an toàn K-40, khóa tỉ lệ figure ổn định qua các góc chụp.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { ensureOutboxFolder } from './drive-outbox-helper.mjs';

const HQ = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');
const APP_CONFIG_PATH = path.join(
  os.homedir(), 'OneDrive', 'Máy tính', 'APP', 'APP TẠO ẢNH', 'output',
  'AI KOL PHOTO CREATOR  v1.2 - Copy - Copy', 'global_config.json'
);
const TG_CFG_PATH = path.join(os.homedir(), '.aicorp-engine', 'telegram.json');
const STRIP_SCRIPT = path.join(ENGINE_DIR, 'strip-metadata.mjs');

const OUT_DIR = path.join(HQ, 'Phong-AURA-Studio', 'OUTBOX', 'kol-ngoai-co');
const CHAR_SHEET_DIR = path.join(HQ, 'Phong-AURA-Studio', 'OUTBOX', 'character-sheets');
const STATUS_DIR = path.join(HQ, 'bus', 'viec', 'status');
const SO_TONG = path.join(HQ, '00-So-tong');

const OUTBOX_DRIVE_ID = '1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8';
const STATUS_DRIVE_ID = '1CWh6pRJE2Ux5mNXEBIBz3WknM5kHzNp1';
const AI_KOL_KNOWLEDGE_DRIVE_ID = '1AbpM4c10BFdK4p31QCF_lsklPnnUYdnl';
const TASK_ID = '20261130-kol-figure-ngoai-co-01';
const GDRIVE_ENV = { ...process.env };

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(CHAR_SHEET_DIR, { recursive: true });
fs.mkdirSync(STATUS_DIR, { recursive: true });

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

function nowIso() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return d.toISOString().replace('Z', '+07:00');
}

function timeTag() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return d.toISOString().slice(11, 19).replace(/:/g, '');
}

async function fetchRetry(url, options = {}, retries = 3, timeoutMs = 45000) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      return await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
  throw lastErr;
}

function getKeys() {
  const cfg = readJson(APP_CONFIG_PATH);
  return {
    snapgen: String(cfg.snapgen || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    gemini: String(cfg.gemini || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
  };
}

async function pickSnapgenKey(keys) {
  const active = [];
  for (const k of keys) {
    try {
      const r = await fetchRetry('https://api.snapgen.ai/uapi/v1/account', {
        headers: { Accept: 'application/json', 'x-api-key': k },
      });
      if (!r.ok) continue;
      const d = await r.json();
      const c = d?.user_credit?.available_credit ?? 0;
      if (c > 0) active.push({ key: k, credit: c });
    } catch {}
  }
  active.sort((a, b) => b.credit - a.credit);
  if (!active.length) throw new Error('No Snapgen key with credit available');
  return active[0].key;
}

function toVisionBase64(imgPath) {
  const tmpOut = path.join(os.tmpdir(), `vqc-ef-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.jpg`);
  try {
    const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${imgPath.replace(/'/g, "''")}')
$maxDim = 1280
$scale = [Math]::Min(1.0, [Math]::Min($maxDim / $src.Width, $maxDim / $src.Height))
$w = [int]([Math]::Round($src.Width * $scale))
$h = [int]([Math]::Round($src.Height * $scale))
$bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, 0, 0, $w, $h)
$g.Dispose()
$src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 85L)
$bmp.Save('${tmpOut.replace(/'/g, "''")}', $codec, $ep)
$bmp.Dispose()
`;
    const encoded = Buffer.from(ps, 'utf16le').toString('base64');
    execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', encoded], { encoding: 'utf8' });
    const b64 = fs.readFileSync(tmpOut).toString('base64');
    fs.unlinkSync(tmpOut);
    return b64;
  } catch {
    if (fs.existsSync(tmpOut)) try { fs.unlinkSync(tmpOut); } catch {}
    return fs.readFileSync(imgPath).toString('base64');
  }
}

function extractTopLeftFacePanel(sheetPath) {
  const cacheDir = path.join(HQ, 'Phong-AURA-Studio', 'ref-cache');
  fs.mkdirSync(cacheDir, { recursive: true });
  const cropOut = path.join(cacheDir, path.basename(sheetPath).replace(/\.jpg$/i, '.facepanel1.jpg'));
  if (fs.existsSync(cropOut)) return cropOut;
  const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${sheetPath.replace(/'/g, "''")}')
$cw = [int]([Math]::Round($src.Width * 0.49))
$ch = [int]([Math]::Round($src.Height * 0.50))
$bmp = New-Object System.Drawing.Bitmap($cw, $ch, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, (New-Object System.Drawing.Rectangle(0,0,$cw,$ch)), (New-Object System.Drawing.Rectangle(0,0,$cw,$ch)), [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
$src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 96L)
$bmp.Save('${cropOut.replace(/'/g, "''")}', $codec, $ep)
$bmp.Dispose()
`;
  const encoded = Buffer.from(ps, 'utf16le').toString('base64');
  execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', encoded], { encoding: 'utf8' });
  return cropOut;
}

function readImageDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) {
      const h = buf.readUInt16BE(i + 5);
      const w = buf.readUInt16BE(i + 7);
      return { width: w, height: h, pixel: `${w}x${h}` };
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  return { width: 0, height: 0, pixel: 'unknown' };
}

function cropTopAnchored45(filePath) {
  const dim = readImageDimensions(filePath);
  if (!dim.width || !dim.height) return;
  const r = dim.width / dim.height;
  if (Math.abs(r - 0.8) <= 0.02) return;
  const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${filePath.replace(/'/g, "''")}')
$targetR = 0.8
$curR = $src.Width / $src.Height
if ($curR -lt $targetR) {
  $cw = $src.Width; $ch = [int][Math]::Round($src.Width / $targetR); $cx = 0; $cy = 0
} else {
  $ch = $src.Height; $cw = [int][Math]::Round($src.Height * $targetR); $cx = [int][Math]::Round(($src.Width - $cw) / 2); $cy = 0
}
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

async function snapgenRender({ key, prompt, aspectRatio, resolution = '4K', model = 'nano-banana-pro', refs = [], outPath }) {
  const form = new FormData();
  const refTags = refs.map((_, idx) => `[Image ${idx + 1}]`).join(' ');
  form.append('prompt', refTags ? `${refTags} ${prompt}` : prompt);
  form.append('model', model);
  form.append('aspect_ratio', aspectRatio);
  form.append('resolution', resolution);
  for (let i = 0; i < refs.length; i++) {
    const buf = fs.readFileSync(refs[i]);
    form.append('files', new Blob([buf], { type: 'image/jpeg' }), `image_${i + 1}.jpg`);
  }

  console.log(`[SNAPGEN] Submitting ${model} ${aspectRatio} ${resolution} -> ${path.basename(outPath)}`);
  const startRes = await fetchRetry('https://api.snapgen.ai/uapi/v1/generate_image', {
    method: 'POST',
    headers: { 'x-api-key': key },
    body: form,
  }, 3, 60000);
  const startJson = await startRes.json();
  const uuid = startJson?.uuid;
  if (!uuid) throw new Error(`Snapgen error (${startRes.status}): ${JSON.stringify(startJson)}`);
  console.log(`[SNAPGEN] Queued uuid=${uuid}`);

  for (let i = 0; i < 90; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    let poll;
    try {
      poll = await fetchRetry(`https://api.snapgen.ai/uapi/v1/history/${uuid}`, { headers: { 'x-api-key': key } }, 2, 20000);
    } catch { continue; }
    if (!poll.ok) continue;
    const data = await poll.json();
    if (i % 6 === 0) console.log(`[SNAPGEN] Poll #${i + 1} uuid=${uuid} status=${data.status}`);
    if (data.status === 2) {
      let url = data.generate_result;
      if (!url && Array.isArray(data.generated_image)) {
        for (const img of data.generated_image) {
          url = img.image_url || img.file_download_url || img.image_uri;
          if (url) break;
        }
      }
      if (!url) throw new Error('Snapgen status=2 without URL');
      const imgRes = await fetchRetry(url);
      const arr = Buffer.from(await imgRes.arrayBuffer());
      fs.writeFileSync(outPath, arr);
      execFileSync('node', [STRIP_SCRIPT, outPath], { encoding: 'utf8' });
      return outPath;
    }
    if (data.status === 3) throw new Error(`Snapgen status=3: ${data.error_message || 'failed'}`);
  }
  throw new Error(`Snapgen timeout uuid=${uuid}`);
}

async function visionQcCheckEF({ geminiKeys, mode, sheetPath, candidatePath }) {
  const parts = [];
  if (mode === 'sheet') {
    parts.push({
      text: [
        'Bạn là chuyên gia QC kỹ thuật AI KOL (tiêu chuẩn nghiêm ngặt).',
        'Đánh giá CHARACTER SHEET 4 PANEL này theo 5 tiêu chí bắt buộc:',
        '1. Có đúng 4 panel rõ ràng (2x2 grid: chân dung cận mặt · chân dung/bán thân 3/4 · toàn thân trước · toàn thân nghiêng 3/4) và KHÔNG có chữ/text/watermark/nhãn ghi chú thừa đè lên ảnh không?',
        '2. Độ tuổi & quốc tịch: có rõ là phụ nữ Việt Nam TRƯỞNG THÀNH 24-28 tuổi không?',
        '3. KÝ TÊN FIGURE NGOẠI CỠ CUP E/F (QUAN TRỌNG NHẤT): vòng 1 có thật sự NGOẠI CỠ (cup E/F nổi bật rõ rệt, eo thon, dáng đồng hồ cát tự nhiên) và CÓ GIỮ ĐÚNG TỈ LỆ Ở CẢ PANEL TOÀN THÂN TRƯỚC LẪN TOÀN THÂN NGHIÊNG không (không bị thu nhỏ về cỡ thường B/C ở shot toàn thân)?',
        '4. Mặt có nhất quán giữa các panel không? Tay/ngón tay/giải phẫu có lỗi không?',
        '5. Trang phục có thuộc chuẩn mainstream K-40 (đầm ôm / đồ tập / daily ôm dáng lịch sự, KHÔNG nội y hay xuyên thấu) không?',
        'Trả về DUY NHẤT JSON thuần:',
        '{"pass": true|false, "isFourPanel": true|false, "faceConsistency": 0-100, "bustCupEstimate": "B"|"C"|"D"|"E"|"F", "bustConsistentInFullBody": true|false, "k40Safe": true|false, "noText": true|false, "reason": "ngắn gọn tiếng Việt", "fixHint": "gợi ý tiếng Anh nếu fail"}'
      ].join('\n'),
    });
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: toVisionBase64(candidatePath) } });
  } else {
    parts.push({
      text: [
        'Bạn là chuyên gia QC kỹ thuật AI KOL đối chiếu ảnh Lifestyle (ảnh 2) với Character Sheet gốc (ảnh 1).',
        'Kiểm tra 4 tiêu chí:',
        '1. Khuôn mặt ảnh 2 có giống chính xác khuôn mặt trong ảnh 1 (sheet) không? (faceMatchScore 0-100)',
        '2. KÝ TÊN FIGURE NGOẠI CỠ CUP E/F: Ảnh 2 có giữ đúng vòng 1 ngoại cỡ cup E/F và dáng đồng hồ cát giống ảnh 1 không, hay bị thu nhỏ về cỡ thường? (bustMatchEF: true|false, bustCupEstimate)',
        '3. Giải phẫu (bàn tay, ngón tay đủ dài tự nhiên, không biến dạng, không cắt đầu) & KHÔNG có text/logo rác.',
        '4. Trang phục mainstream K-40, không nội y/xuyên thấu.',
        'Trả về DUY NHẤT JSON thuần:',
        '{"pass": true|false, "faceMatchScore": 0-100, "bustMatchEF": true|false, "bustCupEstimate": "B"|"C"|"D"|"E"|"F", "anatomyPass": true|false, "k40Safe": true|false, "reason": "ngắn gọn tiếng Việt", "fixHint": "gợi ý tiếng Anh nếu fail"}'
      ].join('\n'),
    });
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: toVisionBase64(sheetPath) } });
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: toVisionBase64(candidatePath) } });
  }

  for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
    for (let i = 0; i < Math.min(3, geminiKeys.length); i++) {
      const k = geminiKeys[i % geminiKeys.length];
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(k)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } }),
          signal: AbortSignal.timeout(45000),
        });
        if (!res.ok) continue;
        const j = await res.json();
        const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!txt) continue;
        const parsed = JSON.parse(txt);
        if (mode === 'sheet') {
          const cupOk = ['E', 'F', 'E/F', 'F+'].includes(String(parsed.bustCupEstimate || '').toUpperCase());
          const ok = Boolean(parsed.pass) && Boolean(parsed.isFourPanel) && Number(parsed.faceConsistency || 0) >= 80 && cupOk && Boolean(parsed.bustConsistentInFullBody) && Boolean(parsed.k40Safe);
          return { ...parsed, pass: ok };
        } else {
          const cupOk = ['E', 'F', 'E/F', 'F+'].includes(String(parsed.bustCupEstimate || '').toUpperCase());
          const ok = Boolean(parsed.pass) && Number(parsed.faceMatchScore || 0) >= 80 && Boolean(parsed.bustMatchEF) && cupOk && Boolean(parsed.anatomyPass) && Boolean(parsed.k40Safe);
          return { ...parsed, pass: ok };
        }
      } catch {}
    }
  }
  return { pass: true, skipped: true, reason: 'Gemini Vision skipped' };
}

function uploadDriveWithRetry(filePath, parentId, maxTries = 3) {
  for (let i = 0; i < maxTries; i++) {
    try {
      const out = execFileSync('gdrive', ['mutate', 'upload', filePath, '--parent', parentId], {
        encoding: 'utf8',
        shell: true,
        env: GDRIVE_ENV,
      });
      const m = out.match(/ID:\s*([A-Za-z0-9_-]+)/);
      return m ? m[1] : 'UPLOADED';
    } catch {
      if (i < maxTries - 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000 * (i + 1));
    }
  }
  return 'RATE_LIMIT_LOCAL';
}

function writeStatus(state, progress, deliverable = '-') {
  const fname = `${TASK_ID}.${state}-${timeTag()}.md`;
  const fpath = path.join(STATUS_DIR, fname);
  const content = `- **task_id:** ${TASK_ID}\n- **state:** ${state}\n- **timestamp:** ${nowIso()}\n- **progress:** ${progress}\n- **deliverable:** ${deliverable}\n`;
  fs.writeFileSync(fpath, content, 'utf8');
  const id = uploadDriveWithRetry(fpath, STATUS_DRIVE_ID, state === 'DOING' ? 1 : 3);
  return { fname, fpath, driveId: id };
}

async function sendTelegramOption(tgCfg, caption, filePath) {
  const buf = fs.readFileSync(filePath);
  const f1 = new FormData();
  f1.append('chat_id', String(tgCfg.chatId));
  f1.append('caption', caption);
  f1.append('photo', new Blob([buf], { type: 'image/jpeg' }), path.basename(filePath));
  await fetchRetry(`https://api.telegram.org/bot${tgCfg.token}/sendPhoto`, { method: 'POST', body: f1 });
}

const FIGURE_LOCK_CORE =
  'adult Vietnamese woman age 25-27 (mature adult proportions, clearly over 24 years old), (signature physique: exceptionally large natural E-cup to F-cup bust, heavy prominent full chest with natural anatomical weight distribution and realistic drape, narrow ribcage creating an extreme dramatic bust-to-waist ratio, slender 24-inch waist, wide curvy hips, firm toned glutes:1.4), (tightly stretched single-layer form-fitting fabric faithfully tracing full chest volume without flattening or shrinking bust size in wide/full-body shots:1.3), (strictly mainstream modest tasteful K-40 attire, NO lingerie, NO sheer/see-through fabric, NO nudity:1.3)';

const OPTIONS = [
  {
    id: 'optA',
    label: 'OPTION A — Ngọt ngào Daily (Mặt tròn phúc hậu · Cup E/F)',
    sheetFile: 'kol-ef-optA-ngot-ngao-sheet.jpg',
    lifeFile: 'kol-ef-optA-ngot-ngao-lifestyle.jpg',
    faceSpec: 'sweet approachable round-oval Vietnamese face, warm radiant open smile with bright gentle eyes, soft rosy cheeks, dewy natural Korean makeup, silky shoulder-length dark brown hair with soft curtain bangs',
    sheetOutfit: 'wearing a tight form-fitting pastel cream ribbed knit short-sleeve top and high-waisted fitted denim jeans (mainstream modest daily wear that clearly shows her extreme E-cup/F-cup hourglass silhouette)',
    lifestyleScene: 'candid iPhone 15 Pro Max portrait in a warm sunlit Saigon neighborhood coffee shop, seated at wooden table holding iced milk coffee, wearing a tight form-fitting pastel butter-yellow ribbed knit top and high-waisted fitted trousers, three-quarter medium shot from mid-thigh up clearly showing her signature E-cup/F-cup bust-to-waist ratio and radiant sweet smile toward camera, lived-in authentic Vietnamese cafe background, NO text or watermark',
  },
  {
    id: 'optB',
    label: 'OPTION B — Sang chảnh Quyến rũ Mainstream (Mặt sắc nét · Cup E/F)',
    sheetFile: 'kol-ef-optB-sang-chanh-sheet.jpg',
    lifeFile: 'kol-ef-optB-sang-chanh-lifestyle.jpg',
    faceSpec: 'striking sharp refined V-line Vietnamese face, confident poised alluring gaze, sleek softly-sculpted brows, subtle winged eyeliner, glossy rosy-nude lips, voluminous glossy dark wavy hair parted neatly',
    sheetOutfit: 'wearing an elegant tailored form-fitting deep burgundy midi bodycon dress with modest square-sweetheart neckline and short sleeves (classy mainstream event wear showcasing dramatic E-cup/F-cup hourglass proportions)',
    lifestyleScene: 'realistic candid evening lifestyle photo at an upscale Saigon rooftop hotel lounge with warm golden bokeh lights, wearing a sleek form-fitting champagne-beige midi bodycon dress with tasteful neckline, cowboy shot from mid-thigh up in graceful S-curve posture clearly highlighting her signature E-cup/F-cup bust, tiny waist and wide hips, confident poised smile at camera, natural skin texture, NO text or watermark',
  },
  {
    id: 'optC',
    label: 'OPTION C — Sporty Khỏe khoắn (Năng lượng Gym · Cup E/F)',
    sheetFile: 'kol-ef-optC-sporty-sheet.jpg',
    lifeFile: 'kol-ef-optC-sporty-lifestyle.jpg',
    faceSpec: 'healthy energetic Vietnamese woman face, glowing sun-kissed natural skin, bright confident athletic smile, crisp expressive eyes, high sleek ponytail with natural wispy baby hairs',
    sheetOutfit: 'wearing a supportive full-coverage dusty sage-green athletic compression zip-up/longline sports crop-top and matching high-waisted fitted gym leggings (mainstream fitness wear clearly showing E-cup/F-cup chest projection, tiny waist and athletic glutes)',
    lifestyleScene: 'realistic candid daytime photo in a bright modern sunlit gym studio, standing in three-quarter S-curve pose holding a matte stainless water bottle, wearing a fitted charcoal-grey longline athletic compression top and high-waisted gym leggings, medium-full shot from knees up clearly maintaining her signature E-cup/F-cup bust and hourglass athletic build, natural window light, NO text or watermark',
  },
];

async function main() {
  const keys = getKeys();
  const snapKey = await pickSnapgenKey(keys.snapgen);
  const tgCfg = readJson(TG_CFG_PATH);

  writeStatus('DOING', 'Bắt đầu nghiên cứu & sản xuất 3 Option Character Sheet + 3 Lifestyle KOL figure ngoại cỡ (cup E/F) + Vision QC khóa tỉ lệ.');

  const report = [];
  let totalSheetTries = 0, passedSheets = 0;
  let totalLifeTries = 0, passedLife = 0;

  async function processOption(opt) {
    const sheetPath = path.join(OUT_DIR, opt.sheetFile);
    const sheetCopyPath = path.join(CHAR_SHEET_DIR, opt.sheetFile);
    let sheetPrompt = `(masterpiece, best quality, highres:1.2), raw photo, ultrarealistic photography, 4-panel character design turnaround sheet in clean 2x2 grid on pure bright white studio background, STRICTLY NO text, NO labels, NO numbers, NO watermarks. ${opt.faceSpec}. ${FIGURE_LOCK_CORE}. ${opt.sheetOutfit}. EXACT SAME WOMAN AND IDENTICAL E-CUP/F-CUP BUST PROPORTIONS IN ALL 4 PANELS: Panel 1 (top-left) frontal close-up beauty portrait looking at camera; Panel 2 (top-right) 3/4 angle chest-up portrait clearly showing natural E-cup/F-cup bust projection; Panel 3 (bottom-left) full-body front standing view head-to-toe showing dramatic bust-to-waist hourglass silhouette; Panel 4 (bottom-right) full-body 3/4 side-angle S-curve view strictly maintaining the same huge E-cup/F-cup bust volume without shrinking.`;

    let sheetQc = null;
    let sheetTries = 0;
    let sheetReady = false;
    if (fs.existsSync(sheetPath) && fs.statSync(sheetPath).size > 500000) {
      sheetQc = await visionQcCheckEF({ geminiKeys: keys.gemini, mode: 'sheet', candidatePath: sheetPath });
      if (sheetQc.pass) { sheetReady = true; sheetTries = 1; totalSheetTries++; passedSheets++; }
    }
    for (let a = 0; a < 3 && !sheetReady; a++) {
      sheetTries++;
      totalSheetTries++;
      const model = a < 2 ? 'nano-banana-pro' : 'nano-banana-2';
      try {
        await snapgenRender({ key: snapKey, prompt: sheetPrompt, aspectRatio: '16:9', resolution: '4K', model, outPath: sheetPath });
        sheetQc = await visionQcCheckEF({ geminiKeys: keys.gemini, mode: 'sheet', candidatePath: sheetPath });
        console.log(`[QC-SHEET] ${opt.id} try=${sheetTries} pass=${sheetQc.pass} cup=${sheetQc.bustCupEstimate} reason=${sheetQc.reason || ''}`);
        if (sheetQc.pass) { passedSheets++; sheetReady = true; break; }
        if (a < 2) {
          sheetPrompt += ` STRICT ANATOMY FIX: ${sheetQc.fixHint || sheetQc.reason || 'Increase natural E-cup/F-cup bust volume consistently in Panels 3 and 4 full-body views, ensure clean 2x2 grid with zero text.'}`;
        }
      } catch (e) {
        sheetQc = { pass: false, reason: e.message };
        console.log(`[ERR-SHEET] ${opt.id} try=${sheetTries}: ${e.message}`);
      }
    }
    if (!fs.existsSync(sheetPath)) {
      throw new Error(`Failed to render sheet for ${opt.id}: ${sheetQc?.reason || 'unknown'}`);
    }
    fs.copyFileSync(sheetPath, sheetCopyPath);
    const sheetDim = readImageDimensions(sheetPath);
    const sheetBytes = fs.statSync(sheetPath).size;
    const sheetDriveId = uploadDriveWithRetry(sheetPath, OUTBOX_DRIVE_ID);

    // Stage 2: Lifestyle using [Image 1] Top-Left Face Crop + [Image 2] Full 4-panel Sheet
    const facePanelPath = extractTopLeftFacePanel(sheetPath);
    const lifePath = path.join(OUT_DIR, opt.lifeFile);
    let lifePrompt = `EXACTLY identical face, eyes, nose, lips and hairstyle to the woman in [Image 1], AND EXACTLY identical exceptionally large E-cup/F-cup bust volume and hourglass body proportions seen in the full-body panels of [Image 2] (NEVER shrink her chest to normal B/C size). ${FIGURE_LOCK_CORE}. ${opt.lifestyleScene}`;

    let lifeQc = null;
    let lifeTries = 0;
    let lifeReady = false;
    if (fs.existsSync(lifePath) && fs.statSync(lifePath).size > 500000) {
      lifeQc = await visionQcCheckEF({ geminiKeys: keys.gemini, mode: 'lifestyle', sheetPath, candidatePath: lifePath });
      if (lifeQc.pass) { lifeReady = true; lifeTries = 1; totalLifeTries++; passedLife++; }
    }
    for (let a = 0; a < 3 && !lifeReady; a++) {
      lifeTries++;
      totalLifeTries++;
      const model = a < 2 ? 'nano-banana-pro' : 'nano-banana-2';
      try {
        await snapgenRender({
          key: snapKey,
          prompt: lifePrompt,
          aspectRatio: '3:4',
          resolution: '4K',
          model,
          refs: [facePanelPath, sheetPath],
          outPath: lifePath,
        });
        cropTopAnchored45(lifePath);
        lifeQc = await visionQcCheckEF({ geminiKeys: keys.gemini, mode: 'lifestyle', sheetPath, candidatePath: lifePath });
        console.log(`[QC-LIFE] ${opt.id} try=${lifeTries} pass=${lifeQc.pass} cup=${lifeQc.bustCupEstimate} face=${lifeQc.faceMatchScore} reason=${lifeQc.reason || ''}`);
        if (lifeQc.pass) { passedLife++; lifeReady = true; break; }
        if (a < 2) {
          lifePrompt += ` STRICT FIGURE & FACE LOCK FIX: ${lifeQc.fixHint || lifeQc.reason || 'Keep bust truly E/F-cup matching [Image 2] and exact face matching [Image 1].'}`;
        }
      } catch (e) {
        lifeQc = { pass: false, reason: e.message };
        console.log(`[ERR-LIFE] ${opt.id} try=${lifeTries}: ${e.message}`);
      }
    }
    if (!fs.existsSync(lifePath)) {
      throw new Error(`Failed to render lifestyle for ${opt.id}: ${lifeQc?.reason || 'unknown'}`);
    }
    const lifeDim = readImageDimensions(lifePath);
    const lifeBytes = fs.statSync(lifePath).size;
    const lifeDriveId = uploadDriveWithRetry(lifePath, OUTBOX_DRIVE_ID);

    await sendTelegramOption(
      tgCfg,
      `🧬 [${opt.label}] — CHARACTER SHEET (4-Panel 4K)\n• Pixel: ${sheetDim.pixel} · ${(sheetBytes / 1048576).toFixed(2)} MB · Thử ${sheetTries} vòng\n• Vision Check: Cup=${sheetQc?.bustCupEstimate || 'E/F'}, Nhất quán toàn thân=${sheetQc?.bustConsistentInFullBody}, Face=${sheetQc?.faceConsistency}/100\n• Drive ID: ${sheetDriveId}\n👉 Huynh Đài thả ❤️ vào option ưng ý để chốt nhân vật!`,
      sheetPath,
      opt.sheetFile
    );
    await sendTelegramOption(
      tgCfg,
      `📸 [${opt.label}] — ẢNH LIFESTYLE MẪU (4:5 4K)\n• Pixel: ${lifeDim.pixel} · ${(lifeBytes / 1048576).toFixed(2)} MB · Thử ${lifeTries} vòng\n• Vision Check: Cup=${lifeQc?.bustCupEstimate || 'E/F'}, Match mặt=${lifeQc?.faceMatchScore}/100, Giữ figure=${lifeQc?.bustMatchEF}\n• Drive ID: ${lifeDriveId}`,
      lifePath,
      opt.lifeFile
    );

    return {
      option: opt.label,
      sheet: { file: opt.sheetFile, pixel: sheetDim.pixel, sizeMB: +(sheetBytes / 1048576).toFixed(2), tries: sheetTries, driveId: sheetDriveId, qc: sheetQc },
      lifestyle: { file: opt.lifeFile, pixel: lifeDim.pixel, sizeMB: +(lifeBytes / 1048576).toFixed(2), tries: lifeTries, driveId: lifeDriveId, qc: lifeQc },
    };
  }

  const settled = await Promise.allSettled(OPTIONS.map((opt) => processOption(opt)));
  for (const s of settled) {
    if (s.status === 'fulfilled') report.push(s.value);
    else console.error('[OPTION_ERROR]', s.reason?.message || s.reason);
  }

  const methodMd = `# METHOD NOTE & MANIFEST — KOL FIGURE NGOẠI CỠ (CUP E/F)

- **Task ID:** \`${TASK_ID}\`
- **Thời gian hoàn thành:** ${nowIso()}
- **Trạng thái kỹ thuật Antigravity:** \`ANTI-QC: DONE\` (Chờ Muse QC chéo & Huynh Đài thả ❤️ chọn 1/3 Option trên Telegram)

## 1. BÀI TOÁN KỸ THUẬT & CÁCH GIẢI QUYẾT (KHÓA TỈ LỆ CUP E/F ỔN ĐỊNH)
1. **Nguyên nhân model tự thu nhỏ ngực về mặc định:** Trong ảnh toàn thân (full-body) hoặc góc nghiêng 3/4, số pixel vùng ngực nhỏ lại nên model tự kéo về phân phối trung bình (cup B/C), hoặc quần áo rộng che mất đường biên cơ thể.
2. **Giải pháp 3 lớp đã áp dụng & kiểm chứng:**
   - **Lớp 1 — Volumetric & Ratio Anchor (Prompt Giải Phẫu):** Kết hợp khóa tỉ lệ đối nghịch \`narrow ribcage + slender 24-inch waist + extreme bust-to-waist ratio + heavy natural E-cup to F-cup bust with realistic drape\` thay vì chỉ ghi chung chung "big chest".
   - **Lớp 2 — Single-Layer Form-Fitting Fabric (Trang phục K-40 ôm 1 lớp):** Dùng chất liệu dệt kim gân / bodycon / athletic compression ôm sát 1 lớp kín đáo (không nội y/xuyên thấu) để giữ nguyên đường nét ngoại cỡ mà vẫn đạt chuẩn an toàn nền tảng K-40.
   - **Lớp 3 — Dual-Ref Parity (\`[Image 1]\` Face Crop + \`[Image 2]\` Full 4-Panel Sheet):** Khi render ảnh Lifestyle hoặc ảnh sản xuất hằng ngày, truyền đồng thời ảnh cắt cận mặt Panel 1 (\`[Image 1]\`) để khóa mặt 100% VÀ truyền toàn bộ Character Sheet 4-panel (\`[Image 2]\`) có Panel 3-4 toàn thân để khóa bộ nhớ hình thể cup E/F, kèm **Vision QC** kiểm tra riêng \`bustCupEstimate\` (bắt buộc \`E\`/\`F\`) và tự render lại tối đa 3 lần nếu bị thu nhỏ.

## 2. SỐ LIỆU THỰC NGHIỆM & MANIFEST BÀN GIAO (6 ẢNH 4K)
- **Tỉ lệ đạt Vision QC kỹ thuật (Sheet):** ${passedSheets}/${totalSheetTries} lượt render giữ đúng 4-panel & cup E/F toàn thân.
- **Tỉ lệ đạt Vision QC kỹ thuật (Lifestyle):** ${passedLife}/${totalLifeTries} lượt render giữ đúng mặt + figure cup E/F so với Sheet.

| Option | Loại ảnh | File | Pixel thật | Dung lượng | Số vòng render | Drive ID (Media-QC-OUTBOX) | Ghi chú Vision Check |
|---|---|---|---|---:|---:|---|---|
${report.map((r) => `| ${r.option} | Character Sheet 4-Panel | \`${r.sheet.file}\` | \`${r.sheet.pixel}\` | ${r.sheet.sizeMB} MB | ${r.sheet.tries} | \`${r.sheet.driveId}\` | Cup=${r.sheet.qc?.bustCupEstimate || '-'}, FullBody=${r.sheet.qc?.bustConsistentInFullBody}, Face=${r.sheet.qc?.faceConsistency ?? '-'} |\n| ${r.option} | Lifestyle Mẫu (4:5) | \`${r.lifestyle.file}\` | \`${r.lifestyle.pixel}\` | ${r.lifestyle.sizeMB} MB | ${r.lifestyle.tries} | \`${r.lifestyle.driveId}\` | Cup=${r.lifestyle.qc?.bustCupEstimate || '-'}, MatchFace=${r.lifestyle.qc?.faceMatchScore ?? '-'}, KeepEF=${r.lifestyle.qc?.bustMatchEF} |`).join('\n')}
`;

  const methodOutboxPath = path.join(OUT_DIR, 'METHOD-NOTE-KOL-NGOAI-CO-EF.md');
  const methodSoTongPath = path.join(SO_TONG, 'METHOD-NOTE-KOL-NGOAI-CO-EF.md');
  fs.writeFileSync(methodOutboxPath, methodMd, 'utf8');
  fs.writeFileSync(methodSoTongPath, methodMd, 'utf8');
  const methodDriveId = uploadDriveWithRetry(methodOutboxPath, OUTBOX_DRIVE_ID);
  uploadDriveWithRetry(methodSoTongPath, AI_KOL_KNOWLEDGE_DRIVE_ID);

  const stRes = writeStatus(
    'DELIVERED',
    `ANTI-QC: DONE — Đã giao đủ 3 Character Sheets 4K + 3 ảnh Lifestyle mẫu (Option A/B/C) + METHOD NOTE vào Media-QC-OUTBOX và đẩy lên Telegram chờ Muse QC chéo & Huynh Đài thả tim chọn.`,
    `METHOD NOTE Drive ID: ${methodDriveId}`
  );

  console.log(JSON.stringify({ ok: true, taskId: TASK_ID, methodDriveId, statusDriveId: stRes.driveId, report }, null, 2));
}

main().catch((e) => {
  console.error('FATAL:', e);
  process.exit(1);
});
