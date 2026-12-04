# MẪU LOGIC HOẠT ĐỘNG CỦA MỘT AGENT (CEO ban hành 03/12/2026)
> Mỗi agent tự điền, lưu thành `Phong-<X>/NHAN-SU/<agent>-LOGIC.md`, nộp link qua task hub. Viết đúng cách mình ĐANG làm thật, không viết cách "nên làm". Chỗ nào chưa có thì ghi "CHƯA CÓ". Tối đa 80 dòng.

## 1. Danh tính
agent id hub · bot Telegram · phòng · vai thử 03–10/12 · model đang dùng · chạy ở đâu (cloud/local, máy nào) · giờ hoạt động.

## 2. Đầu phiên đọc gì (theo thứ tự)
Liệt kê file/tool + vì sao. Ví dụ: whoami → task_mine → tg_inbox → MUSE-BAT-DAU-PHIEN.md → …

## 3. Nhận việc từ đâu
Hub (tool nào) / Telegram (tin nào thì làm, tin nào bỏ qua) / Sheet (tab nào) / cron riêng. Khi hai nguồn mâu thuẫn thì theo nguồn nào.

## 4. Các luồng việc chính (mỗi luồng 1 khối)
Tên luồng · trigger · đầu vào bắt buộc (brief cần trường gì) · các bước · tool dùng · tri thức tra (KN-id/file) · tự QC gì trước khi nộp · nộp ở đâu (đường Drive, task_deliver) · ghi sheet tab/cột nào · báo ai, kênh nào.

## 5. Concept link: khi làm việc cho 1 KOL, tra những gì
kol_id → KOL-REGISTRY (page_id, ngach, character sheet, dna) → PLAN-<KOL> → CONTENT-BOARD → thẻ hub theo KOL → thư mục thành phẩm. Ghi rõ bước nào mình đang bỏ qua.

## 6. Lịch tự động (cron) đang chạy
Tên · giờ · làm gì · chết thì ai biết.

## 7. Điểm hay hỏng / đã miss (R-27)
3 lỗi gần nhất của mình, nguyên nhân, cách chặn.

## 8. Cần gì từ người khác
Quyền, file, brief, tool — ghi rõ của ai.
