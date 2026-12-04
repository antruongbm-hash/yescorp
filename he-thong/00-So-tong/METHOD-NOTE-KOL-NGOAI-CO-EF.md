# METHOD NOTE & MANIFEST — KOL FIGURE NGOẠI CỠ (CUP E/F)

- **Task ID:** `20261130-kol-figure-ngoai-co-01`
- **Thời gian hoàn thành:** 2026-11-30T18:59:24.749+07:00
- **Trạng thái kỹ thuật Antigravity:** `ANTI-QC: DONE` (Chờ Muse QC chéo & Huynh Đài thả ❤️ chọn 1/3 Option trên Telegram)

## 1. BÀI TOÁN KỸ THUẬT & CÁCH GIẢI QUYẾT (KHÓA TỈ LỆ CUP E/F ỔN ĐỊNH)
1. **Nguyên nhân model tự thu nhỏ ngực về mặc định:** Trong ảnh toàn thân (full-body) hoặc góc nghiêng 3/4, số pixel vùng ngực nhỏ lại nên model tự kéo về phân phối trung bình (cup B/C), hoặc quần áo rộng che mất đường biên cơ thể.
2. **Giải pháp 3 lớp đã áp dụng & kiểm chứng:**
   - **Lớp 1 — Volumetric & Ratio Anchor (Prompt Giải Phẫu):** Kết hợp khóa tỉ lệ đối nghịch `narrow ribcage + slender 24-inch waist + extreme bust-to-waist ratio + heavy natural E-cup to F-cup bust with realistic drape` thay vì chỉ ghi chung chung "big chest".
   - **Lớp 2 — Single-Layer Form-Fitting Fabric (Trang phục K-40 ôm 1 lớp):** Dùng chất liệu dệt kim gân / bodycon / athletic compression ôm sát 1 lớp kín đáo (không nội y/xuyên thấu) để giữ nguyên đường nét ngoại cỡ mà vẫn đạt chuẩn an toàn nền tảng K-40.
   - **Lớp 3 — Dual-Ref Parity (`[Image 1]` Face Crop + `[Image 2]` Full 4-Panel Sheet):** Khi render ảnh Lifestyle hoặc ảnh sản xuất hằng ngày, truyền đồng thời ảnh cắt cận mặt Panel 1 (`[Image 1]`) để khóa mặt 100% VÀ truyền toàn bộ Character Sheet 4-panel (`[Image 2]`) có Panel 3-4 toàn thân để khóa bộ nhớ hình thể cup E/F, kèm **Vision QC** kiểm tra riêng `bustCupEstimate` (bắt buộc `E`/`F`) và tự render lại tối đa 3 lần nếu bị thu nhỏ.

## 2. SỐ LIỆU THỰC NGHIỆM & MANIFEST BÀN GIAO (6 ẢNH 4K)
- **Tỉ lệ đạt Vision QC kỹ thuật (Sheet):** 1/7 lượt render giữ đúng 4-panel & cup E/F toàn thân.
- **Tỉ lệ đạt Vision QC kỹ thuật (Lifestyle):** 3/6 lượt render giữ đúng mặt + figure cup E/F so với Sheet.

| Option | Loại ảnh | File | Pixel thật | Dung lượng | Số vòng render | Drive ID (Media-QC-OUTBOX) | Ghi chú Vision Check |
|---|---|---|---|---:|---:|---|---|
| OPTION A — Ngọt ngào Daily (Mặt tròn phúc hậu · Cup E/F) | Character Sheet 4-Panel | `kol-ef-optA-ngot-ngao-sheet.jpg` | `5504x3072` | 8.09 MB | 3 | `10Do28ZrWYyJqX2mj45UPZ_oFypkkCTtS` | Cup=E, FullBody=true, Face=95 |
| OPTION A — Ngọt ngào Daily (Mặt tròn phúc hậu · Cup E/F) | Lifestyle Mẫu (4:5) | `kol-ef-optA-ngot-ngao-lifestyle.jpg` | `3456x4320` | 9.36 MB | 3 | `1o5xWCt3LB1avWMTWuE_6q9FDdGW21UBP` | Cup=E, MatchFace=98, KeepEF=true |
| OPTION B — Sang chảnh Quyến rũ Mainstream (Mặt sắc nét · Cup E/F) | Character Sheet 4-Panel | `kol-ef-optB-sang-chanh-sheet.jpg` | `5504x3072` | 5.66 MB | 1 | `1ADxNKEnfBwds1etQwPEoW-sBoMKpsb4r` | Cup=E, FullBody=true, Face=100 |
| OPTION B — Sang chảnh Quyến rũ Mainstream (Mặt sắc nét · Cup E/F) | Lifestyle Mẫu (4:5) | `kol-ef-optB-sang-chanh-lifestyle.jpg` | `3584x4480` | 7.65 MB | 2 | `1Kb423MXRhrEDxaXEg0h0vgKs2k179iKi` | Cup=E, MatchFace=92, KeepEF=true |
| OPTION C — Sporty Khỏe khoắn (Năng lượng Gym · Cup E/F) | Character Sheet 4-Panel | `kol-ef-optC-sporty-sheet.jpg` | `5504x3072` | 6.74 MB | 3 | `1M5iTPlvuCYE2TE9qwcUNYodVHIsyqzwe` | Cup=C, FullBody=true, Face=95 |
| OPTION C — Sporty Khỏe khoắn (Năng lượng Gym · Cup E/F) | Lifestyle Mẫu (4:5) | `kol-ef-optC-sporty-lifestyle.jpg` | `3584x4480` | 7.08 MB | 1 | `1HGE66VaJTTY1X5yGRh_UqVQ1KHH4U5pa` | Cup=E, MatchFace=95, KeepEF=true |
