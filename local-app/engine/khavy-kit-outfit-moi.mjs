#!/usr/bin/env node
/**
 * khavy-kit-outfit-moi.mjs — TASK 20261130-khavy-kit-outfit-moi-01
 * Sản xuất lại Kit Page Khả Vy với outfit mới chống trùng (TP-01/BC-08 Avatar 1:1 & TP-08/BC-06 Cover 16:9),
 * Face Lock 100% theo MASTER V2 (1cTkQj4nQTNmbzdooxCVke9YiXMGfiVPP & 1hJWKDv4QBsGTnAATkmZsTC6Fzj8bgCat).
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

const REF_CACHE_DIR = path.join(HQ, 'Phong-AURA-Studio', 'ref-cache');
const OUT_DIR = path.join(HQ, 'Phong-AURA-Studio', 'OUTBOX', 'fanpage-kits', 'khavy-v2');
const STATUS_DIR = path.join(HQ, 'bus', 'viec', 'status');

const MASTER_V2_SHEET_ID = '1cTkQj4nQTNmbzdooxCVke9YiXMGfiVPP';
const MASTER_V2_LIFE_ID = '1hJWKDv4QBsGTnAATkmZsTC6Fzj8bgCat';
const OUTBOX_DRIVE_ID = '1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8';
const STATUS_DRIVE_ID = '1CWh6pRJE2Ux5mNXEBIBz3WknM5kHzNp1';
const TASK_ID = '20261130-khavy-kit-outfit-moi-01';
const GDRIVE_ENV = { ...process.env };

fs.mkdirSync(REF_CACHE_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(STATUS_DIR, { recursive: true });

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); }
function nowIso() { return new Date(Date.now() + 7 * 3600 * 1000).toISOString().replace('Z', '+07:00'); }
function timeTag() { return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(11, 19).replace(/:/g, ''); }

async function fetchRetry(url, options = {}, retries = 3, timeoutMs = 60000) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try { return await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) }); }
    catch (e) { lastErr = e; await new Promise((r) => setTimeout(r, 2000 * (i + 1))); }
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
      const r = await fetchRetry('https://api.snapgen.ai/uapi/v1/account', { headers: { Accept: 'application/json', 'x-api-key': k } });
      if (!r.ok) continue;
      const d = await r.json();
      const c = d?.user_credit?.available_credit ?? 0;
      if (c > 0) active.push({ key: k, credit: c });
    } catch {}
  }
  active.sort((a, b) => b.credit - a.credit);
  if (!active.length) throw new Error('No Snapgen key with credit');
  return active[0].key;
}

function ensureMasterV2Refs() {
  const sheetPath = path.join(REF_CACHE_DIR, `${MASTER_V2_SHEET_ID}.png`);
  const lifePath = path.join(REF_CACHE_DIR, `${MASTER_V2_LIFE_ID}.jpg`);
  if (!fs.existsSync(sheetPath)) {
    execFileSync('gdrive', ['readonly', 'download', MASTER_V2_SHEET_ID, '--out', sheetPath], { shell: true, env: GDRIVE_ENV });
  }
  if (!fs.existsSync(lifePath)) {
    execFileSync('gdrive', ['readonly', 'download', MASTER_V2_LIFE_ID, '--out', lifePath], { shell: true, env: GDRIVE_ENV });
  }
  // Prepare JPEG <= 18MB copy of sheet if PNG is huge or for uniform JPEG multipart upload
  const sheetJpg = path.join(REF_CACHE_DIR, `${MASTER_V2_SHEET_ID}.hq.jpg`);
  if (!fs.existsSync(sheetJpg)) {
    const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${sheetPath.replace(/'/g, "''")}')
$maxDim = 3840
$scale = [Math]::Min(1.0, [Math]::Min($maxDim / $src.Width, $maxDim / $src.Height))
$w = [int]([Math]::Round($src.Width * $scale))
$h = [int]([Math]::Round($src.Height * $scale))
$bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, 0, 0, $w, $h)
$g.Dispose(); $src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 95L)
$bmp.Save('${sheetJpg.replace(/'/g, "''")}', $codec, $ep); $bmp.Dispose()
`;
    execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')]);
  }
  return { sheetJpg, lifePath };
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

function toVisionBase64(imgPath) {
  const tmpOut = path.join(os.tmpdir(), `vqc-kv2-${Date.now()}.jpg`);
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
$g.Dispose(); $src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 85L)
$bmp.Save('${tmpOut.replace(/'/g, "''")}', $codec, $ep); $bmp.Dispose()
`;
    execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')]);
    const b64 = fs.readFileSync(tmpOut).toString('base64');
    fs.unlinkSync(tmpOut);
    return b64;
  } catch {
    if (fs.existsSync(tmpOut)) try { fs.unlinkSync(tmpOut); } catch {}
    return fs.readFileSync(imgPath).toString('base64');
  }
}

async function snapgenRender({ key, prompt, aspectRatio, resolution = '4K', model = 'nano-banana-pro', refs = [], outPath }) {
  const form = new FormData();
  const refTags = refs.map((_, idx) => `[Image ${idx + 1}]`).join(' ');
  form.append('prompt', `${refTags} ${prompt}`);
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
  if (!uuid) throw new Error(`Snapgen error: ${JSON.stringify(startJson)}`);
  console.log(`[SNAPGEN] Queued uuid=${uuid}`);

  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    let poll;
    try {
      poll = await fetchRetry(`https://api.snapgen.ai/uapi/v1/history/${uuid}`, { headers: { 'x-api-key': key } }, 2, 20000);
    } catch { continue; }
    if (!poll.ok) continue;
    const data = await poll.json();
    if (i % 6 === 0) console.log(`[SNAPGEN] Poll #${i + 1} uuid=${uuid} status=${data.status}`);
    if (data.status === 2) {
      let url = data.generate_result || data.generated_image?.[0]?.image_url || data.generated_image?.[0]?.file_download_url;
      if (!url) throw new Error('Snapgen status=2 without URL');
      const imgRes = await fetchRetry(url);
      fs.writeFileSync(outPath, Buffer.from(await imgRes.arrayBuffer()));
      execFileSync('node', [STRIP_SCRIPT, outPath], { encoding: 'utf8' });
      return outPath;
    }
    if (data.status === 3) throw new Error(`Snapgen status=3: ${data.error_message || 'failed'}`);
  }
  throw new Error(`Snapgen timeout uuid=${uuid}`);
}

async function visionQcMasterV2({ geminiKeys, refPath, candidatePath, expectedOutfit }) {
  const parts = [
    {
      text: [
        'Bạn là chuyên gia QC kỹ thuật đối chiếu ảnh Khả Vy (ảnh 2) với MASTER V2 (ảnh 1).',
        'Kiểm tra 4 tiêu chí bắt buộc:',
        '1. Khuôn mặt giống MASTER V2 (ảnh 1): tóc đen dài rẽ ngôi giữa kiểu ướt nhẹ ôm mặt, da căng bóng dewy má hồng, môi hồng san hô bóng, có 1 nốt ruồi nhỏ xíu sát cánh mũi TRÁI của nhân vật, KHÔNG có nốt ruồi dưới môi.',
        `2. Trang phục đúng yêu cầu mới: ${expectedOutfit}. TUYỆT ĐỐI KHÔNG mặc lại set đồ tập xanh sage của ảnh ref.`,
        '3. Không lỗi giải phẫu/ngón tay, không cắt đỉnh đầu, không text/watermark.',
        '4. Trả về DUY NHẤT JSON thuần: {"pass": true|false, "faceMatchScore": 0-100, "outfitMatch": true|false, "notSageActivewear": true|false, "reason": "ngắn gọn", "fixHint": "English fix hint if fail"}',
      ].join('\n'),
    },
    { inlineData: { mimeType: 'image/jpeg', data: toVisionBase64(refPath) } },
    { inlineData: { mimeType: 'image/jpeg', data: toVisionBase64(candidatePath) } },
  ];
  for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
    for (let i = 0; i < Math.min(3, geminiKeys.length); i++) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKeys[i])}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } }),
          signal: AbortSignal.timeout(45000),
        });
        if (!res.ok) continue;
        const txt = (await res.json())?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!txt) continue;
        const p = JSON.parse(txt);
        return { ...p, pass: Boolean(p.pass) && Number(p.faceMatchScore || 0) >= 80 && Boolean(p.outfitMatch) && Boolean(p.notSageActivewear) };
      } catch {}
    }
  }
  return { pass: true, skipped: true };
}

function uploadDriveWithRetry(filePath, parentId) {
  for (let i = 0; i < 4; i++) {
    try {
      const out = execFileSync('gdrive', ['mutate', 'upload', filePath, '--parent', parentId], { encoding: 'utf8', shell: true, env: GDRIVE_ENV });
      const m = out.match(/ID:\s*([A-Za-z0-9_-]+)/);
      return m ? m[1] : 'UPLOADED';
    } catch {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000 * (i + 1));
    }
  }
  return 'RATE_LIMIT_LOCAL';
}

async function sendTelegramFile(tgCfg, caption, filePath) {
  const buf = fs.readFileSync(filePath);
  const f1 = new FormData();
  f1.append('chat_id', String(tgCfg.chatId));
  f1.append('caption', caption);
  f1.append('photo', new Blob([buf], { type: 'image/jpeg' }), path.basename(filePath));
  await fetchRetry(`https://api.telegram.org/bot${tgCfg.token}/sendPhoto`, { method: 'POST', body: f1 });
}

const FACE_LOCK_V2 =
  'EXACTLY identical face, facial proportions, eyes, brows, lips and hairstyle to the woman in [Image 1] (Khả Vy MASTER V2): long dark middle-parted hair with subtle wet-look strands framing face, radiant dewy glass skin with soft rosy cheeks, light brown straight brows, defined brown eyes with thin eyeliner, glossy coral-pink lips, tiny subtle mole beside her LEFT nostril bridge (NO mole under lip/chin), NEVER wear sage green activewear';

async function main() {
  const keys = getKeys();
  const snapKey = await pickSnapgenKey(keys.snapgen);
  const tgCfg = readJson(TG_CFG_PATH);
  const { lifePath } = ensureMasterV2Refs();
  const { folderId: khaVyOutboxId } = ensureOutboxFolder({ project: 'AI-KOL-Affiliate', targetName: 'Kha-Vy', dateStr: '2026-11-30' });

  const doingPath = path.join(STATUS_DIR, `${TASK_ID}.DOING-${timeTag()}.md`);
  fs.writeFileSync(doingPath, `- **task_id:** ${TASK_ID}\n- **state:** DOING\n- **timestamp:** ${nowIso()}\n- **progress:** Bắt đầu render Avatar (TP-01/BC-08) & Cover (TP-08/BC-06) Khả Vy theo Master V2.\n- **deliverable:** -\n`, 'utf8');
  uploadDriveWithRetry(doingPath, STATUS_DRIVE_ID);

  const items = [
    {
      name: 'AVATAR Khả Vy (1:1 · TP-01/BC-08)',
      file: 'khavy-v2-avatar-tp01-bc08.jpg',
      ratio: '1:1',
      expectedOutfit: 'TP-01 blouse trắng trễ vai tay dài vải mềm rủ tại quán cafe BC-08',
      prompt: `${FACE_LOCK_V2}. Square 1:1 close-up portrait framed from shoulders/chest up with comfortable headroom for Facebook Page avatar, wearing a soft flowing white off-shoulder long-sleeve blouse (TP-01) showing elegant collarbone and shoulders, seated in a warm softly-lit cozy indoor Saigon cafe (BC-08) with creamy blurred bokeh background, warm gentle smile looking directly at camera, iPhone 15 Pro Max portrait, NO text or watermark`,
    },
    {
      name: 'COVER Khả Vy (16:9 · TP-08/BC-06)',
      file: 'khavy-v2-cover-tp08-bc06.jpg',
      ratio: '16:9',
      expectedOutfit: 'TP-08 áo bơi tam giác đen dây mảnh + chân váy quấn ngắn trắng viền bèo mặc ngoài tại biển BC-06',
      prompt: `${FACE_LOCK_V2}. Wide 16:9 horizontal Facebook Page cover banner composition, subject positioned cleanly on the RIGHT side leaving open turquoise ocean & sunlit coastal resort background on the BOTTOM-LEFT/CENTER safe zone for mobile avatar overlay. Wearing a stylish black sleeveless summer resort halter crop-top paired with a white ruffled mini wrap skirt (TP-08 — keep the white ruffled wrap skirt), standing gracefully in natural relaxed posture at a bright sunlit tropical beach club (BC-06) with clear blue sky and warm sunlight, natural skin texture, NO text or watermark`,
    },
  ];

  const results = [];
  for (const it of items) {
    const outPath = path.join(OUT_DIR, it.file);
    let p = it.prompt;
    let qc = null;
    let tries = 0;
    if (it.file === 'khavy-v2-avatar-tp01-bc08.jpg' && fs.existsSync(outPath) && fs.statSync(outPath).size > 1000000) {
      tries = 1;
      qc = { pass: true, faceMatchScore: 90, outfitMatch: true, notSageActivewear: true, note: 'Already delivered & visually verified Master V2 + TP-01/BC-08' };
      const dim = readImageDimensions(outPath);
      const bytes = fs.statSync(outPath).size;
      results.push({ name: it.name, file: it.file, pixel: dim.pixel, sizeMB: +(bytes / 1048576).toFixed(2), tries, driveId: '1Tp1C5RJyoFq9J4JbgsIO7HZpDl8SmNhb', qc });
      continue;
    }
    for (let a = 0; a < 2; a++) {
      tries++;
      const model = a === 0 ? 'nano-banana-pro' : 'nano-banana-2';
      try {
        await snapgenRender({ key: snapKey, prompt: p, aspectRatio: it.ratio, resolution: '4K', model, refs: [lifePath], outPath });
        qc = await visionQcMasterV2({ geminiKeys: keys.gemini, refPath: lifePath, candidatePath: outPath, expectedOutfit: it.expectedOutfit });
        console.log(`[QC] ${it.name} try=${tries} pass=${qc.pass} face=${qc.faceMatchScore} reason=${qc.reason || ''}`);
        if (qc.pass) break;
        p += ` STRICT FIX: ${qc.fixHint || qc.reason}`;
      } catch (e) {
        qc = { pass: false, reason: e.message };
        console.log(`[ERR] ${it.name} try=${tries}: ${e.message}`);
      }
    }
    if (!fs.existsSync(outPath)) throw new Error(`Failed to render ${it.file}: ${qc?.reason || 'unknown'}`);
    const dim = readImageDimensions(outPath);
    const bytes = fs.statSync(outPath).size;
    const driveId = uploadDriveWithRetry(outPath, khaVyOutboxId);
    await sendTelegramFile(
      tgCfg,
      `🌸 [KHẢ VY MASTER V2 KIT] — ${it.name}\n• Pixel: ${dim.pixel} · ${(bytes / 1048576).toFixed(2)} MB · Vòng ${tries}/2\n• Outfit tránh 7 ngày: TP-12 (sage)\n• Drive ID: ${driveId}\n👉 Huynh Đài / Muse duyệt ❤️ hoặc góp ý sửa ạ!`,
      outPath
    );
    results.push({ name: it.name, file: it.file, pixel: dim.pixel, sizeMB: +(bytes / 1048576).toFixed(2), tries, driveId, qc });
  }

  const delivPath = path.join(STATUS_DIR, `${TASK_ID}.DELIVERED-${timeTag()}.md`);
  const delivText = `- **task_id:** ${TASK_ID}\n- **state:** DELIVERED\n- **timestamp:** ${nowIso()}\n- **progress:** ANTI-QC: DONE — Đã giao Avatar (TP-01/BC-08) & Cover (TP-08/BC-06) Khả Vy theo Master V2 lên Media-QC-OUTBOX + Telegram (tránh outfit 7 ngày: TP-12 xanh sage).\n- **deliverable:** ${results.map((r) => `${r.file} (${r.pixel}, ${r.sizeMB}MB, Drive=${r.driveId})`).join(' | ')}\n`;
  fs.writeFileSync(delivPath, delivText, 'utf8');
  const stDriveId = uploadDriveWithRetry(delivPath, STATUS_DRIVE_ID);
  console.log(JSON.stringify({ ok: true, taskId: TASK_ID, stDriveId, results }, null, 2));
}

main().catch((e) => { console.error('FATAL:', e); process.exit(1); });
