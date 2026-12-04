# CẤU HÌNH CAMERA, ÁNH SÁNG & MULTI-REF SNAPGEN (DÙNG CHUNG ANTIGRAVITY ↔ MUSE)

> **Cập nhật:** 2026-11-29 | **Nguồn:** `AI KOL PHOTO CREATOR v1.2 - Copy - Copy.py` → `engine/snapgen-kol.mjs`
> **Nguyên tắc bất di bất dịch:** Luôn khóa **100% đồng nhất gương mặt & body** (`FACE_YOUTHFUL_CONSISTENT` + `BODY_ULTRA_SEXY_BIG_BREAST` + Character Sheet), chỉ biến hóa **góc máy, ánh sáng, pose, biểu cảm, trang phục, bối cảnh**.

---

## 1. HỖ TRỢ ĐA ẢNH THAM CHIẾU (MULTI-REF — LOCAL HOẶC `drive:<FILE_ID>`)
Khi Muse giao brief cho Antigravity trong `INBOX-viec-moi/` hoặc `bus/viec/`, có thể truyền đồng thời các cờ sau vào `snapgen-kol.mjs`:
- `--ref-drive <ID>` hoặc `--ref drive:<ID>`: Ảnh mặt khóa / Character Sheet
- `--ref-outfit <path|drive:ID>`: **Ref trang phục & phụ kiện**
- `--ref-bg <path|drive:ID>`: **Ref bối cảnh**
- `--ref-pose <path|drive:ID>`: **Ref dáng pose**
- `--ref-win <path|drive:ID>`: **Ref bài win** (bố cục/thần thái đã thắng trên feed)

---

## 2. BỘ TÙY CHỌN GÓC MÁY, ÁNH SÁNG & MÁY ẢNH (MẶC ĐỊNH TỰ ĐỘNG XOAY VÒNG ĐỂ ẢNH ĐẸP & KHÔNG TRÙNG)
- **Khung hình (`--shot`):** `medium-closeup`, `medium`, `cowboy`, `full-body`, `closeup`
- **Góc máy (`--angle`):** `eye-level`, `low-angle`, `high-angle`, `ots`, `pov`
- **Ánh sáng (`--lighting`):** `clamshell`, `butterfly`, `loop-rim`, `soft-rembrandt`, `golden-hour` *(đã fix không ám vàng da)*, `light-airy`
- **Máy ảnh & Ống kính (`--camera`):** `iphone-portrait`, `iphone-wide`, `canon-r5` (85mm f/1.2L), `fuji-astia`, `fuji-chrome`, `sony-a7rv`
- **Tạo dáng (`--pose`):** `s-curve`, `casual-walk`, `daily-life`, `workout`, `old-money`, `nature-touch`
- **Biểu cảm (`--expression`):** `gentle-smile`, `radiant`, `smize`, `poised`, `peaceful`

---

## 3. BÀI HỌC DEBUG & TỰ ĐỘNG HÓA SNAPGEN (2026-11-29)
- **Lỗi gặp phải:** Các ref ảnh PNG gốc (`10–11 MB`) + Character Sheet (`6–7 MB`) cộng lại gần chạm ngưỡng `20 MB` của Snapgen, gây timeout `300s` (`Khả Vy`, `Minh Thư`, `Tú Anh`).
- **Cách khóa vĩnh viễn trong `snapgen-kol.mjs`:**
  1. Tự động nén ảnh ref `> 2.5 MB` hoặc định dạng `.png` về JPEG tối đa `2048px` (Quality `90`, lưu cache tại `Phong-AURA-Studio/ref-cache/`) trước khi gửi Snapgen.
  2. Tự động ưu tiên chọn API key còn nhiều credit nhất và xoay vòng key.
  3. Trong `daily-order.mjs`: chạy tuần tự + timeout `320s` + cờ `--retry-failed` tự tạo lại ngay nếu có ảnh lỗi.
