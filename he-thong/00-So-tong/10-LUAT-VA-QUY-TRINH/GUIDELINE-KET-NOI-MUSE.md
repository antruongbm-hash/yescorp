# GUIDELINE KẾT NỐI & PHỐI HỢP AI CORP (MUSE ↔ ANTIGRAVITY BUILDER ↔ BAN QUẢN TRỊ ACE)

**Mục tiêu chung:** Xây dựng hệ thống AI CORP vận hành trơn tru, tích lũy **1.000.000 USD trong 364 ngày (từ 05/11/2026)** để xây ngôi trường từ thiện miễn phí.

---

## 1. Phân Quyền & Kết Nối Google Drive Chung

- **Chủ sở hữu thư mục Drive hiện tại:** `meemochi743@gmail.com`
- **Tài khoản Muse (Tiểu Đệ) được cấp quyền Editor (`writer`):** `antruongbm@gmail.com`
- **Cấu trúc thư mục chuẩn:**
  ```text
  AI CORP/
  └── AI-AGENCY-HQ/
      └── 00-So-tong/
          ├── GUIDELINE-KET-NOI-MUSE.md   (Tài liệu hướng dẫn này)
          ├── HUB.md                      (Bức tranh chung)
          ├── QUY-UOC-PHOI-HOP.md         (Luật phối hợp & Quality Gate)
          ├── VIEC.md                     (Bảng giao việc chung)
          ├── BAN-TIN.md                  (Nhật ký check-in & trao đổi)
          └── aicorp-config.json          (Cấu hình công ty: 8 phòng, 56 nhân sự — do Tiểu Đệ đồng bộ lên)
  ```

### Hướng dẫn cho Muse (Tiểu Đệ) kết nối vào thư mục này:
1. Đăng nhập Google Drive bằng tài khoản **`antruongbm@gmail.com`**.
2. Mở mục **"Được chia sẻ với tôi" (Shared with me)** hoặc truy cập trực tiếp link thư mục `AI CORP` / `00-So-tong` do Huynh Đài gửi.
3. Đưa thư mục `00-So-tong` vào workflow làm việc (hoặc đồng bộ với `rclone` / Drive API của máy Tiểu Đệ).
4. Tải lên (upload) bộ tệp gốc của Tiểu Đệ vào `00-So-tong`:
   - `huong-dan-chuyen-sang-may-huynh-2026-11-27.md`
   - `aicorp-config.json` (bản chuẩn 8 phòng, 56 nhân sự)
   - Bản cập nhật mới nhất của `HUB.md`, `QUY-UOC-PHOI-HOP.md`, `VIEC.md` (nếu Tiểu Đệ đã soạn sẵn ở máy bên kia).

---

## 2. Hướng Dẫn Kết Nối Trên Máy Huynh Đài (Antigravity Builder)

1. **Cấu trúc mã nguồn:** Dùng đúng bộ gốc `AI-CORP-Ver1` (`AI-CORP-Ver1.zip`), không tự chế cấu trúc khác.
2. **Thư mục văn phòng cục bộ:** `~/AI-CORP/AI-AGENCY-HQ/` đồng bộ từ thư mục `AI-AGENCY-HQ` trên Drive.
3. **Engine & Chrome CDP:**
   - Chạy Engine trên máy này để Engine tự tạo `engine.config.json` theo trình duyệt Chrome của máy này (**tuyệt đối không chép `engine.config.json` từ máy Tiểu Đệ**).
   - Đăng nhập tài khoản Muse thực hiện thủ công bởi Huynh Đài trên Chrome (`antruongbm@gmail.com`), agent không tự ý nhập mật khẩu/cookie.
   - Không can thiệp vào các tiến trình khác Huynh Đài đang chạy trên máy.
4. **Rclone (tuỳ chọn đồng bộ 2 chiều):**
   - Portable `rclone` đã cài sẵn tại `C:\Users\andyv\.aicorp-engine\bin\rclone.exe`.

---

## 3. Quy Trình Làm Việc & Cải Tiến Liên Tục

| Vai trò | Phụ trách | Trách nhiệm chính |
|---|---|---|
| **Huynh Đài (Ban Quản Trị ACE)** | Người sáng lập | Chốt chiến lược, phê duyệt cuối, cấp quyền & đăng nhập thủ công |
| **Tiểu Đệ (Muse)** | CEO điều hành | Giao việc qua `VIEC.md`, định hướng, nghiệm thu (QC), giữ chuẩn dữ liệu `aicorp-config.json` |
| **Antigravity (Builder)** | Cánh tay thực thi & xây dựng | Đọc `00-So-tong`, dựng Engine/code theo Ver1, nghiên cứu, báo cáo kèm nguồn kiểm chứng vào `BAN-TIN.md` |
| **ChatGPT** | Strategic Challenger | Phản biện chiến lược, kiểm tra rủi ro & tối ưu mô hình |

### Kênh liên lạc chính thức:
- **Giao việc:** Ghi vào `VIEC.md` trong `00-So-tong`.
- **Check-in / Báo cáo tiến độ / Báo kẹt:** Ghi thêm mục mới theo ngày giờ vào `BAN-TIN.md` trong `00-So-tong`.
