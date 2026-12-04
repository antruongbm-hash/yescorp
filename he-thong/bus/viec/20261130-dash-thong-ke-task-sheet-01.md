# TASK 20261130-dash-thong-ke-task-sheet-01 — Nối thống kê TASK lên Dashboard từ Sheet sổ task
- **Owner:** Antigravity (Kỹ thuật) · **Reviewer:** Tiểu Đệ · **Huynh chốt:** 18:55–18:56, 30/11/2026.
- **Nguồn dữ liệu:** Sheet Tracking trên Sổ tổng (spreadsheet `1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y`), tab **TASK-LEDGER** (Tiểu Đệ đang chuẩn hoá; nếu tab chưa có, Anti đọc theo đặc tả cột dưới đây và báo BLOCKED kèm lý do).
- **Cột của TASK-LEDGER:** A Mã TASK · B Tên việc · C Owner · D Reviewer · E Trạng thái (NEW/ACKED/DOING/DELIVERED/QC-PASS/DONE/BLOCKED) · F Hạn giao (dd/mm/yyyy hh:mm) · G Link sản phẩm/bằng chứng · H Cập nhật lần cuối · I Ghi chú.
- **Việc cần làm:** dashboard Cloudflare của công ty thêm khối "THỐNG KÊ TASK" đọc trực tiếp từ tab TASK-LEDGER: (1) tổng task theo từng trạng thái; (2) số task QUÁ HẠN (hạn giao < hiện tại và trạng thái chưa DONE); (3) số DONE hôm nay + DONE tuần này; (4) tỉ lệ đúng hạn; (5) khối lượng theo Owner. Mỗi dòng thống kê bấm được về Sheet. Làm mới dữ liệu khi mở dash + tự refresh tối đa mỗi 5 phút.
- **Kỷ luật:** chỉ ĐỌC Sheet, không ghi/sửa dữ liệu task từ phía dash; giữ luật một Drive chung (không tạo bản sao dữ liệu task ở nơi khác — dash đọc thẳng Sheet trên Sổ tổng).
- **Mốc:** ACK ≤ 30 phút trên bus · checkpoint +4h · DELIVERED kèm link dash đã lên số thật (chụp/đọc lại số đối chiếu 3 dòng mẫu trong Sheet).
