# VÒNG LẶP THỬ NGHIỆM & HỌC TẬP SONG SONG — 5 AI KOL ĐẦU TIÊN

> **Chỉ đạo của Huynh Đài (27/11/2026):** Triển khai **5 KOL thử nghiệm song song** từ bộ **10 Profile** dựa trên app ảnh (`AI KOL PHOTO CREATOR` / Snapgen.ai), phối hợp cùng **Tiểu Đệ (Muse — CEO)** theo chu trình:  
> **`Sản xuất (Ảnh + Content) → Lên bài (2 post/ngày giờ vàng) → Check Perf → Cải tiến`**

---

## 1. Danh Sách 5 KOL Thử Nghiệm Song Song (Cohort 1 — 5 Định Vị Khác Nhau)

| # | Mã KOL | Tên | Ngách & Định vị | Giờ vàng (2 bài/ngày) | Biến thử nghiệm (A/B) |
|---|---|---|---|---|---|
| 1 | `tramanh` | **Trâm Anh** | Fitness · Kỷ luật sáng · Affiliate đồ tập | `06:45` · `20:15` | Hook thực dụng 15 phút vs Câu chuyện giữ kỷ luật |
| 2 | `khavy` | **Khả Vy** | Flexible Girl · Uốn dẻo · Stretching Sài Gòn | `11:30` · `21:00` | Clip/Ảnh uốn dẻo mở lưng vs Hướng dẫn giãn cơ 5 phút |
| 3 | `khanhlinh` | **Khánh Linh** | Thơ · Chữa lành · Đà Lạt | `07:15` · `22:00` | Thơ 3 dòng buổi tối vs Hỏi đáp tâm sự nhẹ nhàng |
| 4 | `minhthu` | **Minh Thư** | Quiet Luxury · Công sở · Tài chính | `07:45` · `20:45` | Phối đồ dưới 1tr vs Thói quen quản lý tiền |
| 5 | `tuanh` | **Tú Anh** | Du lịch · Ẩm thực địa phương Huế | `11:15` · `19:45` | Quán ngon dưới 50k vs Mẹo chụp ảnh điện thoại |

*(5 KOL còn lại — `giahan`, `ngochan`, `baochau`, `thaonhi`, `phuonguyen` — nằm ở **Cohort 2 Ready**, sẵn sàng bật ngay khi Cohort 1 hoàn tất vòng học tập đầu tiên.)*

---

## 2. Phân Công Phối Hợp Giữa Muse (CEO) & Antigravity (CTO)

1. **Sản xuất (Antigravity + `AURA Studio` / Snapgen.ai):**
   - Dùng `engine/kol-autopilot.mjs` + ảnh gốc `IDEA\KOL KEY` tạo ảnh đẹp chuẩn `9:16` qua `api.snapgen.ai` và lưu vào `Phong-AURA-Studio/OUTBOX/kol-photos/<kol>/`.
   - Sinh sẵn queue 2 bài/ngày trong `Phong-PULSE/kol-content-list.json`.
2. **Lên bài & Vận hành (Tiểu Đệ / Muse + `PULSE`):**
   - Tiểu Đệ kiểm tra QC nội dung/ảnh, lên lịch đăng 2 post/ngày đúng khung giờ vàng của từng KOL.
3. **Check Perf (Đo số liệu thật sau 24h & 72h):**
   - Ghi lại `Reach`, `Comment`, `Save`, `Share`, `Click/Lead` vào bảng dưới đây và cập nhật mẫu thắng vào `Phong-PULSE/content-win-daily.md`.
4. **Cải tiến (Song song 5 KOL):**
   - Chạy `node engine/kol-autopilot.mjs update-from-win` để nạp bài học từ tuyến thắng (`WIN`) sang chu kỳ content hôm sau; giữ tuyến thắng, bỏ tuyến kém tương tác.

---

## 3. Bảng Theo Dõi Học Tập Song Song (Cập Nhật Hàng Ngày)

| Ngày | KOL | Bài đã lên (Sáng/Tối) | Reach | Comment + Save | Tỉ lệ tương tác | Bài học cải tiến cho ngày sau |
|---|---|---|---|---|---|---|
| 2026-11-27 | `tramanh` | Khởi tạo ảnh + 2 slot | - | - | - | Chờ lên bài đầu tiên |
| 2026-11-27 | `khavy` | Khởi tạo ảnh + 2 slot | - | - | - | Chờ lên bài đầu tiên |
| 2026-11-27 | `khanhlinh` | Khởi tạo ảnh + 2 slot | - | - | - | Chờ lên bài đầu tiên |
| 2026-11-27 | `minhthu` | Khởi tạo ảnh + 2 slot | - | - | - | Chờ lên bài đầu tiên |
| 2026-11-27 | `tuanh` | Khởi tạo ảnh + 2 slot | - | - | - | Chờ lên bài đầu tiên |
