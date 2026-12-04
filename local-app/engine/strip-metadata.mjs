import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const targets = process.argv.slice(2);
if (targets.length === 0) {
  console.log('Usage: node engine/strip-metadata.mjs <file-or-directory> [...]');
  process.exit(1);
}

const files = [];
function collect(p) {
  if (!fs.existsSync(p)) return;
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    for (const entry of fs.readdirSync(p)) collect(path.join(p, entry));
  } else if (/\.(jpg|jpeg|png|webp)$/i.test(p)) {
    files.push(p);
  }
}
for (const t of targets) collect(t);

if (files.length === 0) {
  console.log(JSON.stringify({ ok: true, processed: 0, files: [] }));
  process.exit(0);
}

// Dùng System.Drawing trên Windows vẽ lại pixel thuần sang JPEG Quality 100 (giữ nguyên độ nét ảnh gốc & xóa 100% EXIF/XMP/PNG metadata)
const psScript = `
Add-Type -AssemblyName System.Drawing
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 100L)
$paths = @(${files.map((f) => `'${f.replace(/'/g, "''")}'`).join(',')})
$results = @()
foreach ($p in $paths) {
  $src = [System.Drawing.Image]::FromFile($p)
  $bmp = New-Object System.Drawing.Bitmap($src.Width, $src.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($src, 0, 0, $src.Width, $src.Height)
  $g.Dispose()
  $src.Dispose()
  $tmp = "$p.clean.jpg"
  $bmp.Save($tmp, $codec, $ep)
  $bmp.Dispose()
  Move-Item $tmp $p -Force
  $results += [PSCustomObject]@{ file = $p; bytes = (Get-Item $p).Length; format = 'JPEG_NO_META' }
}
$results | ConvertTo-Json -Compress
`;

const encoded = Buffer.from(psScript, 'utf16le').toString('base64');
const out = execFileSync('powershell.exe', ['-NoProfile', '-EncodedCommand', encoded], { encoding: 'utf8' });
const parsed = JSON.parse(out.trim());
const list = Array.isArray(parsed) ? parsed : [parsed];
console.log(JSON.stringify({ ok: true, processed: list.length, files: list }, null, 2));
