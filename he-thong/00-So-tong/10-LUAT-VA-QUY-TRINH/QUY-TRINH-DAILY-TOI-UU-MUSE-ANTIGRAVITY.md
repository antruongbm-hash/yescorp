# QUY TRÌNH & LỊCH PHỐI HỢP DAILY TỐI ƯU (ANTIGRAVITY ↔ MUSE)

> **Áp dụng từ:** 2026-11-29 | **Trọng tâm:** 5 KOL Thử Nghiệm (`Trâm Anh`, `Khả Vy`, `Khánh Linh`, `Minh Thư`, `Tú Anh`)
> **Quy tắc Telegram & Snapgen:** Bot `@bedepsayyes_bot` chỉ phản hồi khi được tag hoặc gọi lệnh `/...`. Mọi ảnh mới sản xuất xong đều đẩy lên room để các anh QC. **Nếu ảnh bị lỗi trên Snapgen -> tự động tạo lại ngay (`--retry-failed`).** Báo cáo luôn có 3 mục: **Việc đang làm · Việc stuck · Việc chờ quyết**.

---

## I. PHÂN CÔNG ĐỒNG ĐIỀU HÀNH (KHÔNG CHỒNG CHÉO)

| Khối việc | **Antigravity** (Engine · Tự động hóa · QC Kỹ thuật) | **Muse** (Chiến lược · Sáng tạo · QC Thẩm mỹ & Tâm lý) |
| :--- | :--- | :--- |
| **1. Sản xuất ảnh Snapgen** | Chạy `daily-order.mjs` gọi `snapgen-kol.mjs` + `strip-metadata.mjs` (xóa 100% EXIF/PNG metadata) | Kiểm duyệt ảnh trên room Telegram (Soi Mặt 4K, Soi Lỗi giải phẫu, đúng vibe đời thực VN) |
| **2. Content & Hook** | Chạy `caption-qc.mjs` lọc ký tự tàng hình, AI Slop Việt/Anh, check 125 ký tự đầu & `<=5` hashtags | Tinh chỉnh Hook 3s, câu chuyện chữa lành, giữ đúng giọng riêng từng KOL (`voice.md`) |
| **3. Nộp Order & Tracking** | Xuất `DAILY-ORDER-LATEST.md`, cập nhật Sheet & Board, đẩy ảnh + report lên Telegram | Chốt Order ngày, theo dõi **Outlier Multiple** & **Sends Per Reach**, điều chỉnh tuyến bài |
| **4. Vận hành & Tương tác** | Bảo trì daemon Board (`8190`), Bot Telegram, chuẩn bị module auto-post khi có Token | Phản hồi comment ưu tiên (`keyword → lead → substance`), tương tác chéo & seeding tinh tế |

---

## II. KHUNG THỜI GIAN TỐI ƯU TRONG NGÀY (GIỜ VIỆT NAM GMT+7)

- **06:00 — Nhịp Sản Xuất Tự Động (Antigravity):**
  - Chạy `node engine/daily-order.mjs run --push` → sinh 10 bài (5 KOL × 2 khung giờ), tạo ảnh Snapgen mới, xóa metadata, chạy `caption-qc.mjs` và đẩy ảnh + Order Daily lên Telegram `"Thư Ký Oh Yes"`.
- **06:20 — Nhịp QC & Chốt Lệnh (Muse + Huynh Đài):**
  - Duyệt ảnh mới ngay trên Telegram, sửa nhanh caption nếu cần, duyệt xuất bản khung giờ sáng (`06:45 – 07:45`).
- **11:00 — Nhịp Trưa & Tương Tác (Muse + PULSE):**
  - Đăng khung trưa (`11:15 – 11:30` cho Tú Anh, Khả Vy), gom comment/tín hiệu dư luận, cập nhật `Outlier` nếu có bài bứt phá.
- **19:30 — Nhịp Tối & Tổng Kết Ngày (Antigravity + Muse):**
  - Đăng khung tối (`19:45 – 22:00`), tổng hợp số liệu thật (`AUDIT-002`: ngày theo dõi, reach, sends, profit) vào Google Sheet & `BAN-TIN.md`, ghi rõ **Việc đang làm / Việc stuck / Việc chờ quyết** cho ngày hôm sau.
