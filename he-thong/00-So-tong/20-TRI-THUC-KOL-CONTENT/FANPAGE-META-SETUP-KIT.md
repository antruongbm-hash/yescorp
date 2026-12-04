# BỘ KIT THIẾT LẬP FANPAGE META (AVATAR + COVER + BIO) — PHỐI HỢP CÙNG MUSE

> **Mục tiêu:** Thiết lập đồng bộ bộ nhận diện Fanpage trên **Meta (Facebook)** trước cho 5 AI KOL đang `ACTIVE_LIVE` (`Trâm Anh`, `Khả Vy`, `Khánh Linh`, `Minh Thư`, `Tú Anh`), dùng **Character Sheet 4K** để giữ khuôn mặt & vóc dáng `Ultra Sexy Mode & Big Breast` nhất quán 100%.

---

## 1. Quy Chuẩn Kích Thước & Visual Hook Cho Fanpage Meta
- **Ảnh Đại Diện (Avatar — `1:1`):** Cận mặt hoặc bán thân trên (từ ngực trở lên), ánh mắt nhìn thẳng ống kính, tươi trẻ đầu 20s, nền sáng sạch để thu nhỏ vẫn nhận ra ngay gương mặt nhân vật.
- **Ảnh Bìa (Cover — `16:9`):** Toàn cảnh không gian sống/tập luyện của nhân vật (`ban công Yoga`, `studio Sài Gòn`, `tiệm trà Đà Lạt`, `quán cà phê Hà Nội`, `góc phố Huế`), thể hiện phong thái quyến rũ khỏe khoắn và đúng bối cảnh ngách.

---

## 2. Cấu Hình Chi Tiết 5 Fanpage Meta (Gửi Tiểu Đệ Khởi Tạo & QC)

| # | KOL | Tên Fanpage Đề Xuất | Bio Ngắn (Trang Giới Thiệu) | Avatar (`1:1`) Concept | Cover (`16:9`) Concept |
|---|---|---|---|---|---|
| 1 | **Trâm Anh** | **Trâm Anh Fitness** (`@tramanh.fit25`) | "25 tuổi · Hà Nội. Tập 15 phút mỗi sáng, ăn thật tập thật để khỏe đẹp mỗi ngày 💪" | Bán thân cười tươi rạng rỡ, đồ tập ôm dáng, ánh sáng ban công sáng | Toàn cảnh tập Yoga/Fitness ban công ngập nắng Hà Nội, dáng đồng hồ cát khỏe khoắn |
| 2 | **Khả Vy** | **Khả Vy Flexible** (`@khavy.flexible`) | "Sài Gòn · Cô gái uốn dẻo & Stretching mỗi ngày. Mềm mại hơn hôm qua 1 chút ✨" | Gương mặt xinh nét, tóc buộc nửa đầu, nụ cười ngọt, áo tập pastel | Tư thế uốn dẻo/giãn cơ nghệ thuật trên thảm trong studio ngập nắng Sài Gòn |
| 3 | **Khánh Linh** | **Góc Trà Khánh Linh** (`@khanhlinh.dalat`) | "Đà Lạt · Tiệm trà nhỏ & vài dòng chữa lành buổi tối. Ghé đây thở chậm một nhịp ☕" | Chân dung ấm áp bên tách trà gốm, áo len cổ chữ V nhẹ, má ửng hồng | Hiên gỗ tiệm trà Đà Lạt nhìn ra rừng thông sương sớm |
| 4 | **Minh Thư** | **Minh Thư Daily** (`@minhthu.living`) | "Hà Nội · Mặc tối giản, sống điềm tĩnh và giữ tiền thông minh cùng Thư ✨" | Chân dung thanh lịch áo lụa/blazer ôm dáng, ánh nhìn tự tin | Không gian quán cà phê tối giản sang trọng tại Hà Nội với laptop & cà phê đen |
| 5 | **Tú Anh** | **Tú Anh La Cà** (`@tuanh.laca`) | "Huế · Cô gái tóc xoăn mê quán ngon dưới 50K & những cung đường bình dị 🍜" | Gương mặt lúm đồng tiền, tóc xoăn bồng bềnh, áo len ôm sáng màu | Bàn ăn đặc sản địa phương ấm cúng, Tú Anh cười rạng rỡ giữa phố cổ |

---

## 3. Lệnh Tạo Nhanh Avatar (`1:1`) & Cover (`16:9`) Bằng Snapgen.ai (Dùng Character Sheet 4K)
Sau khi có đủ 5 file `Phong-AURA-Studio/OUTBOX/character-sheets/<kol>-sheet.jpg`, chạy lệnh sau để xuất Avatar & Cover đồng bộ:
```powershell
# Ví dụ tạo Avatar 1:1 cho Trâm Anh
node engine/snapgen-kol.mjs generate --kol tramanh --ratio 1:1 --res 2K --prompt "close-up upper body portrait avatar for social profile, bright warm smile looking at camera, tight pastel athletic top, clean soft background" --ref "C:\Users\andyv\OneDrive\Máy tính\IDEA\KOL KEY\SPORTY NGĂM ĐEN.jpeg"

# Ví dụ tạo Cover 16:9 cho Trâm Anh
node engine/snapgen-kol.mjs generate --kol tramanh --ratio 16:9 --res 2K --prompt "wide 16:9 facebook cover photo, relaxing athletic yoga pose in sunlit Hanoi balcony studio, plants and morning light, confident radiant expression" --ref "C:\Users\andyv\OneDrive\Máy tính\IDEA\KOL KEY\SPORTY NGĂM ĐEN.jpeg"
```
*(Ghi chú Quality Gate: Tiểu Đệ kiểm tra tiến độ từng Page trên Meta trước khi mở rộng thêm kênh mới.)*
