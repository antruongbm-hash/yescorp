# CÔNG CỤ LOCAL TIẾT KIỆM TOKEN (`aicorp-cli.mjs` + `AI-CORP-LOCAL-APP.cmd`)

> **Mục tiêu:** Đóng gói mọi thao tác lặp đi lặp lại trong AI CORP thành ứng dụng / CLI chạy thẳng trên Node.js (`>=22`, **0 thư viện ngoài**), giảm 80–95% lượng token input/output của Gemini.

## 1. Khởi động nhanh bằng 1 click (0 tốn token AI)
- Chạy file: `C:\Users\andyv\AI-CORP\AI-CORP-LOCAL-APP.cmd`
- Tự mở **AI CORP Local App** (`http://127.0.0.1:8190`) + **Bot Telegram Thư Ký Oh Yes** (`@bedepsayyes_bot`).
- Trên giao diện localhost có sẵn 3 nút chạy không tốn token AI: `Pull Drive`, `Manifest`, `Rebuild`. *(Khi lên Cloudflare `.workers.dev`, các nút này tự ẩn để giữ nguyên chế độ Read-Only.)*

## 2. Bộ lệnh 1 dòng trong `C:\Users\andyv\AI-CORP\AI-CORP-Ver1-Clean`
| Lệnh | Chức năng | Đầu ra cho Gemini (siêu gọn) |
|---|---|---|
| `npm run digest` | Đọc gộp Heartbeat + Task Status + 12 dòng cuối `BAN-TIN.md` | ~15 dòng gọn (thay vì đọc 40 KB) |
| `npm run pull` | Kéo `BAN-TIN`, `DAILY-ORDER-LATEST`, `bus/viec`, `bus/status`, `bus/heartbeat` từ Drive | `PULL_OK [...]` (1 dòng) |
| `node engine/aicorp-cli.mjs ack <id>` | Tạo file `ACKED` vào `bus/viec/status/` & đẩy thẳng lên Drive | `OK <file> \| Uploaded...` (1 dòng) |
| `node engine/aicorp-cli.mjs status <id> <STATE> [note]` | Cập nhật `DOING/DELIVERED/BLOCKED/DONE` & đẩy Drive | 1 dòng |
| `npm run manifest` | Xuất `MANIFEST.json` + `MANIFEST-LATEST.md` & sync Drive | JSON ngắn gọn |
| `npm run board` | Build lại `AI-CORP-Board/index.html` | 1 dòng `BUILT_BOARD_OK` |
| `node engine/caption-qc.mjs <file>` | Lọc ký tự tàng hình, AI Slop Việt/Anh, khung 125 ký tự | Báo cáo QC ngắn |
