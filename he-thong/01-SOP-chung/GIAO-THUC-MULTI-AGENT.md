# GIAO THỨC KẾT NỐI ĐA NGUỒN AI AGENT & ĐA MÁY TÍNH (ACE AI CORP)

## 1. Kiến trúc Tách Biệt Dữ Liệu (Drive) và Tài Khoản Thực Thi (Host PC)
- **Toàn bộ dữ liệu công ty** nằm trong thư mục `AI-AGENCY-HQ` đồng bộ 2 chiều với **Google Drive**:
  - `BOARD.md`: Bảng tổng hợp toàn công ty theo thời gian thực.
  - `01-SOP-chung/TRI-THUC-CONG-TY.md`: Quy tắc cốt lõi của Ban Quản Trị ACE.
  - `<Phòng>/TRI-THUC-PHONG.md`: Tri thức nghiệp vụ dùng chung của phòng.
  - `<Phòng>/NHAN-SU/<nhân-sự>.md`: Hồ sơ, bộ nhớ và tiến độ riêng của từng nhân sự.
  - `DU-AN/<Tên-Dự-Án>/DU-AN.md`: Không gian phối hợp chung khi nhiều nhân sự/phòng ban cùng làm 1 dự án.
- **Tài khoản thực thi (Compute Accounts)** nằm cục bộ tại `~/.aicorp-engine/accounts.json` của từng máy tính (`Host PC`):
  - Mỗi máy tính có thể host nhiều tài khoản từ nhiều nguồn khác nhau: **Antigravity (MCP)**, **Codex CLI**, **Claude Code CLI**, **Gemini API**, **OpenAI-compatible API**, hoặc **Muse / Web Chrome Profile**.
  - Khi một tài khoản bị **hết quota token** (`QUOTA` / `429` / `usage limit`), Engine tự động đánh dấu tạm nghỉ tài khoản đó và chuyển đầu việc sang tài khoản khả dụng tiếp theo (trên cùng máy hoặc máy khác) mà **không làm thay đổi bất kỳ cấu trúc hay dữ liệu nào trên Drive**.

## 2. Quy trình chuẩn khi một AI Agent (qua MCP hoặc CLI) xử lý công việc
1. **Nhận ngữ cảnh**: Gọi `aicorp_read_context` (hoặc đọc trực tiếp 4 file `.md`: Công ty → Tri thức phòng → Nhân sự → Dự án).
2. **Nhận việc (Claim)**: Gọi `aicorp_claim_task` để khoá phiên làm việc trên `00-So-tong/CLAIMS/<taskId>.json`, tránh trùng lặp giữa các máy.
3. **Thực thi & Bàn giao**: Hoàn thành sản phẩm hoàn chỉnh. Có thể kèm mục `## Bàn giao cho dự án` (tự động ghi vào `DU-AN.md`) và `## Đóng góp tri thức phòng` (tự động bồi đắp vào `TRI-THUC-PHONG.md`).
4. **Nộp kết quả & Duyệt QC**: Gọi `aicorp_submit_task` → Trưởng phòng QC kiểm tra qua `aicorp_qc_review` (hoặc Engine tự chạy QC) → Xuất báo cáo chuẩn trình **Ban Quản Trị ACE**.
