# HỒ SƠ KIẾN TRÚC · CƠ CẤU NHÂN SỰ · BẢN ĐỒ MAPPING FILE `.md` — AI CORP V3
> **Tài liệu tổng hợp thực tế hệ thống đang vận hành (trình Thầy thẩm định)**  
> **Ngày xuất:** `30/11/2026 11:38 (+07:00)` · **Dashboard Live:** `https://rapid-butterfly-b9d2.andybrandysuno.workers.dev/` · **Hub A (`00-So-tong`):** Drive `1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo`

---

## I. KIẾN TRÚC ĐIỀU HÀNH & HẠ TẦNG ĐANG CHẠY THỰC TẾ

### 1. Lớp Điều Hành & Kiểm Soát (3 AI + Founder · Theo `MOD-PHOI-HOP v1` & `FINAL V3`)
| Vai trò | Định danh | Nhiệm vụ chính (Khóa ranh giới, không đè vai) | Quyền quyết |
|---|---|---|---|
| **Founder / Chủ Tịch** | **Huynh Đài** | Chốt mục tiêu, cấp vốn live, xử lý ngoại lệ Web Grid (`≤15` mục/ngày), quyền Veto cuối | Tối cao (ủy quyền CEO quyết khi Huynh chưa phản hồi; việc bắt buộc Founder chốt thì nhắc qua Telegram) |
| **CEO Điều Hành** | **Muse (Claude / Tiểu Đệ)** | Xuất `DAILY-ORDER-LATEST` trước `22:00`, QC cổng cuối (Soi Mặt/Lỗi/Lòng `K-35`), quản lý Fanpage & đăng bài, tổng hợp Scorecard `21:57` | Quyết vận hành & duyệt khi Huynh ủy quyền |
| **CTO & Nhà Máy Sản Xuất** | **Antigravity (Gemini + Engine Local)** | Độc quyền sinh ảnh/video qua Snapgen (`4K`), xóa metadata, giữ nhịp CLI/Bot/Cloudflare Live Hub, nạp dữ liệu Q6 & Admin cây Drive (`FOLDER-MAP`) | Tự thực thi kỹ thuật, tự động chạy việc trên `bus/viec` |
| **Strategic Challenger (CSO)** | **ChatGPT** | Phản biện độc lập, kiểm toán Unit Economics, Tường lửa rủi ro Trading & rà soát điểm mù pháp lý | Tham vấn / Phản biện (không giữ quyền duyệt trực tiếp) |

### 2. Bốn Khối Kinh Doanh & R&D Cô Lập Rủi Ro (`BU-1` → `BU-4`)
- **`BU-1` Media Factory (`10 Pods × 10 Page`, nấc `6 → 20 → 50 → 100`):**
  - Danh mục mục tiêu `30` AI KOL mặt người : `50` Theme/Động vật nói : `20` Page dịch vụ/sandbox (không ép quota khi chưa qua cổng).
  - Cổng mở rộng `AUDIT-002`: `≥28 ngày` dữ liệu thật · ổn định `3 tuần` · `≥2 mô hình` đã chứng minh · `Profit/Page > 0`.
  - Hiện tại (Đợt 1): `3` Page KOL đang chạy (`Trâm Anh`, `Khả Vy`, `Khánh Linh`), `2` Page chờ (`Minh Thư`, `Tú Anh`).
- **`BU-2` Finance Lab (Chứng khoán & Coin — Chương trình Q6):**
  - Chế độ **`PAPER-ONLY`** khóa bằng code (`NAV tham chiếu ~1.991 USD`), tách hoàn toàn khỏi ngân sách BU Media.
  - Trọng tâm Q6 (duyệt `30/11`): Học thị trường toàn cầu qua **5 Tầng Bối Cảnh (`T1–T5`) × 9 Phòng Tài Sản (`P1–P9`)** (`engine/q6-macro-feed.mjs` kéo `27/27` chuỗi thật FRED/Yahoo/CoinGecko/Alternative.me, đánh dấu tường minh `6` biến `KHÔNG ĐO ĐƯỢC` + `engine/q6-ecosystem-sim.mjs` & `so-lenh.csv`).
- **`BU-3` Product Studio (App & Game):**
  - Quy trình: `1-page PR/FAQ` + Spec (Muse) → Build & Deploy Cloudflare (Antigravity) → Audit Retention/Monetization (ChatGPT), tận dụng traffic từ `BU-1`.
- **`BU-4` Trend Radar & Kho Tri Thức Tự Tiến Hóa (`66 On-Call Skills`):**
  - Chuyển 66 nhân sự ảo từ "nhiều chatbot tán gẫu" sang **66 kỹ năng gọi theo việc (`On-Call Skills`)** đúng công đoạn của workflow xác định, giữ nguyên tri thức `K-01…K-37` và đội QC.

### 3. Hạ Tầng Kỹ Thuật Thực Tế Đang Chạy
1. **Local Execution Engine (`C:\Users\andyv\AI-CORP\AI-CORP-Ver1-Clean` · Node `v24.19.0`):**
   - Daemon `:8190`: `aicorp-cli.mjs serve` (Local Board API).
   - Daemon Telegram & Scheduler: `thu-ky-oh-yes-bot.mjs listen` (`@bedepsayyes_bot`) kết hợp auto-runner `3 phút/lần`, heartbeat `10 phút/lần`, Drive watcher `5 phút/lần`.
2. **Google Drive Single Source of Truth (`AI-AGENCY-HQ` `1K4xY9HogEMqD0AciNEqYuDWSmfGxClcH`):**
   - Hợp nhất 1 Hub A (`00-So-tong`) & 1 Bus (`AI-AGENCY-HQ/bus`), đăng nhập thống nhất bằng `andybrandysuno@gmail.com`.
3. **Cloudflare Live Hub (`Workers + KV`):**
   - Worker `rapid-butterfly-b9d2` (`https://rapid-butterfly-b9d2.andybrandysuno.workers.dev/`) + KV Namespace `ai_corp_board_state` (`5efb9af652654663afeb0f0661fd1a7d`), đồng bộ `/state.json` cho Muse, ChatGPT và node mở rộng (`NUC`) cùng đọc 1 trạng thái chung.

---

## II. CƠ CẤU NHÂN SỰ & 66 KỸ NĂNG ON-CALL (`aicorp-config.json`)

Tổng cộng **`9` phòng ban · `66` nhân sự/kỹ năng** được cấu hình chính thức:

1. **Hội Đồng Quản Trị & Ban Điều Hành (`hq` — `7` nhân sự):**
   - `Huynh Đài` (Chairman — sáng lập, quyết định cuối) · `Tiểu Đệ` (CEO — điều phối, QC, vận hành) · `Tiểu Muội` (CFO đề xuất) · `Điều Phối` (Senior Operations & PMO Manager) · `Cân Đối` (Senior Finance Analyst) · `Cầu Nối` (Senior Account & Client Success) · `Bé Đẹp (Thư Ký Oh Yes)` (Trợ lý Telegram `@bedepsayyes_bot`, báo cáo & đồng bộ feedback về `00-So-tong`).
2. **AURA Studio (`aura` — `15` nhân sự):**
   - `Mỹ Nhân` (Studio Lead) · `Giai Điệu` (MV debut) · `Hậu Kỳ` (Trưởng bàn Game) · `Âm Vang` (Sound Designer) · `Bố Cục` (Design/Typography/Màu) · `Câu Lệnh` (Video Prompt Architect) · `Chuyển Động` (Motion/VFX) · `Điểm Cắt` (Visual Art Cut) · `Mặt Chữ` (Font/Typography) · `Nhịp Chữ` (Text Layout) · `Pha Màu` (Colorist) · `Tay Kéo` (Post-Production Director) · `LUMI` (Nhân vật AI nữ chính MV) · `Soi Mặt` (QC Face & Body Consistency 4K) · `Soi Lỗi` (QC Anatomy & K-25 Realism).
3. **PULSE — Marketing & KOL (`pulse` — `18` nhân sự):**
   - Chiến lược & Content: `Bệ Phóng` (Channel Manager) · `Săn Trend` (Trend Research) · `Đo Sóng` (Trend Analyst) · `Lan Tỏa` (Growth Strategist) · `Thầy Đồ` (Language Philosopher) · `Định Vị` (Brand Strategist) · `Bếp Chữ` (Content Text Strategist) · `Lắng Nghe` (CX & Market Insights) · `Cụng Ly` (Short-Video Viral) · `Mồi Ngon` (F&B Content) · `Quán Xá` (F&B Community) · `Soi Lòng` (QC ngôn từ & tâm lý VN).
   - Dàn AI KOL: `DON` (Ca sĩ MV) · `Cốt` (Mèo đen) · `Trâm Anh` (Fitness Hà Nội) · `Khả Vy` (Flexible/Beauty Sài Gòn) · `Khánh Linh` (Thơ chữa lành Đà Lạt) · `Gia Hân` (Cosplay/Gaming Sài Gòn). *(Ngoài ra có Minh Thư & Tú Anh đang ở kho chờ Page).*
4. **Forge — Kỹ Thuật (`forge` — `5` nhân sự):**
   - `Kiến Trúc` (Principal Engineer) · `Lõi Thép` (Backend & Automation) · `Giao Diện` (Frontend) · `Mạch Nối` (AI Pipeline) · `Tường Lửa` (Security).
5. **Trading (`trading` — `10` nhân sự):**
   - `Sử Giá` (Market Historian) · `Mẫu Hình` (Pattern Statistician) · `Căn Nguyên` (5 lớp Price-Driver) · `Dòng Chảy` (Big-Money Flow) · `Cá Mập Trưởng` (Whale Paper Simulation) · `Tai Nghe` (Sentiment vs Tin đồn) · `Đo Rủi` (Quantitative Risk) · `Mạch Số` (Market Data Engineer) · `Tiền Số` (Crypto Specialist) · `Trường Kỳ` (Value Investor cố vấn).
6. **DeepThinking & Chiến Lược (`deepthinking` — `3` nhân sự):** `Nhìn Xa` · `Bản Đồ` · `Đào Sâu`.
7. **Recruitment (`recruitment` — `1` nhân sự):** `Chiêu Hiền`.
8. **Trường Học AI (`school` — `1` nhân sự):** `Tàng Thư` (Soạn Sách Tri Thức Sống).
9. **Music Department — Suno AI (`music` — `6` nhân sự):** `Nhạc Trưởng` · `Nhạc Sĩ` · `Thợ Vần` · `Hòa Âm` · `Giọng Hát` · `Tư Vấn Nhạc`.

---

## III. PIPELINE SẢN XUẤT & TỰ ĐỘNG HÓA ĐANG CHẠY

```
[ORDER 22:00 / bus/viec]
   │
   ▼ (1) auto-task-runner.mjs (tự quét 3p/lần, auto-ACK)
[Snapgen 4K: nano-banana-2 -> pro] (ref giữ nét 3840px, Quality 94%)
   │
   ▼ (2) strip-metadata.mjs (Format24bppRgb, Quality 95% xóa 100% EXIF/XMP) + crop top-anchored ($cy=0)
   │
   ▼ (3) vision-qc.mjs (Gemini Vision đối chiếu Sheet gốc ↔ Ảnh mới)
   ├── FAIL (lệch mặt / >1 nốt ruồi Khả Vy / tóc bết / cắt đầu) ──► Nhét fixHint vào prompt & Render lại
   └── PASS ──► Upload Media-QC-OUTBOX + MANIFEST.json + gửi Telegram (Preview + File gốc 4K)
                     │
                     ▼ (4) telegram-feedback-sync.mjs (bắt reply/reaction ❤️/👎/SỬA kể cả không tag)
                     └── SỬA ──► Ghi LESSONS-LEARNED-AUTO.md + xóa cache + kích hoạt auto-task-runner làm lại
```

---

## IV. BẢN ĐỒ MAPPING CÂY THƯ MỤC, FILE `.md` & SCRIPT CODE

### 1. Cây Thư Mục Drive Chuẩn (`FOLDER-MAP.md` · `22` ACTIVE · Primary Key = `folder_id` · Tree Health `100%`)
| Đường dẫn | Drive Folder ID (`PK`) | Chức năng |
|---|---|---|
| `AI-AGENCY-HQ` | `1K4xY9HogEMqD0AciNEqYuDWSmfGxClcH` | Gốc toàn công ty |
| `AI-AGENCY-HQ/00-So-tong` | `1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo` | **Hub A — Sổ tổng duy nhất** |
| `.../character-sheets` | `1REhOHg30Nbhdts67UWdqnmgz_WiBNV71` | Ref mặt gốc 5 AI KOL |
| `.../NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP` | `1o_EQm-csb6H0hj787gnlU5eUn_U8PE-X` | Nghiên cứu AI CORP V3 (`PART 1–3`, `FINAL`) |
| `.../Phong-AURA-Studio` | `1nSDwGvPYS_Ut6LagEmTPVf5iuILQnJmL` | Cây sản xuất AURA (`INBOX` `1aj3q...`, `QC` `1rwbS...`, `OUTBOX` `1SQfV...`) |
| `.../TRI-THUC-TIEU-DE` | `1szVekQSeeoJke82ZXt8J-zC4v5eQSRkQ` | Kho tri thức 5 nhánh + Derived View `FOLDER-MAP`: |
| `  ├── 01-studio-knowledge` | `1S1i02AQLM5lHvCwIlXHIUtrrF7_Se1Pq` | Tri thức Studio & `K-01..K-36` |
| `  ├── 02-ai-kol` | `1AbpM4c10BFdK4p31QCF_lsklPnnUYdnl` | Tri thức AI KOL mặt người |
| `  ├── 03-ai-kol-dong-vat` | `1_u2Q4YTQQC9TWpETdKLbkzWkcQjIwtu6` | Tri thức Theme/Động vật |
| `  ├── 04-he-thong-multiagent` | `1aiBHpp9-J7DkwVAqJyx0AuKmY4l4N3gI` | Kiến trúc multi-agent & spec Admin Map |
| `  └── 05-trading` | `1PeDOiqT2BXs5-rcTXhp5MGoYg8oNCVYm` | Tổ Trading + Q6 (`K-37`, `so-lenh.csv`, `q6-macro-snapshot.json`) |
| `AI-AGENCY-HQ/bus` | `1H9rR5Q4He0dB0UGRTAtFyBYcNH1ik7Fo` | **Bus giao tiếp duy nhất** (`viec` `14o9s...`, `status` `1CWh6...`, `heartbeat` `1e5T_...`, `lenh` `10kYV...`, `baocao` `1Ohw0...`, `ack` `1NP6J...`) |
| `AI-AGENCY-HQ/Media-QC-OUTBOX` | `1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8` | Thư mục giao ảnh thành phẩm kèm `MANIFEST.json` |

### 2. Các File `.md` Lõi Đang Vận Hành Hàng Ngày (Smart Knowledge Mapping)
| Nhóm | File `.md` / `.json` | Vai trò & Chủ sở hữu |
|---|---|---|
| **Hiến pháp & Phối hợp** | `MOD-PHOI-HOP-SAN-XUAT-MUSE-ANTIGRAVITY-2026-11-29.md` (`1WyeS...`) | Luật vòng đời TASK, `ACK <=30'`, `BLOCKED >15'`, 1 ORDER duy nhất |
| **Kế hoạch ngày & Giao hàng** | `DAILY-ORDER-LATEST.md` (`1AnCA...`) · `MANIFEST.json` (`1taXR...`) · `MANIFEST-LATEST.md` (`1Fhe-...`) | Muse xuất ORDER; Antigravity giao ảnh + đo pixel/ratio + cost meter thật |
| **Nhật ký quyết định** | `BAN-TIN.md` (`1VKuS...`) · `ADMIN-LOG-BOARD.md` (`1i5vU...`) | Log đối soát & decision log giữa Founder/Muse/Anti/ChatGPT |
| **Mapping cây & Tri thức** | `FOLDER-MAP.md` (`1ftdH...`) · `KNOWLEDGE-MAP.md` (`1Up4d...`) · `LESSONS-LEARNED-AUTO.md` (`1Coy_...`) | Bản đồ cây thư mục (ID-first), chỉ mục `80+` file tri thức, sổ bài học tự khóa từ lỗi `BLOCKED`/`QC-REDO` |
| **Phản hồi Telegram** | `TELEGRAM-FEEDBACK-INBOX.md` | Thu gom tự động mọi góp ý, yêu cầu và verdict duyệt/sửa từ Telegram |
| **Kiến trúc & Nghiên cứu V3** | `FINAL-DE-XUAT-TOI-UU-AI-CORP-V3.md` (`1TENh...`) · `FINAL-AI-CORP-V3-REASSESSMENT.md` (`12uO1...`) · `CO-CAU-TO-ADMIN.md` (`1Tpfe...`) · `aicorp-config.json` (`14Fo_...`) | Hợp nhất 3 AI + quyết định Founder (`Q1–Q8`) + cấu hình 9 phòng 66 nhân sự |
| **Q6 Học Thị Trường** | `Q6-KHUNG-HOC-THI-TRUONG-TOAN-CAU-V1-MUSE.md` (`1pihm...`) · `Q6-TRUC-DU-LIEU-VA-MO-PHONG-V1-ANTIGRAVITY.md` (`1DgZj...`) | Bản đồ `5 tầng × 9 phòng`, dữ liệu live + nhãn `KHÔNG ĐO ĐƯỢC` |

### 3. Hệ Engine Code Đang Chạy Thực Tế (`AI-CORP-Ver1-Clean/engine/*.mjs` + `AI-CORP-Board/build-board.mjs`)
- **Điều phối & Sync:** `aicorp-cli.mjs`, `auto-task-runner.mjs`, `thu-ky-oh-yes-bot.mjs`, `telegram-feedback-sync.mjs`, `folder-map-admin.mjs`, `knowledge-sync.mjs`, `build-board.mjs`.
- **Sản xuất & QC Media:** `snapgen-kol.mjs`, `run-task-batch.mjs`, `strip-metadata.mjs`, `vision-qc.mjs`, `caption-qc.mjs`, `mod-manifest.mjs`, `daily-order.mjs`, `kol-autopilot.mjs`, `generate-fanpage-kits.mjs`, `media-backup.mjs`, `send-daily-telegram.mjs`.
- **Chiến lược & Q6 Finance:** `q6-macro-feed.mjs`, `q6-ecosystem-sim.mjs`, `metrics-gate.mjs`, `engine.mjs`, `archive-sync-drive.mjs`.

---

## V. ĐIỂM TỰ CHẨN ĐOÁN HIỆN TẠI ĐỂ NHỜ THẦY THẨM ĐỊNH
1. **Điểm đã khóa bằng code trong 24h qua:** Chống tách đôi thư mục bằng `FOLDER-MAP` (`folder_id` PK); vá lỗi nén ref mờ & cắt đỉnh đầu ảnh AI; gắn Cổng `vision-qc.mjs` chặn lỗi thừa nốt ruồi/lệch mặt trước khi giao; tự động hóa `auto-task-runner` & `telegram-feedback-sync`.
2. **Điểm nghẽn cần Thầy góp ý thêm:**
   - **Phân phối thật (`BU-1`):** Năng lực sản xuất đã thông `4K` + QC tự động, nhưng lượt test đầu reach mới ở mức `16–45` views/bài — cần chiến lược kéo traffic hữu cơ & tránh tín hiệu spam Meta trước khi mở từ `6 → 20` Page.
   - **Độ ổn định nhà cung cấp AI ảnh:** `nano-banana-pro` thường kẹt hàng đợi ban đêm/trưa (`>200s`) nên phải fallback sang `nano-banana-2` và khóa bằng Vision QC.
   - **Tỉ lệ danh mục Pod (`Q3`: `30` KOL : `50` Theme : `20` Dịch vụ):** Đang chờ chốt cấu trúc phân bổ tối ưu nguồn lực giữa KOL mặt người (tốn công QC mặt 100%) và Page Theme/Động vật (dễ scale auto theo tier).
