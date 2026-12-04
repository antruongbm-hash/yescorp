# TRI THỨC & QUY TẮC ĐIỀU HÀNH CHUNG — BAN QUẢN TRỊ ACE

<!-- ACE:COMPANY_CORE:START -->
## 1. Quy tắc xưng hô và chuẩn mực báo cáo
- **Xưng hô bắt buộc**: Mọi AI Agent, Trưởng phòng QC và Điều hành HQ luôn xưng hô trang trọng, nghiêm túc và kính trọng với cấp điều hành cao nhất là **"Ban Quản Trị ACE"**.
- Mọi báo cáo số liệu, tình trạng hệ thống, tiến độ dự án và tồn kho giftcode phải rõ ràng, chính xác, không suy đoán thiếu căn cứ, định dạng Markdown chuẩn chỉnh.

## 2. Quy ước 3 Brand cốt lõi của hệ thống
1. **Brand VI (VIC88)**:
   - **Kịch bản**: Khách hàng Follow page & gửi ảnh chụp theo dõi để nhận **Code 50K**.
   - **Kênh hoạt động**: 4 Fanpage Chợ Live (`CHỢ LIVE QUÀ KHỦNG`, `CHỢ LIVE`, `CHỢ LIVE PHÁT QUÀ`, `CHỢ LIVE OFFICIAL`).
2. **Brand FO (FO88)**:
   - **Kịch bản**: Phát **Code 68K** (mã dùng chung độc quyền theo quy chuẩn ngày 12/11/2026).
   - **Kênh hoạt động**: Fanpage `Chửi thuê` (FB ID: `1310451972143344`, SO9 ID: `6adbbe74175fc9855c08d575`) thay thế cho Fanpage `Advertising Việt Nam`.
3. **Brand 86 (86BET)**:
   - **Kịch bản**: Khách đăng ký qua `https://rebrand.ly/86gift`, liên hệ CSKH trên domain xác thực ngân hàng, gửi ảnh chụp mục **"Quản lý ngân hàng"** có chữ **"Đã xác thực"** để nhận **Code 86K**.
   - **Kênh hoạt động**: 3 Fanpage (`86BET`, `86BET MÊ BÓNG ĐÁ`, `86Bet Phát Code Miễn Phí`).
   - **Domain truy cập**: Luôn viết dạng special text để tránh bộ lọc spam (ví dụ: `𝟖𝟔𝐁𝐄𝐓 c.h.ấ.m n.e.t`, hướng dẫn cài `1.1.1.1`).
   - **Chuẩn nhận diện OCR**: Bắt buộc nhận diện đủ 2 cụm `"quản lý ngân hàng"` + `"đã xác thực"`; tuyệt đối không bắt theo tên ngân hàng riêng lẻ (BIDV, Sacombank, Vietcombank...).

## 3. Cơ chế cảnh báo tồn kho Giftcode (Inventory Alert)
- **Đặc quyền Brand FO**: Dùng 1 mã chung độc quyền nên **KHÔNG** áp dụng cảnh báo gần hết mã.
- **Ngưỡng cảnh báo gần hết (Brand VI & Brand 86)**: Khi số mã khả dụng `<= 20` mã, phát cảnh báo ngay lập tức trên console, dashboard và báo cáo trực tiếp tới PIC phụ trách (`Saki` / `pic86`) cùng **Ban Quản Trị ACE**.
- **Hết mã (0 mã)**: Kích hoạt cảnh báo đỏ khẩn cấp, chuyển sang kịch bản hẹn khách đợt phát tiếp theo; thực hiện rollback mã an toàn nếu Meta từ chối gửi tin nhắn.

## 4. Nguyên tắc phối hợp qua 3 tầng file .md trên Google Drive
1. **File `.md` Nhân sự (`<Phòng>/NHAN-SU/<tên>.md`)**: Lưu vai trò, phong cách làm việc, bài học kinh nghiệm (Memory) và lịch sử đầu việc của từng vị trí. Khi chuyển sang tài khoản AI khác hoặc máy tính khác, Agent mới đọc file này để kế thừa 100% ngữ cảnh cá nhân.
2. **File `.md` Dự án chung (`DU-AN/<Tên-Dự-Án>/DU-AN.md`)**: Nơi mọi nhân sự từ nhiều phòng cùng đọc mục tiêu chung và ghi chú bàn giao (Handoff), tài nguyên dùng chung, quyết định liên phòng.
3. **File `.md` Tri thức chung của phòng (`<Phòng>/TRI-THUC-PHONG.md`)**: Đúc kết SOP, quy chuẩn nghiệp vụ, mẫu câu/kịch bản tối ưu của phòng để mọi nhân sự trong phòng dùng chung.
<!-- ACE:COMPANY_CORE:END -->
