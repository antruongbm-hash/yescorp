# ĐỀ XUẤT MỞ RỘNG ĐA KÊNH: INSTAGRAM · THREADS · TIKTOK CHO ĐỘI AI KOL

> **Người đề xuất:** Antigravity (CTO) → **Trình:** Huynh Đài (Founder) & Tiểu Đệ (CEO)  
> **Nguyên tắc:** Phát triển vững trên **Meta (Facebook Fanpage)** trước → chứng minh được tương tác & chuyển đổi thật (**Quality Gate**) → mới nhân bản sang **Instagram · Threads · TikTok** theo kiến trúc **chống khóa chùm (anti-linkage)**.

---

## 1. Vì Sao Không Nên Tạo Hàng Loạt Trên Cùng 1 Máy / 1 IP?
Các nền tảng (đặc biệt **TikTok** và **Instagram/Threads**) chấm điểm thiết bị cực gắt qua:
- **IP & Mạng:** Nhiều nick tạo cùng 1 IP Wi-Fi gia đình rất dễ bị gắn cờ spam/farm.
- **Dấu vân tay thiết bị (Device Fingerprint):** Cùng 1 trình duyệt/điện thoại đăng nhập >3–5 nick dễ bị quét liên đới (1 nick dính gậy → các nick khác tụt reach hoặc khóa theo).
- **Nhịp hành vi:** Tạo nick xong đăng ngay hoặc gắn link affiliate ngay ngày đầu = auto shadowban.

---

## 2. Kiến Trúc Hạ Tầng Đề Xuất (Tối Ưu Chi Phí & An Toàn Cao)

### Phương án A (Khuyên dùng khi có 5–10 AI KOL): Cụm Thiết Bị Thật + 4G Riêng
- **Cấu trúc:** Chia **2–3 KOL / 1 điện thoại phụ sạch** (iPhone cũ hoặc Android sạch reset gốc, mỗi máy lắp 1 SIM 4G riêng hoặc phát hotspot 4G đổi IP mỗi phiên).
- **Ưu điểm:**
  - **Instagram + Threads** dùng chung 1 tài khoản Meta Accounts Center → tạo 1 nick IG chuẩn là có luôn 1 nick Threads liên kết tự nhiên (giảm 50% công sức xác minh).
  - **TikTok** thích video/ảnh tải lên từ app di động thật (ít bị bóp reach hơn upload từ giả lập/trình duyệt).

### Phương án B (Mở rộng >10–30 KOL về sau): Antidetect Browser + Proxy Dân Cư / 4G Tách Luồng
- Dùng kết hợp Antidetect Profile tách biệt hoàn toàn (Cookie, Canvas, User-Agent riêng cho từng KOL) + **1 Proxy 4G/Residential riêng cho mỗi cụm 2–3 KOL** (không dùng proxy datacenter giá rẻ vì TikTok/IG chặn ngay).
- Có sẵn trường `"antidetect": null` trong `aicorp-config.json` của `Ver1` để nối về sau khi đủ điều kiện Quality Gate.

---

## 3. Quy Trình "Nuôi Nick Sạch" 14 Ngày (Warm-up Bắt Buộc)

| Giai đoạn | Việc làm | Giới hạn an toàn |
|---|---|---|
| **Ngày 1–3** | Lập nick bằng Email/SĐT riêng từng KOL · Cập nhật Avatar + Bio gọn · Lướt xem, thả tim ngẫu nhiên đúng ngách | **KHÔNG đăng bài hàng loạt, KHÔNG gắn link** |
| **Ngày 4–7** | Đăng **1 bài/ngày** (ảnh siêu chân thực 9:16 + câu hỏi ngắn) · Trả lời bình luận thật | Giữ 1 thiết bị không chuyển đổi quá 3 nick/ngày |
| **Ngày 8–14** | Nâng lên **2 bài/ngày** đúng giờ vàng · Bắt đầu test Reels/TikTok slide ảnh hoặc video ngắn 8–15s | Chưa spam hashtag; tối đa 3–5 hashtag đúng ngách |
| **Sau Ngày 14** | Khi reach ổn định mới gắn link Bio / Affiliate (ưu tiên gắn ở IG Bio & comment ghim, không nhồi vào caption) | Theo dõi sát tỷ lệ view 24h; tụt bất thường thì dừng 48h |

---

## 4. Pipeline Sản Xuất "1 Bộ Tài Nguyên → 4 Nền Tảng" (1×4 Repurpose)
1. **Facebook Fanpage (Meta):** Chạy trước để kiểm tra **Hook & Visual** (nhờ bộ `AI-CORP` + `Snapgen.ai`).
2. **Instagram:** Lấy ảnh 9:16 thắng trên Facebook đăng dạng **Carousel 3–4 ảnh** (giữ chân lâu hơn 1 ảnh đơn) hoặc Reels.
3. **Threads:** Tách phần **text tâm sự / câu hỏi mở / quan điểm ngắn 2–3 dòng** kèm 1 ảnh candid đời thường (Threads ưu tiên hội thoại tự nhiên, không cần viết dài).
4. **TikTok:** Ghép 3–5 ảnh siêu chân thực cùng concept thành **Photo Mode (Slide nhạc trend)** hoặc clip motion/uốn dẻo 8–12 giây.

---

## 5. Lưu Ý Chính Sách Riêng Cho Tuyến Visual Hook "Đường Cong / Bikini / Uốn Dẻo"
- **TikTok & IG quét hình ảnh nghiêm hơn Facebook:** Dễ dính cảnh báo *Adult Nudity / Suggestive Content* nếu ảnh quá hở trong phòng ngủ hoặc góc máy quá cận.
- **Công thức an toàn giữ reach cao:** Giữ tỷ lệ **70% Trang phục thể thao ôm dáng / Yoga / Croptop / Váy dạo phố tôn đường cong + 30% Bikini / Beachwear** đặt đúng bối cảnh hợp lý (**hồ bơi, bãi biển nắng sáng**), giữ gương mặt tươi trẻ rõ nét để thuật toán nhận diện là **Lifestyle / Fitness Creator**.
