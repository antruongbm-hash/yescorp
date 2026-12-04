# KẾ HOẠCH TÁI CẤU TRÚC & CÁC LỰA CHỌN — ADMIN & HR
> Claude (CEO) soạn 01/12/2026 sau khi rà toàn bộ `AI-AGENCY-HQ`. **Chưa di chuyển, đổi tên hay xoá file nào.** Mỗi mục có lựa chọn + khuyến nghị; Huynh chỉ cần gật/đổi theo mã (A, B, C...).

---

## 0. Đọc vị trở ngại của Huynh (để các lựa chọn bên dưới bám đúng gốc)
1. **Số agent tăng nhanh hơn khả năng phối hợp.** Muse, Antigravity, ChatGPT, Codex, Claude, bot, giờ thêm iMuse đa tài khoản. Mỗi agent mới = Huynh phải giải thích lại từ đầu → Huynh thành nút cổ chai.
2. **Nhiều "nguồn sự thật" trôi lệch nhau:** config nói 9 phòng, ổ đĩa có 15; 2 bản FOLDER-MAP khác nhau; số Page active lệch giữa `10-AI-KOL-PROFILES`, `KOL-POSTS-DAILY-SHEET` và `HO-SO V3` (theo rà soát của luồng khác, chưa đối chiếu lại).
3. **Viết luật nhiều hơn chạy luật.** Đã có FOLDER-MAP, ADMIN-LOG-BOARD, GUIDELINE mục 6, CO-CAU-TO-ADMIN, HO-SO V3... nhưng không ai được giao giữ chúng khớp nhau hằng ngày.

=> Vì vậy thiết kế Admin & HR theo 3 nguyên tắc: **(1) một cửa vào duy nhất** cho agent mới, **(2) kế thừa – không tạo hệ song song**, **(3) đo bằng script, không bằng cảm giác.** Tôi cố tình KHÔNG viết thêm tài liệu dài; mọi thứ gói trong 1 thư mục `ADMIN-HR/` và 1 script.

## Đã làm hôm nay (đều là file mới, đảo ngược được)
| File | Vai trò |
|---|---|
| `ADMIN-HR/00-BAT-DAU-TAI-DAY.md` | Cửa vào duy nhất cho mọi agent mới (6 bước, 10 luật, tự kiểm) |
| `ADMIN-HR/01-DIEU-LE-TONG-QUAN-ADMIN-HR.md` | Điều lệ vị trí "Quản Gia": phạm vi, quyền hạn, RACI, nhịp, KPI |
| `ADMIN-HR/LUAT-PHAN-LUONG-THU-MUC.md` | Bảng "file này để đâu" 18 dòng + luật đặt tên + vòng đời |
| `ADMIN-HR/agent-registry.json` + `SO-DANG-KY-AGENT.md` | Sổ đăng ký tài khoản agent (mở rộng GUIDELINE mục 6) |
| `ADMIN-HR/MAU-PHIEU-GHI-DANH.md` + `INBOX-GHI-DANH/` | Phiếu ghi danh, quy trình đề xuất → CEO chốt |
| `ADMIN-HR/tools/admin-hr-audit.mjs` | Script đối soát config ↔ thư mục ↔ hồ sơ ↔ sổ (chỉ đọc) |
| `ADMIN-HR/BAO-CAO-DOI-SOAT-2026-12-01.md` | Kết quả chạy lần đầu |
| `Phong-HQ/NHAN-SU/claude.md`, `antigravity.md`, `quan-gia.md` | Hồ sơ còn thiếu của lãnh đạo + vị trí mới |

---

## A. Sổ tổng `00-So-tong` quá tải (53 file ở gốc)
**Ràng buộc kỹ thuật đã kiểm:** 17 file đang được code đọc theo tên cố định (`build-board.mjs`, `engine.mjs`, `media-backup.mjs`, `metrics-gate.mjs`, `telegram-feedback-sync.mjs`, `folder-map-admin.mjs`...). Di chuyển chúng sẽ làm gãy dashboard/engine.

| Lựa chọn | Mô tả | Rủi ro |
|---|---|---|
| **A1 — Gom phần "lạnh", giữ nguyên phần "nóng"** ⭐ | Giữ ở gốc ~18 file máy đọc + bảng điều hành. Chuyển ~35 file còn lại vào 4 thư mục con (dưới). Để file trỏ đường `.MOVED.md` 7 ngày. | Thấp — không đụng file code đọc |
| A2 — Tái cấu trúc toàn bộ + sửa code | Chuyển cả file nóng, Antigravity sửa đường dẫn trong engine/board | Cao — đang có deploy hub + phân luồng bot chạy cùng ngày |
| A3 — Giữ nguyên, chỉ thêm mục lục | Viết `MUC-LUC.md` liệt kê 53 file | Không giải quyết lộn xộn, chỉ che đi |

**Khuyến nghị A1.** Cấu trúc đích:
- **Giữ ở gốc (code đọc / bảng điều hành):** `HUB.md`, `VIEC.md`, `BAN-TIN.md`, `ADMIN-LOG-BOARD.md`, `QUY-UOC-PHOI-HOP.md`, `MOD-PHOI-HOP-...-2026-11-29.md`, `FOLDER-MAP.md`, `folder-map.json`, `MANIFEST.json`, `MANIFEST-LATEST.md`, `aicorp-config.json`, `board-state.json`, `engine-status.json`, `metrics-weekly.json`, `METRICS-QUALITY-GATE.md`, `TELEGRAM-FEEDBACK-INBOX.md`, `KOL-POSTS-DAILY-SHEET.csv`, `CHARACTER-SHEETS-KOL.md`, `METHOD-NOTE-KOL-NGOAI-CO-EF.md`, `HOP-THU-CHATGPT.md`.
- **`10-LUAT-VA-QUY-TRINH/`:** QUY-TAC-CHONG-XUNG-DOT, CO-CAU-TO-ADMIN, GUIDELINE-KET-NOI-MUSE, GUIDELINE-TICH-HOP-NHIEU-MUSE..., PIPELINE-SAN-XUAT-QC-DANG-5-KOL-V2..., PIPELINE-THONG-SUOT-3-AGENT, QUY-TRINH-DAILY-TOI-UU..., HO-SO-KIEN-TRUC...-V3, MAU-BAO-CAO-THONG-MINH, NANG-LUC-ANTIGRAVITY, CONG-CU-LOCAL-TIET-KIEM-TOKEN, PROMPT-CHO-ANTIGRAVITY-PHOI-HOP..., huong-dan-chuyen-sang-may-huynh...
- **`20-TRI-THUC-KOL-CONTENT/`:** 10-AI-KOL-PROFILES, BANG-CHI-SO-TAM-LY-DAM-DONG-VN, CAU-HINH-CAMERA-ANH-SANG-SNAPGEN, CONTENT-THAU-HIEU-CHUA-LANH, FANPAGE-META-SETUP-KIT, KHO-TRI-THUC-PROMPT-AURA, PHAN-LOAI-SKILLS-CONTENT-SOCIAL, SO-TAY-SOCIAL-PLANNING-OH-YES, TRI-THUC-CHAM-SOC-VIP..., DU-AN-AI-KOL-AFFILIATE, CONCEPT-KOL-ME-DON-THAN..., DE-XUAT-DA-KENH-IG-THREADS-TIKTOK
- **`30-BAO-CAO/2026-11/` & `2026-12/`:** BAO-CAO-DAILY-2026-11-27, BAO-CAO-KENH-VA-VIEC-TON-2026-12-01, VIEC-CAP-NHAT-2026-12-01, BRIEF-TU-MUSE-2026-11-29-V2
- **`40-NGHIEN-CUU/`:** nghien-cuu-mkt-phan-a, phan-bien-kien-truc-multi-agent, trial-5-learning-loop (thư mục NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP giữ nguyên chỗ vì đã có Drive ID)
- **`BACKUP/`:** aicorp-config-1795785217470.json, app-presence-1795834131213.json
→ Gốc còn ~20 file, toàn là file "nóng". Mỗi thư mục mới đăng ký FOLDER-MAP + changelog trong cùng lượt (Antigravity cấp Drive ID).

## B. 6 phòng mồ côi (có thư mục, không có trong config)
`Phong-Brand-86`, `Phong-Brand-FO`, `Phong-Brand-VI`, `Phong-Content-Media`, `Phong-Dieu-Hanh-HQ`, `Phong-Tech-Automation` — mỗi phòng chỉ có `TRI-THUC-PHONG.md` + 5 hồ sơ mẫu, không có sản phẩm thật. Chức năng đã được thay bởi PULSE, Forge, HQ.

| Lựa chọn | Mô tả |
|---|---|
| **B-a — Gắn DEPRECATED ngay, lưu trữ sau 14 ngày** ⭐ | Thêm `_DEPRECATED.md` (lý do + phòng thay thế). Sau 14 ngày không ai đọc → chuyển `_LUU-TRU/2026-12/`. |
| B-b — Đưa lại vào config | Chỉ hợp lý nếu Huynh định chạy lại mảng vận hành brand 86/FO/VI như phòng riêng. |
| B-c — Lưu trữ ngay | Nhanh nhưng mất lưới an toàn nếu có agent cũ vẫn trỏ vào. |

**Khuyến nghị B-a**, trừ khi Huynh còn kế hoạch cho brand 86/FO/VI (khi đó chọn B-b cho riêng 3 phòng Brand).

### B1. Patch config cho dashboard (Antigravity áp dụng, không sửa tay)
Thêm vào `depts[id=hq].staff`:
```json
{ "id": "quangia", "name": "Quản Gia", "role": "Tổng quản Admin & HR — ghi danh, onboarding, phân luồng thư mục, đối soát (Claude CEO kiêm nhiệm)" },
{ "id": "chatgpt", "name": "ChatGPT", "role": "CSO — phản biện chiến lược, soi điểm mù (qua HOP-THU-CHATGPT.md)" }
```
Lý do thêm ChatGPT: sau tái cấu trúc 01/12, ChatGPT vẫn làm việc nhưng không còn ghế trong config → dashboard không thấy.
Lưu ý đi kèm: config đổi tên "Tiểu Đệ" → "Tiểu Đệ (Muse)" và QC HQ → "Claude (CEO)". Engine đặt tên hồ sơ theo tên, nên có thể sinh thêm `tieu-de-muse.md` song song `tieu-de.md`. Đề xuất Antigravity kiểm tra trước lượt sync tới.

## C. Đưa Sổ đăng ký lên dashboard
`AI-CORP-Board/build-board.mjs` chỉ đọc tên file cố định. Lựa chọn:
- **C1 — Thêm 1 panel đọc `ADMIN-HR/agent-registry.json` + báo cáo đối soát mới nhất** ⭐ (~30 dòng code, Antigravity làm sau khi xong deploy hub).
- C2 — Gộp registry vào `aicorp-config.json` (`pool`) — gọn nhưng trộn dữ liệu do app ghi với dữ liệu do người ghi → dễ đè.
**Khuyến nghị C1**, xếp sau TASK deploy-aicorp-hub-01 và phân-luồng-bot để không chồng việc lên Antigravity hôm nay.

## D. Thống nhất nguồn sự thật về số liệu (Page active, KOL)
Đề xuất: `KOL-POSTS-DAILY-SHEET.csv` (dữ liệu vận hành thật) là nguồn duy nhất; `10-AI-KOL-PROFILES.md` và `HO-SO V3` chỉ trích dẫn số và ghi "theo sheet ngày X". Quản Gia thêm kiểm tra lệch số này vào script ở v2.

## E. Ca kiểm thử đầu tiên: ghi danh iMuse
iMuse (app desktop đa tài khoản + proxy, sản xuất hàng loạt ảnh/video) đã vào sổ ở trạng thái `ONBOARDING`, đề xuất ghế phục vụ **AURA Studio** (sản xuất) với PULSE là bên đặt hàng. Đây là ca chạy thật đầu tiên của quy trình ghi danh → nếu trơn tru thì quy trình đủ tốt để nhân rộng cho các tài khoản Muse phụ (Xưởng Phim, Bếp Chữ, Phát Hành).
⚠️ An toàn: proxy và thông tin đăng nhập các tài khoản trong iMuse **chỉ nằm trong app**, không ghi vào Drive/bus/Telegram.

## F. Ai ngồi ghế Quản Gia
| Lựa chọn | Đánh giá |
|---|---|
| **F1 — Claude (CEO) kiêm 7 ngày, sau đó tách sang tài khoản riêng chạy theo lịch** ⭐ | Ít người ghi khi luật còn mới → ít conflict; tách khi đã ổn định |
| F2 — Giao Antigravity (đang là Admin cây) | Gọn về kỹ thuật, nhưng dồn hạ tầng + nhân sự vào một agent vốn đang quá tải và miền chính là kỹ thuật |
| F3 — Giao persona Chiêu Hiền (Recruitment) chạy qua engine | Persona engine không có cái nhìn xuyên hệ thống; phù hợp làm "tay" tuyển/đào tạo hơn là tổng quản |

---
## Cần Huynh chốt
Một câu là đủ, ví dụ: **"Duyệt A1, B-a, C1, F1"** — hoặc đổi mục nào thì ghi mục đó. Có duyệt A1/B-a thì tôi di chuyển theo lô, để file trỏ đường, ghi changelog FOLDER-MAP + ADMIN-LOG-BOARD trong cùng lượt.
