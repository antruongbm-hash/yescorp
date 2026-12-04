# QUY TRÌNH TỔ QC HÌNH ẢNH (`AURA STUDIO — QC GÁC CỔNG`)

> **Chỉ đạo của Huynh Đài (27/11/2026):** Mọi ảnh sản xuất đều phải dùng **Character Sheet 4K** của KOL làm gốc tham chiếu và qua **Tổ QC 3 lớp (`Soi Mặt` · `Soi Lỗi` · `Gác Cổng`)** cùng **`Soi Lòng` (bên PULSE)** trước khi cho phép đăng.

## Phân Công Nhân Sự Tổ QC (Quy Trình Bắt Buộc)
- **Cửa 1 — `Soi Mặt` (`AURA Studio`):** Đối chiếu ảnh vừa tạo với `<kol>-sheet.jpg` (mắt, mũi, nụ cười, độ tuổi trẻ đầu 20s, tỷ lệ `Ultra Sexy Mode & Big Breast`).
- **Cửa 2 — `Soi Lỗi` (`AURA Studio`):** Kiểm tra giải phẫu tay/chân/lưng, **chặn lỗi 2 nhân vật giống nhau / nhân bản người trong cùng 1 khung hình (Duplicate Subject)**, kiểm tra nước ảnh K-25 (không ám vàng, không vignette, không da nhựa AI) và rà an toàn chính sách nền tảng.
- **Cửa 3 — `Soi Lòng` (`PULSE`):** Kiểm tra caption có đúng tôn chỉ **người bạn thân thiện, ngôn từ đẹp, lối sống đẹp**, chạm tiếng lòng theo cấp độ tâm lý đám đông VN hay không.
- **Chốt cuối:** `Gác Cổng` (`AURA`) & `Bệ Phóng` (`PULSE`) xác nhận `ĐẠT` mới đẩy sang hàng đợi đăng giờ vàng.
- **Bước bắt buộc sau khi ảnh ĐẠT QC (tự QC hoặc QC trên Telegram):** Chạy `node engine/strip-metadata.mjs <đường_dẫn>` để **xóa sạch 100% metadata (EXIF/XMP/AI tags)** và chuẩn hóa đúng định dạng **JPEG sạch** trước khi đẩy lên Drive & đăng lên nền tảng.

## Checklist 5 Điểm Bắt Buộc (Đạt 5/5 Mới Cho Qua `OUTBOX`)

1. **Đồng nhất khuôn mặt (Face Consistency — So với `<kol>-sheet.jpg`):**
   - Khớp mắt, mũi, khuôn hàm, nụ cười, má lúm/nốt ruồi đặc trưng; giữ đúng độ tuổi trẻ trung đầu 20s, **không bị già**.
2. **Đồng nhất vóc dáng (`Ultra Sexy Mode & Big Breast`):**
   - Giữ đúng tỷ lệ đồng hồ cát (eo gọn, vòng 1 đầy tự nhiên D/E-cup, hông nở săn chắc); **loại ngay** nếu ảnh bị bóp gầy quá hoặc tỷ lệ mất cân đối.
3. **Kiểm tra giải phẫu (Anatomy Check):**
   - Soi kỹ bàn tay, ngón tay, bàn chân, cột sống (đặc biệt với các pose Yoga & Flexible Girl uốn dẻo của `Trâm Anh` và `Khả Vy`).
4. **Chuẩn nước ảnh K-25 (Realistic Texture):**
   - Ánh sáng trong trẻo, lỗ chân lông/da thật tự nhiên, **cấm ám vàng, cấm vignette tối viền, cấm da nhựa AI**.
5. **Bối cảnh đời thực & An toàn nền tảng (Real Environment + Policy Safe):**
   - **Bối cảnh phải là không gian đời thực Việt Nam tự nhiên** (quán cà phê phố thật, ban công nhà thật, tiệm trà Đà Lạt thật, phòng tập thật — **loại ngay** nếu nền bị CGI/3D giả).
   - Quyến rũ khỏe khoắn nhưng không vi phạm tiêu chuẩn cộng đồng Meta/IG/TikTok.
