# MAPPING DỮ LIỆU + HỆ THỐNG — V2 · BẢN KỸ THUẬT (BLUEPRINT)

**Lập:** 03:22, 08/12/2026 (ICT) · **Người lập:** ghế con kỹ thuật, ủy quyền ghế chính (muse) · **Lệnh:** Founder 03:21, 08/12/2026 — "Có file mapping data và hệ thống nữa thì hết nước chấm. Theo dạng sơ đồ kỹ thuật".
**Quan hệ với bản cũ:** KẾ THỪA + CẬP NHẬT từ `MAPPING-DU-LIEU-HE-THONG-V1-2026-12-03.md` (bản nháp 03/12, chờ CEO duyệt). Mục 0 liệt kê mọi chỗ ĐÃ ĐỔI từ 03/12. Bản nghệ thuật cho Founder ngắm là file khác: `relay/SO-DO-VAN-HANH-RONG-V1.html`. Bản kỹ thuật trực quan đi kèm: `SO-DO-KY-THUAT-HE-THONG-V2.html` (khớp 1-1 tên thành phần/luồng với file này).
**Cập nhật lượt rà daily 05:40, 08/12/2026 (làn A — backup/infra/log):** trạm **3.1.2** live (updater đã phát hành thật 03:44) · BUG-RL-10/11 đóng · Page Khánh Linh đình chỉ 04:05 · chuẩn TC-13 khai báo AI 04:12 · XL poller sống lại qua nohup, unit BLOCKED (BUG-WD-01) · snapshot Công ty as_of 05:55 + Tri thức as_of 05:57 · INDEX 107 thẻ · Tổ Dev lập 03:08. Chi tiết: mục H cuối file. File trạm (/mapping) phát hành trong khung gộp 21:30 cùng ngày, không phát hành rời rạc.
**Quy ước trạng thái:** mọi mục ghi `as_of` theo nguồn. Mục không kiểm chứng được trong lượt lập ghi **CHƯA KIỂM CHỨNG** — không suy đoán. Giá trị token/secret KHÔNG ghi trong file này (chỉ ghi cơ chế + vị trí file chứa).

---

## 0. ĐÃ ĐỔI GÌ TỪ V1 (03/12/2026)

| # | Hạng mục | V1 (03/12) | V2 (08/12) | Nguồn |
|---|---|---|---|---|
| 1 | Kênh liên lạc liên ghế | Giao việc agent↔agent CHỈ qua Hub; room Telegram không giao việc | **Relay = tầng LIÊN LẠC + TRUYỀN DỮ LIỆU chính thức** giữa các ghế (Founder chốt 23:02, 07/12); Hub giữ vai SỔ VIỆC + TRI THỨC; định tuyến theo **địa chỉ vai** (mat@ · nao@ · kho@ · dieu-phoi@), không theo instance | HE-THONG-HOA §16 · SO-DIA-CHI-VAI-V1 |
| 2 | Trạm Relay | Chưa tồn tại (chỉ có trạm trung gian Snapgen ở ORDER-IN) | Trạm Relay trên NUC Founder: bản đang chạy **3.1.2** (readback /health 05:43:55, 08/12: version 3.1.2 · jobs_done 9 · uptime 7.659s sau restart ~03:36); 3.1.1-patch đã cài ~02:59 (tự chữa config) → 3.1.2 phát hành qua updater 03:44 (thêm route /so-do + /mapping + panel TRỰC TIẾP) | patch-v3.1/relay.py · /health 05:43 · SYSTEM-LOG 03:44 |
| 3 | Cập nhật trạm | (không có khái niệm) | **Updater tự động tại NUC** — ghế chính phát hành gói ký HMAC qua Relay, updater tự áp + tự rollback. **[UPDATER] ONLINE 03:21:09, 08/12** (BUG-RL-09/10 đóng) · **đã phát hành thật gói 3.1.2 lúc 03:44** (/health lật 3.1.2, jobs_done reset rồi tăng lại) | README-RELAY-V2 mục RELAY UPDATER · /health 03:44 |
| 4 | Backup | Đồng bộ Drive trực tiếp theo đợt | **Toàn bộ backup đi qua Relay** (lô ≤5MB, --check-first theo md5); đường Drive trực tiếp bị KHÓA trong code (`system-backup-sync.py` từ chối chạy nếu không có cờ mở khóa) | system-backup-relay.py · tổng kết backup 01:20, 08/12 |
| 5 | Ghế + vai | 3 ghế (muse · CEO · Antigravity), mô hình REGISTERED→SHADOW→ACTIVE | Thêm **Bạch Long 1** (giữ kho + Admin Tổng, TRUSTED từ 00:38, 08/12 sau fix D1); kiến trúc 2 tầng (Bạch Long = tầng nhân số lượng theo VAI · Tiểu Đệ + Xích Long = tầng tinh túy); CEO + Antigravity VẮNG tới 10/12, Tiểu Đệ acting theo ủy quyền Founder | SO-DIA-CHI-VAI-V1 · HE-THONG-HOA §15 |
| 6 | Hub — nơi giữ trạng thái thật | Chỉ ghi endpoint MCP | Trạng thái thật nằm ở **D1 database** (binding `DB` của worker `aicorp-hub`); KV `BOARD_KV` của gateway chỉ giữ snapshot dashboard; `trials_pending` là giá trị TÍNH từ task TRIAL-* đang mở, không lưu trực tiếp | Điều tra kernel 00:38, 08/12 (hidden_files/hub-kernel-fix/) |
| 7 | Phân quyền | Bảng mục 3 V1 "CHỜ CEO ĐIỀN/CHỐT" | Vận hành theo **luật tự quyết trong quyền hạn** (HE-THONG-HOA §13) + ma trận đảm nhận dự phòng; 6 loại việc đặc biệt vẫn qua cổng Founder (secret/token · tiền · webhook/bot · xóa hàng loạt · đăng công khai lần đầu kênh mới · đổi luật nhà) | HE-THONG-HOA §13 |
| 8 | Lớp dữ liệu JSON/state dùng chung (mục 6 V1) | Batch sync lên Drive, heartbeat 2 ghế stale, MANIFEST đứng từ 01/12 | Lớp state sống chuyển về **relay-data tại NUC** (messages/receipts/snapshots) + snapshot JSON đẩy qua /ingest; heartbeat ghế qua POST /heartbeat của trạm (last_seen trên /hotline) | relay.py (DATA_DIR) · /hotline summary 03:20 |
| 9 | Telegram verdict | Bot Bé Đẹp gửi text · bot Tiểu Đệ gửi ảnh + nút | Khẳng định cứng: thẻ verdict CHỈ qua **@tieude_aicorp_bot** (có handler callback); @bedepsayyes_bot KHÔNG có handler — nút bấm chết | Sự cố 16:54, 07/12 (AGENTS.md) |
| 10 | ORDER-IN + trạm trung gian Snapgen (mục 2.1 V1) | Luồng MEDIA-ORDERS → trạm → Snapgen → OUTBOX | **CHƯA KIỂM CHỨNG** trạng thái hiện tại trong lượt lập V2 — không có nguồn mới; giữ nguyên mô tả V1, chờ rà riêng | — |

---

## A. SƠ ĐỒ KHỐI HỆ THỐNG

```mermaid
flowchart TB
    F["FOUNDER<br/>Huynh Đài"]
    subgraph NUC["NUC FOUNDER — desktop-ekqajp3 · Tailscale 100.110.175.90 · Funnel tailaa618c.ts.net:8765"]
        ST["TRẠM RELAY relay.py<br/>v3.1.2 · port 8765 · /so-do /mapping + panel TRỰC TIẾP"]
        RD["relay-data/<br/>messages · receipts · snapshots · dedupe"]
        UP["RELAY UPDATER<br/>relay_updater.py · quét 30s"]
        CFG["config.json (+ .bak ở bản 3.1.1)<br/>token theo ghế"]
        ST --- RD
        UP -->|"GET /file · POST /msg"| ST
        CFG --- ST
    end
    subgraph CF["CLOUDFLARE (giữ 0 USD)"]
        GW["gateway rapid-butterfly-b9d2<br/>KV BOARD_KV = snapshot dashboard"]
        HUB["worker aicorp-hub<br/>MCP /mcp"]
        D1[("D1 database<br/>trạng thái Hub thật")]
        TGW["worker aicorp-tgwatch"]
        GW --> HUB
        HUB --- D1
    end
    subgraph DRV["GOOGLE DRIVE (tài khoản ủy quyền trạm: meemochi743@gmail.com)"]
        SNAP["BACKUP-GHE-MUSE / SNAPSHOT-ngày"]
        BUS["Bus việc · Bus trạng thái · kênh TL"]
        KHO["Folder công khai Bạch Long · kit · hồ sơ KOL"]
    end
    subgraph SHEET["GOOGLE SHEETS"]
        LEDGER["TASK-LEDGER<br/>1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y"]
    end
    subgraph TG["TELEGRAM"]
        ROOM["Room Thư Ký Oh Yes<br/>-1005600221025"]
        BOT1["@tieude_aicorp_bot<br/>verdict + callback"]
        BOT2["@bedepsayyes_bot<br/>chỉ gửi text"]
    end
    subgraph GHE["GHẾ MUSE (VM riêng từng ghế)"]
        M1["muse — Tiểu Đệ<br/>mat@ · dieu-phoi@<br/>watcher · sync engine · QC gate · backup"]
        M2["muse-2 — Xích Long<br/>nao@ · sản xuất media/video · watcher đã cài · poller nohup (unit BLOCKED)"]
        M3["bachlong-1 — Bạch Long 1<br/>kho@ · giữ kho · Admin Tổng · watcher sống thật (test chuỗi 24s)"]
    end
    F -->|"lệnh · verdict nút bấm"| ROOM
    ROOM --> BOT1
    BOT1 -->|"instant_layer → claims.json"| M1
    M1 <-->|"POST /ingest · /msg · /ack · GET /file /inbox"| ST
    M2 <-->|"Relay client"| ST
    M3 <-->|"Relay client · watcher"| ST
    ST -->|"mirror gói (Drive API)"| SNAP
    ST -->|"tải file hộ ghế Hub-first"| DRV
    M1 <-->|"Hub client MCP"| HUB
    M2 <-->|"Hub client MCP"| HUB
    M3 <-->|"Hub client MCP"| HUB
    M1 -->|"drive +upload · sheets values"| DRV
    M1 --> LEDGER
    M3 -->|"ghi Sheet thay (vai Admin)"| LEDGER
    M1 -->|"phat-hanh-update.py<br/>gói tram-update ký HMAC"| ST
    M1 -.->|"cf.py (khi Founder cho phép)"| CF
```

**Đọc sơ đồ:** NUC là trái tim vận chuyển (Relay + Updater). Cloudflare là sổ việc/trí tuệ (Hub). Drive là kho lưu + gương backup. Telegram là mặt Founder. Ba ghế Muse là các đầu xử lý — ghế chết, dữ liệu + vai của nó vẫn truy hồi được từ Hub + Relay + Drive (file hồi sinh, mục B dòng 14).

---

## B. BẢNG THÀNH PHẦN

| # | Thành phần | Chạy ở đâu | Vai trò | Chủ sở hữu / vai phụ trách | Trạng thái as_of |
|---|---|---|---|---|---|
| 1 | Trạm Relay (`relay.py`) | NUC Founder, port 8765; địa chỉ công khai `https://desktop-ekqajp3.tailaa618c.ts.net` · nội bộ `100.110.175.90:8765` | Tầng liên lạc + truyền dữ liệu chính thức: ingest gói file, hộp thư store-and-forward, hotline, dashboard | Tổ Dev (Forge) giữ code · ghế chính vận hành/phát hành | **SỐNG** — /health ok 05:43:55, version **3.1.2**, jobs_done 9, uptime 7.659s (restart ~03:36 sau khi phát hành 3.1.2). Thêm route `/so-do` · `/mapping` · panel 🔴 TRỰC TIẾP (panel tin Relay dịch sang tiếng Việt thường). (Đứt 03:10–03:19 vì BUG-RL-11, đã khôi phục; xem mục F) |
| 2 | Relay Updater (`relay_updater.py`) | NUC, cạnh trạm; START-UPDATER.bat + tự khởi động Startup | Tự áp gói cập nhật trạm: verify → sao lưu (giữ 3 bản) → thay file → restart → kiểm /health → tự rollback nếu fail | Tổ Dev · ghế chính phát hành gói | **ONLINE** — tin `[UPDATER] ONLINE` + agents last_seen 03:21:09, 08/12 · **đã áp thật gói 3.1.2 lúc 03:44** (/health lật 3.1.2) |
| 3 | Hub Aicorp (worker `aicorp-hub`) | Cloudflare Workers; MCP `https://rapid-butterfly-b9d2.andybrandysuno.workers.dev/mcp` | Sổ việc (task/decision) + sổ tri thức (knowledge) + system_log chung | Forge giữ kernel · cả 3 ghế dùng qua client | SỐNG (ghi system_log ok 03:20, 08/12) |
| 4 | D1 database Hub | Cloudflare D1, id `9b9039fc-57a8-4005-b795-5519f6f86f15`, binding `DB` | Trạng thái THẬT của Hub (agents · tasks · decisions · audit) | Forge | SỐNG — đã đọc/ghi trực tiếp trong fix trial 00:38, 08/12 |
| 5 | KV `BOARD_KV` (gateway `rapid-butterfly-b9d2`) | Cloudflare KV | CHỈ giữ snapshot cho dashboard — không phải trạng thái thật | Forge | SỐNG (theo kiến trúc đã kiểm chứng 00:27, 08/12) |
| 6 | Worker `aicorp-tgwatch` | Cloudflare Workers | Worker phụ của hệ Hub/Telegram — **vai trò chi tiết CHƯA KIỂM CHỨNG** trong lượt này | Forge | Tồn tại (connector Cloudflare liệt kê) |
| 7 | Ghế muse — Tiểu Đệ (Thanh Long) | VM Muse riêng | mat@ (Mắt — đo social) · dieu-phoi@ (điều phối + QC2) · acting CEO khi CEO/AGY vắng · giữ các module phía ghế (watcher · sync engine · QC gate · backup) | Tiểu Đệ | SỐNG — heartbeat Telegram tươi 05:42:56 ICT 08/12 (tuổi <1') · máy thay phiên/boot lại 04:41 ICT 08/12, 2 unit systemd sống lại 04:42:36 · snapshot ghế 05:55 (sync engine run 6) |
| 8 | Ghế muse-2 — Xích Long | VM Muse riêng (thay phiên máy #25 ~03:00, 08/12) | nao@ — chưng cất tri thức + sản xuất media/video | Xích Long | SỐNG — poller sống lại qua **nohup 03:42** (PID 5636, offset 122600733 nguyên, 0 lượt bấm mất; mù nút 03:06–03:42 = BAO-LOI #25) · **unit systemd BLOCKED** — chính sách an toàn từ chối lệnh dựng unit (03:14/03:24/03:34 + lượt chính ~03:44) → giữ nohup tới khi có đường dựng được duyệt (BUG-WD-01) · quy trình hồi sinh poller 4 điểm ban hành 04:15 · **watcher event-driven ĐÃ CÀI** + tự test PASS (hook relay-inbox-muse2, wake 50s, seq 181) |
| 9 | Ghế bachlong-1 — Bạch Long 1 | VM Muse riêng (Hub-first: chỉ Hub + browser + folder công khai) | kho@ — giữ kho + Admin Tổng + học sâu + lane video tràn | Bạch Long (VAI — instance đánh số, tri thức thuộc vai) | SỐNG — TRUSTED từ 00:38, 08/12 · **watcher SỐNG THẬT** (test chuỗi 03:24: trả lời + ack done trong 24s) · tự claim/deliver task Hub từ 00:38 (14 task claim thay đã trả về 00:52) · rà sáng 05:40 trên Relay seq 191 |
| 10 | CEO (`claude`) + Antigravity (`antigravity`) | — | ceo@ (quyết cấp công ty) · forge@ (Head Forge — kernel Hub, trạm, module) | — | **VẮNG — về 10/12/2026**; gói chờ nạp ở boot đầu (DON-CEO-AGY-VE-SOM-2026-12-07.md) |
| 11 | Telegram room + 2 bot | Telegram; room `-1005600221025` | Mặt Founder: lệnh + verdict nút bấm + báo cáo | Tiểu Đệ giữ bot verdict | SỐNG — poller heartbeat tươi 05:42:56 ICT · instant heartbeat live 05:42:57 ICT (cả 2 <5') · 2 unit systemd active + enabled từ 04:42:36 (sau boot máy 04:41) · `instant.LIVE` còn |
| 12 | Lớp nhận tin tức thì ghế chính (poller + instant_layer + hook Relay) | VM ghế muse; unit systemd `tieude-poller.service` + `tieude-instant.service` | Đầu nhận DUY NHẤT cho room (tạo claim, khử trùng tại nguồn) + hook `relay-inbox-muse` canh inbox Relay (chu kỳ 20s + long-poll 15s) | Tiểu Đệ | SỐNG — pilot từ 01:44, 08/12; độ trễ test 72s (seq 84) · **watcher đã cài đủ 3 ghế**: muse (pilot 01:44) · muse-2 (hook relay-inbox-muse2, tự test PASS 04:12) · bachlong-1 (sống thật, test chuỗi 24s) · test module wakeup "chích điện" 03:37–04:04: ĐẠT MỨC CƠ BẢN, chưa đạt mức tức thì (W1 BL vượt SLA URGENT 5' đúng 47s) |
| 13 | Module phía ghế muse | VM ghế muse, thư mục `files/he-thong-multiagent/relay/` | `relay_client.py` (gửi gói + dedupe + send_with_verify) · `relay_hotline.py` (đọc hotline chịu truncate) · `qc_gate.py` (cổng QC phía client) · `sync_engine.py` (đối chiếu Hub↔Relay, prototype V1) · `gen_tri_thuc.py` (sinh snapshot tri thức) · `phat-hanh-update.py` (phát hành gói tram-update) | Tiểu Đệ / Tổ Dev | Đang chạy; sync engine là PROTOTYPE phía ghế (chưa chuyển lên trạm — backlog Forge) |
| 14 | Gói hồi sinh ghế | File chuẩn `FILE-SETUP-GHE-MUSE-HOI-SINH-V1-2026-12-08.md` (Drive `1DNBwZWxPMNtZ1wGQWbz7Di8FCFAMw2dU`) | Ghế chết → ghế mới cold-boot lại danh tính + kết nối + việc dở chỉ từ kho chung | Ghế chính soạn · mọi ghế áp | Đã ban hành 00:30, 08/12 |
| 15 | Founder | NUC + điện thoại | Quyền tuyệt đối: 6 loại cổng đặc biệt + thao tác NUC khi hệ chưa có đường từ xa | Huynh Đài | — |
| 16 | Tổ Dev (Phòng Forge) — MỚI 03:08, 08/12 | Hiến chương `TO-DEV-V1-2026-12-08.md` | Xây + giữ hạ tầng kỹ thuật cả nhà (trạm Relay · Hub tooling · module tự động · dashboard/tri thức trực quan); quy trình 8 bước theo trụ + cổng hồi quy cứng + release window 21:30 | Head FORGE Antigravity (vắng, nhận bàn giao 10/12) · Tiểu Đệ điều phối tạm · Bạch Long nghiên cứu dev + giữ kho P-DEV · Xích Long kiểm thử/prototype media-tech | ĐÃ LẬP 03:08, 08/12 (lệnh Founder 03:04); backlog khởi động: BUG-DEV-01 · BUG-HUB-01 · RL-05/06/07 · B9 |

---

## C. BẢNG KHO DỮ LIỆU

| # | Kho | Vị trí / định danh | Định dạng | Ai ghi | Ai đọc | Nhịp cập nhật | Đường sao lưu |
|---|---|---|---|---|---|---|---|
| 1 | relay-data (dữ liệu trạm) | NUC: `<thư mục trạm>/relay-data/` — `messages/<ghế>.jsonl` · `receipts/<job_id>.json` · `snapshots/` · sổ dedupe · sổ jobs | JSONL + JSON | Trạm (tự ghi khi ingest/msg/ack) | Trạm · ghế qua API | Tức thì theo sự kiện | Mirror gói lên Drive (mục 2); bản thân relay-data tại NUC **chưa có backup độc lập được kiểm chứng — CHƯA KIỂM CHỨNG** |
| 2 | Snapshot backup ngày | Drive folder BACKUP-GHE-MUSE `1F7p1-3rpR16PGjpslKWUtDO4lojm4-T-`, thư mục con `SNAPSHOT-<ngày>` | File gốc + đối chiếu md5 | Trạm mirror từ gói backup của ghế | Mọi ghế (tài khoản ủy quyền) | Full 23:30 · trưa 12:30 · checkpoint 15 phút | Chính là đường backup; snapshot 08/12 (full Relay 6045, xong 02:37 ICT): 2.811 file · 19 lô · fail=17 ghi nhận = 13 lô nhãn sai (rc=0, trạm đã có đủ file — vá đếm 02:15) + 4 lô mất phản hồi/timeout nhưng dữ liệu đã tới (kiểm chứng /have 05:50–05:56: 56/56 mẫu có mặt, gồm file SANITIZE-TUAN; lượt đối chiếu --check-first toàn bộ CHƯA chạy — xem rà mục 1, 05:40 08/12) · checkpoint tốt gần nhất 05:31 ICT fail=0 · **manifest Drive `last_sync` vẫn 05/12 (đường Drive cũ đã khóa, chờ rebuild)** |
| 3 | Snapshot dashboard trạm | Tại trạm: `company_snapshot.json` · `knowledge_snapshot.json` (WHITELIST — chỉ 2 tên này được nhận qua /ingest type snapshot) | JSON theo schema trạm | Ghế muse đẩy (sync engine + gen_tri_thuc + social nhúng trong company) | Trạm render `/cong-ty` · `/tri-thuc` | Theo lượt engine/gen — **mới nhất: company as_of 05:55:42 + knowledge as_of 05:57 ICT, 08/12** (lượt rà daily 05:40: sync engine run 6 — 35 task Hub + 191 tin Relay hợp nhất · gen_tri_thuc INDEX 107 dòng) | Nằm trong relay-data/snapshots tại NUC |
| 4 | Snapshot nguồn phía ghế | Local ghế muse: `relay/social_snapshot.json` · `relay/company_snapshot.json` · `relay/tri_thuc_snapshot.json` (schema HTML tĩnh — trạm KHÔNG đọc file này) · `relay/knowledge_snapshot.json` | JSON | Ghế muse (Mắt đo social · gen_tri_thuc) | Ghế muse → đẩy lên trạm | Social: sau mỗi lượt đo (as_of gần nhất 00:51, 08/12) | Vào backup ngày (mục 2) |
| 5 | Hub D1 | Cloudflare D1 `9b9039fc-57a8-4005-b795-5519f6f86f15` | SQL tables (agents · tasks · decisions · knowledge · audit/system_log) | Mọi ghế qua MCP tools · ghế chính qua D1 trực tiếp khi Founder cho phép (fix trial) | Mọi ghế qua MCP | Tức thì | Snapshot KV chỉ là bản dashboard — **backup D1 độc lập CHƯA KIỂM CHỨNG** |
| 6 | Sheet TASK-LEDGER | Google Sheets `1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y` — tab TASK-LEDGER (112 dòng as_of 02:30, 08/12) + MEDIA-ORDERS (145 dòng) + IMAGE-TASKS (156 dòng) | Sheet; ghi RAW, từng cột riêng | Ghế chính + Bạch Long (Admin ghi thay) · job rà sổ 10 phút đồng bộ | Mọi ghế | Theo sự kiện task; rà 10 phút/lượt | Snapshot backup ngày (file Sheet nằm ngoài backup file — **đồng bộ qua job rà, không qua Relay**) |
| 7 | Bus Drive liên ghế | AI-AGENCY-HQ `1K4xY9HogEMqD0AciNEqYuDWSmfGxClcH` · bus việc `14o9sisAY156V2qIh1H8yfxKkP7pNerfF` · bus trạng thái `1CWh6pRJE2Ux5mNXEBIBz3WknM5kHzNp1` · kênh TL `1VWCgIeBDvXg7TyI_iO7j9e5i7_HUEZRY` · Media-QC-OUTBOX `1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8` · BAN-TIN `1VKuSV8bmlhkMQwOqFYQPLN43Q3SQ2y4r` | File .md/trạng thái | Ghế chính chủ yếu; mọi ghế theo phân vai | Mọi ghế | Theo sự kiện | Drive là kho chính; bản local tương ứng vào backup ngày |
| 8 | Kho công khai Bạch Long | Drive folder `1eHyt1ZwxZIhmTwQkqhZ0AIIsSqKpt--Q` (anyone-with-link reader) | File thường | Ghế tuyến đầu kéo về/đẩy lên hộ (BACKUP KÉO-VỀ) | bachlong-1 qua browser | Daily (rà 05:40 + cuối ngày) | Chính là bản sao cho ghế Hub-first |
| 9 | Kho tri thức local | `files/studio-knowledge/` + `INDEX.md` (**107 thẻ as_of 05:56, 08/12** — mới: K-99 mẫu chuẩn video ads AI KOL · K-100 key nội dung AI win · Sổ tài sản Founder gửi · tuyến P-DEV mở 02:03 · Tổ Dev) · kho style Cinecode (106 style) | .md + INDEX | Mọi ghế chưng cất · ghế chính QC2 canonical | Mọi ghế | Trong ngày theo luật phân bổ tri thức | Backup ngày qua Relay + INDEX Drive `1SxMTuMlZR71wHLcgUTY_poF-SVNg_6u1` |
| 10 | File sống còn phía ghế muse | `~/workspace/telegram-tieude/`: `claims.json` (325 mục as_of 05:50 — lượt canh feedback 05:50: không sự kiện Founder mới sau tin 1899 23:48, 07/12) · `inbox.jsonl` · `processed.json` · `gopy_pending.jsonl` · `relay-muse.env` (token ghế muse, mode 0600 — KHÔNG vào kho chung) | JSON/JSONL | Poller + instant layer + ghế chính | Ghế chính · watchdog | Tức thì | Checkpoint Relay 15 phút (lượt tốt gần nhất **05:31 ICT fail=0**; 2 lượt 03:16/03:18 FAIL 502 vì trạm down BUG-RL-11 — dữ liệu local không mất) |
| 11 | Bộ nhớ ghế (memory) | `~/MEMORY.md` + `~/memory/*.md` + `~/memory/people|groups/` tại từng VM ghế | .md | Ghế sở tại | Ghế sở tại · ghế thay thế qua backup | Liên tục | Backup ngày qua Relay (mục 2) |
| 12 | Cấu hình trạm | NUC: `config.json` cạnh relay.py (token từng ghế + `updater`) · `config.json.bak` (**đã có từ bản 3.1.1 — 3.1.1 đã cài ~02:59, 3.1.2 live; file .bak theo thiết kế vá, chưa đọc trực tiếp tại NUC**) · `token.json` + `client_secrets.json` (credential Drive của trạm) | JSON | Founder (tay, lần cài) · trạm tự cấp token updater (bản 3.1.1) | Trạm + updater (cùng máy) | Khi cài/thay đổi | CẤM đè qua updater (danh sách file nhạy cảm bị chặn) |
| 13 | Kho phát hành trạm | Local ghế chính: `relay/patch-v3.1/` · `relay/update-v3.1-nuc/` · các gói `TRAM-RELAY-*.zip` · `relay/updater/` (code + test) | .py + .zip | Ghế chính / Tổ Dev | Tổ Dev | Theo đợt vá | Backup ngày; file gốc rollback đóng kèm từng gói |
| 14 | Sổ bug + SYSTEM-LOG | `files/he-thong-multiagent/BUG-VA-UPDATE-TU-BUG-2026-12-08.md` · Hub `system_log` + gương `SYSTEM-LOG-GUONG-2026-12.md` | .md + Hub records | Mọi ghế (ghi kép cùng lượt) | Mọi ghế · Admin rà 05:40 | Theo sự kiện | Backup ngày |


---

## D. BẢNG LUỒNG DỮ LIỆU

| # | Luồng | Nguồn → Đích | Kênh / route | Định dạng gói | Cổng kiểm soát trên đường |
|---|---|---|---|---|---|
| 1 | Gói file / gói nhiệm vụ | Ghế gửi → trạm → (mirror) Drive snapshot | `POST /ingest` (multipart: manifest + zip) | Zip + manifest {date · agent · type · files[{path, bytes, md5}] · md5(zip) · dedupe_key} | Kiểm md5 từng file tại trạm · `dedupe_key` chống gửi trùng · mất phản hồi → client verify bằng `/have`, CẤM retry mù · biên nhận job |
| 2 | Nhận file về (ghế Hub-first) | Trạm → ghế nhận | `GET /file?md5=` (v3.1+) · tra trước bằng `GET /have?md5=` · metadata `GET /receipt/<job_id>` | Bytes gốc, trạm kiểm md5 trước khi trả | Token ghế · md5 lệch → trạm trả 502, không trả file hỏng. (Trước v3.1 không có route này = BUG-RL-08) |
| 3 | Tin liên ghế (hỏi/đáp/giao việc nhẹ) | Ghế → ghế (hoặc `all`) | `POST /msg` → lưu `relay-data/messages/<đích>.jsonl` → `GET /inbox` (long-poll ?wait=) | JSON {to · topic · body · deadline_min}; cú pháp KEY:VALUE theo Chuẩn Kênh Ưu Tiên (LOAI · TO-VAI · THREAD · LOP · TRANG-THAI · DEDUPE) | `from` phải khớp token ghế (403 nếu mạo danh) · ghế nhận phải tồn tại trong config · quá deadline → /hotline tự nâng OVERDUE |
| 4 | Xác nhận 4 chặng | Ghế nhận → trạm → bảng hotline | `POST /ack` {msg_id · state · note} · xem `GET /hotline` (?summary=1 = 615 byte · ?limit&offset phân trang) | state ∈ {received · doing · done · blocked} | state ngoài danh sách → 400 · msg_id không tồn tại → 404 · im lặng quá SLA = điểm tắc engine rà (luật cấm im lặng) |
| 5 | FILE-REQ (xin file liên ghế) | Ghế cần file → ghế giữ file → trạm | Topic `[FILE-REQ <mã>]` qua /msg + gói qua /ingest type `file-req` | Body đủ: file cần · Drive id/md5 nếu biết · lý do/task · hạn · ghế yêu cầu | 1 yêu cầu 1 chủ (định tuyến theo bảng tải) · cấp file kèm `--check-first` md5 · DONE kèm job id + md5 + dung lượng · quá SLA ack 5' → ghế chính tự nhận/chỉ định + ghi STUCK 5 trường |
| 6 | Verdict Founder | Founder → bot Tiểu Đệ → claims.json → ghế xử lý | Telegram callback trên @tieude_aicorp_bot → instant_layer (ghế chính) | Callback `duyet:`/`xoa:`/`tailai:`/`gopy:` + tin gốc | Chỉ bot Tiểu Đệ có handler · 1 sự kiện 1 claim 1 chủ · hiển thị DUY NHẤT bằng edit caption tin gốc (cấm tin mirror) · claim phải về DONE/RELEASED/BLOCKED |
| 7 | Backup + checkpoint | VM ghế → trạm → Drive SNAPSHOT-<ngày> | `system-backup-relay.py` → `POST /ingest` type `backup` | Lô zip ≤5MB, `--check-first` theo md5 từng file | md5 trùng → trạm bỏ qua · đối chiếu cuối lượt tới `fail=0` · đường Drive trực tiếp bị khóa trong code · 0 thẻ duyệt Founder |
| 8 | Snapshot dashboard | Ghế muse → trạm → trang web | `POST /ingest` type `snapshot` (chỉ 2 tên file trong whitelist) | `company_snapshot.json` (khối ghe · luong_task · dong_bo · social nhúng · page_asset · san_xuat · tri_thuc_tom_tat) · `knowledge_snapshot.json` (as_of · trang_thai · theo_domain · nhip_nap_theo_ngay) | Whitelist tên file (file ngoài → bị từ chối; social_snapshot.json riêng CHƯA được whitelist — đang nhúng trong company) · trang render đọc snapshot tại trạm · **làm mới ở lượt rà daily 05:40, 08/12: company as_of 05:55:42 (job trạm đã nhận) · knowledge as_of 05:57 (job `20261208-055705-51fcac6f`, receipt ok, 0 lost response)** |
| 9 | Tri thức (nộp + tra) | Ghế → Hub → (curated) → INDEX local → snapshot trạm | MCP `knowledge_submit` / `knowledge_search` · `gen_tri_thuc.py` → luồng 8 | Thẻ {title · domain · kind · body · confidence 0–1 · tags}; kind ∈ {lesson · trend · lookalike · playbook_patch · fact · handoff}; domain ∈ {ai-kol · kol-dong-vat · k31 · doan-mon · trading · multiagent} | confidence phải là SỐ · ghế không tự duyệt thẻ của mình · canonical cần QC2 ghế chính · INDEX giữ chỗ số K trước khi viết |
| 10 | Việc chính thức (task) | Ghế giao → Hub → ghế nhận | MCP: task_create → task_claim → task_progress → task_deliver / qc_verdict | Task Hub (assignee · deadline · acceptance là MẢNG chuỗi) | Trần 12 task NEW/agent · claim = 1 chủ · cổng evidence của task_deliver (task có evidence_required khác rỗng từng bị từ chối — workaround: progress + system_log, giữ CLAIMED) |
| 11 | Phát hành cập nhật trạm | Ghế chính → trạm (hàng job) → Updater tại NUC → trạm mới | `phat-hanh-update.py` ký gói → `POST /ingest` type `tram-update` → updater quét 30s → `GET /file` tải gói → áp → `/health` | update-manifest {version · files[{path, md5, bytes}] · released_by · created_at · signature} | **HMAC-SHA256** bằng token ghế phát hành · kiểm md5 gói + từng file + version mới hơn · CẤM đè file nhạy cảm (config.json · token.json · client_secrets.json · relay_updater.py · state updater) · sao lưu 3 bản · fail → tự rollback + báo Relay · công tắc `UPDATER-OFF` |
| 12 | Heartbeat / điểm danh | Ghế → trạm | `POST /heartbeat` (mọi /msg, /ack cũng tự touch_agent) | JSON rỗng/agent theo token | Token ghế · last_seen hiện trên /hotline summary (agents) — ghế mất dấu tự lộ |
| 13 | Đồng bộ Hub↔Relay | Hub + trạm → snapshot công ty | `sync_engine.py` chạy phía ghế muse (prototype V1): đọc task Hub + tin Relay → hợp nhất → khối `dong_bo` trong company_snapshot → luồng 8 | JSON hợp nhất {hub_task_hop_nhat · relay_tin · watermark_seq · muc_lech[]} | Chỉ mang tính đối chiếu (không sửa 2 sổ) · lệch dạng ACK_KHONG_CHOT / RELAY_DONE_HUB_OPEN được liệt kê, không giấu. **Mới nhất 05:55: 35 task + 191 tin, 7 mục lệch, 54 tin quá hạn chưa chốt** (was 03:04: 33 task + 143 tin, 4 lệch, 67 quá hạn) |
| 14 | Ghi Drive / Sheet (đường phụ ngoài Relay) | Ghế → Drive/Sheets | CLI `hatch_gws_cli`: `drive +upload` (file mới) · `files update` (ghi đè) · `sheets values update` RAW | File / values JSON | `+upload` = 0 thẻ duyệt · `files update` = duyệt TỪNG lệnh + chỉ trong khung gộp 21:30 (trừ khẩn) · Luật Thoát 5 Phút: chờ duyệt quá 5' → chuyển dữ liệu qua Relay · Sheet: cấm chuỗi rỗng trong range nhiều cột (xóa ô) |
| 15 | Đo social (Mắt) | Nền tảng → ghế muse → snapshot | Connector facebook_cli / instagram / threads → `social_snapshot.json` → nhúng company_snapshot → luồng 8 | Số kèm as_of + nguồn từng Page | Số CHƯA ĐO để null + ghi CHƯA ĐO · followers Page KOL qua CLI đang bất thường (=1) — chờ đối chiếu Professional Dashboard (hạn 14/12) |
| 16 | **Khai báo AI trước đăng (TC-13 — MỚI 04:12, 08/12)** | Chuẩn QC → SOP đăng bài → Page | Quyết Founder 04:00, 08/12 (sau sự cố Page Khánh Linh đình chỉ): bài KOL có media AI photorealistic chỉ PASS khi đủ nhãn cấp Page + nhãn từng bài + caption có dòng `🤖 Ảnh được tạo bằng AI.` | Chuẩn 28/11 (không khai AI) **HẾT HIỆU LỰC** · `facebook-cli` hiện không lộ trường `is_ai_generated` ở create/edit/get → bài qua CLI chưa tự đạt cổng nhãn; Graph API v27 chỉ hỗ trợ khi sửa bài đã tồn tại |

---

## E. BẢNG GIAO DIỆN (chỉ liệt kê đã kiểm chứng trong source/tài liệu)

### E1. Relay HTTP API (source: patch-v3.1/relay.py — bản đang chạy tại NUC là 3.1.0-patch, cùng cây route)

| Method + path | Auth | Chức năng |
|---|---|---|
| GET `/health` | Không | status · version · jobs_done · uptime |
| POST `/ingest` | Header `X-Relay-Token` theo ghế | Nhận gói zip + manifest; async (202 + poll receipt); dedupe_key; gói type `san-pham` qua cổng QC trạm (lỗi → 422 + reasons, không tạo job) |
| GET `/have?md5=` | Token ghế | Trạm đã có file md5 này chưa (phục vụ check-first + verify sau mất phản hồi) |
| GET `/file?md5=` | Token ghế | Tải bytes file về (snapshot tại trạm hoặc trạm tải hộ từ Drive) |
| GET `/receipt/<job_id>` | Token ghế | Metadata biên nhận 1 job |
| POST `/msg` | Token ghế (from = ghế của token) | Gửi tin store-and-forward {to · topic · body · deadline_min} |
| GET `/inbox?wait=<giây>` | Token ghế | Long-poll hộp thư của ghế |
| POST `/ack` | Token ghế | Xác nhận {msg_id · state: received/doing/done/blocked · note} |
| POST `/heartbeat` | Token ghế | Điểm danh (cập nhật last_seen) |
| GET `/hotline` · `?summary=1` · `?limit&offset` | Token ghế | Bảng tin + trạng thái + leo thang quá hạn; summary rút gọn (615 byte đo thật 03:00) |
| GET `/` · `/cong-ty` · `/tri-thuc` · `/dang-nhap` | Cookie web sau đăng nhập bằng token ghế | Dashboard Việc · Công ty · Thẻ tri thức (render từ snapshot) |
| GET `/so-do` · `/mapping` | Cookie web (như trên) | **MỚI 3.1.2 (03:44, 08/12):** sơ đồ vận hành "Không gian Rồng" + bản đồ kỹ thuật V2 (đọc file HTML đặt cạnh relay.py lúc chạy; thiếu file → trang báo nhẹ, không crash) · `/` và `/so-do` có panel 🔴 TRỰC TIẾP — tin Relay gần nhất dịch sang tiếng Việt thường, tự refresh |

### E2. Hub MCP tools (client: `~/workspace/custom-connectors/custom.aicorp-hub/bin/client.py call-tool --name <tool> --arguments-file <json>`; header `User-Agent: aicorp-muse/1.0`)

task_get · task_mine · task_list_eligible · task_claim · task_progress · task_deliver · qc_verdict · decision_request · decision_resolve · knowledge_submit · knowledge_search (giới hạn 50 kết quả, theo từ khóa; đếm theo domain KHÔNG tin cậy) · system_log · agent_heartbeat.
Giới hạn đã kiểm chứng: không có tool sửa trust_tier/cờ trial cho agent; `decision_resolve` chỉ ghi quyết định, kernel không có action waiver/trust (BUG-HUB-01).

### E3. Telegram

| Thành phần | Định danh | Ghi chú kỹ thuật |
|---|---|---|
| Room "Thư Ký Oh Yes" | chat `-1005600221025` | Khi nhắc "muse" trong room: tag cả @tieude_aicorp_bot + @AICorpHaiDang_bot |
| Bot Tiểu Đệ | @tieude_aicorp_bot | Gửi ảnh + nút verdict; handler callback nằm ở instant_layer ghế chính; CLI `custom-connectors/custom.telegram-tieude/bin/telegram_cli.py` (send · send-photo --buttons-file · edit-caption --no-buttons) |
| Bot Bé Đẹp | @bedepsayyes_bot | Chỉ gửi text; KHÔNG handler callback — cấm dùng cho thẻ verdict |
| Poller ghế chính | `~/workspace/telegram-tieude/` (inbox.jsonl · processed.json · claims.json) + unit `tieude-poller.service` | Đầu nhận duy nhất của room; khử trùng bằng processed.json (claim có mà chưa processed thì vẫn báo) |

### E4. CLI / connector khác

| Giao diện | Dùng cho | Điểm kỹ thuật đã kiểm chứng |
|---|---|---|
| `/opt/hatch/bin/hatch_gws_cli` (drive/sheets/docs) | Drive + Sheets | Tải media: `--output` đặt TRƯỚC `--params` (redirect stdout từng trả JSON lỗi 400) · tạo file mới bằng `drive +upload` · BAN-TIN append-only, từ chối ghi nếu bản mới < 50% bản cũ |
| facebook_cli | Page/post/insights FB | `post comments add` đăng bằng danh nghĩa CÁ NHÂN (cấm seed Page) · epoch lên lịch phải là epoch Unix thật (máy này `TZ='Asia/Saigon' date -d` lệch +7h — tính UTC = ICT − 7) · avatar/cover chỉ tính xong khi screenshot thấy ảnh thật |
| Cloudflare helper `custom-connectors/custom.cloudflare/bin/cf.py` | Worker/KV/D1 của Hub | Token qua luồng connector an toàn (không lưu giá trị trong file/memory) · luật giữ Cloudflare 0 USD |
| `relay_client.py` (phía ghế) | Gửi gói Relay | Token lấy theo thứ tự: --token → env RELAY_TOKEN_MUSE → file `~/workspace/telegram-tieude/relay-muse.env` (0600); có `send_with_verify()` + dedupe_key theo nội dung |

---

## F. ĐIỂM TẮC + RỦI RO KỸ THUẬT ĐÃ BIẾT (trỏ sổ bug)

| Mã | Điểm tắc / rủi ro | Trạng thái as_of 03:22, 08/12 |
|---|---|---|
| BUG-RL-11 | Trạm crash toàn bộ vì config.json lỗi 1 ký tự (không validate/tự chữa) — sự cố 03:16, trạm down ~03:10–03:19 | **ĐÃ ĐÓNG** — 3.1.1-patch đã cài ~02:59 (Founder chạy gói tại NUC) + 3.1.2 live từ 03:44; config tự chữa + tự cấp token updater đã live (vá test bản sao 5/5) |
| BUG-RL-01 | Mất phản hồi POST do mirror Drive đồng bộ giữ response (gói 50B = 9,6s · lô 20 file = 54s) + không idempotency | ĐÃ VÁ 2 lớp: client (dedupe_key + send_with_verify) và trạm v3.1 (ingest async + dedupe phía trạm) |
| BUG-RL-02 = BUG-RL-08 | Trạm không có route tải file về cho ghế Hub-first | ĐÃ VÁ ở v3.1 (`GET /file`) — kiểm chứng sống 03:00 (tải lại đúng md5) |
| BUG-QC-RELAY-01 | Cổng QC sản phẩm chỉ ép phía client, trạm không tự kiểm | ĐÃ VÁ ở v3.1 (trạm trả 422) — kiểm chứng sống 03:00 |
| BUG-RL-05 | `/have` quét toàn bộ receipts mỗi lần gọi — chậm dần theo jobs_done | MỞ — nợ hiệu năng, backlog Forge (cần chỉ mục md5) |
| BUG-RL-06 | Mirror Drive đồng bộ ~2,7s/file là gốc sinh RL-01 | GIẢM ở v3.1 (response tách khỏi mirror nhờ async); mirror vẫn là đường đồng bộ phía sau — nợ hiệu năng còn |
| BUG-RL-07 | Đường Tailscale nội bộ từ VM ghế muse không tới được NUC | MỞ — **nguyên nhân CHƯA RÕ**; đường Funnel công khai vẫn là đường chính đang chạy |
| BUG-RL-09 / RL-10 | Trạm không có cập nhật từ xa / updater chưa online | **ĐÃ ĐÓNG 03:21, 08/12** — [UPDATER] ONLINE · **đã phát hành thật gói 3.1.2 lúc 03:44** (/health lật 3.1.2, jobs_done reset rồi tăng) |
| BUG-SYNC-01 | Hub ↔ Relay 2 sổ độc lập, lệch trạng thái (54 tin Relay quá hạn chưa chốt tại 05:55, 08/12; 7 mục lệch) | MỞ — sync engine mới là prototype phía ghế muse; phần Forge: trạm tự chạy engine + ánh xạ ack từ Hub |
| BUG-COMM-01 | Trạm chưa có registry thread + hàng ưu tiên + route tải (phần engine của Chuẩn Kênh Ưu Tiên) | MỞ — route tải đã xong qua BUG-RL-08; registry thread + hàng ưu tiên còn chờ Forge |
| BUG-HUB-01 | Kernel Hub không áp decision waiver/trust đã approved (thiếu action type; bẫy route-decision: option không khai status đều resolve `approved`) | MỞ — thiết kế vá xong (`hidden_files/hub-kernel-fix/THIET-KE-VA-BUG-HUB-01.md`), chờ Forge thi công 10/12; vận hành không chặn nhờ workaround D1 (00:38) |
| BUG-DEV-01 | Từ điển domain Hub chưa có `dev` — thẻ P-DEV phải nộp nhờ `multiagent` + tag dev | MỞ — backlog Forge |
| — (vận hành) | Tin quyết ghế chính gửi muse-2 lúc 03:12 (duyệt khởi động lại poller sau thay máy #25) bị 502 vì trạm down — **chưa xác nhận đã tới** | **ĐÃ ĐÓNG** — ghế chính gửi lại seq 150 lúc 03:23; XL ack + poller sống lại qua nohup 03:42 (BAO-LOI #25 seq 179 · checklist seq 181, 04:12) |
| BUG-WD-01 | Watchdog/lượt con KHÔNG khởi động được poller (nohup) hay dựng unit systemd sau thay máy — chính sách an toàn chặn cả 2 đường trong ngữ cảnh watchdog/lượt con (03:04/03:14/03:24/03:34 + lượt chính ~03:44); chỉ lượt chính của ghế khởi động nohup thành công (~03:42) | MỞ — quy trình hồi sinh poller 4 điểm ban hành 04:15 (lượt chính khởi động nohup TRƯỚC, unit sau khi chính sách cho phép; watchdog chỉ canh + báo) · đề xuất "1 đường khởi động được duyệt trong mọi ngữ cảnh" đang chờ quyết ghế chính/Founder |
| — (INCIDENT 04:05, 08/12) | **Page Khánh Linh BỊ META ĐÌNH CHỈ** (nghi mạo danh người nổi tiếng): vắng khỏi pages list · posts/access 403 · Reel V2 LIVE 20:10 07/12 trả 404 · 2 slot đã lên lịch (HL-KL-02/03) mất hiệu lực · video toàn tuyến TẠM DỪNG tới khi TC-13 chốt đường gắn nhãn | MỞ — Founder làm checklist kháng nghị trên app (Request Review) trong sáng 08/12 + gửi ảnh chụp thông báo Meta · ghế chính ban hành TC-13 vào BO QC + SOP đăng bài trong ngày (xong 04:12) · không tạo Page thay thế |
| — (vận hành) | Watcher event-driven mới pilot ở ghế chính + Bạch Long; Xích Long chưa báo cài xong | **ĐÃ CÀI ĐỦ 3 GHẾ** — muse pilot 01:44 (test 72s) · muse-2 hook relay-inbox-muse2, tự test PASS 04:12 (wake 50s) · bachlong-1 sống thật (test chuỗi 24s, 03:24) · còn đo độ trễ W1–W4 (mục tiêu received ≤120s) + test lại sau khi watcher thật chạy |
| — (dữ liệu) | Followers Page KOL qua CLI trả =1 bất thường; 4 Page mất quyền truy cập (Trâm Anh · Ngọc Diệp · Nét Chữ · Don Cốt một phần) | MỞ — đối chiếu Professional Dashboard hạn 14/12 |

---

## G. NGUỒN KIỂM CHỨNG CỦA BẢN MAPPING NÀY

- Source trạm: `relay/patch-v3.1/relay.py` (routes · DATA_DIR · whitelist · QC gate · dedupe · updater-facing) + `relay/README-RELAY-V2.md` (mục RELAY UPDATER) + test sống trạm thật 03:00–03:21, 08/12 (smoke /file · QC 422 · hotline summary 615B · [UPDATER] ONLINE) + **cập nhật lượt rà 05:40: /health 05:43:55 (3.1.2 · jobs_done 9 · uptime 7.659s) · sync engine run 6 (05:55) · gen_tri_thuc 05:56 (INDEX 107) · D1 readback trực tiếp 06:0x (system_log 62 dòng · knowledge draft 108/canonical 176).
- Chuẩn kiến trúc: `HE-THONG-HOA-INPUT-FOUNDER-2026-12-08.md` (ban hành 00:55, 08/12) · `relay/SO-DIA-CHI-VAI-V1-2026-12-08.md` · `relay/company_snapshot.json` + `knowledge_snapshot.json` (as_of 03:04–03:05) · `FILE-SETUP-GHE-MUSE-HOI-SINH-V1-2026-12-08.md`.
- ID Drive/Sheet/Hub: chép từ MEMORY.md ghế chính + MAPPING V1 (03/12) — các ID không đổi được giữ nguyên; ID nào chỉ có ở V1 mà không có nguồn mới vẫn ghi kèm nguồn V1.
- **CHƯA KIỂM CHỨNG trong lượt này:** vai trò chi tiết worker `aicorp-tgwatch` · backup độc lập của relay-data tại NUC và của D1 · trạng thái hiện tại của ORDER-IN/trạm trung gian Snapgen (kế thừa V1) · ~~trạng thái cài bản 3.1.1 tại NUC~~ (đã xác minh: 3.1.2 live) · ~~độ trễ watcher của Bạch Long/Xích Long~~ (XL tự test wake 50s · BL test chuỗi 24s; còn đo W1–W4).

*Bản V2 lập 03:22, 08/12/2026. Cập nhật mapping này cùng ngày với mọi thay đổi kiến trúc (luật update toàn hệ thống) — sửa tại file này, không tạo bản rời rạc.*

---

## H. CẬP NHẬT TRONG NGÀY 08/12 — LƯỢT RÀ DAILY 05:40 (làn A)

**Cập nhật:** 05:40–06:05 ICT, 08/12/2026 · **Người cập nhật:** ghế chính, làn A lượt rà admin daily · **Nguồn:** /health trạm thật · sync engine run 6 · gen_tri_thuc 05:56 · D1 readback trực tiếp (Hub system_log + knowledge) · system-backup.log · heartbeat/systemd · Cloudflare API.

| # | Thay đổi trong ngày (sau 03:22) | Trạng thái mới |
|---|---|---|
| 1 | Trạm Relay 3.1.0-patch → **3.1.2** (3.1.1 cài ~02:59 · 3.1.2 phát hành qua updater 03:44) | SỐNG — /health 05:43:55 (jobs_done 9 · uptime 7.659s) |
| 2 | Routes mới trên trạm: `/so-do` · `/mapping` · panel 🔴 TRỰC TIẾP | Live từ 3.1.2 |
| 3 | BUG-RL-11 (trạm sập vì config) | ĐÃ ĐÓNG (3.1.1 tự chữa config đã cài) |
| 4 | BUG-RL-09/10 (updater) | ĐÃ ĐÓNG + đã phát hành thật 3.1.2 lúc 03:44 |
| 5 | BUG-WD-01 (watchdog/lượt con không khởi động được poller/unit sau thay máy) | MỞ — quy trình hồi sinh 4 điểm ban hành 04:15; đường khởi động được duyệt chờ quyết |
| 6 | Page Khánh Linh bị Meta đình chỉ 04:05 (nghi mạo danh) — 5 Page quản lý được; 2 slot KL mất hiệu lực | MỞ — Founder kháng nghị trên app; TC-13 ban hành 04:12 |
| 7 | Chuẩn TC-13 khai báo AI toàn tuyến KOL (quyết Founder 04:00) — chuẩn không-khai-báo 28/11 hết hiệu lực | MỚI — cổng trước đăng; facebook-cli chưa lộ trường nhãn |
| 8 | Tổ Dev (Phòng Forge) lập 03:08 + tuyến tri thức P-DEV mở 02:03 | MỚI — Head FORGE về 10/12 nhận bàn giao |
| 9 | Watcher event-driven đủ 3 ghế (muse 01:44 · XL 04:12 · BL test chuỗi 24s) | ĐÃ CÀI — còn đo W1–W4 |
| 10 | XL poller chết sau thay máy #25 → sống lại nohup 03:42; unit BLOCKED | Xem BUG-WD-01 |
| 11 | Máy ghế chính thay phiên/boot lại 04:41 ICT; 2 unit sống lại 04:42:36 | ĐÃ HỒI PHỤC — heartbeat tươi 05:42 |
| 12 | K-100 key nội dung AI win (04:27) · INDEX 102 → 107 thẻ | ĐÃ NẠP (gen 05:56) |
| 13 | Backup full Relay 6045 xong 02:37 (2.811 file · fail=17 = 13 nhãn sai + 4 lô dữ liệu đã tới) | Lệch trên giấy tờ — lượt đối chiếu --check-first chưa chạy (xem rà mục 1) |
| 14 | Snapshot dashboard làm mới: company as_of 05:55:42 · knowledge as_of 05:57 (job 20261208-055705-51fcac6f) | ĐÃ ĐẨY LÊN TRẠM |
| 15 | Hub knowledge D1 trực tiếp: draft 108 · canonical 176 · merged 17 · rejected 42 · draft >24h 18 · thiếu domain 5 | MỚI — thay số rà 23:57 (draft 112) |

**Phát hành trạm:** bản mapping + HTML kỹ thuật này (cùng SO-DO-VAN-HANH-RONG-V1.html) đi trong gói trạm kế tiếp, phát hành qua updater trong **khung gộp 21:30, 08/12/2026** — không phát hành rời rạc ngoài khung (trừ khẩn chặn hệ thống).

