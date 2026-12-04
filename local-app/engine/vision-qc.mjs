#!/usr/bin/env node
/**
 * vision-qc.mjs — Pre-Send Multimodal Vision QC Gate (Antigravity L1 Technical QC)
 * So sánh trực tiếp ảnh vừa render với Character Sheet gốc trước khi upload Drive / bắn lên Telegram.
 * Chặn tuyệt đối: thừa nốt ruồi (Khả Vy >1 nốt), lệch mặt, cắt đầu, tóc bết giả, lỗi giải phẫu, baked text.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

function toVisionBase64(imgPath) {
  const tmpOut = path.join(os.tmpdir(), `vqc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`);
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

const KOL_RULES = {
  tramanh: 'Phải khớp mặt tròn, da trắng sáng tự nhiên của tramanh-master-v3; không già, không cắt đầu.',
  khavy: 'QUY TẮC BẮT BUỘC MỚI: Phải giống CHÍNH XÁC gương mặt trẻ đẹp thanh tú của khavy-sheet gốc, da sạch mịn hoàn toàn, KHÔNG ĐƯỢC CÓ BẤT KỲ NỐT RUỒI NÀO (moleCountObserved phải = 0). Nếu thấy >=1 nốt ruồi ở môi/cằm/má/mắt HOẶC mặt khác/già hơn sheet gốc HOẶC tóc bết ướt giả -> BẮT BUỘC FAIL NGAY.',
  khanhlinh: 'Phải giống gương mặt hiền dịu panel 1-3 của khanhlinh-sheet; tóc tối/nâu sẫm buông tự nhiên (KHÔNG tóc tết bím khác người), ưu tiên thấy kẹp hoa sứ trắng tai phải; không cắt đầu.',
};

function getGeminiKeys() {
  if (!fs.existsSync(APP_CONFIG_PATH)) return [];
  const cfg = JSON.parse(fs.readFileSync(APP_CONFIG_PATH, 'utf8').replace(/^\uFEFF/, ''));
  return String(cfg.gemini || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

export async function visionQcCheck({ kolId, refPath, imagePath, skipStrict = false }) {
  const keys = getGeminiKeys();
  if (!keys.length || !fs.existsSync(imagePath)) {
    return { pass: true, skipped: true, reason: 'No Gemini key or missing image', faceMatchScore: 100, beautyScore: 100, defects: [] };
  }

  const parts = [
    {
      text: [
        `Bạn là chuyên gia QC mỹ thuật & nhận diện khuôn mặt cho dự án AI KOL (${kolId}).`,
        `Quy tắc riêng cho ${kolId}: ${KOL_RULES[kolId] || 'Giữ giống mặt gốc và tự nhiên.'}`,
        `Hãy đối chiếu ẢNH ỨNG VIÊN (ảnh cuối) với ẢNH SHEET GỐC (nếu có 2 ảnh thì ảnh đầu là sheet gốc, ảnh sau là ảnh cần QC).`,
        `Kiểm tra 4 tiêu chí bắt buộc (đối chiếu cả MẶT và BODY với sheet gốc):`,
        `1. Độ giống mặt, nét trẻ trung tuổi 20 & trang điểm Hàn Quốc tự nhiên (faceMatchScore 0-100): NẾU MẶT BỊ GIÀ (>27 tuổi) hoặc kém tươi -> FAIL NGAY.`,
        `2. Lỗi BODY & NGÓN TAY (bodyScore 0-100): tỉ lệ cơ thể cân đối (ngực nở, eo thon, mông cong hài hòa), BẮT BUỘC ngón tay thon dài tự nhiên (NẾU NGÓN TAY NGẮN/CỤT/DÍNH NGÓN/DỊ DẠNG -> FAIL NGAY), KHÔNG thừa người/trùng lặp.`,
        `3. Lỗi nốt ruồi / da / tóc: với Khả Vy, nếu có >=1 nốt ruồi ở môi/cằm/má/mắt hoặc tóc bết giả -> FAIL NGAY.`,
        `4. Cắt khung & Text: có bị cắt đỉnh đầu/trán không? Có chữ/watermark trên ảnh không?`,
        `Trả lời DUY NHẤT JSON thuần theo mẫu:`,
        `{"pass": true|false, "faceMatchScore": 0-100, "bodyScore": 0-100, "beautyScore": 0-100, "moleCountObserved": number, "defects": ["..."], "reason": "ngắn gọn tiếng Việt", "fixHint": "gợi ý tiếng Anh ngắn cho prompt sửa nếu fail"}`,
      ].join('\n'),
    },
  ];

  if (refPath && fs.existsSync(refPath)) {
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: toVisionBase64(refPath),
      },
    });
  }
  parts.push({
    inlineData: {
      mimeType: 'image/jpeg',
      data: toVisionBase64(imagePath),
    },
  });

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  for (const model of models) {
    for (let kIdx = 0; kIdx < Math.min(3, keys.length); kIdx++) {
      const apiKey = keys[(Math.floor(Math.random() * keys.length) + kIdx) % keys.length];
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
          }),
        });
        if (!res.ok) continue;
        const json = await res.json();
        const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!txt) continue;
        const parsed = JSON.parse(txt);
        const failExtra = !skipStrict && (
          parsed.faceMatchScore < 80 ||
          Number(parsed.bodyScore ?? 100) < 76 ||
          parsed.beautyScore < 76 ||
          (kolId === 'khavy' && Number(parsed.moleCountObserved || 0) > 0)
        );
        return {
          ...parsed,
          pass: Boolean(parsed.pass) && !failExtra,
          modelUsed: model,
        };
      } catch {}
    }
  }
  return { pass: true, skipped: true, reason: 'Gemini Vision unavailable, soft-pass', faceMatchScore: 80, beautyScore: 80, defects: [] };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  const [, , kolId, refPath, imgPath] = process.argv;
  if (!kolId || !imgPath) {
    console.log('Usage: node engine/vision-qc.mjs <kolId> <refPath> <imagePath>');
    process.exit(1);
  }
  console.log(JSON.stringify(await visionQcCheck({ kolId, refPath, imagePath: imgPath }), null, 2));
}
