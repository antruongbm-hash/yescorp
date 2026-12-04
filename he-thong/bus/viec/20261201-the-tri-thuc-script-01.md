# TASK 20261201-the-tri-thuc-script-01 — Script kiểm tra thẻ + đếm hàng chờ (chỉ code)
- **task_id:** 20261201-the-tri-thuc-script-01 · **state:** NEW · **owner:** Antigravity (hoặc kỹ sư VT-10) · **reviewer:** Claude CEO
- **created:** 2026-12-01T17:50:00+07:00 · **ưu tiên:** sau deploy-aicorp-hub-01, phan-luong-rebuild-bot-01 và admin-hr-dash-config-01
## Việc
1. Mở rộng `00-So-tong/ADMIN-HR/tools/admin-hr-audit.mjs` (giữ chế độ chỉ đọc). Script cần: đếm thẻ chờ ở mọi `_DE-XUAT-TRI-THUC/`; báo thẻ thiếu một trong 6 trường; báo mục LEARNED đã quá ngày xem lại; báo file vượt giới hạn số mục; báo page có trong `BAN-DO-NGACH-PAGE.md` nhưng thiếu file `PAGES/`.
2. Nếu hub có endpoint cho tri thức (submit/review): nối để thẻ gửi qua hub cũng được ghi thành file trong `_DE-XUAT-TRI-THUC/` đúng vùng (R-01: file trên Drive là nguồn sự thật).
## Nghiệm thu
Chạy trên cây thật, dán dòng "Kết quả" vào status. Không ghi vào file tri thức nào.
