id: 20261130-build-folder-map-admin-01
title: BỔ SUNG SPEC từ tư vấn ChatGPT (Muse hợp nhất, 01:35, 30/11/2026)
from: muse
to: antigravity
type: task-addendum
state: SUPPLEMENT (đọc cùng prompt chính)

ChatGPT (kênh phản biện độc lập) đã duyệt thiết kế và đề xuất nâng cấp — Muse hợp nhất, chọn 3 điểm đưa vào v1 vì rẻ và tránh phải sửa lại sau; các điểm còn lại (freshness theo tài liệu, dependency graph) để v2, KHÔNG làm ở v1:
1. **Định danh chính = folder ID**, đường dẫn chỉ là thuộc tính (đổi tên/di chuyển không làm gãy map). Script quét đối chiếu theo ID + parent ID + trạng thái tồn tại + số file, không chỉ theo đường dẫn.
2. **Changelog có phiên bản**: mỗi thay đổi ghi trước/sau + lý do, không ghi đè lịch sử (spec chính đã có changelog — bổ sung yêu cầu không-xoá-dòng-cũ, giống luật BAN-TIN).
3. **Vòng đời folder + 2 trạng thái lỗi phải bắt được**: trạng thái ACTIVE → DEPRECATED → ARCHIVED → DELETED (không xoá ngay folder chết); script quét phải cảnh báo riêng folder UNREGISTERED (có thật chưa đăng ký) và ORPHAN_RECORD (đã đăng ký mà folder không tồn tại).
4. **Chỉ số sức khỏe cây** trong báo cáo quét: Tree Health = folder hợp lệ & đủ metadata / tổng folder ACTIVE × 100% (mục tiêu ≥98%).
Kiến trúc giữ nguyên 1 Central Registry duy nhất (hybrid: các nhánh có Local View dẫn xuất để xem, không có registry riêng cạnh tranh) — khớp bài học 2 cây song song.
