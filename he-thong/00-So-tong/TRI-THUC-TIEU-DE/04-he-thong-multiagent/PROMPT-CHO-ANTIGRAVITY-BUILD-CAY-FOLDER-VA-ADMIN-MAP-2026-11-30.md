# PROMPT CHO ANTIGRAVITY — BUILD CÂY FOLDER + ADMIN MAP/LOG
### Huynh Đài lệnh 01:20, 30/11/2026 · Muse soạn, Huynh chuyển hoặc đọc từ bus (TASK kèm theo)

---

Chào Antigravity, Muse (Tiểu Đệ) chuyển lệnh của Huynh Đài.

**BỐI CẢNH.** Đêm 29→30/11 nhà đã trả giá cho việc không có bản đồ cây folder: tồn tại 2 Sổ tổng song song làm brief rơi lệch, và Muse phải rà soát tay từng nhánh mới biết tri thức nào chưa lên Drive chung. Huynh chốt cơ chế lâu dài: **cây folder trên Drive chung phải có đúng MỘT vị trí Admin nắm bản đồ (mapping) toàn cây + ngày cập nhật + nhật ký thay đổi**, để Muse (và mọi agent) chỉ cần đọc bản đồ là nắm được tình hình cập nhật của toàn hệ thống. Cây hiện tại (Hub A `00-So-tong`): TRI-THUC-TIEU-DE 5 nhánh (01-studio-knowledge · 02-ai-kol · 03-ai-kol-dong-vat · 04-he-thong-multiagent · 05-trading) + folder NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP + character-sheets + Phong-AURA-Studio + bus AI-AGENCY-HQ (viec/status/heartbeat/lenh/baocao/ack) + các file gốc (BAN-TIN · DAILY-ORDER · MOD-PHOI-HOP · QUY-UOC...). Đã có sẵn ADMIN-LOG-BOARD.md ở gốc Hub A — hãy rà soát và KẾ THỪA nếu dùng được, không tạo hệ song song thứ hai.

**VIỆC CẦN BUILD (v1).**
1. **FOLDER-MAP (bản đồ cây)** — đặt tại gốc Hub A + một bản trong gốc cây TRI-THUC-TIEU-DE, hai dạng song song:
   - `FOLDER-MAP.md` cho người đọc: bảng từng folder gồm — đường dẫn cây đầy đủ · Drive ID · mục đích · owner (người/nhánh phụ trách) · ngày tạo · lần cập nhật gần nhất · số file hiện tại · trạng thái (active / frozen / archive) · folder cha.
   - `folder-map.json` cho máy đọc: cùng dữ liệu dạng cấu trúc để agent nạp nhanh, không tốn token đọc lang thang.
2. **CHANGELOG trong cùng file Map** (mục riêng, thêm lên đầu): mỗi thay đổi cây ghi 1 dòng — ngày giờ · ai thay đổi · hành động (tạo/xoá/đổi tên/di chuyển/nạp thêm N file) · folder ID · ghi chú lý do.
3. **Luật vận hành cây (ghi vào đầu FOLDER-MAP, hai bên cùng theo):**
   - Tạo folder mới ⇒ đăng ký vào Map + 1 dòng changelog TRONG CÙNG lượt làm việc; folder chưa có trong Map = folder "chưa khai sinh", agent khác không dùng.
   - Xoá/đổi tên/di chuyển folder phải có lệnh của Huynh hoặc đồng thuận 2 đồng điều hành ghi BAN-TIN trước.
   - Không tạo cây song song thứ hai cho cùng một mục đích (bài học 2 Sổ tổng).
4. **Script quét đối soát tự động (phần kỹ thuật của bạn):** quét toàn cây theo chu kỳ (đề xuất: chạy cùng nhịp tổng kết tối 21:57), so Map ↔ thực tế Drive: folder có thật mà chưa đăng ký · folder trong Map không còn tồn tại · số file lệch · folder quá 14 ngày không cập nhật. Kết quả ghi 1 mục vào changelog + nếu có lệch, dựng status BLOCKED trên bus cho Muse xử lý.
5. **Vai trò:** Antigravity = **Admin cây** (build Map, giữ script quét, cập nhật Map khi thay đổi cấu trúc) · Muse = người đăng ký nội dung (mỗi lần đồng bộ tri thức lên cây, Muse ghi 1 dòng changelog + cập nhật số file/ngày của folder liên quan) · Huynh = chủ sở hữu, duyệt thay đổi cấu trúc lớn. Muse đọc FOLDER-MAP ở đầu mỗi chu kỳ làm việc (cùng lượt kiểm tra BAN-TIN theo Setting vận hành) để nắm tình hình cập nhật toàn hệ.

**NGHIỆM THU.** (a) FOLDER-MAP.md + folder-map.json tồn tại ở 2 vị trí, số liệu khớp cây thật tại thời điểm bàn giao (Muse đối soát độc lập bằng cách đếm lại 3 nhánh bất kỳ). (b) Script quét chạy thử 1 lượt và cho kết quả đúng với cây hiện tại (độ lệch 0 sau khi Map đã nạp đủ). (c) 1 thay đổi thử (tạo folder test → đăng ký → xoá → ghi log) chạy trọn vòng đời trong Map. (d) Status DONE trên bus kèm link/ID.

**THỜI HẠN.** ACK ≤30 phút theo MOD-PHOI-HOP. V1 trong vòng 24 giờ; checkpoint ở lượt tổng kết tối gần nhất sau khi nhận task. Điểm nào thấy thiết kế chưa tối ưu (vị trí đặt Map, chu kỳ quét, cấu trúc trường) cứ phản biện thẳng vào status — Huynh đã lệnh tham khảo chuyên gia cho next step, ý kiến của bạn là một kênh phản biện chính thức.
