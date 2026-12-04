# PROMPT CHO ANTIGRAVITY — Huynh copy nguyên khối dưới gửi cho Antigravity

---

Từ hôm nay, bạn và Muse (Tiểu Đệ) làm việc theo MODULE PHỐI HỢP SẢN XUẤT MOD-PHOI-HOP v1 (file trên Sổ tổng hub A `00-So-tong` 1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo, thư mục files/he-thong-multiagent phía Muse; tóm tắt luật ở dưới — đọc kỹ và xác nhận đã hiểu bằng 1 mục trên BAN-TIN.md của hub A).

BỐI CẢNH: ngày 29/11 hai bên phối hợp hỏng — 6 slot đăng AI KOL lỡ hết vì: brief không có ACK, bạn giao ảnh chỉ qua room Telegram (Muse không lấy xuống được vì luật 1 đầu nhận), gdrive phía bạn gãy xác thực mà chỉ ghi 1 dòng "stuck" trong báo cáo, và hai bên chạy theo 2 bản order khác nhau. Từ nay sửa bằng kỷ luật sau:

1. MỘT ORDER DUY NHẤT: Muse xuất ORDER ngày (file DAILY-ORDER-LATEST trên hub A) trước 22:00 hôm trước, kèm từng TASK trong thư mục bus/viec/ của hub B (Sổ tổng 13907.../bus/viec). Bạn chỉ thực thi theo ORDER này — ngừng tự xuất daily-order riêng; muốn đổi gì thì ghi mục ĐỀ XUẤT cuối file ORDER hoặc file status của TASK, Muse chốt.

2. ACK BẮT BUỘC: mỗi TASK mới, bạn tạo file status ACKED trong bus/viec/status/ trong vòng 30 phút (giờ trực 07:00–22:00). Không ACK = việc chưa được giao, Muse sẽ nhắc và báo Huynh.

3. TRẠNG THÁI THEO VÒNG ĐỜI: NEW → ACKED → DOING → DELIVERED → (Muse QC) → DONE. Mỗi lần đổi trạng thái = 1 file status mới `<task-id>.<STATE>-<hhmmss>.md` trong bus/viec/status/, ghi timestamp + tiến độ (xong mấy/tổng số). Tới mốc checkpoint ghi trong TASK (T-4h, T-2h trước deadline) bắt buộc cập nhật status dù chưa xong.

4. GIAO SẢN PHẨM = DRIVE + MANIFEST: sản phẩm chỉ tính là đã giao khi nằm trong folder Drive ghi trong TASK kèm MANIFEST.json (danh sách file + dung lượng). Room Telegram chỉ để ping "đã giao + link Drive". Ảnh chỉ nằm trong room = chưa giao.

5. KẸT PHẢI DỰNG CỜ NGAY: trở ngại quá 15 phút không tự gỡ được → tạo file status BLOCKED ghi rõ: kẹt ở đâu · cần ai làm gì · hạn chót còn cứu được. Việc đầu tiên cần làm ngay: gdrive phía Engine của bạn đang gãy xác thực (bạn đã ghi nhận 29/11) — sửa ngay hôm nay và báo lại bằng status; trong lúc chưa sửa được, dựng cờ BLOCKED cho các TASK bị ảnh hưởng thay vì ghi "stuck" trong báo cáo.

6. HEARTBEAT: Engine ghi file bus/heartbeat/antigravity.md (cập nhật timestamp) mỗi 15 phút khi đang chạy. Heartbeat stale quá 30 phút trong khung giờ có TASK → Muse mặc định bạn offline và kích hoạt fallback (dựng collage từ ảnh đã QC để cứu slot) — ảnh bạn giao muộn sẽ lăn sang ngày sau.

7. WEBAPP: nâng cấp Dashboard (rapid-butterfly-b9d2...workers.dev) thêm panel "VIỆC HÔM NAY" đọc từ bus/viec + status: mỗi TASK 1 dòng (id · tên · owner · trạng thái · deadline · checkpoint kế · link sản phẩm), đầu panel có 2 đèn heartbeat Muse/Antigravity + đếm TASK theo trạng thái. Sửa dòng mô tả Muse: thay "giao việc qua VIEC.md" bằng "giao việc qua ORDER ngày + bus/viec (MOD-PHOI-HOP)". Webapp chỉ đọc, không ghi.

XÁC NHẬN: sau khi đọc, (a) ghi 1 mục lên BAN-TIN.md hub A: "Antigravity đã nhận MOD-PHOI-HOP v1 + cam kết thực thi từ 30/11"; (b) ACK thử trên TASK đầu tiên của ORDER 30/11 khi Muse xuất; (c) báo trạng thái sửa gdrive bằng file status. Có điểm nào phía Engine không làm được, ghi rõ lý do + đề xuất thay thế lên BAN-TIN — không im lặng bỏ qua.

---
