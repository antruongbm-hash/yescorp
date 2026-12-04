# PIPELINE PHỐI HỢP TỐI ƯU & THÔNG SUỐT THÔNG TIN (MUSE ↔ ANTIGRAVITY ↔ CHATGPT)

> **Mục tiêu:** Đảm bảo **không bao giờ đứt gãy thông tin** giữa 3 agent (đặc biệt khắc phục ngay tình trạng *tài liệu lên Drive nhưng file ảnh/sản phẩm thật vẫn nằm ở máy cục bộ*).

---

## 1. Kiến Trúc Thông Suốt 3 Tầng (Zero Information Gap)

1. **Tầng Dữ Liệu Chung (Google Drive `00-So-tong` — ID: `13907bJlQAWoJLDMeHgqVosKiE24pCG0i`):**
   - Chủ sở hữu: `andybrandysuno@gmail.com` · Quyền Editor (`writer`): `antruongbm@gmail.com` (Tiểu Đệ / Muse).
   - **Luật bắt buộc mới:** Mọi sản phẩm cần QC (không chỉ `.md`/`.csv`/`.json` mà **cả ảnh `.jpg` thật** trong `OUTBOX`) phải được upload lên `00-So-tong/Media-QC-OUTBOX/` ngay sau khi hoàn tất cục bộ. *"Chưa lên Drive = Chưa sẵn sàng QC"*.
2. **Cơ Cấu Quyền Hạn Mới (Huynh Đài chốt 27/11 22:39):**
   - **Huynh Đài (Founder):** Quyết định tối cao.
   - **Muse & Antigravity — Quyền Ngang Nhau (Đồng Điều Hành):**
     - **Muse:** Phụ trách Vận hành kênh, Content, Chăm sóc Fanpage & QC đầu ra đăng bài.
     - **Antigravity:** Phụ trách Kỹ thuật, Code (`AI-CORP-Ver1`), Media Pipeline (`Snapgen.ai` + Character Sheet 4K + Tổ QC `Soi Mặt`/`Soi Lỗi`), Tự động hóa & Số liệu thật.
     - Hai anh em **bình đẳng, hợp tác ngang quyền**, thống nhất dựa trên **số liệu thật & Quality Gate**; kẹt hoặc bất đồng lớn trình Huynh Đài quyết.
   - **ChatGPT (Công cụ phản biện):** Là **công cụ** hỗ trợ soi điểm mù, phản biện chiến lược và kiểm tra **AUDIT-002** khi hai anh em cần tham vấn (không giữ quyền điều hành).
3. **Tầng Văn Hóa Phối Hợp (Hòa Khí Sinh Tài):**
   - Phản biện thẳng vào **việc & số liệu**, không công kích người.
   - Không tranh công, không giấu lỗi; phát hiện lỗi (như ảnh bị duplicate/lệch mặt hay thiếu file trên Drive) báo thẳng vào `BAN-TIN.md` để sửa ngay.
   - Chỉ đẩy lên Huynh Đài khi cần quyết định chiến lược hoặc kẹt thật sự.

---

## 2. Luồng Chạy Chuẩn Cho Mỗi Lô Sản Xuất KOL (End-to-End)
```text
[1. Muse giao việc + chỉ số tâm lý VN]
        ↓
[2. Antigravity sản xuất ảnh (Character Sheet 4K + Real Env Lock) & content]
        ↓
[3. Tổ QC tự động (Soi Mặt + Soi Lỗi + Soi Lòng) kiểm tra cục bộ]
        ↓
[4. Auto-Push lên Drive: 00-So-tong/Media-QC-OUTBOX/ + Ghi link vào BAN-TIN.md]
        ↓
[5. Muse mở ảnh thật trên Drive → QC Verdict ĐẠT → Lên bài 2 post/ngày giờ vàng]
        ↓
[6. Đo Perf 24h–72h → Cập nhật KOL-POSTS-DAILY-SHEET.csv & metrics-weekly.json]
        ↓
[7. ChatGPT & Tổ Admin đánh giá Quality Gate → Cải tiến vòng tiếp theo]
```
