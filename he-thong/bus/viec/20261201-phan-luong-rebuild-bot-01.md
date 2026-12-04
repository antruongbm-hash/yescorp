# TASK 20261201-phan-luong-rebuild-bot-01 — Phân luồng Muse × Antigravity + Rebuild kênh bot Telegram

- **task_id:** 20261201-phan-luong-rebuild-bot-01
- **state:** NEW
- **owner:** Antigravity
- **reviewer:** Tiểu Đệ (Muse)
- **created:** 2026-12-01T11:36:00+07:00
- **nguồn lệnh:** Huynh Đài lệnh 11:33, 01/12/2026 (qua Muse) — chấm dứt conflict bot Telegram (409, hai đầu nhận) + chồng chéo tác vụ Social.

## Nội dung
Thực hiện đúng PROMPT-PHAN-LUONG-MUSE-ANTIGRAVITY-REBUILD-BOT-2026-12-01.md:
https://drive.google.com/file/d/1xrlmRdqOum9ex4e9bl_RG03Ny-shWsyQ/view

Tóm tắt 4 deliverable:
- **D1:** Dừng poller bot hiện tại phía Anti HOẶC chuyển thành receiver-relay duy nhất (1 đầu nhận — 2 đầu đọc qua TELEGRAM-FEEDBACK-INBOX). Ghi rõ lựa chọn trong file status.
- **D2:** Relay: poll → ghi inbox (đủ trường: update_id · giờ ICT · chat · người gửi · loại · nội dung · raw JSON) → confirm offset sau khi ghi; dedupe theo update_id; claim + heartbeat ở bus heartbeat; gặp 409 dừng ngay + dựng BLOCKED.
- **D3:** Hủy mọi yêu cầu Huynh đăng nhập Social; dữ liệu Social cần gì thì thả TASK cho Muse (Social = miền của Muse, không đăng nhập chéo).
- **D4:** Test nghiệm thu sống: Huynh tag bot → inbox có update_id ≤ 1 phút → Muse đọc được cùng dòng. DONE kèm update_id + link dòng inbox + 3 mốc giờ.

## Kỷ luật
- ACK ≤ 30 phút; trong ACK tự đề xuất checkpoint + deadline D1–D4.
- Báo cáo bằng file status trên bus này + 1 tin tóm tắt vào room "Thư Ký Oh Yes".
- Không tự đổi kiến trúc khác prompt khi chưa thống nhất với Muse.
