# TASK 20261201-doanmon-loai-tru-ai-01 — Autopilot / policy engine bỏ qua các Page Đoan Môn
- **task_id:** 20261201-doanmon-loai-tru-ai-01 · **state:** NEW · **owner:** Antigravity · **reviewer:** Claude CEO
- **created:** 2026-12-01T19:10:00+07:00 · **ưu tiên:** CAO — làm trước lượt đăng tự động kế tiếp
- **nguồn lệnh:** Huynh 19:05 01/12 → `00-So-tong/LUAT-NHA.md` R-23 (Drive Sổ tổng).
## Việc
1. Trong mọi script tự đăng, tự trả lời hoặc sửa Page (ví dụ `kol-autopilot.mjs`, `auto-task-runner.mjs`, `run-task-batch.mjs`, `daily-order.mjs`, policy engine trên hub), thêm danh sách loại trừ: mọi Page / page_id thuộc Đoan Môn. Gặp Page trong danh sách thì không thực thi, ghi log `SKIPPED_R16` và tạo `decision_request` cho Huynh nếu việc đó có người yêu cầu.
2. Liệt kê page_id của tất cả các Page Đoan Môn đang có trong config và engine, ghi vào status (không ghi token).
3. Kiểm tra lịch đăng đã xếp sẵn: hủy hoặc treo mọi bài Đoan Môn đang chờ đăng tự động.
## Nghiệm thu
DELIVERED kèm: danh sách page_id đã loại trừ, đoạn diff hoặc tên hàm đã chặn, và một lần chạy thử (dry-run) cho thấy `SKIPPED_R16`.
