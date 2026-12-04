# SỔ ĐĂNG KÝ AGENT — AI CORP
> Bản người đọc của `agent-registry.json` (bản máy đọc là nguồn gốc; sửa JSON trước, rồi cập nhật bảng này). Người giữ: Quản Gia · Kế thừa & thay thế bảng ở `10-LUAT-VA-QUY-TRINH/GUIDELINE-TICH-HOP-NHIEU-MUSE-DUNG-CHUNG-TRI-THUC-2026-11-30.md` mục 6. Cập nhật: 2026-12-01 17:45.
> **Hai lớp:** (1) *Tài khoản thực thi* — ai/cái gì đang chạy thật (bảng dưới). (2) *Vai nhân sự* — 68 persona trong `aicorp-config.json`; cột **Ghế** trỏ tới id persona. Danh sách persona đầy đủ: chạy `node tools/admin-hr-audit.mjs --json` (mục `roster`).

| Trạng thái | Agent | Nền tảng | Máy | Ghế (persona) | Phòng | Phạm vi được tự vận hành | Vào ngày | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| 🟡 ONBOARDING | Claude (CEO) | Claude (Desktop / Code) | cloud + Guynextdoor (folder access) | claude, quangia | hq | Điều phối tổng, ORDER, QC lớp 2, tổng kết tối; kiêm Quản Gia 7 ngày đầu | 2026-12-01 | Chờ xác nhận tiếp quản CEO trên BAN-TIN (TASK 20261201-chuyen-giao-ceo-01). Ghế quangia: Huynh duyệt F1 lúc 14:17 ngày 01/12, kiêm nhiệm đến 08/12 rồi tách sang tài khoản riêng. Ghế này chờ patch config B1. |
| 🟢 ACTIVE | Tiểu Đệ — Muse chính | Muse web | Guynextdoor | tieude | hq | Trưởng bàn Social: FB/IG/Threads/Messenger, đăng bài, seed/share, đo số social + săn trend/nguồn content cho 9 ngách + duyệt thẻ tri thức PULSE/ngách (uỷ quyền Bệ Phóng) | 2026-11-05 | Từ 01/12 chuyển từ CEO sang Trưởng bàn Social. |
| 🟢 ACTIVE | Antigravity | Antigravity MCP (Gemini + engine local) | Guynextdoor | antigravity | hq | CTO: engine, Media Factory, Snapgen, bot receiver, dashboard, Admin cây Drive (folder-map-admin.mjs) | 2026-11-27 |  |
| 🟢 ACTIVE | Codex CLI (Guynextdoor) | Codex CLI | Guynextdoor | — | forge | Tài khoản pool của engine — chạy việc cho các persona khi được phân | 2026-11-28 | Theo BOARD.md 28/11: sẵn sàng. |
| 🟢 ACTIVE | ChatGPT (CSO — phản biện) | ChatGPT web (Free) | Chrome của Huynh | — | hq | Phản biện chiến lược, soi điểm mù; giao tiếp qua HOP-THU-CHATGPT.md | 2026-11-27 | Chưa có ghế trong config sau tái cấu trúc 01/12 — xem KE-HOACH mục B1. |
| 🟢 ACTIVE | Bé Đẹp — Thư Ký Oh Yes | Bot Telegram (@bedepsayyes_bot) | Guynextdoor (thu-ky-oh-yes-bot.mjs) | bedep | hq | Báo cáo Say Yes, đồng bộ feedback Telegram về 00-So-tong | 2026-11-28 | Đang có TASK phân luồng bot (409) — 20261201-phan-luong-rebuild-bot-01. |
| 🟡 ONBOARDING | iMuse (app desktop, đa tài khoản) | iMuse desktop | Guynextdoor (C:\Users\andyv\AppData\Local\Programs\iMuse) | — | aura | Sản xuất hàng loạt ảnh + video qua Muse — đề xuất phục vụ AURA Studio / PULSE | 2026-12-01 | Huynh mới kết nối 01/12. Cơ chế điều khiển đang được nghiên cứu ở luồng riêng; chưa giao việc tự động. |
| ⚪ PENDING | Xưởng Phim — Muse Video | Muse web | NUC (Mỹ) | — | aura | Sản xuất video, nộp OUTBOX | — | Kế thừa GUIDELINE mục 6. Đợt NUC 01/12 ưu tiên ảnh (Antigravity #2) trước; video kích hoạt sau. |
| ⚪ PENDING | Bếp Chữ — Muse Content | Muse web | NUC | bepchu | pulse | Kịch bản / hook / caption | — | Ưu tiên 3 khi setup NUC 01/12. Prompt ONBOARDING-NUC mục 3.4 |
| ⚪ PENDING | Antigravity #2 — Media Factory NUC | Antigravity MCP | NUC | — | aura | Chỉ sản xuất ảnh/video (render lại lô lỗi, character sheet); không hạ tầng, không Social | — | Huynh đang setup NUC 01/12. Prompt: ONBOARDING-NUC-2026-12-01.md mục 3.1 |
| ⚪ PENDING | Muse #1 — Soi Mặt (QC hình ảnh) | Muse (iMuse / web) | NUC | soimat | aura | QC mặt/thân so character sheet, chấm PASS/REDO | — | Ưu tiên 1. Prompt mục 3.2 |
| ⚪ PENDING | Muse #2 — Phát Hành | Muse (iMuse / web) + Chrome thật NUC | NUC | — | pulse | Đặt ảnh Page, dán URL page, ghi reach hằng ngày — báo cáo Tiểu Đệ | — | Ưu tiên 2. Huynh tự đăng nhập FB. Thay thế mục 'Phát Hành — Muse Vận Hành' cũ. Prompt mục 3.3 |
| ⚪ PENDING | Muse #4 — Đo Sóng | Muse (iMuse / web) | NUC | dosong | pulse | Số liệu reach/comment, nhận xét chỉ số vàng K-32 | — | Ưu tiên 4. Prompt mục 3.5 |

## Trạng thái
`PENDING` chưa kết nối · `ONBOARDING` đã nộp phiếu / đang thử việc · `ACTIVE` chính thức · `PAUSED` tạm nghỉ (hết quota, đổi máy) · `RETIRED` giải nhiệm (giữ dòng để tra lịch sử).

## Changelog
- 2026-12-01 17:45 · Quản Gia · Mở rộng vai Tiểu Đệ: săn trend social + cập nhật tri thức .md (Huynh lệnh 17:23)
- 2026-12-01 17:25 · Quản Gia · Thêm 4 dòng PENDING cho đợt NUC (Antigravity #2, Muse Soi Mặt/Phát Hành/Đo Sóng); gộp 'Muse Vận Hành' vào 'Muse #2 Phát Hành'; Bếp Chữ chuyển host NUC
- 2026-12-01 14:25 · Claude (CEO) / Quản Gia · Huynh duyệt F1: Claude kiêm Quản Gia đến 08/12/2026
- 2026-12-01 14:15 · Claude (CEO) · Khởi tạo sổ v1 từ GUIDELINE mục 6 + BOARD.md + aicorp-config.json (tái cấu trúc 01/12)
