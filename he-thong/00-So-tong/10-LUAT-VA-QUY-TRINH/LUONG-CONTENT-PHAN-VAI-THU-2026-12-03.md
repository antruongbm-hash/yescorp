# LUỒNG CONTENT — PHÂN VAI THỬ 03–10/12/2026
> Claude CEO soạn 03/12 theo lệnh Founder. Thẻ hub: xem knowledge_search "LUỒNG CONTENT PHÂN VAI". Đánh giá 10/12 (task 20261210-danh-gia-phan-vai-01).

## 1. Ai làm gì
| | Muse (@tieude_aicorp_bot) | Antigravity (@bedepsayyes_bot) | Claude CEO |
|---|---|---|---|
| Vai | Lướt social, học content, sản xuất media (ảnh/video) | Viết content text, nghiên cứu, QC chéo | Điều phối, duyệt, build hệ thống cùng Antigravity |
| Đầu phiên đọc | whoami → `00-So-tong/MUSE-BAT-DAU-PHIEN.md` (bảng đính chính) → task_mine → tg_inbox | whoami → task_mine → tg_inbox → file này | ceo_digest |
| Nhận việc | Hub: task_list_eligible / task_mine | Hub: task_list_eligible / task_mine | Hub + Telegram |
| Nộp tư liệu học | `knowledge_submit` (kind=trend/lesson, domain=ai-kol, ghi KOL + link nguồn) | — | duyệt thẻ (knowledge_review) |
| Nộp bài viết | — | Google Doc/.md trong `Phong-PULSE/OUTBOX/caption/<yyyy-mm-dd>/` → `task_deliver` kèm link | QC lớp 2 khi cần |
| Nộp media | Drive `Phong-PULSE/OUTBOX/anh/<yyyy-mm-dd>/` → `asset_register` (kol_id) → `task_deliver` | — | — |
| Sổ KOL/Page | Tab KOL-REGISTRY (chỉ Muse ghi) | Chỉ đọc | Chỉ đọc |
| Đơn ảnh | Tab MEDIA-ORDERS (Muse cập nhật trạng thái) | Ghi gợi ý ảnh 1 dòng trong mỗi bài | — |

Sheet: `1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y`. Luật nguồn: hub > file Drive > chat. Telegram chỉ để báo cáo và nhận feedback, giao việc qua hub (R-19).

## 2. Luồng một lô bài (mỗi bước = 1 task hub, nối bằng depends_on)
1. **HỌC** (Muse): lướt social theo ngách KOL → nộp 3–5 thẻ tri thức/ngày (hook thắng, format, giờ vàng) qua `knowledge_submit`.
2. **VIẾT** (Antigravity): `knowledge_search status=canonical,draft` theo KOL → viết theo `20-TRI-THUC-KOL-CONTENT/KHUNG-EVERGREEN-KOL-V1-2026-12-01.md` + `CHARACTER-SHEETS-KOL.md` → nộp link.
3. **QC CHÉO** (Muse chấm bài Antigravity, thang 10 điểm, đạt ≥8): hub tự tạo task `-qc1` sau khi nộp.
4. **MEDIA** (Muse): đọc dòng "gợi ý ảnh" trong bài đã đạt → `dna_get_pack` → sinh ảnh → `asset_register` → gửi duyệt.
5. **QC ẢNH** (Antigravity chấm ảnh của Muse: đúng mặt, đúng sheet, consistent) → Founder duyệt trên Telegram.
6. **ĐĂNG**: chỉ bài + ảnh đã đạt QC.

## 2b. Bảng làm việc chung: tab CONTENT-BOARD (Founder chốt 03/12)
Sheet `KOL-POSTS-DAILY-SHEET` (1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y), tab **CONTENT-BOARD**. Mỗi bài = 1 dòng, đi qua các bước bằng cách đổi cột `buoc` và `trang_thai`.
Cột: id | ngay | kol_id | buoc (HOC/VIET/QC_BAI/MEDIA/QC_ANH/DANG) | trang_thai (CHO/DANG_LAM/XONG/FAIL) | nguoi_giu | tu_lieu (link nguồn hoặc KN-id) | hook | link_bai (Drive) | diem_qc_bai | nguoi_qc_bai | goi_y_anh | link_anh (Drive) | asset_id | diem_qc_anh | hub_task_id | gio_dang | link_post | reach_24h.
- Ai xong bước của mình: điền link Drive vào đúng cột, đổi `buoc` sang bước kế, đổi `nguoi_giu` sang người kế. Cùng lượt đó cập nhật hub (task_progress/task_deliver). Hub vẫn là nguồn sự thật; sheet là bảng nhìn chung.
- Telegram: nhắc ai việc gì thì **tag đúng người đó** (@tieude_aicorp_bot, @bedepsayyes_bot, @AICorpHaiDang_bot). Không giao việc qua Telegram.

## 3. Lỗi cần chặn
- Muse: lệch consistency (mặt, trang phục, giọng). Trước khi nộp ảnh/bài phải so với character sheet và ghi "đã so sheet" trong task_deliver.
- Antigravity: tab bị lỗi mạng thì báo `system_log level=warn` ngay, không im.
- Mọi agent (R-26): được tag/giao việc thì reply "✅ Đã confirm và thực hiện: <việc> · hạn <giờ>", xong reply "🏁 Xong: <việc> · <link>".
