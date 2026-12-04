# SƠ ĐỒ CẤU TRÚC V2 — THƯ MỤC, TRI THỨC, NHÂN SỰ (BẢN NHÁP CHỜ FOUNDER DUYỆT)
> Claude CEO soạn 03/12/2026. Chưa áp dụng, chưa di chuyển file nào. Kế thừa `KIEN-TRUC-TRI-THUC-100-PAGE.md` (4 tầng tri thức), `CO-CAU-TAP-DOAN-MKT-AI-V1` (9 phòng, Head), `LUAT-PHAN-LUONG-THU-MUC.md`, `NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP/` và `40-NGHIEN-CUU/NGHIEN-CUU-MO-HINH-CONG-TY-AI-THANH-CONG`. Không nghiên cứu lại, chỉ vá 4 chỗ hở.

## 0. Bốn chỗ hở hiện tại
1. Thành phẩm đổ chung `Phong-X/OUTBOX/<loại>/<ngày>/`: không biết bài/ảnh thuộc dự án hay KOL nào, sau 1 tháng là rối.
2. File nghiên cứu nằm rải rác (40-NGHIEN-CUU, NGHIEN-CUU-MO-HINH-QUAN-TRI, 20-TRI-THUC-KOL-CONTENT, TIEU-DE-NHAN-BAN), không có nguồn trích dẫn và không có bản đồ.
3. Thẻ tri thức trên hub và file tri thức trên Drive là hai kho tách rời. Agent không biết bản nào mới.
4. Tri thức chỉ "kéo" (agent tự đi đọc), chưa có "đẩy" (bài học mới tự đến đúng người).

## 1. Mô hình công ty người thật → áp vào AI CORP
| Công ty người thật | AI CORP | Ở đâu |
|---|---|---|
| Điều lệ, nội quy | Tri thức tầng 0 + LUAT-NHA | `01-SOP-chung/` |
| Phòng ban | 9 phòng, mỗi phòng 1 Head | `Phong-<X>/` |
| Hồ sơ nhân sự + mô tả công việc | Sổ tay vai trò + bài học cá nhân | `Phong-<X>/NHAN-SU/<agent>.md` |
| Dự án / khách hàng | Dự án, KOL | `DU-AN/<MA-DU-AN>/` |
| Thư viện, R&D | Kho nghiên cứu theo chủ đề | `40-NGHIEN-CUU/<CHU-DE>/` |
| Đào tạo | Trường Học AI: onboarding, dọn tri thức tuần | `Phong-Truong-Hoc-AI/` |
| Báo cáo | Báo cáo ngày/tuần | `00-So-tong/30-BAO-CAO/` |
| Phần mềm quản lý | Hub (nguồn sự thật việc + thẻ) + Sheet (lớp xem) | hub, Sheet |

## 2. Cây thư mục V2 (chỉ phần đổi/thêm)
```
AI-AGENCY-HQ/
├── 00-So-tong/                  điều hành: luật, báo cáo, MAPPING
│   └── MAPPING-TRI-THUC.md      bản đồ mọi file tri thức/nghiên cứu (xuất từ tab MAPPING của Sheet)
├── 01-SOP-chung/                tầng 0 công ty
├── Phong-<X>/
│   ├── TRI-THUC-PHONG.md        tầng 1 phòng (Head giữ)
│   ├── NHAN-SU/<agent>.md       tầng 4 cá nhân: [VAI] sổ tay vai trò (Head ghi) · [BAI-HOC] (agent tự ghi, ≤30 mục)
│   └── OUTBOX/BAO-CAO/          CHỈ báo cáo của phòng, không chứa thành phẩm
├── Phong-PULSE/NGACH/<ngach>/   tầng 2 ngách (giữ nguyên)
├── DU-AN/                       MỚI — mọi thành phẩm nằm theo dự án
│   └── <MA-DU-AN>/              vd AI-KOL-AFFILIATE, GROUP-CHU-DE, FANPAGE-100
│       ├── DU-AN.md             mục tiêu, người giữ, KPI, link Sheet
│       ├── TRI-THUC-DU-AN.md    tầng 3 dự án: điều đúng riêng cho dự án này
│       └── <KOL-ID hoặc CHUNG>/ vd KHANH-LINH, MINH-THU, CHUNG
│           ├── CAPTION/<yyyy-mm>/   file tên: <KOL>-<chu-de>-<yyyy-mm-dd>.md
│           ├── ANH/<yyyy-mm>/
│           ├── VIDEO/<yyyy-mm>/
│           └── REF/             ảnh mẫu, character sheet bản dùng cho dự án
└── 40-NGHIEN-CUU/<CHU-DE>/      MỚI — gom mọi nghiên cứu theo chủ đề
    ├── QUAN-TRI-CONG-TY/        (chuyển dần NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP vào đây)
    ├── SOCIAL-CONTENT/          hook, format, giờ vàng
    ├── COMMUNITY-GROUP/         vd nghiên cứu nhóm Kevin Phạm
    └── KY-THUAT-AI/
```
**Vì sao theo tháng, không theo ngày:** 6 KOL × 3 loại × 30 ngày = 540 thư mục/tháng nếu chia ngày. Chia tháng chỉ 18; ngày nằm trong tên file.
**Mỗi file nghiên cứu bắt buộc** có mục `## NGUON` (link trích dẫn, ảnh ref, top post tương tác cao) và 1 dòng trong tab MAPPING.

## 3. Tri thức 5 tầng, ai đọc gì
| Tầng | File | Ai đọc | Ai ghi |
|---|---|---|---|
| 0 Công ty | `01-SOP-chung/TRI-THUC-CONG-TY.md` | tất cả | CEO |
| 1 Phòng | `Phong-X/TRI-THUC-PHONG.md` | agent phòng đó | Head phòng |
| 2 Ngách | `NGACH/<ngach>/TRI-THUC-NGACH.md` | agent làm page ngách đó | QC ngách |
| 3 Dự án | `DU-AN/<MA>/TRI-THUC-DU-AN.md` | agent có task trong dự án | người giữ dự án |
| 4 Cá nhân | `NHAN-SU/<agent>.md` | chính agent | [VAI]: Head · [BAI-HOC]: agent |

Agent mới nối vào chỉ đọc: tầng 0 → phòng được CEO phân → [VAI] của mình. Quyền đọc/sửa ghi trong tab MAPPING.

## 4. Luồng hai chiều kho tri thức ↔ agent
**Kéo (agent lấy):** `context_packet` của mỗi task trả về đúng 4 link: phòng, ngách, dự án, [VAI] của agent nhận + top 5 thẻ hub cùng KOL. Agent không phải tự đi tìm.
**Đẩy (kho phát xuống):**
1. Agent học được điều mới → `knowledge_submit` (hub là nguồn sự thật cho thẻ).
2. Head/QC duyệt thẻ → hub gắn thẻ vào tầng (phòng/ngách/dự án) và đặt cờ "có cập nhật" cho mọi agent thuộc tầng đó.
3. Agent gọi `whoami`/heartbeat đầu phiên → thấy "N bài học mới cho vai của bạn" → đọc rồi xác nhận.
4. Đêm 23:00, script Antigravity xuất thẻ đã duyệt từ hub ra file tầng trên Drive (để người và AI ngoài hub đọc được). Drive là bản sao, hub là bản gốc.
5. Chủ nhật, Trường Học AI dọn: gộp thẻ trùng, hạ thẻ quá hạn, thăng thẻ đúng ở ≥3 ngách lên phòng.

## 5. Hub chặn sai cấu trúc (sau khi duyệt)
`task_deliver` của việc produce/content/design kiểm link nằm dưới `DU-AN/<MA>/<KOL>/<LOAI>/`; sai thì trả lỗi kèm đường đúng. Việc nghiên cứu phải có mục NGUON. Build: Antigravity + Claude, deploy khi Founder OK.

## 6. Cách chuyển (không xoá gì)
- Áp cho file MỚI ngay sau khi Founder duyệt. File cũ giữ nguyên, ghi `_DA-CHUYEN.md` trỏ chỗ mới, chuyển dần trong tuần.
- Antigravity (Admin cây) tạo thư mục + đăng ký FOLDER-MAP. Muse thêm tab MAPPING vào Sheet.
- Claude cập nhật LUONG-CONTENT-PHAN-VAI-THU, prompt khởi động, thẻ hub, task đang chạy.

## 7. Vòng học liên tục: chỉ giữ content win, ngách win (bổ sung 03/12 theo Founder)
**Hiện trạng đo 03/12 13:15:** hub có khoảng 30 thẻ, 17 canonical. Nhưng 15 file TRI-THUC-PHONG và 9 file TRI-THUC-NGACH trên Drive đều **0 mục LEARNED**, 14 thẻ draft trên hub, 11 thẻ quá 24h chưa ai duyệt chéo (đính chính: các `_DE-XUAT-TRI-THUC` trên Drive chỉ có README, không có thẻ chờ). Nghiên cứu cũ (7 file quản trị, 4 file 40-NGHIEN-CUU, phần lớn 13 file 20-TRI-THUC-KOL-CONTENT) chưa chưng cất thành thẻ; chỉ báo cáo tâm lý đám đông đã thành 9 thẻ. Thẻ chưa gắn với số liệu bài đăng, nên chưa biết thẻ nào thắng.

**Nhịp hằng ngày (giờ VN):**
| Giờ | Ai | Việc |
|---|---|---|
| 06:30 | Muse (học) | Quét top post theo ngách và quốc gia → 3–5 thẻ `trend/lesson`, mỗi thẻ có link + số tương tác + ảnh ref |
| 10:00 | Antigravity (nghiên cứu) | Chưng cất 1 file nghiên cứu cũ/mới thành thẻ (tối đa 5 thẻ/file), gắn phòng/ngách/quốc gia |
| Khi viết | Antigravity/Muse | Ghi `the_dung` (KN-id) vào dòng CONTENT-BOARD → biết bài nào dùng thẻ nào |
| 21:00 | Muse | Điền reach_24h, bình luận, cảm xúc vào CONTENT-BOARD → `metric_report` |
| 22:00 | Hub (tự động — đang build ở luồng "Vòng học WIN", Founder đã duyệt; tiêu chí cuối theo bản code đó: đo 24h/72h, canonical khi thắng ≥3 lần trên ≥2 page) | Chấm thẻ (bản nháp cũ): bài dùng thẻ đạt ≥1,5× trung vị 14 ngày của page **và** tỉ lệ bình luận/cảm xúc ≥ trung vị (K-32) = 1 WIN. Thẻ 2 WIN → canonical. Thẻ 3 lần dưới trung vị → stale. |
| 23:00 | Script Antigravity | Xuất thẻ canonical ra file tầng trên Drive (phòng/ngách/dự án) + đặt cờ "bài học mới" cho đúng vai |
| CN 20:00 | Trường Học AI | Gộp thẻ trùng, thăng thẻ đúng ở ≥3 ngách lên phòng, ≥2 quốc gia lên công ty; báo Founder top 5 content win, top 3 ngách win |

**Ngách win:** xếp hạng ngách hằng tuần theo trung vị reach/bài và K-32. Ngách top 3 được thêm page/KOL; ngách đáy 2 tuần liền thì giảm nhịp đăng, không mở page mới.

**Đa quốc gia (goal sau 100 fanpage):** thêm chiều `quoc_gia` (VN trước, rồi mở thị trường mới) ở thẻ hub (`tags.market`), ở cây `DU-AN/<MA>/<QUOC-GIA>/<KOL>/…` và ở cột CONTENT-BOARD. Thẻ thắng ở VN chỉ là giả thuyết ở nước khác cho tới khi có 2 WIN tại đó.

**Đầu vào số liệu (điều kiện để vòng chấm 22:00 chạy):** đo 03/12: bộ đo xu hướng hub 0 mẫu, cột reach trên sheet trống từ 27/11.
| Bước | Ai | Từ đâu | Ghi vào |
|---|---|---|---|
| Thu số 24h mỗi bài (reach, cảm xúc, bình luận, share) | Muse, 21:00 hằng ngày | `facebook-cli` đọc insights các Page Muse đang quản lý | Cột reach_24h… trên CONTENT-BOARD + `metric_report` lên hub (kèm post_id, KN-id thẻ đã dùng) |
| Điền bù 27/11 → nay | Muse, một lần | như trên | như trên |
| Tự động hoá (không cần agent nhớ) | Antigravity (FORGE) | script gọi Graph API insights theo lịch | hub `metric_report` trực tiếp. Cần token Page đặt trong secret → **Founder duyệt** (nhóm secret) |
| Kiểm | CEO 21:30 | hub daily_stats | thiếu số bài nào thì tag người giữ trên room (R-26) |
Chưa có số thì thẻ giữ draft, không thăng hạng, không loại.
