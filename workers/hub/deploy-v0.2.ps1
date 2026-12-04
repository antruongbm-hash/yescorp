# Deploy aicorp-hub v0.2.2 (định danh token, order Muse, assignee, ceo_digest, báo khẩn, daily_stats).
# Chạy: powershell -ExecutionPolicy Bypass -File deploy-v0.2.ps1
# Không in, không ghi secret. Dừng ngay khi có bước lỗi.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$wr = 'npx'
function Step($msg) { Write-Host "`n=== $msg ===" -ForegroundColor Cyan }

Step '1/7 Kiểm đăng nhập Cloudflare'
& $wr wrangler whoami
if ($LASTEXITCODE -ne 0) { throw 'Chưa đăng nhập: chạy npx wrangler login rồi chạy lại.' }

Step '2/7 Đối chiếu D1 aicorp-hub với wrangler.jsonc'
$info = (& $wr wrangler d1 info aicorp-hub --json) | Out-String | ConvertFrom-Json
$liveId = $info.uuid
$cfg = Get-Content wrangler.jsonc -Raw
if ($cfg -notmatch [regex]::Escape($liveId)) {
  Write-Host "D1 thật: $liveId — wrangler.jsonc đang ghi ID khác. Sửa sang ID thật." -ForegroundColor Yellow
  $cfg = $cfg -replace '"database_id":\s*"[0-9a-f-]+"', ('"database_id": "' + $liveId + '"')
  Set-Content wrangler.jsonc $cfg -Encoding UTF8
}
Write-Host "D1 aicorp-hub = $liveId"

Step '3/7 Cài thư viện + chạy test + typecheck'
npm ci --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm ci lỗi' }
npm test
if ($LASTEXITCODE -ne 0) { throw 'Test lỗi, KHÔNG deploy.' }
npx tsc -p tsconfig.json
if ($LASTEXITCODE -ne 0) { throw 'Typecheck lỗi, KHÔNG deploy.' }

Step '4/7 Sao lưu D1 trước khi đổi'
$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
New-Item -ItemType Directory -Force -Path backup | Out-Null
& $wr wrangler d1 export aicorp-hub --remote --output "backup/aicorp-hub-$stamp.sql"
if ($LASTEXITCODE -ne 0) { throw 'Sao lưu D1 lỗi, KHÔNG deploy.' }

Step '5/7 Migration 0002 → 0004 (idempotent, chạy lại không hỏng)'
foreach ($f in @('migrations/0002_identity_digest.sql', 'migrations/0003_quota_routing.sql', 'migrations/0004_tg_review.sql')) {
  & $wr wrangler d1 execute aicorp-hub --remote --file=$f -y
  if ($LASTEXITCODE -ne 0) { throw "Migration $f lỗi, KHÔNG deploy." }
}

Step '6/7 Deploy Worker (giữ nguyên secret và webhook bot)'
& $wr wrangler deploy
if ($LASTEXITCODE -ne 0) { throw 'wrangler deploy lỗi.' }

Step '7/7 Kiểm sức khỏe'
Start-Sleep -Seconds 5
$h = Invoke-RestMethod 'https://aicorp-hub.andybrandysuno.workers.dev/health'
Write-Host ("health: ok={0} version={1}" -f $h.ok, $h.version)
if ($h.version -ne '0.2.2') { Write-Host 'Cảnh báo: version chưa phải 0.2.2' -ForegroundColor Yellow }
Write-Host "`nXONG. Việc còn lại (một lần): cấp token riêng cho Antigravity, xem DEPLOY-V0.2.md mục 3." -ForegroundColor Green
