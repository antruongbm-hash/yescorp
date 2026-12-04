import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const APP_CONFIG_PATH = path.join(
  os.homedir(),
  'OneDrive',
  'Máy tính',
  'APP',
  'APP TẠO ẢNH',
  'output',
  'AI KOL PHOTO CREATOR  v1.2 - Copy - Copy',
  'global_config.json'
);
const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const AICORP_CONFIG_PATH = path.join(HQ_ROOT, '00-So-tong', 'aicorp-config.json');
const OUTBOX_BASE = path.join(HQ_ROOT, 'Phong-AURA-Studio', 'OUTBOX', 'kol-photos');
const CHAR_SHEET_DIR = path.join(HQ_ROOT, 'Phong-AURA-Studio', 'OUTBOX', 'character-sheets');
const PROFILES_10_PATH = path.join(HQ_ROOT, 'Phong-PULSE', 'kol-profiles-10.json');

// Presets chuẩn trích trực tiếp từ AI KOL PHOTO CREATOR v1.2 - Copy - Copy.py
const BODY_ULTRA_SEXY_BIG_BREAST =
  'perfect hourglass figure, slender waist, chest size is huge and medically unmistakable, exceeding standard cup sizes, large natural breasts, D-cup or E-cup size, wide curvy hips, firm and toned glutes, large round bottom built from heavy squats, athletic lower body, thick thighs, wearing a tight form-fitting outfit, realistic anatomical proportions';
const FACE_YOUTHFUL_CONSISTENT =
  '[Image 1] EXACTLY identical facial features, eyes, nose, jawline and proportions to the woman in [Image 1] (and [Image 2] if provided), radiant youthful 20-year-old face (NEVER aged or 30+), fresh dewy Korean beauty makeup (translucent glass skin, soft peach blush, natural glossy tinted lips), bright joyful cheerful expressive eyes, naturally proportioned slender graceful hands with full-length anatomically accurate fingers (NEVER short, stubby or merged fingers), frontal or 3/4 face clearly visible to camera (NEVER 100% side profile), full head and hair cleanly framed with comfortable headroom above the top of head (NEVER cropped head or forehead), NO baked-in text or watermark';

const KOL_FACE_SIGNATURES = {
  tramanh: 'strictly matching [Image 1] (tramanh-master-v3): round soft Vietnamese face, fair glowing skin with light natural freckles, natural youthful warmth',
  khavy: 'strictly matching 100% exact face of [Image 1] (khavy-sheet close-up): radiant smooth-skinned Vietnamese woman with clear spotless skin and ZERO moles or beauty marks anywhere on face, chin or lips, soft silky flowing dark hair (NEVER greasy/wet-clumped hair)',
  khanhlinh: 'strictly matching 100% exact face in panels 1-3 of [Image 1] (khanhlinh-sheet): gentle warm 25yo Da Lat Vietnamese woman wearing a delicate white frangipani flower hair clip (kẹp hoa sứ trắng) tucked behind her right ear',
};
const POSING_SEXY_SCURVE =
  'glamour S-curve posing, subtle hip tilt accentuating hourglass silhouette, three-quarter body angle showing slender waist, fuller bust and toned curves, confident alluring eye contact, natural candid movement';
const REAL_ENV_LOCK =
  'EXACTLY ONE SINGLE WOMAN ONLY, solo subject, no duplicate person, no twin, no split screen, shot on real iPhone camera in authentic lived-in Vietnamese everyday environment, real-world background details and natural ambient lighting, NO CGI, NO 3D render, NO artificial backdrop';

// Bộ preset Camera, Góc máy, Ánh sáng, Phong cách & Biểu cảm trích trực tiếp từ AI KOL PHOTO CREATOR v1.2 - Copy - Copy.py
const STUDIO_PRESETS = {
  shots: {
    'medium-closeup': 'medium close-up shot, framed from chest up, standard portrait framing, balanced subject and background, conversational distance',
    'medium': 'medium shot, mid-shot, framed from waist up, showing upper body and some background environment, relaxed framing',
    'cowboy': 'cowboy shot, american shot, framed from mid-thigh up, showing body posture and hand placement, mid-distance framing',
    'full-body': 'full body shot, complete figure in frame, showing from head to toe, subject interacting with the environment, full standing posture',
    'closeup': 'close-up shot, framed from shoulders up, tight focus on the subject, clear background separation, shallow depth of field, intimate framing',
  },
  angles: {
    'eye-level': 'eye level shot, neutral camera angle, looking directly at the subject straight on, natural and realistic perspective',
    'low-angle': 'low angle shot, looking up at the subject, camera placed below eye level, confident and flattering perspective',
    'high-angle': 'high angle shot, looking slightly down at the subject, camera placed above eye level, natural lifestyle framing',
    'ots': 'over the shoulder shot, OTS, looking past shoulder toward subject, conversational framing, foreground blur',
    'pov': 'POV shot, first-person perspective, immersive candid view, subjective camera angle',
  },
  lighting: {
    'clamshell': 'clamshell lighting, bright glowing face, dual soft front lighting, illuminated under-eyes and chin, no harsh shadows, flawless beauty lighting',
    'butterfly': 'butterfly lighting, top-down soft frontal lighting, glowing cheekbones, high-end beauty portrait lighting',
    'loop-rim': 'loop lighting on the face, strong soft rim light on hair and shoulders, subject separated from background, glowing edges',
    'soft-rembrandt': 'rembrandt lighting, soft diffused light, subtle triangle of light on shadow cheek, gentle smooth shadow transitions',
    'golden-hour': 'golden hour photography, warm sunset sunlight, glowing highlights, soft long directional shadows, natural golden glow without yellow skin cast',
    'light-airy': 'light and airy aesthetic, bright soft contrast, clean pastel tones, natural daylight, elegant look',
  },
  cameras: {
    'iphone-portrait': 'shot on iPhone 15 Pro Max, telephoto portrait mode, natural skin texture, crisp modern social media aesthetic, clean digital look',
    'iphone-wide': 'shot on iPhone 15 Pro Max, Apple ProRAW, 24mm natural candid lens, authentic influencer lifestyle style, sharp and punchy',
    'canon-r5': 'shot on Canon EOS R5, RF 85mm f/1.2L USM lens, Canon color science, warm flattering skin tones, creamy background blur',
    'fuji-astia': 'shot on Fujifilm X-Pro3, XF 56mm f/1.2 lens, Astia soft film simulation, smooth contrast, pastel skin tones, bright and airy',
    'fuji-chrome': 'shot on Fujifilm X100V, 23mm f/2 lens, Classic Chrome film simulation, natural street documentary style, authentic everyday aesthetic',
    'sony-a7rv': 'shot on Sony A7R V, Sony FE 50mm f/1.2 GM, ultra-sharp full frame photography, modern tones, high micro-contrast',
  },
  poses: {
    's-curve': 's-curve body pose, accentuating hourglass curves, subtle hip tilt',
    'casual-walk': 'casual candid walk, lifestyle photography pose, relaxed natural stride',
    'daily-life': 'daily life candid pose, natural and approachable, relaxed posture',
    'workout': 'fitness workout pose, active training stance, athletic form',
    'old-money': 'old money elegant pose, sipping tea or reading, refined posture',
    'nature-touch': 'romantic nature touch pose, interacting with sunlight or flowers',
  },
  expressions: {
    'gentle-smile': 'gentle soft smile, elegant and refined',
    'radiant': 'radiant cheerful smile, showing teeth, warm happy energy',
    'smize': 'smize expression, smiling with the eyes, warm confident gaze',
    'poised': 'poised expression, calm, collected, elegant',
    'peaceful': 'peaceful expression, relaxed serene mood, enjoying the moment',
  },
};

function pickVarietyConfig(kolId) {
  const keys = (obj) => Object.keys(obj);
  const pick = (obj) => {
    const k = keys(obj);
    return k[Math.floor(Math.random() * k.length)];
  };
  const kolPoseDefaults = {
    tramanh: ['workout', 's-curve', 'casual-walk'],
    khavy: ['s-curve', 'workout', 'daily-life'],
    khanhlinh: ['nature-touch', 'daily-life', 'old-money'],
    minhthu: ['old-money', 'casual-walk', 's-curve'],
    tuanh: ['daily-life', 'casual-walk', 's-curve'],
  };
  const posePool = kolPoseDefaults[kolId] || keys(STUDIO_PRESETS.poses);
  const safeAngles = ['eye-level', 'low-angle', 'high-angle'];
  return {
    shot: pick(['medium-closeup', 'medium', 'cowboy']),
    angle: safeAngles[Math.floor(Math.random() * safeAngles.length)],
    lighting: pick(STUDIO_PRESETS.lighting),
    camera: pick(STUDIO_PRESETS.cameras),
    pose: posePool[Math.floor(Math.random() * posePool.length)],
    expression: pick(STUDIO_PRESETS.expressions),
  };
}

const KOL_PRESETS = {
  tramanh: {
    name: 'Trâm Anh',
    dept: 'PULSE',
    status: 'ACTIVE_TEST',
    style: 'realistic candid iPhone 9:16 photo, Vietnamese fitness AI KOL in Hanoi, natural lighting, no yellow tint, no vignette',
  },
  don: {
    name: 'DON',
    dept: 'PULSE',
    status: 'ACTIVE_TEST',
    style: 'realistic candid iPhone 9:16 photo, Vietnamese AI singer MV aesthetic, crisp natural colors, no yellow tint, no vignette',
  },
  cot: {
    name: 'Cốt',
    dept: 'PULSE',
    status: 'ACTIVE_TEST',
    style: 'realistic candid iPhone 9:16 photo, sleek black cat companion of DON, natural indoor lighting, no yellow tint',
  },
  lumi: {
    name: 'LUMI',
    dept: 'AURA Studio',
    status: 'ACTIVE_TEST',
    style: 'realistic candid iPhone 9:16 photo, Vietnamese female lead in DON MV universe, natural skin texture, no yellow tint',
  },
  khavy: {
    name: 'Khả Vy',
    dept: 'PULSE',
    status: 'BACKLOG',
    style: 'realistic candid iPhone 9:16 photo, Vietnamese dance & beauty AI KOL in Saigon, natural light',
  },
  khanhlinh: {
    name: 'Khánh Linh',
    dept: 'PULSE',
    status: 'BACKLOG',
    style: 'realistic candid iPhone 9:16 photo, Vietnamese healing poetry AI KOL in Da Lat, soft natural morning light',
  },
  giahan: {
    name: 'Gia Hân',
    dept: 'PULSE',
    status: 'BACKLOG',
    style: 'realistic candid iPhone 9:16 photo, Vietnamese cosplay & gaming AI KOL in Saigon, crisp natural lighting',
  },
};

function getMergedPresets() {
  const merged = { ...KOL_PRESETS };
  if (fs.existsSync(PROFILES_10_PATH)) {
    const p10 = readJson(PROFILES_10_PATH);
    for (const k of p10.kols || []) {
      merged[k.id] = {
        name: k.name,
        dept: 'PULSE',
        status: k.qualityGateStatus || 'READY',
        style: k.auraStyle || 'realistic candid iPhone 9:16 photo, natural light, no yellow tint',
      };
    }
  }
  return merged;
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

function getSnapgenKeys() {
  if (!fs.existsSync(APP_CONFIG_PATH)) {
    throw new Error(`Không tìm thấy global_config.json tại: ${APP_CONFIG_PATH}`);
  }
  const cfg = readJson(APP_CONFIG_PATH);
  return String(cfg.snapgen || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function maskKey(k) {
  return k.length <= 12 ? '***' : `${k.slice(0, 10)}...${k.slice(-4)}`;
}

async function fetchRetry(url, options = {}, retries = 3) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      return await fetch(url, options);
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
  throw lastErr;
}

async function checkCredits() {
  const keys = getSnapgenKeys();
  const results = [];
  for (const key of keys) {
    try {
      const res = await fetchRetry('https://api.snapgen.ai/uapi/v1/account', {
        headers: { Accept: 'application/json', 'x-api-key': key },
      });
      if (!res.ok) {
        results.push({ key: maskKey(key), ok: false, status: res.status, credit: 0 });
        continue;
      }
      const data = await res.json();
      const credit = data?.user_credit?.available_credit ?? 0;
      results.push({ key: maskKey(key), ok: true, credit, rawKey: key });
    } catch (err) {
      results.push({ key: maskKey(key), ok: false, error: err.message, credit: 0 });
    }
  }
  return results;
}

function listKols() {
  const cfg = fs.existsSync(AICORP_CONFIG_PATH) ? readJson(AICORP_CONFIG_PATH) : { depts: [] };
  const staffIds = new Set();
  for (const d of cfg.depts || []) {
    for (const s of d.staff || []) staffIds.add(s.id);
  }
  return Object.entries(KOL_PRESETS).map(([id, info]) => ({
    id,
    inTiêuĐệConfig: staffIds.has(id),
    ...info,
  }));
}

async function generateKolPhoto({
  kolId,
  prompt,
  refPath,
  extraRefs = [],
  ratio = '9:16',
  res = '2K',
  model = 'nano-banana-pro',
  isCharSheet = false,
  shot = '',
  angle = '',
  lighting = '',
  camera = '',
  pose = '',
  expression = '',
  autoVariety = true,
}) {
  const presets = getMergedPresets();
  const preset = presets[kolId];
  if (!preset) throw new Error(`KOL không hợp lệ: ${kolId}. Hợp lệ: ${Object.keys(presets).join(', ')}`);

  const accounts = await checkCredits();
  const activeList = accounts.filter((a) => a.ok && a.credit > 0).sort((a, b) => b.credit - a.credit);
  if (activeList.length === 0) throw new Error('Không có Snapgen API key nào còn credit khả dụng.');
  const active = activeList[Math.floor(Math.random() * Math.min(2, activeList.length))];

  const sheetPath = path.join(CHAR_SHEET_DIR, `${kolId}-sheet.jpg`);
  const v = autoVariety ? pickVarietyConfig(kolId) : {};
  const camParts = [
    STUDIO_PRESETS.shots[shot || v.shot],
    STUDIO_PRESETS.angles[angle || v.angle],
    STUDIO_PRESETS.lighting[lighting || v.lighting],
    STUDIO_PRESETS.cameras[camera || v.camera],
    STUDIO_PRESETS.poses[pose || v.pose],
    STUDIO_PRESETS.expressions[expression || v.expression],
  ].filter(Boolean).join(', ');

  const sig = KOL_FACE_SIGNATURES[kolId] || '';
  const fullPrompt = isCharSheet
    ? `(masterpiece, best quality, highres:1.2), ultrarealistic, 8k resolution, raw photo, realistic skin texture, detailed pores, sub-surface scattering, sharp eyes, (${FACE_YOUTHFUL_CONSISTENT}:1.5), (${BODY_ULTRA_SEXY_BIG_BREAST}:1.3), (multiple views, character design sheet, 2x2 grid, 4 equal panels:1.4), pure white background, Panel 1: close-up portrait slight gentle smile, Panel 2: close-up portrait bright warm smile showing teeth, Panel 3: three-quarter side profile portrait, Panel 4: full body standing pose in tight form-fitting athletic sportswear. ${sig}. ${preset.style}`
    : `${FACE_YOUTHFUL_CONSISTENT}, ${sig}, ${BODY_ULTRA_SEXY_BIG_BREAST}, ${POSING_SEXY_SCURVE}, ${REAL_ENV_LOCK}. ${camParts}. ${preset.style}. ${prompt}`;

  const apiRatio = ratio === '4:5' ? '3:4' : ratio;
  const form = new FormData();
  form.append('prompt', fullPrompt);
  form.append('model', model);
  form.append('aspect_ratio', apiRatio);
  form.append('resolution', res);

  const refs = [];
  if (refPath) {
    const faceCrop = extractPrimaryFaceCropIfSheet(refPath);
    if (faceCrop && faceCrop !== refPath) refs.push(faceCrop);
    refs.push(compressRefIfLarge(refPath));
  } else if (!isCharSheet && fs.existsSync(sheetPath)) {
    const faceCrop = extractPrimaryFaceCropIfSheet(sheetPath);
    if (faceCrop && faceCrop !== sheetPath) refs.push(faceCrop);
    refs.push(compressRefIfLarge(sheetPath));
  }
  for (const er of extraRefs) {
    const c = compressRefIfLarge(er);
    if (c && !refs.includes(c)) refs.push(c);
  }

  const refTags = refs.map((_, idx) => `[Image ${idx + 1}]`).join(' ');
  form.set('prompt', `${refTags} ${fullPrompt}`);

  for (let i = 0; i < refs.length; i++) {
    const rp = refs[i];
    if (!fs.existsSync(rp)) throw new Error(`Không thấy ảnh tham chiếu: ${rp}`);
    const buf = fs.readFileSync(rp);
    const ext = path.extname(rp).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
    form.append('files', new Blob([buf], { type: ext }), `image_${i + 1}${ext === 'image/png' ? '.png' : '.jpg'}`);
  }

  const startRes = await fetchRetry('https://api.snapgen.ai/uapi/v1/generate_image', {
    method: 'POST',
    headers: { 'x-api-key': active.rawKey },
    body: form,
  });
  const startJson = await startRes.json();
  const uuid = startJson?.uuid;
  if (!uuid) throw new Error(`Snapgen lỗi (${startRes.status}): ${JSON.stringify(startJson)}`);

  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    let poll;
    try {
      poll = await fetchRetry(`https://api.snapgen.ai/uapi/v1/history/${uuid}`, {
        headers: { 'x-api-key': active.rawKey },
      }, 2);
    } catch { continue; }
    if (!poll.ok) continue;
    const data = await poll.json();
    if (data.status === 2) {
      let url = data.generate_result;
      if (!url && Array.isArray(data.generated_image)) {
        for (const img of data.generated_image) {
          url = img.image_url || img.file_download_url || img.image_uri;
          if (url) break;
        }
      }
      if (!url) throw new Error('Snapgen status=2 nhưng không thấy URL ảnh.');
      const imgRes = await fetchRetry(url);
      const arr = Buffer.from(await imgRes.arrayBuffer());
      const outDir = isCharSheet ? CHAR_SHEET_DIR : path.join(OUTBOX_BASE, kolId);
      fs.mkdirSync(outDir, { recursive: true });
      const outFile = isCharSheet
        ? path.join(outDir, `${kolId}-sheet.jpg`)
        : path.join(outDir, `${kolId}-${Date.now()}.jpg`);
      fs.writeFileSync(outFile, arr);
      return { ok: true, kolId, uuid, outFile, url, isCharSheet };
    }
    if (data.status === 3) {
      throw new Error(`Snapgen thất bại: ${data.error_message || 'status 3'}`);
    }
  }
  throw new Error(`Timeout chờ kết quả Snapgen (uuid=${uuid}, key=${active.key})`);
}

function extractPrimaryFaceCropIfSheet(rp) {
  if (!rp || !fs.existsSync(rp)) return rp;
  try {
    const cacheDir = path.join(HQ_ROOT, 'Phong-AURA-Studio', 'ref-cache');
    fs.mkdirSync(cacheDir, { recursive: true });
    const stat = fs.statSync(rp);
    const safeBase = path.basename(rp).replace(/[^a-zA-Z0-9._-]/g, '_');
    const cropOut = path.join(cacheDir, `${safeBase}.${stat.size}.facepanel12.jpg`);
    if (fs.existsSync(cropOut)) return cropOut;

    const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${rp.replace(/'/g, "''")}')
$ratio = $src.Width / [double]$src.Height
if ($ratio -lt 1.45) { $src.Dispose(); Write-Output "NOT_WIDE_SHEET"; exit 0 }
# 2x2 / Panel 1+2 character sheet layout: crop top-left 50% width x 52% height (pure sharp close-up face panels)
$cw = [int]([Math]::Round($src.Width * 0.49))
$ch = [int]([Math]::Round($src.Height * 0.52))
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
Write-Output "CROPPED_OK"
`;
    const encoded = Buffer.from(ps, 'utf16le').toString('base64');
    const out = execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', encoded], { encoding: 'utf8' }).trim();
    return out.includes('CROPPED_OK') && fs.existsSync(cropOut) ? cropOut : rp;
  } catch {
    return rp;
  }
}

function compressRefIfLarge(rp) {
  if (!rp || !fs.existsSync(rp)) return rp;
  const stat = fs.statSync(rp);
  // Match desktop Python app (max 19.5 MB): send untouched original file if <= 18 MB!
  if (stat.size <= 18 * 1024 * 1024 && /\.jpe?g$/i.test(rp)) return rp;
  const cacheDir = path.join(HQ_ROOT, 'Phong-AURA-Studio', 'ref-cache');
  fs.mkdirSync(cacheDir, { recursive: true });
  const safeBase = path.basename(rp).replace(/[^a-zA-Z0-9._-]/g, '_');
  const outPath = path.join(cacheDir, `${safeBase}.${stat.size}.hq3840.jpg`);
  if (fs.existsSync(outPath)) return outPath;

  const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${rp.replace(/'/g, "''")}')
$maxDim = 3840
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
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 94L)
$bmp.Save('${outPath.replace(/'/g, "''")}', $codec, $ep)
$bmp.Dispose()
`;
  const encoded = Buffer.from(ps, 'utf16le').toString('base64');
  execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', encoded], { encoding: 'utf8' });
  return fs.existsSync(outPath) ? outPath : rp;
}

function resolveRefInput(val) {
  if (!val) return '';
  if (val.startsWith('drive:')) {
    const driveId = val.slice(6).trim();
    const cacheDir = path.join(HQ_ROOT, 'Phong-AURA-Studio', 'ref-cache');
    fs.mkdirSync(cacheDir, { recursive: true });
    const cached = path.join(cacheDir, `${driveId}.jpg`);
    if (!fs.existsSync(cached)) {
      const env = { ...process.env };
      execFileSync('gdrive', ['readonly', 'download', driveId, '--out', cached], {
        shell: process.platform === 'win32',
        env,
      });
      if (!fs.existsSync(cached)) throw new Error(`Không tải được ref Drive ID: ${driveId}`);
    }
    return cached;
  }
  return val;
}

const args = process.argv.slice(2);
const cmd = args[0] || 'check';

if (cmd === 'check') {
  const accounts = await checkCredits();
  const total = accounts.reduce((s, a) => s + (a.credit || 0), 0);
  console.log(JSON.stringify({
    provider: 'snapgen.ai',
    appConfig: APP_CONFIG_PATH,
    keysCount: accounts.length,
    totalCredit: total,
    accounts: accounts.map(({ rawKey, ...rest }) => rest),
  }, null, 2));
} else if (cmd === 'list-kols') {
  console.log(JSON.stringify(listKols(), null, 2));
} else if (cmd === 'character-sheet') {
  const getArg = (flag, def = '') => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : def;
  };
  const kolId = getArg('--kol', 'tramanh');
  const p10 = fs.existsSync(PROFILES_10_PATH) ? readJson(PROFILES_10_PATH) : { kols: [] };
  const found = (p10.kols || []).find((k) => k.id === kolId);
  const refPath = getArg('--ref', found ? found.refImage : '');
  const res = await generateKolPhoto({
    kolId,
    prompt: 'character sheet',
    refPath,
    ratio: '16:9',
    res: '4K',
    model: getArg('--model', 'nano-banana-pro'),
    isCharSheet: true,
  });
  console.log(JSON.stringify(res, null, 2));
} else if (cmd === 'generate') {
  const getArg = (flag, def = '') => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : def;
  };
  const kolId = getArg('--kol', 'tramanh');
  const prompt = getArg('--prompt');
  if (!prompt) throw new Error('Thiếu --prompt "..."');
  let refPath = resolveRefInput(getArg('--ref', ''));
  const refDriveId = getArg('--ref-drive', '');
  if (refDriveId) refPath = resolveRefInput(`drive:${refDriveId}`);
  const extraRefs = [
    resolveRefInput(getArg('--ref-outfit', '')),
    resolveRefInput(getArg('--ref-bg', '')),
    resolveRefInput(getArg('--ref-pose', '')),
    resolveRefInput(getArg('--ref-win', '')),
  ].filter(Boolean);
  const res = await generateKolPhoto({
    kolId,
    prompt,
    refPath,
    extraRefs,
    ratio: getArg('--ratio', '9:16'),
    res: getArg('--res', '4K'),
    model: getArg('--model', 'nano-banana-pro'),
    shot: getArg('--shot', ''),
    angle: getArg('--angle', ''),
    lighting: getArg('--lighting', ''),
    camera: getArg('--camera', ''),
    pose: getArg('--pose', ''),
    expression: getArg('--expression', ''),
    autoVariety: !args.includes('--no-variety'),
  });
  console.log(JSON.stringify(res, null, 2));
} else {
  console.log('Usage: node engine/snapgen-kol.mjs [check | list-kols | generate --kol tramanh --prompt "..."]');
}
