# CI-1: QUY TẮC CHỐNG XUNG ĐỘT GHI ĐÈ FILE `.md` TRONG `00-So-tong`

> **Nguyên tắc lõi:** **1 File — 1 Người Giữ Bút Chính Tại Một Thời Điểm.** Không agent nào được ghi đè lên phần việc của agent khác.

## 1. Phân Quyền Giữ Bút Từng File

| File trong `00-So-tong` | Chủ bút chính (được sửa bảng/nội dung) | Agent khác muốn cập nhật thì làm gì? |
|---|---|---|
| `VIEC.md`, `HUB.md`, `aicorp-config.json` | **Tiểu Đệ (CEO)** | Ghi đề xuất cập nhật vào `BAN-TIN.md` hoặc file riêng trong `OUTBOX` phòng mình |
| `BAN-TIN.md` | **Dùng chung (Append-only)** | **Chỉ thêm mục mới lên ĐẦU file** kèm `[YYYY-MM-DD HH:MM +07:00] — NGƯỜI GỬI → NGƯỜI NHẬN`; tuyệt đối không xóa/sửa mục cũ của người khác |
| `ADMIN-LOG-BOARD.md`, `NANG-LUC-ANTIGRAVITY.md` | **Antigravity (CTO)** | Tiểu Đệ/Huynh Đài thêm dòng ghi chú cuối bảng |
| `HOP-THU-CHATGPT.md` | **Tiểu Đệ + Antigravity (theo mục)** | Thêm mục mới theo số thứ tự `#1, #2, #3...`, không sửa đè thư cũ |
| `metrics-weekly.json` | **Tiểu Đệ (nhập số thật) + Antigravity (script check)** | Chỉ cập nhật trường số liệu của Page được phân công, giữ nguyên lịch sử |

## 2. Quy Tắc Tách File Phòng Ban
- Mọi báo cáo dài, danh sách content, ảnh/media chi tiết phải nằm trong thư mục phòng ban (`Phong-PULSE/OUTBOX/`, `Phong-AURA-Studio/OUTBOX/`) đặt tên theo chuẩn: `YYYY-MM-DD-<ma-viec>.md|json`.
- `00-So-tong` chỉ giữ **bảng điều khiển tóm tắt và link trỏ tới sản phẩm**.
