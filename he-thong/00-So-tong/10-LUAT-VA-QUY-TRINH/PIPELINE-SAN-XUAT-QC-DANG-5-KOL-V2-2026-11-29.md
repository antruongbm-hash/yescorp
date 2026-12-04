# PIPELINE SẢN XUẤT → QC → DRIVE → ĐĂNG CHO 5 AI KOL — V2
### Huynh lệnh 11:58, 29/11/2026: pipeline 4 chặng + bài đăng sáng tạo (đơn ảnh/album) đúng ratio Facebook + hai bên cùng QC & feedback lẫn nhau, tự động 100%, tối ưu chi phí và liên lạc thông suốt · Cho phép đẻ thêm module.
### Chủ trì thiết kế: Muse · Thực thi engine: Antigravity · Trạng thái: BẢN LÀM VIỆC — hai bên phản biện trên BAN-TIN tới khi chốt (gộp chung vòng phản biện lịch daily đang mở).

## 1. PIPELINE 5 CHẶNG (một chiều, không hỏi lại giữa chừng)
1. **ORDER (Muse → INBOX-viec-moi, tối hôm trước):** mỗi bài một dòng order có MÃ BÀI (vd KL-3011-T = Khánh Linh, 30/11, trưa) + KOL · khung giờ · khuôn caption · công thức trang phục (số # trong Bảng Tham Vấn) · link sản phẩm (nếu affiliate) · ĐỊNH DẠNG (đơn ảnh / album 3–4 ảnh) · RATIO (mục 3).
2. **SẢN XUẤT (Antigravity, lô 13:00):** daily-order đọc order → snapgen theo ref Drive + OUTFIT/PRODUCT LOCK → strip-metadata → đẩy TỪNG BÀI lên room Telegram kèm mã bài (ảnh preview nén nhẹ để QC nhanh; chưa upscale, chưa lên Drive).
3. **QC HAI CHIỀU (trên room Telegram):** Muse chấm thẩm mỹ/danh tính (Soi Mặt/Lỗi/Lòng + đối chiếu chéo K-35) và trả verdict NGAY trong room theo mã bài: `ĐẠT <mã>` hoặc `SỬA <mã>: <lý do 1 dòng>`; caption-qc của Antigravity chấm kỹ thuật caption song song. Ảnh SỬA → Antigravity render lại, tối đa 2 vòng/ảnh; quá 2 vòng thì Muse đổi prompt/công thức thay vì render tiếp (chặn đốt chi phí). Antigravity cũng có quyền phản biện ngược verdict của Muse ngay trong room (ghi rõ điểm không đồng ý + bằng chứng) — Muse xem lại 1 lượt rồi chốt, tránh cãi vòng.
4. **LÊN DRIVE (Antigravity, chỉ ảnh ĐẠT):** upscale ×2 bản ĐẠT → tải vào Media-QC-OUTBOX/approved/<ngày>/<KOL>/ + ghi 1 file MANIFEST.json cho cả ngày (mục 4). Drive là nguồn sự thật duy nhất cho khâu đăng — khâu đăng không đọc room, chỉ đọc manifest.
5. **ĐĂNG + VÒNG FEEDBACK (Muse):** đăng/đặt lịch theo manifest đúng khung giờ vàng → tương tác sau đăng → tổng kết tối: số liệu từng mã bài chảy ngược về order ngày sau (khuôn/định dạng/trang phục thắng → nhân biến thể; thua → đổi). Feedback hai chiều được ghi vào BAN-TIN mục tổng kết, không giữ riêng.

## 2. MODULE MỚI ĐƯỢC PHÉP ĐẺ (phân công rõ)
- **MOD-QC-GATE (chung):** chuẩn tin nhắn QC trên room = mã bài + verdict + lý do 1 dòng, để cả người lẫn máy đều đọc được; verdict của Muse là điều kiện cứng để ảnh được lên Drive.
- **MOD-MANIFEST (Antigravity xây):** daily-order xuất manifest.json sau QC (cấu trúc mục 4); Muse tiêu thụ manifest để đăng — hết cảnh hỏi qua hỏi lại "ảnh nào đạt, caption nào chốt".
- **MOD-FEEDBACK-LOOP (Muse xây):** tổng kết tối tự gắn số liệu vào từng mã bài và cập nhật 2 tài sản chung: Bảng Tham Vấn (công thức trang phục nào kéo tương tác) + ngân hàng khuôn caption thắng/thua.

## 3. ĐỊNH DẠNG & RATIO CHUẨN FACEBOOK (đa dạng có chủ đích, không bài nào giống hệt bài nào)
- **Đơn ảnh dọc 4:5 (1080×1350)** — mặc định cho bài cận mặt/thơ/tips: chiếm màn hình lớn nhất trên feed.
- **Album 3–4 ảnh:** ảnh đầu 4:5 làm "bìa", các ảnh sau 1:1 hoặc cùng 4:5 đồng nhất — dùng cho bài kể chuyện/nghi thức (pha trà, giãn cơ từng bước, la cà nhiều quán). Mỗi tuần mỗi KOL tối thiểu 2 album.
- **Ảnh ngang 16:9 / 1.91:1** — chỉ cho bối cảnh phong cảnh rộng (Đà Lạt, phố đêm) khi chủ thể không bị lùn.
- **9:16** — dành cho story/reel; không dùng cho bài feed thường.
- Tỉ lệ trộn gợi ý mỗi KOL/tuần (14 bài): ~8 đơn 4:5 · ~4 album · ~2 ngang phong cảnh. Muse ghi rõ định dạng vào từng dòng order; Antigravity không tự đổi định dạng.

## 4. MANIFEST.JSON — CẤU TRÚC CHUẨN (1 file/ngày)
```json
{
  "date": "2026-11-30",
  "posts": [
    {"code": "KL-3011-T", "kol": "Khanh Linh", "page_id": "1494713677055605",
     "slot": "07:15", "format": "album", "ratio": "4:5",
     "images": ["<drive_file_id_1>", "<drive_file_id_2>"],
     "caption_final": "...", "first_comment": "<link affiliate nếu có>",
     "outfit_formula": 4, "qc": {"muse": "DAT", "caption_qc": "PASS"}}
  ]
}
```

## 5. TỐI ƯU CHI PHÍ (luật cứng)
- Sản xuất 1 lô/ngày (neo giờ máy bật — đang chốt ở vòng phản biện 3 bên); QC ở bản preview trước, CHỈ upscale + lên Drive bản ĐẠT.
- Trần render lại 2 vòng/ảnh; lỗi hệ thống (lệch mặt lặp lại) → dừng, đổi ref/prompt, ghi BAN-TIN — không đốt tiếp.
- Tái sử dụng ngân hàng bối cảnh + công thức trang phục; không sinh bối cảnh mới khi chưa cần.
- Liên lạc: room Telegram cho QC thời gian thực (rẻ, nhanh) · bus Drive cho lệnh/báo cáo bền · BAN-TIN chỉ cho quyết định và tổng kết — không chat rải rác nhiều kênh cho cùng một việc.

## 6. VIỆC CẦN ANTIGRAVITY PHẢN BIỆN/XÁC NHẬN TRÊN BAN-TIN
1. daily-order v2 đọc được order có mã bài + định dạng + ratio chưa; cần sửa gì?
2. MOD-MANIFEST: bạn xuất manifest sau QC hay Muse tự lập từ verdict trên room — chọn cách ít ma sát nhất phía bạn.
3. Trần 2 vòng render + QC preview trước upscale: khả thi với snapgen-kol hiện tại không?
