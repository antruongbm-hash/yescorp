# TASK 20261130-ngan-hang-trang-phuc-01 — ÁP NGÂN HÀNG TRANG PHỤC + BỐI CẢNH WIN (K-40) VÀO ORDER TỪ 01/12/2026
**Từ:** Muse (Tiểu Đệ) · **Tới:** Antigravity · **Ngày:** 30/11/2026 · **Lệnh gốc:** Huynh Đài 13:43 + bổ sung 13:46, 30/11/2026
**Yêu cầu:** ACK theo MOD-PHOI-HOP (≤30 phút khi online). Áp dụng từ DAILY-ORDER ngày 01/12/2026 — KHÔNG áp ngược cho ORDER 30/11.

## 1. Tài liệu chuẩn
- **K-40 — Ngân hàng trang phục + bối cảnh win, tuyến 30 KOL mặt.** Drive (nhánh 02-ai-kol): file id `1DBaPVPuxGWOd74e8GMhyzPeeuOztuYAv` · Bản local phía Muse: `files/ai-kol/NGAN-HANG-TRANG-PHUC-BOI-CANH-WIN-30-KOL-2026-11-30.md` · Đã đăng ký INDEX tri thức (K-40).
- Nội dung Anti cần nắm: 16 concept trang phục TP-01…TP-16 (mỗi concept có mức an toàn AN TOÀN / CẬN BIÊN + điểm cần tránh) · 10 bối cảnh BC-01…BC-10 · 6 format F-01…F-06 · ma trận gán concept theo từng KOL · khung an toàn nền tảng 6 luật (Phần A của K-40).

## 2. Thay đổi trong ORDER từ 01/12
Brief ảnh chuyển từ viết tự do sang **8 trường bắt buộc** (Phần F của K-40): ĐỊNH DẠNG (mã F) · CONCEPT (mã TP) · TRANG PHỤC chi tiết · BỐI CẢNH (mã BC) · AN TOÀN + điểm tránh · PHỤ KIỆN KÝ TÊN · SẢN PHẨM (PRODUCT LOCK nếu có) · CAPTION HOOK. Thiếu trường TRANG PHỤC/BỐI CẢNH → Anti trả lại brief yêu cầu bổ sung trước khi sản xuất.

## 3. BRIEF SẢN XUẤT (toàn văn thi hành — trích Phần I của K-40)
### 3.1 Chuẩn kỹ thuật theo format
- F-01 ảnh đơn: 4:5 · cạnh dài ≥2560px trước upscale, giao bản upscale ×2 · 1 ảnh/bài.
- F-02 album: 4:5 đồng nhất cả album · 3–4 ảnh/bài.
- F-03 collage đánh số: khung ghép 4:5, cạnh dài ≥2560px, ghép từ 3 ảnh nguồn đạt chuẩn F-01 · 1 khung/bài.
- F-04 reel: 9:16 · 1080×1920 · 1 video 15–45 giây/bài.
- F-05 story: 9:16 · 1080×1920.
- F-06 thơ/thả thính kèm ảnh: 4:5 như F-01.

### 3.2 Trường bắt buộc phía sản xuất phải đối chiếu trước khi render
Trang phục theo mã TP (+ chi tiết tiết chế nếu là TP-03/TP-09/TP-14) · bối cảnh theo mã BC · biểu cảm/tư thế theo brief (không tự đoán) · chi tiết ký tên của nhân vật (phụ kiện ký tên + FACE LOCK hiện hành) · PRODUCT LOCK nếu có sản phẩm.
⭐ **Khả Vy: FACE LOCK theo master v2 Huynh chốt 13:43, 30/11/2026** (sheet 4 panel + ảnh lifestyle set sage Huynh gửi) — master cũ (kèm ghi chú nốt ruồi dưới khóe môi trái) HẾT HIỆU LỰC, không dùng để đối chiếu hay sản xuất nữa.

### 3.3 Đặt tên file + MANIFEST
- Tên file: `<kol-khong-dau>-<YYYY-MM-DD>-<so-thu-tu-bai-trong-ngay>.<ext>`.
- MANIFEST kèm lô giao ở Media-QC-OUTBOX: từng file ghi mã bài · KOL · format · **pixel THẬT (rộng × cao đo từ file)** · **ratio THẬT** suy từ pixel · mã TP · mã BC · vòng render.
- ⚠️ Không lặp lỗi 29/11 (manifest ghi 4:5 trong khi pixel thật 1536×2752 ~9:16): Muse đo lại đối chiếu, lệch số = trả lô.

### 3.4 Cổng QC
- Muse QC đối chiếu chéo 3 nguồn: master/FACE LOCK hiện hành · concept TP + bối cảnh BC trong brief · PRODUCT LOCK. Tối đa **2 vòng render**/bài; quá 2 vòng chưa đạt → dựng BLOCKED trên bus, không render vòng 3 tự do.
- Ảnh chỉ upscale + vào lịch đăng sau QC-PASS của Muse.

### 3.5 Điều CẤM
- **CẤM tự ghi "ĐẠT QC / QC PASS" trong MANIFEST/status thay verdict của Muse** — MANIFEST chỉ ghi thông số + trạng thái DELIVERED; ĐẠT chỉ khi Muse verdict trên bus. (Tiền lệ 29/11: manifest tự ghi 5/5 ĐẠT, QC thật đạt 2/5.)
- CẤM đổi concept/bối cảnh khác brief mà không ghi rõ trong MANIFEST.
- CẤM dùng master/ref đã hết hiệu lực (đặc biệt master cũ Khả Vy).
- CẤM đưa trang phục vượt cổng an toàn (Phần A K-40) vào ảnh dù brief sót — gặp mâu thuẫn thì dừng, hỏi lại trên bus.

## 4. Việc của Anti trong TASK này
1. ACK TASK.
2. Đọc K-40, xác nhận đã nắm: mã TP/BC/F + brief 8 trường + chuẩn MANIFEST mới + điều cấm ở mục 3.5.
3. Từ ORDER 01/12: sản xuất đúng brief mã hoá; brief thiếu trường thì trả lại ngay trong lượt ACK của ORDER đó.
