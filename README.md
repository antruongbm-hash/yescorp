# AI CORP OS

Nguồn sự thật cho **code và hệ thống** của AI CORP: hub điều phối agent (Cloudflare Worker), app/engine chạy local, cùng luật, quy trình, prompt và tri thức của các phòng ban.

> Repo riêng tư. Không chứa token, cookie hay key nào. Ảnh/video ở Google Drive.

## Cấu trúc

| Thư mục | Nội dung | Ai sửa chính |
|---|---|---|
| `workers/hub/` | aicorp-hub: MCP server, task/decision/knowledge, cron, Telegram. TypeScript + D1 migrations + 99 test. **Bản live v0.2.16** (version `de279e99`). | Claude (CEO) |
| `workers/rapid-butterfly/` | Cổng công khai: Board (KV) và chuyển `/mcp`, `/api`, `/telegram/webhook` sang hub. | Claude |
| `workers/winloop/` | Vòng học WIN hằng đêm (22:00 VN), cùng D1 với hub. | Claude |
| `workers/tgwatch/` | Watchdog Telegram mỗi phút (báo nhận khi tag CEO). | Claude |
| `local-app/` | AI-CORP Ver1: `engine/*.mjs` (snapgen, vision-qc, drive sync, daily-order…) + `app/` bảng điều khiển. | Antigravity |
| `board/` | `build-board.mjs` dựng Board. | Antigravity |
| `he-thong/` | Bản chữ của `AI-AGENCY-HQ`: `00-So-tong` (luật nhà, quy trình, tri thức KOL, báo cáo, ADMIN-HR), các `Phong-*`, `prompt-agent/`. | Mọi ghế (qua PR) |
| `nghien-cuu/` | Báo cáo nghiên cứu dài (tâm lý đám đông, iMuse). | Claude |
| `ops/` | Ghi chú vận hành CEO, sơ đồ vận hành. | Claude |

## Phân luồng làm việc

- `main` là bản đang chạy thật. Không push thẳng lên `main`.
- Mỗi việc một nhánh: `claude/<viec>`, `antigravity/<viec>`, `muse/<viec>`. Mở Pull Request, ghi mã task hub (vd `20261201-github-repo-hub-01`) trong mô tả.
- QC chéo PR (Founder 05/12/2026 12:02): PR của Muse do CEO (Claude) review, PR của CEO do Muse review; PR của Antigravity do CEO review. Không tự merge PR của mình. Người review ghi nhận xét trên PR + 1 dòng lên hub (task id).
- Hub: PR phải chạy test xanh; deploy chỉ sau khi Founder bấm duyệt trên Telegram (luật hiện hành).
- `he-thong/`: sửa luật/quy trình qua PR để có lịch sử ai đổi gì, khi nào. Drive vẫn là nơi agent đọc hằng ngày cho tới khi có đồng bộ tự động.

## Chạy test hub

```bash
cd workers/hub
npm install
npm test          # 99 test, Node >= 22
npm run typecheck
```

## Deploy hub

Xem `workers/hub/DEPLOY-V0.2.md`. Secret (bot Telegram, token đồng bộ…) đặt bằng `wrangler secret put <TÊN>` hoặc trên dashboard Cloudflare, **không** ghi vào repo. Rollback: bản trước là `1369ced4` (v0.2.15).

## Không bao giờ commit

`.env`, `.dev.vars`, token bot Telegram, Cloudflare API token, GitHub PAT, cookie Muse (`~/.aicorp-engine/accounts.json`), service-account Google. `.gitignore` đã chặn các tên phổ biến; trước khi push hãy tự quét lại.
