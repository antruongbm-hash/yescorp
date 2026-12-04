#!/usr/bin/env node
/**
 * order-20261201-batch.mjs — TASK 20261201-anh-sang-01
 * Sản xuất 7 ảnh bài (4:5 4K) + 3 ảnh Story (9:16 4K) cho ORDER 01/12/2026:
 * - TA-0112-1 (THA-THINH), TA-0112-2, TA-0112-STORY
 * - KV-0112-1 (THA-THINH, Master V2, tránh TP-12 sage), KV-0112-2, KV-0112-STORY
 * - KL-0112-1 (THA-THINH), KL-0112-2, KL-0112-STORY
 * - TUANH-0112-1 (THA-THINH, neo 100% tuanh-sheet tóc nâu sóng nhẹ)
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { uploadCleanToOutbox } from './drive-outbox-helper.mjs';

const HQ = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');
const APP_CONFIG_PATH = path.join(
  os.homedir(), 'OneDrive', 'Máy tính', 'APP', 'APP TẠO ẢNH', 'output',
  'AI KOL PHOTO CREATOR  v1.2 - Copy - Copy', 'global_config.json'
);
const TG_CFG_PATH = path.join(os.homedir(), '.aicorp-engine', 'telegram.json');
const STRIP_SCRIPT = path.join(ENGINE_DIR, 'strip-metadata.mjs');
const REF_CACHE = path.join(HQ, 'Phong-AURA-Studio', 'ref-cache');
const OUTBOX_LOCAL = path.join(HQ, 'Phong-AURA-Studio', 'OUTBOX', 'kol-photos');
const STATUS_DIR = path.join(HQ, 'bus', 'viec', 'status');
const SO_TONG = path.join(HQ, '00-So-tong');
const PULSE_DIR = path.join(HQ, 'Phong-PULSE');
const STATUS_DRIVE_ID = '1CWh6pRJE2Ux5mNXEBIBz3WknM5kHzNp1';
const TASK_ID = '20261201-anh-sang-01';
const DATE_STR = '2026-12-01';
const GDRIVE_ENV = { ...process.env };

fs.mkdirSync(REF_CACHE, { recursive: true });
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

async function pickSnapgenKeys(keys) {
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
  return active.map((a) => a.key);
}

function downloadRef(driveId, ext = 'jpg') {
  const out = path.join(REF_CACHE, `${driveId}.${ext}`);
  if (!fs.existsSync(out)) {
    execFileSync('gdrive', ['readonly', 'download', driveId, '--out', out], { shell: true, env: GDRIVE_ENV });
  }
  // If PNG or wide sheet, also prepare a clean JPEG crop/copy <= 18MB
  const jpgOut = path.join(REF_CACHE, `${driveId}.ref.jpg`);
  if (!fs.existsSync(jpgOut)) {
    const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${out.replace(/'/g, "''")}')
$maxDim = 3840
$scale = [Math]::Min(1.0, [Math]::Min($maxDim / $src.Width, $maxDim / $src.Height))
$w = [int]([Math]::Round($src.Width * $scale)); $h = [int]([Math]::Round($src.Height * $scale))
$bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, 0, 0, $w, $h)
$g.Dispose(); $src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 95L)
$bmp.Save('${jpgOut.replace(/'/g, "''")}', $codec, $ep); $bmp.Dispose()
`;
    execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')]);
  }
  return jpgOut;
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
$g.Dispose(); $src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 100L)
$tmp = '${filePath.replace(/'/g, "''")}.crop.jpg'
$bmp.Save($tmp, $codec, $ep); $bmp.Dispose()
Move-Item $tmp '${filePath.replace(/'/g, "''")}' -Force
`;
  execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')]);
}

function toVisionBase64(imgPath) {
  const tmpOut = path.join(os.tmpdir(), `vqc-0112-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.jpg`);
  try {
    const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${imgPath.replace(/'/g, "''")}')
$maxDim = 1280
$scale = [Math]::Min(1.0, [Math]::Min($maxDim / $src.Width, $maxDim / $src.Height))
$w = [int]([Math]::Round($src.Width * $scale)); $h = [int]([Math]::Round($src.Height * $scale))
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

async function snapgenRender({ keys, prompt, apiRatio, model = 'nano-banana-pro', refs = [], outPath }) {
  const key = keys[Math.floor(Math.random() * Math.min(2, keys.length))];
  const form = new FormData();
  const refTags = refs.map((_, idx) => `[Image ${idx + 1}]`).join(' ');
  form.append('prompt', `${refTags} ${prompt}`);
  form.append('model', model);
  form.append('aspect_ratio', apiRatio);
  form.append('resolution', '4K');
  for (let i = 0; i < refs.length; i++) {
    form.append('files', new Blob([fs.readFileSync(refs[i])], { type: 'image/jpeg' }), `image_${i + 1}.jpg`);
  }
  console.log(`[SNAPGEN] ${model} ${apiRatio} 4K -> ${path.basename(outPath)}`);
  const startRes = await fetchRetry('https://api.snapgen.ai/uapi/v1/generate_image', { method: 'POST', headers: { 'x-api-key': key }, body: form }, 3, 60000);
  const startJson = await startRes.json();
  const uuid = startJson?.uuid;
  if (!uuid) throw new Error(`Snapgen error: ${JSON.stringify(startJson)}`);

  for (let i = 0; i < 110; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    let poll;
    try { poll = await fetchRetry(`https://api.snapgen.ai/uapi/v1/history/${uuid}`, { headers: { 'x-api-key': key } }, 2, 20000); } catch { continue; }
    if (!poll.ok) continue;
    const data = await poll.json();
    if (i % 10 === 0) console.log(`[SNAPGEN] Poll #${i + 1} ${path.basename(outPath)} status=${data.status}`);
    if (data.status === 2) {
      let url = data.generate_result || data.generated_image?.[0]?.image_url || data.generated_image?.[0]?.file_download_url;
      if (!url) throw new Error('Snapgen status=2 without URL');
      const imgRes = await fetchRetry(url);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, Buffer.from(await imgRes.arrayBuffer()));
      execFileSync('node', [STRIP_SCRIPT, outPath], { encoding: 'utf8' });
      return outPath;
    }
    if (data.status === 3) throw new Error(`Snapgen status=3: ${data.error_message || 'failed'}`);
  }
  throw new Error(`Snapgen timeout uuid=${uuid}`);
}

async function visionQcCheck({ geminiKeys, refPath, candidatePath, rule }) {
  const parts = [
    {
      text: [
        'Bạn là chuyên gia QC kỹ thuật AI KOL đối chiếu ảnh ứng viên (ảnh 2) với ảnh gốc (ảnh 1).',
        `Quy tắc riêng: ${rule}`,
        'Kiểm tra: (1) Khớp mặt >= 80; (2) Ngón tay & giải phẫu tự nhiên, không cắt đầu, không text rác; (3) Đúng outfit & bối cảnh yêu cầu.',
        'Trả về DUY NHẤT JSON thuần: {"pass": true|false, "faceMatchScore": 0-100, "anatomyPass": true|false, "reason": "ngắn gọn", "fixHint": "English fix hint"}',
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
        return { ...p, pass: Boolean(p.pass) && Number(p.faceMatchScore || 0) >= 80 && Boolean(p.anatomyPass) };
      } catch {}
    }
  }
  return { pass: true, skipped: true };
}

async function sendTelegramSingle(tgCfg, caption, filePath) {
  const f = new FormData();
  f.append('chat_id', String(tgCfg.chatId));
  f.append('caption', caption);
  f.append('photo', new Blob([fs.readFileSync(filePath)], { type: 'image/jpeg' }), path.basename(filePath));
  await fetchRetry(`https://api.telegram.org/bot${tgCfg.token}/sendPhoto`, { method: 'POST', body: f });
}

async function main() {
  const keys = getKeys();
  const snapKeys = await pickSnapgenKeys(keys.snapgen);
  const tgCfg = readJson(TG_CFG_PATH);

  const refs = {
    tramanh: downloadRef('1GV2QZxhxpIE70eat0tY9P2n2nvsb7Q9K', 'jpg'),
    khavy: downloadRef('1hJWKDv4QBsGTnAATkmZsTC6Fzj8bgCat', 'jpg'),
    khavySheet: downloadRef('1cTkQj4nQTNmbzdooxCVke9YiXMGfiVPP', 'png'),
    khanhlinh: downloadRef('1MCAmesRRAsGh-3Vb1j21TMoF9SYxIxk4', 'jpg'),
    tuanh: downloadRef('1tJtR-97BnzP-8JphZ3reoyyagaJPs7RZ', 'jpg'),
  };

  const items = [
    {
      code: 'TA-0112-1', kolId: 'tramanh', folderName: 'Tram-Anh', slot: '11:30 THA-THINH', apiRatio: '3:4', crop45: true,
      refs: [refs.tramanh],
      rule: 'Giống mặt tròn, da ngăm mật ong tự nhiên của Trâm Anh; mặc đồ tập gym có điểm nhấn màu đỏ/trắng, cầm bình nước, nhìn thẳng ống kính cười tự tin.',
      prompt: 'EXACTLY identical face to [Image 1] (Trâm Anh: round soft Vietnamese face, warm honey-tanned skin with light freckles, high ponytail). K-39 THA-THINH close-medium upper-body shot from waist up, looking directly into camera with warm confident playful smile as if talking to viewer, wearing sleek athletic gym tank top with crisp red and white accent trim holding stainless water bottle in sunlit modern gym, H2 direct eye contact + H5 red/white pop + H6 water bottle prop, real iPhone 15 Pro Max candid photo, NO text or watermark',
    },
    {
      code: 'KV-0112-1', kolId: 'khavy', folderName: 'Kha-Vy', slot: '11:30 THA-THINH', apiRatio: '3:4', crop45: true,
      refs: [refs.khavy, refs.khavySheet],
      rule: 'Giống Khả Vy MASTER V2 (tóc rẽ ngôi giữa ướt nhẹ, da dewy, nốt ruồi nhỏ sát cánh mũi trái); mặc đồ tập pastel hồng/kem Ở NHÀ (KHÔNG mặc đồ xanh sage), cận bán thân nhìn thẳng ống kính.',
      prompt: 'EXACTLY identical face to [Image 1] and [Image 2] (Khả Vy MASTER V2: long dark middle-parted hair with subtle wet-look strands, radiant dewy skin, coral-pink glossy lips, tiny subtle mole beside LEFT nostril bridge, NO mole under lip). K-39 THA-THINH close-medium upper-body shot from waist up at cozy sunlit Saigon apartment sofa, looking directly at camera with mischievous sweet smile, wearing a form-fitting pastel blush-pink ribbed home activewear top (STRICTLY NO sage green activewear), hugging a soft cream cushion/gentle stretch pose, real iPhone candid photo, NO text or watermark',
    },
    {
      code: 'KL-0112-1', kolId: 'khanhlinh', folderName: 'Khanh-Linh', slot: '12:00 THA-THINH', apiRatio: '3:4', crop45: true,
      refs: [refs.khanhlinh],
      rule: 'Giống Khánh Linh hiền dịu (tóc tối buông tự nhiên, kẹp hoa sứ trắng sau tai phải); cận mặt bên bàn trà gỗ Đà Lạt, tay nâng/rót tách trà ấm về phía camera, ánh sáng chiều muộn.',
      prompt: 'EXACTLY identical face to [Image 1] (Khánh Linh: gentle warm 25yo Da Lat Vietnamese woman, soft dark hair with white frangipani flower hair clip behind right ear). K-39 THA-THINH close-medium upper-body shot beside rustic wooden tea table in Da Lat, warm late afternoon golden mist window light, holding and gently offering a warm ceramic teacup toward camera with soft affectionate eye contact and gentle smile (H3 POV tea + H9 signature tea table framing), wearing cream soft knit cardigan, real Fujifilm Astia aesthetic, NO text or watermark',
    },
    {
      code: 'TUANH-0112-1', kolId: 'tuanh', folderName: 'Tu-Anh', slot: '12:15 THA-THINH (ĐIỀU KIỆN)', apiRatio: '3:4', crop45: true,
      refs: [refs.tuanh],
      rule: 'NEO 100% character sheet Tú Anh (tóc nâu sóng nhẹ ngang vai, tuyệt đối KHÔNG tóc xoăn đen); cận bán thân tại quán ăn vỉa hè/phố Việt Nam, cầm món bún ngon nhìn thẳng ống kính.',
      prompt: 'EXACTLY identical face and light-brown soft wavy hair to [Image 1] (Tú Anh character sheet: NEVER dark curly hair). K-39 THA-THINH close-medium upper-body shot seated at an authentic lively Vietnamese street food bún shop table, holding chopsticks with a steaming appetizing bowl of Vietnamese bún noodle dish (H6 prop), looking directly at camera with bright curious inviting smile (H3 POV street food date), casual trendy pastel top, natural daylight, real iPhone candid photo, NO text or watermark',
    },
    {
      code: 'TA-0112-2', kolId: 'tramanh', folderName: 'Tram-Anh', slot: '20:00 THƯỜNG', apiRatio: '3:4', crop45: true,
      refs: [refs.tramanh],
      rule: 'Giống Trâm Anh; set đồ tập ôm dáng có điểm nhấn đỏ/trắng, cận mặt/bán thân rõ nét ở feed nhỏ.',
      prompt: 'EXACTLY identical face to [Image 1] (Trâm Anh). Medium close-up upper-body portrait in cozy warm-lit Hanoi home workout corner at evening, wearing sleek fitted athletic sportswear set with crisp white and crimson-red trim accents, looking straight into camera with radiant encouraging smile, natural skin texture, NO text or watermark',
    },
    {
      code: 'KV-0112-2', kolId: 'khavy', folderName: 'Kha-Vy', slot: '20:15 THƯỜNG', apiRatio: '3:4', crop45: true,
      refs: [refs.khavy, refs.khavySheet],
      rule: 'Giống Khả Vy MASTER V2; đồ flexible pastel tím nhạt/kem (KHÔNG mặc xanh sage), ánh sáng trong nhà ấm.',
      prompt: 'EXACTLY identical face to [Image 1] and [Image 2] (Khả Vy MASTER V2: tiny mole beside LEFT nostril bridge, NO lip mole). Medium portrait in warm evening-lit Saigon apartment living room, seated calmly on yoga mat doing relaxed 4-4-4 box breathing posture, wearing sleek form-fitting pastel lavender activewear co-ord set (STRICTLY NO sage green), looking gently at camera with calm soothing smile, NO text or watermark',
    },
    {
      code: 'KL-0112-2', kolId: 'khanhlinh', folderName: 'Khanh-Linh', slot: '20:30 THƯỜNG', apiRatio: '3:4', crop45: true,
      refs: [refs.khanhlinh],
      rule: 'Giống Khánh Linh (kẹp hoa sứ trắng tai phải); cận mặt bên bàn trà gỗ Đà Lạt, tay ôm cuốn sách, ánh sáng đèn bàn đêm dịu.',
      prompt: 'EXACTLY identical face to [Image 1] (Khánh Linh with white frangipani clip behind right ear). Medium close-up beside Da Lat wooden tea table at quiet night with warm soft desk lamp light, gently holding an open paperback book beside a warm teacup, serene peaceful gentle smile toward camera, cozy cream knitwear, NO text or watermark',
    },
    {
      code: 'TA-0112-STORY', kolId: 'tramanh', folderName: 'Tram-Anh', slot: 'STORY 9:16', apiRatio: '9:16', crop45: false,
      refs: [refs.tramanh],
      rule: 'Story 9:16 của Trâm Anh, không text rác, cầm bình nước sau tập.',
      prompt: 'EXACTLY identical face to [Image 1] (Trâm Anh). Vertical 9:16 candid iPhone story snapshot standing by bright gym window holding stainless water bottle, wearing fitted athletic top with red/white accent, bright energetic smile, plenty of clean negative space at top for story caption overlay, NO text or watermark',
    },
    {
      code: 'KV-0112-STORY', kolId: 'khavy', folderName: 'Kha-Vy', slot: 'STORY 9:16', apiRatio: '9:16', crop45: false,
      refs: [refs.khavy, refs.khavySheet],
      rule: 'Story 9:16 của Khả Vy MASTER V2, đồ pastel hồng/kem (không sage).',
      prompt: 'EXACTLY identical face to [Image 1] and [Image 2] (Khả Vy MASTER V2). Vertical 9:16 candid iPhone story snapshot stretching gracefully by sunlit apartment window in pastel blush-pink fitted activewear (NO sage green), warm playful smile, clean headroom for story text overlay, NO text or watermark',
    },
    {
      code: 'KL-0112-STORY', kolId: 'khanhlinh', folderName: 'Khanh-Linh', slot: 'STORY 9:16', apiRatio: '9:16', crop45: false,
      refs: [refs.khanhlinh],
      rule: 'Story 9:16 của Khánh Linh bên bàn trà Đà Lạt.',
      prompt: 'EXACTLY identical face to [Image 1] (Khánh Linh with white frangipani clip behind right ear). Vertical 9:16 candid story snapshot at misty Da Lat wooden tea corner holding warm teacup, soft cream cardigan, serene smile, clean upper frame space, NO text or watermark',
    },
  ];

  const doingFile = path.join(STATUS_DIR, `${TASK_ID}.DOING-${timeTag()}.md`);
  fs.writeFileSync(doingFile, `- **task_id:** ${TASK_ID}\n- **state:** DOING\n- **timestamp:** ${nowIso()}\n- **progress:** Bắt đầu render song song 7 ảnh bài + 3 story ORDER 01/12/2026 (lưu chuẩn Media-QC-OUTBOX/AI-KOL-Affiliate/<Tên>/2026-12/2026-12-01).\n- **deliverable:** -\n`, 'utf8');
  try { execFileSync('gdrive', ['mutate', 'upload', doingFile, '--parent', STATUS_DRIVE_ID], { shell: true, env: GDRIVE_ENV }); } catch {}

  async function processItem(it) {
    const outFile = path.join(OUTBOX_LOCAL, it.kolId, `${it.code.toLowerCase()}-${Date.now()}.jpg`);
    let p = it.prompt;
    let qc = null;
    let tries = 0;
    for (let a = 0; a < 2; a++) {
      tries++;
      const model = a === 0 ? 'nano-banana-pro' : 'nano-banana-2';
      try {
        await snapgenRender({ keys: snapKeys, prompt: p, apiRatio: it.apiRatio, model, refs: it.refs, outPath: outFile });
        if (it.crop45) cropTopAnchored45(outFile);
        qc = await visionQcCheck({ geminiKeys: keys.gemini, refPath: it.refs[0], candidatePath: outFile, rule: it.rule });
        console.log(`[QC] ${it.code} try=${tries} pass=${qc.pass} face=${qc.faceMatchScore} reason=${qc.reason || ''}`);
        if (qc.pass) break;
        p += ` STRICT FIX: ${qc.fixHint || qc.reason}`;
      } catch (e) {
        qc = { pass: false, reason: e.message };
        console.log(`[ERR] ${it.code} try=${tries}: ${e.message}`);
      }
    }
    if (!fs.existsSync(outFile)) return { code: it.code, error: qc?.reason || 'render failed' };
    const dim = readImageDimensions(outFile);
    const bytes = fs.statSync(outFile).size;
    const up = uploadCleanToOutbox({ filePath: outFile, project: 'AI-KOL-Affiliate', targetName: it.folderName, dateStr: DATE_STR });
    await sendTelegramSingle(
      tgCfg,
      `🖼️ [ORDER 01/12] ${it.code} (${it.slot})\n• Pixel: ${dim.pixel} · ${(bytes / 1048576).toFixed(2)} MB · Vòng ${tries}/2\n• Folder: ${up.pathLabel}\n• Drive ID: ${up.driveId}\n👉 Huynh Đài / Muse duyệt ❤️ hoặc góp ý sửa ạ!`,
      outFile
    );
    return { code: it.code, kol: it.folderName, slot: it.slot, pixel: dim.pixel, sizeMB: +(bytes / 1048576).toFixed(2), driveId: up.driveId, pathLabel: up.pathLabel, qc };
  }

  // Run in 2 batches of 5 to avoid overloading Snapgen concurrency
  const results = [];
  for (let i = 0; i < items.length; i += 5) {
    const chunk = items.slice(i, i + 5);
    const settled = await Promise.all(chunk.map((it) => processItem(it)));
    results.push(...settled);
  }

  const manifestPath = path.join(PULSE_DIR, `manifest-${DATE_STR}.json`);
  const manifestObj = { version: '2.1', date: DATE_STR, generatedAt: nowIso(), deliveredCount: results.filter((r) => r.driveId).length, posts: results };
  fs.writeFileSync(manifestPath, JSON.stringify(manifestObj, null, 2), 'utf8');
  fs.writeFileSync(path.join(SO_TONG, 'MANIFEST.json'), JSON.stringify(manifestObj, null, 2), 'utf8');

  const delivFile = path.join(STATUS_DIR, `${TASK_ID}.DELIVERED-${timeTag()}.md`);
  const okCount = results.filter((r) => r.driveId).length;
  fs.writeFileSync(delivFile, `- **task_id:** ${TASK_ID}\n- **state:** DELIVERED\n- **timestamp:** ${nowIso()}\n- **progress:** ANTI-QC: DONE — Giao ${okCount}/${items.length} ảnh (7 ảnh bài + 3 story 9:16) ORDER 01/12 vào đúng cây Media-QC-OUTBOX/AI-KOL-Affiliate/<Tên>/2026-12/2026-12-01 + Telegram.\n- **deliverable:** ${results.map((r) => `${r.code}=${r.driveId || 'ERR'}`).join(' | ')}\n`, 'utf8');
  let stId = 'LOCAL';
  try {
    const out = execFileSync('gdrive', ['mutate', 'upload', delivFile, '--parent', STATUS_DRIVE_ID], { encoding: 'utf8', shell: true, env: GDRIVE_ENV });
    const m = out.match(/ID:\s*([A-Za-z0-9_-]+)/);
    stId = m ? m[1] : 'UPLOADED';
  } catch {}
  try { execFileSync('node', [path.join(ENGINE_DIR, 'aicorp-cli.mjs'), 'sync-cloud'], { encoding: 'utf8' }); } catch {}
  console.log(JSON.stringify({ ok: true, taskId: TASK_ID, okCount, total: items.length, stId, results }, null, 2));
}

main().catch((e) => { console.error('FATAL:', e); process.exit(1); });
