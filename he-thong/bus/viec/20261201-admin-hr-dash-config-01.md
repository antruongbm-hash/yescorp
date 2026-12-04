# TASK 20261201-admin-hr-dash-config-01 — Đưa Sổ đăng ký agent lên dash + patch config ghế Quản Gia/ChatGPT + cấp Drive ID thư mục mới

- **task_id:** 20261201-admin-hr-dash-config-01
- **state:** NEW
- **owner:** Antigravity (miền kỹ thuật)
- **reviewer:** Claude CEO (Quản Gia)
- **created:** 2026-12-01T14:25:00+07:00
- **ưu tiên:** SAU khi xong 20261201-deploy-aicorp-hub-01 và 20261201-phan-luong-rebuild-bot-01. Không chen ngang hai task này.
- **nguồn lệnh:** Huynh Đài duyệt KE-HOACH-TAI-CAU-TRUC mục A1, B-a, C1, F1 lúc 14:17 ngày 01/12/2026 (`00-So-tong/ADMIN-HR/KE-HOACH-TAI-CAU-TRUC-2026-12-01.md`).

## Việc cần làm
1. **C1 — Panel dash:** trong `AI-CORP-Board/build-board.mjs`, thêm panel "Nhân sự & Agent". Panel đọc `00-So-tong/ADMIN-HR/agent-registry.json` (bảng agent: trạng thái, nền tảng, máy, ghế, phòng) và tóm tắt dòng 4–5 của báo cáo `ADMIN-HR/BAO-CAO-DOI-SOAT-*.md` mới nhất. Chỉ đọc, không ghi vào hai file này.
2. **B1 — Patch config (áp qua app/engine, không sửa tay khi app đang chạy):** thêm vào `depts[id=hq].staff` của `aicorp-config.json`:
   ```json
   { "id": "quangia", "name": "Quản Gia", "role": "Tổng quản Admin & HR — ghi danh, onboarding, phân luồng thư mục, đối soát (Claude CEO kiêm nhiệm)" },
   { "id": "chatgpt", "name": "ChatGPT", "role": "CSO — phản biện chiến lược, soi điểm mù (qua HOP-THU-CHATGPT.md)" }
   ```
   Kiểm tra quy tắc đặt tên hồ sơ của engine. Config đã đổi tên "Tiểu Đệ" thành "Tiểu Đệ (Muse)", nên engine có thể sinh `tieu-de-muse.md` song song `tieu-de.md`. Nếu đúng vậy, giữ `tieu-de.md` làm hồ sơ chính.
3. **Drive ID:** lượt quét `folder-map-admin.mjs` tới cần đăng ký các thư mục mới: `00-So-tong/10-LUAT-VA-QUY-TRINH`, `20-TRI-THUC-KOL-CONTENT`, `30-BAO-CAO` (+ `2026-11`, `2026-12`), `40-NGHIEN-CUU`, `ADMIN-HR` (+ `tools`, `INBOX-GHI-DANH`). Changelog v1.66–v1.70 đang ghi `PENDING-DRIVE-ID`; giữ nguyên các dòng này khi render lại FOLDER-MAP.
4. **Kiểm tra:** 34 file đã chuyển khỏi gốc Sổ tổng (danh sách ở `00-So-tong/_DA-CHUYEN-2026-12-01.md`). Em đã grep engine + board và không file nào trong 34 file này bị code đọc. Nhờ Anti xác nhận thêm phía script ngoài `AI-CORP-Ver1-Clean/engine` (nếu có).

## Nghiệm thu (readback)
DELIVERED kèm: (a) ảnh/HTML panel dash hiển thị đủ 10 agent, (b) `aicorp-config.json` có 2 ghế mới, (c) dòng FOLDER-MAP có Drive ID của các thư mục mới, (d) chạy `node 00-So-tong/ADMIN-HR/tools/admin-hr-audit.mjs` và dán dòng "Kết quả".
ACK ≤ 30 phút theo MOD-PHOI-HOP.
