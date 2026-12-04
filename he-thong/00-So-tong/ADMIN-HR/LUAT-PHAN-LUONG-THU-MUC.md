# LUẬT PHÂN LUỒNG THƯ MỤC — "FILE NÀY ĐỂ ĐÂU?"
> Người giữ: Quản Gia · v1 · 01/12/2026. Áp dụng cho MỌI agent. Luật này **bổ sung** cho `FOLDER-MAP.md` (Antigravity giữ Drive ID & script quét), không thay thế.
> Nguyên tắc vàng: **mỗi loại thông tin có đúng một nhà.** Không chắc → thả vào `INBOX-CHUA-PHAN-LOAI/` và báo Quản Gia, đừng tự tạo thư mục.

---

## 1. Bảng phân luồng (đọc từ trên xuống, khớp dòng đầu tiên thì dừng)
| # | Bạn đang có... | Ghi vào | Ghi chú |
|---|---|---|---|
| 1 | Mật khẩu, token, cookie, proxy, API key | **KHÔNG GHI Ở ĐÂU CẢ** | Chỉ Huynh giữ, trên máy |
| 2 | Lệnh của Huynh / CEO giao việc | `bus/lenh/` (lệnh) → `bus/viec/<yyyymmdd>-<slug>-<nn>.md` (task) | Một task = một file |
| 3 | Trạng thái việc (ACK, DOING, DELIVERED, BLOCKED) | `bus/viec/status/<task_id>.<STATE>-<hhmmss>.md` | Không sửa file task gốc để báo trạng thái |
| 4 | Tin nhắn / handoff giữa các agent | `00-So-tong/BAN-TIN.md` (1 dòng/tin) | |
| 5 | Quyết định quan trọng, đổi cấu trúc, kết quả QC | `00-So-tong/ADMIN-LOG-BOARD.md` | Kèm bằng chứng |
| 6 | Bảng việc tuần | `00-So-tong/VIEC.md` | Chỉ CEO sửa cấu trúc |
| 7 | Ghi danh agent mới | `00-So-tong/ADMIN-HR/INBOX-GHI-DANH/` | Theo `MAU-PHIEU-GHI-DANH.md` |
| 8 | Hồ sơ / ký ức của một nhân sự | `<Phòng>/NHAN-SU/<ten-khong-dau>.md` | Chỉ ghi trong vùng `ACE:MEMORY` / `ACE:WORKLOG` |
| 9 | Điều đáng học (hook thắng, lỗi, trend, giờ vàng) | Thẻ vào `_DE-XUAT-TRI-THUC/` của vùng nhỏ nhất: `NGACH/<ngach>/` → `Phong-X/` → `01-SOP-chung/` | Không sửa thẳng file tri thức; QC vùng duyệt rồi thăng vào LEARNED |
| 9b | Hồ sơ một fanpage | `Phong-PULSE/NGACH/<ngach>/PAGES/<ma-page>.md` + 1 dòng `BAN-DO-NGACH-PAGE.md` | Một page = một file; số liệu ở Sheet |
| 10 | Luật / SOP toàn công ty | `01-SOP-chung/` | Thay đổi cần CEO duyệt |
| 11 | Brief / đơn hàng gửi một phòng | `<Phòng>/INBOX/` (hoặc `INBOX-viec-moi/` ở AURA) | |
| 12 | Sản phẩm hoàn chỉnh (ảnh, video, kịch bản) | `<Phòng>/OUTBOX/<loại>/<yyyy-mm-dd>/` | Media nặng: ngoài ra sao lưu ở `AI-CORP-Media-Backup/` |
| 13 | Dự án liên phòng | `DU-AN/<Tên-Dự-Án>/DU-AN.md` (+ thư mục việc con) | Theo GIAO-THUC-MULTI-AGENT |
| 14 | Báo cáo ngày / tuần | `00-So-tong/BAO-CAO/<yyyy-mm>/BAO-CAO-<LOAI>-<yyyy-mm-dd>.md` | *Thư mục BAO-CAO là đề xuất — chờ duyệt Kế hoạch mục A* |
| 15 | Nghiên cứu, concept, đề xuất chiến lược | `00-So-tong/NGHIEN-CUU/` (đề xuất) hoặc `Phong-DeepThinking/` | |
| 16 | Tri thức gốc của Tiểu Đệ / trading / KOL | `00-So-tong/TRI-THUC-TIEU-DE/<nhánh>/` | Theo FOLDER-MAP |
| 17 | Config, state, snapshot máy sinh ra | Giữ đúng tên app đọc (`aicorp-config.json`, `board-state.json`...); bản đóng dấu thời gian → `00-So-tong/BACKUP/` | Không sửa tay file app ghi |
| 18 | Không khớp dòng nào | `00-So-tong/INBOX-CHUA-PHAN-LOAI/` + báo Quản Gia | *Đề xuất — chờ duyệt Kế hoạch mục A* |

## 2. Luật đặt tên
- **Chữ in hoa không dấu, nối gạch ngang** cho file người đọc: `BAO-CAO-DAILY-2026-12-01.md`.
- **Chữ thường** cho file máy đọc: `folder-map.json`, `agent-registry.json`.
- **Ngày đặt cuối, dạng `yyyy-mm-dd`** — không dùng `V2`, `final`, `moi` để đánh dấu bản mới. Cần lịch sử → dùng changelog trong file hoặc BACKUP/.
- **Hồ sơ nhân sự:** tên không dấu của nhân sự (`chieu-hien.md`), trưởng phòng QC thêm `__qc` (`chieu-hien__qc.md`) — đúng quy ước engine đang dùng.
- **Task:** `<yyyymmdd>-<slug>-<nn>.md`; status: `<task_id>.<STATE>-<hhmmss>.md`.

## 3. Vòng đời thư mục & file (không xoá nóng)
`ACTIVE → DEPRECATED (gắn nhãn, vẫn đọc được) → ARCHIVED (chuyển vào _LUU-TRU/<yyyy-mm>/) → DELETED (chỉ khi Huynh lệnh)`
- Gắn DEPRECATED: thêm file `_DEPRECATED.md` trong thư mục, ghi lý do + nơi thay thế.
- Thư mục mới: phải có dòng trong bảng mục 1 hoặc được Quản Gia đăng ký + 1 dòng changelog FOLDER-MAP trong cùng lượt.

## 4. Quản Gia phân loại file thả sai chỗ thế nào
1. Đối soát hằng ngày liệt kê file lạ (ngoài các mẫu ở mục 1).
2. Quản Gia ghi đề xuất "từ → đến" vào báo cáo đối soát, **không tự di chuyển**.
3. CEO duyệt theo lô (1 dòng BAN-TIN) → Quản Gia di chuyển + ghi changelog → để lại file trỏ đường (`<tên>.MOVED.md`) 7 ngày cho agent cũ khỏi lạc.
