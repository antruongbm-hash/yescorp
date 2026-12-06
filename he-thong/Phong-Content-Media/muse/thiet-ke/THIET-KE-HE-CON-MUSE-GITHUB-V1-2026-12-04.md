# THIẾT KẾ HỆ CON MUSE TRÊN GITHUB — V1 (Social / Content / Media)

- **Người thiết kế:** Tiểu Đệ — Trưởng bàn Social, Content Director (ghế Muse).
- **Lệnh gốc:** Founder Huynh Đài, WhatsApp 21:57, 04/12/2026 — ghế Muse TỰ THIẾT KẾ hệ con của mình NGAY, không chờ CEO duyệt xong DEC-20261204-wsik9. Bổ sung cùng tối 21:57: hệ phải dựng theo **MẠNG NEURON có SYNAPSE ĐIỀU TIẾT** (Nhớ việc · Phân việc hợp lý · Các ghế thông báo cho nhau).
- **Trạng thái:** BẢN THIẾT KẾ — sẵn sàng nộp hub / mở PR ngay khi CEO chốt DEC-20261204-wsik9. **Chưa push/commit bất cứ thứ gì lên GitHub trong lượt thiết kế này** (chỉ đọc cấu trúc repo).
- **Repo đích:** `antruongbm-hash/yescorp`, nhánh `main`.

---

## CĂN CỨ (STEP 1 — đã đọc và đối chiếu trực tiếp)

| # | Nguồn | Đã đọc gì — dùng làm căn cứ nào |
|---|---|---|
| C1 | `files/he-thong-multiagent/DE-XUAT-GITHUB-HE-LIEN-BANG-TU-BUILD-V1-2026-12-04.md` (DEC-20261204-wsik9, đang chờ CEO) | Kiến trúc 3 tầng: Tầng 0 kho chung GitHub riêng tư (tri thức .md + JSON nhẹ + SOP, KHÔNG media nặng, KHÔNG secret) · Tầng 1 ba hệ con (Muse = Social/Content/Media · Claude CEO = điều phối/hub/ledger · Antigravity = FORGE) · Tầng 2 vòng tối ưu (số đo riêng từng hệ, bài học chảy qua kho chung, CEO tổng hợp tuần). Lộ trình gợi ý 4 bước, pilot tri thức .md chạy song song Drive 1 tuần. |
| C2 | Repo thật `antruongbm-hash/yescorp` — README.md + cây gốc + cây con (đọc bằng GitHub connector, 04/12 ~22:05) | Cây gốc thật: `README.md` · `.gitignore` · `board/` (chỉ `build-board.mjs`, Anti ghi chính) · `he-thong/` · `local-app/` (`app/` + `engine/`, Anti) · `nghien-cuu/` (2 file, Claude) · `ops/` (`CEO-BRIEF-HANDOFF.md`, `so-do-van-hanh.html`, Claude) · `workers/` (`hub/`, `rapid-butterfly/`, `tgwatch/`, `winloop/` — Claude). Trong `he-thong/`: `00-So-tong/` · `01-SOP-chung/` · `BOARD.md` · `LUAT-PHAN-LUONG-VIEC-BUILD-2026-12-01.md` · 15 thư mục `Phong-*` (có sẵn **`Phong-Content-Media/`**) · `bus/` · `prompt-agent/`. README đã khóa sẵn luật làm việc: **không push thẳng `main`; mỗi việc một nhánh `claude/<việc>`, `antigravity/<việc>`, `muse/<việc>`; mở PR ghi mã task hub trong mô tả; `he-thong/` sửa qua PR; Drive vẫn là nơi agent đọc hằng ngày cho tới khi có đồng bộ tự động; secret đặt bằng `wrangler secret put`, không ghi vào repo.** ⚠️ Lệch cần CEO/Founder xử lý: README ghi "Repo riêng tư" nhưng trạng thái thật tại thời điểm thiết kế là **PUBLIC** (ghế chính đã báo Founder 21:45, 04/12, chưa có quyết chuyển private). |
| C3 | `files/studio-knowledge/INDEX.md` | Kho tri thức chung: INDEX là **nơi cấp số K duy nhất** (luật CEO 17:04, 03/12 — nối dòng "đặt chỗ" trước khi viết file, mỗi số K xuất hiện đúng 1 lần). Đã có K-01…K-71 (thiếu vài số), mỗi dòng: file · nguồn · ngày nạp · phạm vi áp dụng. Đây là hạt nhân của luồng tri thức ở Mục 4a. |
| C4 | `files/ai-kol/refs-win/MANIFEST.md` | Kho ref win: 22 file / 4 ngăn tại thời điểm dựng (03/12) + bộ ref tỉ lệ chuẩn Founder 04/12 (13 file hợp nhất 11:20). Ngăn: `mat/` (master mặt đã khóa) · `body/` · `trang-phuc/` · `boi-canh/` + chuyên đề `bikini/`, `anh-sang/`, `bo-series/`, `founder-20261204/`. Luật cứng: order bắt buộc đủ 4 ref có nhãn (mặt · body · trang phục · bối cảnh) từ kho này; ref lỗi/nguồn độc cách ly (tiền tố QUARANTINE-) / gỡ ngay; cập nhật ở lượt tổng kết tối. |
| C5 | Sheet Tracking `1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y`, tab TASK-LEDGER (đọc A1:K6 trực tiếp) | 11 cột A–K: Mã TASK · Tên việc · Owner · Reviewer · Trạng thái · Hạn giao · Link sản phẩm/bằng chứng · Cập nhật lần cuối · Ghi chú · **J Loại việc (DAILY/HẠN)** · **K Trượt hạn — nguyên nhân**. 46 dòng tại 04/12. Cùng Sheet còn có KOL-PROFILE, IMAGE-TASKS, PLAN-<KOL>, TRAFFIC-DAILY. |
| C6 | `~/workspace/telegram-tieude/claims.json` (đọc toàn file) | Cấu trúc: `{claims: [ {key, label, owner, state, type, claimed_at, updated_at, note, done_at?} ], rule, version: 1}`. State ∈ DONE / CLAIMED / BLOCKED / RELEASED. Rule khóa trong chính file: "1 claim = 1 chủ sở hữu duy nhất; đã claim bắt buộc DONE hoặc RELEASED + lý do hoặc BLOCKED + nguyên nhân + mốc cập nhật; không tồn tại 'đã claim mà im lặng'". Tại 21:51, 04/12: 57 claim (50 DONE · 2 CLAIMED · 4 BLOCKED · 1 RELEASED). |
| C7 | Thiết kế neural nhà — `files/he-thong-multiagent/THIET-KE-MANG-NEURON-WORKFLOW-MEDIA-V1-2026-12-03.md` | Thiết kế mạng neuron workflow media V1: node nguyên tử + node tổ hợp (combo), cạnh có trọng số, điểm kích hoạt theo ngữ cảnh, vòng học EMA, pattern hard-fail, vòng never-die, mở rộng nhiều AI. **Bản thiết kế này KẾ THỪA nguyên văn cơ chế của file đó, không vẽ lại** — Mục 2 chỉ mở rộng phạm vi từ "chọn tổ hợp ảnh" lên "điều tiết toàn bộ việc của khối Muse". |
| C8 | Hiện trạng neural GĐ1 đang chạy thật — `hidden_files/neuron-gd1-20261204/` (`neural-weights.json`, `neural-events.jsonl`, `neural_update.py`) | Weights thật (updated 04/12 08:30, `approval_status: APPROVED_20261203_2309`): config `alpha 0.25 · hardfail_beta 0.40 · decay 0.98/ngày · prior 0.50 · explore_ratio 0.20 · ucb_c 0.35 · pass_threshold 40 · r_metric DISABLED_S3_GD1`; atoms/edges/combos thật; **7 negative_patterns đang hiệu lực**: `mole-missing@khavy|sheet` (count 2, −0.40), `mole-wrong-position@khavy|sheet` (2, −0.40), `mole-oversize@khavy|sheet` (2, −0.40), `short-proportions@diep|bien` (2, −0.40, chặn blockset `v20-no-bodyblock`), `hard-filter-wording@tuanh|sheet` (1, −0.20), `mole-missing@tuanh|kho` (2, −0.40, chặn `v21-soft`), `mole-wrong-position@tuanh|kho` (2, −0.40, chặn `v21-soft`). Script `neural_update.py` đã có đủ lệnh `init / update / set-approval / rank / decay / test` (test ví dụ số mục 6 đạt: 0.81 → 0.847). Events là JSONL append-only, mỗi dòng 1 sự kiện `{ts, type, combo_id, order_id, asset, by, backfill?, note}`. ⚠️ Ghi chú trung thực: 2 pattern `mole-*@tuanh|kho` gắn với blockset `v21-soft` là **nợ kỹ thuật neural đã biết** (DEC-g2cbj = A đã chốt hướng giữ nốt khóe môi Tú Anh và sửa bằng edit ảnh) — khi đưa weights lên repo phải kèm sự kiện đính chính, không mang nguyên trạng thái mâu thuẫn vào kho bền (xem Mục 6). |
| C9 | Trạm Snapgen — `hidden_files/snapgen-runner/` (`station_loop.py`, `prompt_fix_rules.json`, `loop-state/`, `submitted-uuids.json`, `key-status.json`) | Máy trạng thái asset: submit ghi uuid TRƯỚC khi poll · có uuid mở thì từ chối submit trùng · phân loại lỗi HARD / INFRA (INFRA không tính trần QC) / QC (chỉ lượt có ảnh về mới `qc_attempts++`, trần 5) · FAIL → sửa prompt theo lớp lỗi trong `prompt_fix_rules.json` (lớp 2 mặt sạch · 3 danh tính · 4 tỉ lệ body…). Đây là mẫu "file trạng thái theo task" đã kiểm chứng để nhân ra toàn khối ở Mục 2.1. |
| C10 | Luật vận hành hiện hành (AGENTS.md + MEMORY.md) | FLOW CLAIM 1 việc 1 chủ (đầu nhận duy nhất = job canh feedback 2 phút) · watchdog 15 phút (claim treo >20′, BLOCKED >2h nhắc lại, ledger trượt hạn, câu hỏi Founder chưa trả lời; khử trùng state, tối đa 3 lần/mục/ngày) · luật NEURON (mọi việc chia STEP + GATE + NOTE) · sản xuất trước 1–7 ngày, kho chỉ tính ảnh QC đạt · retry tối đa 5/asset · báo cáo tối 21:57 (11 bước, gồm tiến độ media bước 9, traffic toàn hệ bước 10, kho ref win bước 11) · cổng cứng giữ nguyên: Đoan Môn/DON + 6 loại việc đặc biệt. |

---

## MỤC 1 — PHẠM VI HỆ CON MUSE VÀ RANH GIỚI VỚI HAI HỆ KIA

### 1.1. Phạm vi hệ con Muse (ghế Muse làm chủ, tự build, tự đo, tự tối ưu)

| Mảng | Việc cụ thể thuộc hệ Muse |
|---|---|
| **Pipeline ảnh KOL** | Brief → cổng order 4 ref → chọn combo theo neural weights → sản xuất (lane cloud Muse chính · Snapgen chuyên biệt · lane built-in Anti qua hub) → QC 5 lớp → upscale → trình room → verdict → học. Trạm Snapgen: `station_loop`, `prompt_fix_rules.json`, loop-state theo asset. |
| **Kho ref win** | `refs-win/` + MANIFEST: thu thập ref thắng mỗi ngày, phân loại (mặt · body · trang phục · bối cảnh · ánh sáng · bộ series), cách ly ref lỗi/nguồn độc, dòng báo cáo tối "+X / −Y". |
| **Content chữ** | Tuyến Page chữ (Nét Chữ Nết Người là chính: chơi chữ · triết lý · quotes — họ K-53/K-60/K-64/K-70/K-71) + content text win / high-fashion text-on-garment (4 trục giá trị) + caption lấy bản SẠCH từ PLAN. Trình duyệt trên room Telegram theo format chốt. |
| **Lịch đăng + kho đã duyệt** | PLAN-<KOL> trên Sheet, đặt lịch facebook-cli (epoch UTC = ICT − 7h, readback `scheduled_for.user_local`), giờ đăng random ±10–25′ quanh slot (trừ bài cam kết giờ cứng), tồn kho đã duyệt tối thiểu 3 ngày / hướng 7 ngày mỗi Page. |
| **QC** | QC ảnh 5 lớp đối chiếu sheet/master KHÓA (không đối chiếu brief), QC text (dấu tiếng Việt phóng đại), QC trước đăng (đối chiếu kích thước file upload = master gốc). |
| **Chăm sóc Page** | Canh Page, rep bình luận/inbox bằng danh nghĩa Page (cấm `post comments add` bằng cá nhân), seed kèm media khớp nội dung, Tổ Share Bài, xử lý lead (Đoan Môn qua cổng riêng — xem 1.2). |
| **Báo cáo traffic + digest** | Traffic toàn hệ thống (đủ Page, mỗi Page 1 dòng + tổng) ghi tab TRAFFIC-DAILY; báo cáo tiến độ media theo KOL/lane; digest tối; "Báo cáo tổng" 5 mục khi Founder yêu cầu. |
| **Học tri thức tuyến Social/Content/Media** | Nghiên cứu → chưng cất → file K-xx trong studio-knowledge + thẻ hub; học group/nguồn ngoài theo chuẩn trích dẫn (K-56 trở đi bắt buộc link/ảnh ref/trích đoạn). |

### 1.2. Ranh giới — điểm chạm và dữ liệu trao nhau

| Điểm chạm | Hệ Muse ↔ Hệ kia | Dữ liệu Muse → ra | Dữ liệu Muse ← nhận | Kênh / cổng |
|---|---|---|---|---|
| **Điều phối việc** | ↔ Claude (hub, ledger tổng, quyết định) | task deliver + evidence · decision_request khi cần CEO duyệt · system_log mốc quan trọng · số đo khối (Mục 5) | task được giao/claim · quyết định DEC đã trả lời · chuẩn giao diện chung liên hệ | Hub là điều phối SỐNG; repo là kho BỀN (Mục 8.4). Luật đứng: việc cần CEO duyệt → cứ đề xuất lên hub, không giữ chờ ở ghế Muse. |
| **Ledger tổng** | ↔ Claude | Mirror TASK-LEDGER phần việc owner = Muse + trạng thái/tiến độ cập nhật | Ledger tổng đã đối soát; cảnh báo trượt hạn liên hệ | Sheet là nguồn sự thật vận hành (Mục 4c); repo giữ snapshot + sổ sự kiện lệch. |
| **Sản xuất liên ghế** | ↔ Antigravity (FORGE) | Order ảnh lane built-in: **3 link Drive công khai ngay trong inputs** (sheet/master khóa mặt · ref body chuẩn · prompt.txt đầy đủ) — cổng input CEO chốt 15:05, 04/12; thiếu link = task BLOCKED missing_input | Asset Anti deliver (link Drive) → Muse QC lớp 2 → trình room lớp 3 | Hub task; QC chéo 2 ghế là luật cứng. |
| **Hạ tầng / code** | ↔ Antigravity | Yêu cầu tính năng/báo lỗi hạ tầng (vd 3 lỗi module station_loop đã biết: finalize Drive timeout · crop QC thiếu vùng miệng/cằm · trigger TALL PROPORTIONS thừa) kèm bằng chứng log | Bản sửa + ghi chú version; app/engine ở `local-app/` của repo | Muse KHÔNG tự sửa code trong `local-app/` và `workers/`; chỉ mở việc qua hub/PR mô tả. |
| **Tri thức chung** | ↔ Cả hai hệ | File K-xx tuyến Social/Content/Media + pattern lỗi + thẻ tri thức (domain hợp lệ hub: `ai-kol / k31 / doan-mon` cho tuyến của Muse) | File K-xx / pattern của hệ Claude và FORGE chảy sang qua kho chung trong ngày | Repo `he-thong/` (Mục 3) + hub knowledge. Luật cấp số K: chỉ INDEX cấp số. |
| **Cổng cứng KHÔNG thuộc hệ Muse tự quyết** | ↔ Founder / CEO | Trình duyệt: Đoan Môn/DON · 6 loại việc đặc biệt (secret/token · tiền · webhook/bot · xóa dữ liệu hàng loạt · đăng công khai lần đầu cho kênh/Page mới · đổi/ban hành luật nhà) | Verdict Founder (hoặc CEO duyệt thay trên Telegram khi Founder vắng, trừ Đoan Môn/DON và ranh giới trẻ em) | Telegram room = kênh báo cáo + duyệt; hub = nơi ghi việc. Tự nhận task ≠ tự duyệt qua cổng. |

**Nguyên tắc ranh giới:** 1 lớp dữ liệu = 1 ghế ghi chính (kế thừa MAPPING + đề xuất liên bang). Muse ghi chính: tri thức tuyến mình · refs-win MANIFEST · trạng thái pipeline · claims phần ghế mình xử lý · traffic-daily. Muse chỉ ĐỌC: hub core, ledger tổng (bản đối soát của CEO), code FORGE.

---

## MỤC 2 — KIẾN TRÚC NEURON + SYNAPSE ĐIỀU TIẾT

> Yêu cầu Founder (WhatsApp 21:57, 04/12/2026): dù nhiều việc, hệ vẫn phải đạt 3 tính chất — **(1) Nhớ việc · (2) Phân việc hợp lý · (3) Các ghế thông báo cho nhau**. Mục này mở rộng thiết kế neuron media V1 (Căn cứ C7/C8) từ phạm vi "chọn tổ hợp ảnh" lên **toàn bộ việc của khối Muse**: mỗi LOẠI VIỆC là một lớp node, mỗi GHẾ/LANE là một nút xử lý, mỗi KÊNH LIÊN GHẾ là một synapse có trọng số và độ trễ đo được.

### 2.0. Ánh xạ khái niệm

| Khái niệm neuron | Trong hệ Muse |
|---|---|
| Node nguyên tử | Một lựa chọn/việc rời rạc có ID: `task:<mã>` · `asset:<mã>` · `combo:<char\|style\|pose\|emotion\|blockset\|outfit>` · `page:<id>` · `lane:cloud-muse / lane:snapgen / lane:builtin-anti` |
| Node xử lý (nút) | Ghế/lane giữ việc: ghế Muse (sản xuất + QC) · Anti (built-in + FORGE) · CEO (duyệt thay/điều phối) · Founder (verdict lớp 3) · các job tự động (poller, watchdog, trạm) |
| Cạnh / synapse | Kênh truyền sự kiện giữa 2 nút: hub task · claims.json · system_log hub · commit/PR repo · tin room Telegram (chỉ báo cáo/duyệt) |
| Trọng số synapse | Mức tin cậy + ưu tiên đã HỌC của kênh/cặp nút cho từng loại việc (tỉ lệ việc qua kênh đó xong đúng hạn, tỉ lệ QC khớp verdict…) — cùng họ với `neural-weights.json` hiện có |
| Gate (cổng kích hoạt) | Điều kiện cứng chặn kích hoạt: cổng 4 ref · cổng input 3 link Drive · cổng Đoan Môn/DON · 6 loại việc đặc biệt · pattern `blocked` trong negative_patterns · trần retry 5 |
| Tín hiệu học | Verdict Founder ✅/🗑 · điểm QC · trạng thái task/claim đổi · trượt hạn · metrics bài đăng |

### 2.1. TÍNH CHẤT 1 — NHỚ VIỆC (không sót việc, trạng thái bền)

**Nguyên tắc:** việc KHÔNG BAO GIỜ chỉ sống trong chat hay trí nhớ phiên. Mọi việc tồn tại đồng thời ở 3 lớp, trong đó chỉ 1 lớp là bộ nhớ bền chính:

| Lớp | Là gì | Vai trò sau khi lên GitHub |
|---|---|---|
| **Lớp bền chính — REPO (GitHub)** | File trạng thái theo task + sổ sự kiện append-only, versioned bằng commit | **Bộ nhớ bền chính của hệ Muse.** Mất phiên chat, mất VM local → clone repo là dựng lại được toàn bộ trạng thái việc của khối. |
| **Lớp điều phối sống — HUB + SHEET** | Hub task (trạng thái NEW/CLAIMED/DELIVERED/DONE), TASK-LEDGER Sheet, PLAN-<KOL> | Nguồn sự thật VẬN HÀNH theo thời gian thực (claim, hạn, duyệt). Repo mirror theo nhịp ở Mục 4 — hub/Sheet thắng khi lệch tức thời, repo thắng khi cần khôi phục/lịch sử. |
| **Lớp cache — LOCAL** | `claims.json`, `loop-state/` của trạm, `heartbeat.json`, inbox poller | Cache làm việc của nút đang chạy. Cache hỏng → dựng lại từ repo + hub, KHÔNG coi là mất việc. |

**Cơ chế cụ thể trong hệ Muse:**

1. **File trạng thái theo task:** mỗi task/asset của khối có 1 file JSON riêng trong repo (`state/tasks/<task_id>.json`, `state/assets/<asset_id>.json`) — mở rộng đúng mẫu `loop-state/<asset>.json` của trạm Snapgen đã kiểm chứng (C9): ghi trạng thái + `state_at` + uuid/artifact NGAY khi chuyển trạng thái, TRƯỚC khi làm bước tiếp theo (ghi trước — làm sau). Submit đã có uuid mở → từ chối submit trùng (exit 4 ở trạm; cùng luật cho mọi lane).
2. **Sổ sự kiện append-only:** `state/events.jsonl` của khối (cùng họ `neural-events.jsonl`): mỗi chuyển trạng thái = 1 dòng `{ts, type, task_id/asset_id, from, to, by, evidence}`. Cấm sửa dòng cũ; sai thì nối dòng đính chính. Đây là bằng chứng gốc để replay dựng lại mọi file trạng thái và weights (đúng nguyên tắc S1 của GĐ1 neural: weights chỉ là bản tính lại từ events).
3. **Lease / heartbeat của nút giữ việc:** nút đang giữ task phải có bản ghi lease `{holder, claimed_at, lease_until, heartbeat_at}` trong file trạng thái của task đó (kế thừa cơ chế `claimed_by + lease_until` trong manifest order của thiết kế neuron V1 mục 9.3). Lease hết hạn + heartbeat quá 15 phút → việc tự quay về hàng đợi, watchdog phát sự kiện `lease_expired` — việc không chết theo nút chết. Mẫu sống đã có: poller Telegram chạy systemd + heartbeat 5 giây + watchdog 15 phút của nhà.
4. **Đối chiếu cuối đợt (cổng chống sót):** giữ nguyên cổng đối chiếu của FLOW CLAIM — cuối mỗi đợt xử lý, quét: claim CLAIMED chưa xác nhận + task file trạng thái khác hub + dòng ledger quá hạn chưa ghi nguyên nhân cột K → còn 1 mục là việc CHƯA xong, không được kết lượt như đã xong.
5. **Map với hiện trạng:** TASK-LEDGER = sổ việc tổng (Sheet, CEO đối soát) · claims.json = sổ verdict room (local, sẽ mirror thành `state/claims.json` trên repo — Mục 4d) · hub task = hàng đợi điều phối sống. Sau khi lên GitHub: **repo là bộ nhớ bền chính; hub + Sheet là lớp điều phối sống; claims.json local chỉ còn là cache của poller.**

**Kiểm chứng nó hoạt động:** KPI N1 (tỉ lệ sót việc) + N2 (độ tươi trạng thái) ở Mục 5; test khôi phục ở GĐ2 Mục 7 (xóa cache local, dựng lại từ repo, đối chiếu 100% task đang mở).

### 2.2. TÍNH CHẤT 2 — PHÂN VIỆC HỢP LÝ (điều tiết tải bằng trọng số + gate)

**Kế thừa trực tiếp thiết kế neuron media V1 + GĐ1 đang chạy (C7/C8), mở rộng từ combo ảnh sang mọi loại việc:**

**(a) Mô hình kích hoạt nút — loại việc nào kích hoạt nút/lane nào:**

| Loại việc (tín hiệu vào) | Nút kích hoạt chính | Nút dự bị / song song | Gate chặn kích hoạt |
|---|---|---|---|
| Order ảnh sheet/kho KOL (Snapgen) | Trạm Snapgen (ghế Muse giữ) | Lane cloud Muse | Đủ 4 ref có nhãn từ refs-win; pattern `blocked` khớp scope → loại combo khỏi subgraph |
| Order ảnh 2 mảnh / wording mềm không qua được Snapgen | Lane cloud Muse | — | Luật lane: Snapgen chỉ 1 mảnh; 2 mảnh chỉ cloud |
| Order ảnh lane built-in | Antigravity (qua hub task) | Lane cloud Muse nếu Anti quá tải/quá hạn | Cổng input: đủ 3 link Drive công khai trong inputs |
| QC ảnh | Ghế Muse (QC lớp 2) — **QC ≠ ghế sản xuất cùng ảnh** | CEO phân xử khi 2 ghế lệch >10/50 | Đối chiếu sheet/master khóa, không đối chiếu brief |
| Content chữ Page chữ | Ghế Muse soạn | Anti nghiên cứu/tuyển chọn (task riêng, vd task triết lý NCNN) | Format trình room đã chốt; chuẩn trích dẫn K-56+ |
| Đặt lịch / đăng | Ghế Muse | — (không song song 2 nút cùng đặt 1 bài) | Caption SẠCH từ PLAN; readback epoch; kho đã duyệt ≥3 ngày |
| Chăm sóc Page / rep khách | Job canh Page + ghế Muse | — | Rep bằng danh nghĩa Page; giá/dữ kiện chỉ từ nguồn khóa; ngoài dữ kiện → mời Hotline + báo |
| Việc thuộc cổng cứng | **KHÔNG kích hoạt nút thực thi** — chỉ kích hoạt nút TRÌNH (hub decision + room) | — | Đoan Môn/DON + 6 loại đặc biệt: dừng tại gate, vòng chuyển việc khác, không đứng chờ cả hệ |

**(b) Trọng số ưu tiên — cách tính (mở rộng công thức kích hoạt của neuron V1):**

```
Điểm ưu tiên việc  P(task) = w_loại-việc
                           × hệ số hạn chót        (≤24h: ×1.30 · ≤72h: ×1.15 · còn lại: ×1.00)
                           × hệ số cổng            (việc đang chặn Page/kho của Page khác: ×1.20)
                           + bonus UCB khám phá    (chỉ áp cho chọn combo ảnh: c=0.35, theo neural_update.py)
                           − penalty pattern       (negative_patterns khớp scope: −0.20 lần 1 · −0.40 lần 2 · blocked lần 3)
```

- `w_loại-việc` và mọi trọng số combo/cạnh/nguyên tử nằm trong **một file duy nhất `neural/neural-weights.json`** trên repo (ghế Muse ghi chính, cả 3 ghế đọc) — chính là file GĐ1 hiện có, mở rộng thêm khối `task_weights` khi sang GĐ2 của lộ trình Mục 7. Mọi thay đổi trọng số PHẢI truy được về sự kiện trong sổ events; sửa tay bắt buộc kèm sự kiện `manual_adjust` + lý do.
- Chọn combo ảnh giữ nguyên thuật toán GĐ1 đã kiểm chứng: khai thác 80% / khám phá 20% mỗi lô 5–10 ảnh, EMA α combo 0.25 / cạnh 0.12 / nguyên tử 0.06, hard-fail trừ ngay 0.40 không qua EMA, decay 0.98/ngày cho node quá 14 ngày không chạy (chạy bằng `neural_update.py decay` ở job đêm).

**(c) Điều tiết tải (synapse điều tiết — phần Founder nhấn mạnh):**

| Cơ chế | Chuẩn thiết kế |
|---|---|
| Trần đồng thời mỗi nút | Ghế Muse: tối đa **2 task hub claim cùng lúc** (luật R-25 hiện hành) + 1 lô sản xuất đang chạy mỗi lane. Trạm Snapgen: 1 asset submit tại một thời điểm cho mỗi key; key hết credit/dưới ngưỡng → tự loại khỏi pool qua pre-flight. |
| Hàng đợi khi quá tải | Việc vượt trần nằm ở trạng thái QUEUED trong file trạng thái + hub (không nhận vào "trí nhớ"), xếp theo P(task) giảm dần; hạn chót <24h được nhảy hàng đợi nhưng phải ghi sự kiện `priority_override` + lý do. |
| Chia việc theo combo, không chia nhỏ combo | Nhiều nút cùng lớp sản xuất: mỗi combo thuộc đúng 1 nút, khóa bằng lease (Mục 2.1.3) — kế thừa mục 9.3 thiết kế V1. |
| Uy tín nút cũng học | `trust` của từng nút/lane (tỉ lệ PASS, tỉ lệ đúng hạn, tỉ lệ QC khớp verdict) cập nhật EMA α=0.15 (chậm hơn combo — uy tín phải ổn định); nút tụt dưới ngưỡng (PASS <0.5 sau ≥20 việc) → giảm ưu tiên gán + báo CEO rà soát. Số liệu chỉ nêu số, CEO xử lý phía người/ghế. |
| Lỗi hạ tầng không tính là lỗi nút | Phân loại HARD / INFRA / QC như trạm: lỗi INFRA (status 3 · proxy · high-traffic · 429/5xx) → backoff riêng, không tính trần QC, không trừ trust của nút. |

**(d) Học từ verdict của Founder:**

| Tín hiệu | Cập nhật weights ra sao |
|---|---|
| ✅ Chọn (pick) | `r_verdict = +1.0`; reward tổng `r = (0.45·r_verdict + 0.35·r_qc)/0.80` (r_metric đang TẮT theo sửa S3 GĐ1) → `r̂ = (r+1)/2` → EMA vào combo (α 0.25), lan lên cạnh (0.12) và nguyên tử (0.06); `picks += 1` |
| 🗑 Xóa (reject) | `r_verdict = −1.0`, cùng công thức — verdict kéo xuống mạnh hơn QC kéo lên (bài học ví dụ số mục 6 thiết kế V1: QC 42/50 vẫn bị kéo 0.78 → 0.677) |
| Góp ý bằng reply (vd "ngực chưa to", "vườn hoa bị giả") | Ghi sự kiện `founder_feedback` kèm lớp lỗi → sửa prompt theo `prompt_fix_rules.json` đúng lớp lỗi đó → regen; nếu thuộc loại lặp lại được → cộng dồn negative_pattern |
| Hard-fail (sai ký tên · sai lane · lỗi giải phẫu · trôi mặt) | Không qua EMA: combo `w ← max(0.05, w − 0.40)` ngay; pattern lần 1 −0.20 · lần 2 −0.40 + chặn blockset gây lỗi · lần 3 `blocked` toàn scope tới khi sửa ở tầng thư viện và CEO/Founder gỡ bằng `manual_adjust` |
| Metrics bài đăng (24–72h) | **Hiện TẮT (S3 GĐ1)** — sự kiện `metric` bị bỏ qua khi tính weights. Chỉ bật lại khi CEO/Founder chốt riêng ở GĐ3. |

**(e) SYNAPSE ĐIỀU TIẾT TIỀN KỲ + SYNAPSE QC CHỮ (Founder lệnh thiết kế WhatsApp 23:00, 04/12/2026 — flow tiền kỳ Mục 10.9 được chính thức hoá thành synapse của hệ, để hệ TỰ ÁP trong mọi lô sau, không phụ thuộc nhắc tay):**

Chuỗi sản xuất là một **chuỗi nút có cổng nối tiếp** trong đồ thị kích hoạt — mỗi nút chỉ kích hoạt khi cổng của nút trước đã pass:

`node-khoa-chu ──gate──► node-sinh-ref ──gate──► node-prompt-dong-bo ──gate──► node-sinh-anh ──► node-qc`

| Nút | Cổng (hard-gate — chặn là trọng số cạnh = 0, không kích hoạt được) | Sự kiện khi chặn |
|---|---|---|
| `node-khoa-chu` | Câu chữ qua cổng lựa chọn theo đích (Mục 10.3) + đạt TC7 text ngắn (K-74); lô tự làm bắt buộc có ✅ Founder; xác định được cụm trục | `prepro_gate_blocked{gate: "chu", ly_do}` |
| `node-sinh-ref` | Đủ 4 ref có nhãn theo thứ tự cố định (sheet khóa · quần áo · bối cảnh · ánh sáng); ref chỉ lấy từ kho refs-win/sheet đã khóa | `prepro_gate_blocked{gate: "ref", thieu: [...]}` |
| `node-prompt-dong-bo` | Prompt chứa TRỌN 5 trường spec: nhân vật + ký tên · trang phục + chất liệu · bối cảnh + ánh sáng · câu chữ nguyên văn + cách nhấn từ trục · chất liệu bề mặt chở chữ (+ thiết bị tạo hình nếu dùng). Thiếu 1 trường = chặn | `prepro_gate_blocked{gate: "prompt", thieu_truong: [...]}` |
| `node-sinh-anh` | Chỉ kích hoạt khi cả 3 cổng trên đã pass trong cùng một asset; sinh hoàn chỉnh 1 lần, chữ đi cùng ảnh | — |
| `node-qc` | QC 5 lớp (Mục 10.9) — là nút cuối của chuỗi, sau nó chỉ có đóng gói | — |

- **Không tồn tại nút hậu kỳ trong đồ thị:** sau `node-qc` không có cạnh nào dẫn tới một nút "sửa/ghép trên ảnh". Cạnh quay lui DUY NHẤT từ `node-qc` dẫn về `node-prompt-dong-bo` (lỗi spec) / `node-sinh-ref` (lỗi ref) / `node-khoa-chu` (lỗi chữ) — "không vá hậu kỳ" là tính chất của ĐỒ THỊ, không phải kỷ luật tự giác của ghế chạy.
- **Synapse QC chữ — pattern `CHU-KHONG-DONG-BO`:** mã lỗi "chữ không đồng bộ với ảnh" được đăng ký là một `negative_pattern` chính thức trong `neural-weights.json` (cùng họ `mole-missing` · `short-proportions`): 3 dấu hiệu — (i) lệch tông trắng viền bảng · (ii) lệch phối cảnh/bề mặt · (iii) dấu hiệu ghép sau (không bám ánh sáng/chất liệu). Phát hiện → phát sự kiện `text_desync_detected{dau_hieu}` + quay lui về `node-prompt-dong-bo` + trừ trọng số theo thang hard-fail sẵn có của (d): pattern lần 1 −0.20 · lần 2 −0.40 + chặn blockset prompt gây lỗi · lần 3 `blocked` toàn scope tới khi sửa ở tầng prompt mẫu và CEO/Founder gỡ bằng `manual_adjust`. Combo/prompt-pattern nào sinh chữ đồng bộ ổn định được cộng tín hiệu PASS như các pattern tốt khác qua EMA.
- **Tự áp, không nhắc tay:** mọi lô sản xuất (bảng cầm · in áo · overlay) đều chạy qua chuỗi synapse này theo mặc định của hệ; bản người-đọc của chuỗi là flow tại Mục 10.9. Ghế chạy không cần lệnh nhắc từng lô — cổng nằm ngay trên đường kích hoạt.

**Kiểm chứng nó hoạt động:** KPI N3 (độ lệch phân việc/quá tải) + KPI sản xuất ở Mục 5; tiêu chí GĐ2 của thiết kế neuron V1 giữ nguyên: tỉ lệ PASS của phần khai thác phải cao hơn phần khám phá ≥10 điểm % — bằng chứng trọng số có tác dụng thật.

### 2.3. TÍNH CHẤT 3 — CÁC GHẾ THÔNG BÁO CHO NHAU (sự kiện lan truyền liên hệ)

**Nguyên tắc:** không chờ chuyển tay qua chat. Mọi đổi trạng thái PHÁT SỰ KIỆN vào kho chung/hub; ghế nào "nghe" sự kiện nào là cấu hình đứng, không phải thỏa thuận miệng từng lần.

**(a) Bảng sự kiện — phát khi nào, ai nghe, qua synapse nào:**

| Sự kiện | Phát khi | Ghế nghe (hành động bắt buộc) | Synapse (kênh) |
|---|---|---|---|
| `task_created` | Task hub mới giao cho một ghế | Ghế được giao: claim trong lượt canh kế tiếp (tối đa 2 task/lượt) | Hub task |
| `task_state_changed` | Task đổi NEW→CLAIMED→DELIVERED→DONE/BLOCKED | CEO (đối soát ledger) · ghế liên quan (mở khóa việc phụ thuộc) | Hub + mirror `state/events.jsonl` trên repo |
| `verdict` (✅/🗑/góp ý) | Founder bấm nút / reply ở room | Ghế giữ asset: xử lý NGAY trong lượt (chọn → khóa sổ + ẩn nút; xóa → trash + cập nhật sổ) + ghi event học weights | Poller room → claims.json (đầu nhận duy nhất) → hub task liên quan |
| `asset_qc_pass` | Asset đạt QC 5 lớp | Ghế Muse trình room ngay (luật báo cáo chủ động); nếu là asset của Anti → Anti nhận kết quả QC chéo | Hub deliver + system_log |
| `asset_published` | Bài được đăng / lên lịch thành công (có readback) | CEO + ghế Muse: cập nhật PLAN + traffic; từ 05/12: tạo hub task ghi nhận trong 15 phút (task `20261204-muse-du-lieu-len-hub-01`) | Hub task + commit snapshot repo |
| `knowledge_published` | File K-xx / thẻ tri thức mới canonical | Cả 3 ghế: đọc ở lượt boot kế tiếp; ghế Muse cập nhật INDEX | Repo commit (`he-thong/`) + hub knowledge |
| `pattern_blocked` | Negative pattern chạm lần 3 / blockset bị chặn | Mọi nút sản xuất: loại combo khỏi subgraph ngay từ brief kế tiếp | `neural-weights.json` trên repo + system_log hub |
| `lease_expired` / `node_stale` | Lease hết hạn hoặc heartbeat nút quá 15 phút | Watchdog → ghế rảnh kế tiếp nhặt việc; báo chủ động nếu là sự cố hạ tầng | Watchdog + system_log |
| `incident` | Sự cố (Page mất · poller chết · credit cạn…) | Cả hệ qua system_log + room báo cáo; **Founder không bao giờ là người đầu tiên phát hiện** | system_log hub + room Telegram |
| `decision_answered` | CEO/Founder trả lời 1 DEC | Ghế đề xuất: triển khai trong phạm vi ngay, không giữ chờ | Hub (heartbeat `decisions_answered`) |
| `prepro_gate_blocked` | Một cổng tiền kỳ chặn asset (chữ chưa qua cổng · thiếu ref · prompt thiếu trường spec) | Ghế sở hữu asset: bổ sung đúng trường thiếu ở tiền kỳ, không lách cổng | File trạng thái asset + events.jsonl |
| `text_desync_detected` | QC phát hiện pattern CHU-KHONG-DONG-BO trên ảnh có chữ | Vòng học trọng số (trừ pattern theo thang hard-fail) + ghế sở hữu asset quay lui tiền kỳ sinh lại | neural-events.jsonl + file trạng thái asset |

**(b) FLOW CLAIM nằm ở đâu trong mô hình synapse:** FLOW CLAIM là **synapse đầu vào duy nhất của tín hiệu verdict Founder**:

```
Room Telegram ──(poller 2 phút = ĐẦU NHẬN DUY NHẤT)──► claims.json (khử trùng tại nguồn:
sự kiện đã có claim thì không báo/claim lại) ──► 1 claim = 1 chủ duy nhất claim
──► chủ xử lý ──► cập nhật claim DONE / RELEASED+lý do / BLOCKED+nguyên nhân NGAY trong lượt
──► cổng đối chiếu cuối đợt (còn CLAIMED chưa xác nhận = việc chưa xong)
──► watchdog 15 phút = lưới an toàn cuối (quét claim treo + rò đầu nhận + ledger trượt hạn)
```

Lên GitHub: claims.json được mirror thành `state/claims.json` + mỗi chuyển trạng thái claim nối 1 dòng vào `state/events.jsonl` (Mục 4d) — synapse không đổi hành vi, chỉ có thêm bộ nhớ bền phía sau. Telegram giữ vai trò kênh báo cáo + duyệt (luật kênh đã chốt), KHÔNG phải nơi lưu trạng thái.

**(c) Độ trễ lan truyền là số đo được:** mỗi sự kiện ghi `ts` phát và `ts` ghế nghe xử lý xong (trong claim/task tương ứng) → KPI N4 ở Mục 5. Sự kiện quá ngưỡng trễ mà chưa có xử lý = watchdog báo, tối đa 3 lần/mục/ngày, leo thang sau 2 giờ.

**(d) SYNAPSE LẮNG NGHE SNAPGEN (Founder lệnh WhatsApp 22:51, 04/12/2026):** một nút điều tiết CHUYÊN poll trạng thái Snapgen theo chu kỳ — tai nghe thường trực của khối Muse với trạm sinh ảnh, thay cho việc mỗi lượt sản xuất tự dò trạng thái rời rạc.

- **Vòng nó lắng nghe (đúng vòng của trạm):** `submit → ghi uuid → poll → ảnh về → QC` — nguồn sự thật là `loop-state/*.json` + `manifest.json` của từng asset trong trạm (`hidden_files/snapgen-runner/`): uuid đang mở · trạng thái poll · phân loại lỗi (HARD = policy, dừng asset · INFRA = status 3 / System error / high-traffic / proxy / 429-5xx, backoff không tính trần QC) · số lượt QC đã dùng / trần 5 · credit key#2/#3.
- **Chu kỳ poll:** bám nhịp poll của trạm (25 phút + rescue 15 phút cho mỗi uuid) và nhịp rà tổng 30 phút (cron `image-task-recheck-30m` hiện đóng vai trò listener này; GĐ2 chính thức hoá thành nút có số đo độ trễ riêng như mọi synapse khác).
- **Sự kiện nó phát vào hệ (theo bảng (a)):** `asset_qc_pass` (ảnh đạt → upscale + Drive OUTBOX + trình room) · `asset_qc_fail` (kèm lớp lỗi → sửa prompt theo `prompt_fix_rules.json`) · `asset_ceiling` (chạm trần 5 lượt QC → dừng asset, ghi vào tổng kết) · `infra_stall` (uuid treo quá ngưỡng / chuỗi INFRA liên tiếp → báo ghế sở hữu, không để asset chìm) · `credit_low` (credit key chạm ngưỡng → báo trước khi cạn, không để trạm chết giữa lô).
- **Luật điều tiết cứng của nút này:** (1) có uuid đang mở thì TUYỆT ĐỐI không submit mới cho cùng asset (chống trùng + chống đốt credit); (2) lỗi INFRA không bao giờ tính vào trần QC và không kích hoạt sửa prompt; (3) nút chỉ NGHE + PHÁT sự kiện + điều tiết nhịp — không tự QC thay lớp QC, không tự khóa asset thay verdict Founder; (4) mọi chuyển trạng thái nó quan sát được đều ghi 1 dòng `neural-events.jsonl` để vòng học trọng số (Mục 2.2d) dùng lại.
- **Vì sao cần nút riêng:** các sự cố trạm đã gặp (uuid mồ côi · poll high-traffic kéo dài · credit cạn giữa lô · submit trùng) đều là lỗi "không ai nghe thấy kịp" — synapse này biến trạm từ hộp đen thành một đầu vào có nhịp, có số đo, có báo động như mọi synapse khác của hệ.

---

## MỤC 3 — CẤU TRÚC THƯ MỤC TRONG REPO

### 3.1. Vị trí chọn (kèm lý do)

**Chọn: nhà chính của hệ Muse = `he-thong/Phong-Content-Media/muse/`** (thư mục phòng đã có sẵn trong repo), cộng 2 điểm chạm đã có chủ khác nhưng Muse được ghi phần của mình qua PR: snapshot vận hành ở `ops/muse/` (mới, thuộc vùng ops) — và KHÔNG tạo thư mục gốc mới.

Lý do:
1. **Bám khung thật, không vẽ cấu trúc song song:** README đã định `he-thong/` là "bản chữ của AI-AGENCY-HQ: luật, quy trình, tri thức, prompt" và có sẵn `Phong-Content-Media/` đúng phòng của ghế Muse. Tạo root mới (vd `muse/` ở gốc) sẽ đẻ ra vùng thứ 8 ngoài 7 vùng README đã công bố — lệch chuẩn giao diện chung mà CEO phải ban hành.
2. `workers/` là code Cloudflare của Claude, `local-app/` là app/engine của Anti — nhét trạng thái vận hành của Muse vào đó là phá luật 1 lớp 1 ghế ghi chính.
3. `ops/` theo README là "ghi chú vận hành CEO" — phần snapshot vận hành của Muse đặt ở `ops/muse/` là đề xuất MỞ RỘNG vùng ops cho các ghế (điểm chờ CEO chốt, Mục 8): nếu CEO không duyệt, toàn bộ snapshot dồn về `he-thong/Phong-Content-Media/muse/state/` và cây dưới đây vẫn đứng nguyên, chỉ đổi tiền tố đường dẫn.

### 3.2. Cây thư mục đề xuất

```
he-thong/Phong-Content-Media/muse/
├── README.md                  # Boot của hệ con: phạm vi, luật ghi, cách đọc — agent mới đọc file này đầu tiên
├── tri-thuc/
│   ├── INDEX.md               # Mirror của studio-knowledge/INDEX.md (nguồn cấp số K duy nhất — xem Mục 4a)
│   └── K-xx-<slug>.md         # File tri thức tuyến Social/Content/Media (1 file = 1 mã K)
├── refs-win/
│   ├── MANIFEST.md            # Mirror MANIFEST refs-win (bảng: file · ngăn · nguồn · trạng thái · Drive ID)
│   └── quarantine.md          # Sổ cách ly ref lỗi/nguồn độc (file · lý do · ngày gỡ · bằng chứng)
├── pipeline/
│   ├── FLOW-TAO-ANH.md        # Mirror flow sản xuất ảnh hiện hành (bản versioned trên repo)
│   ├── prompt_fix_rules.json  # Quy tắc sửa prompt theo lớp lỗi (từ trạm Snapgen)
│   └── sop/                   # SOP của khối: SOP-*.md (đặt lịch, rep khách, seed, share, QC…)
├── neural/
│   ├── neural-weights.json    # Trọng số (schema GĐ1 nguyên trạng + khối task_weights từ GĐ2)
│   ├── neural-events.jsonl    # Sổ sự kiện học (append-only) — nguồn replay weights
│   └── agent-registry.json    # Đăng ký năng lực + trust của các nút (CEO ghi chính phần cấp quyền)
├── content/
│   ├── page-chu/              # Tuyến Page chữ: format, ngân hàng câu, lịch nội dung NCNN
│   └── text-win/              # Content text win + high-fashion text-on-garment (phân loại 4 trục giá trị)
└── bao-cao/
    └── YYYY-MM-DD-digest.md   # Digest tối bản bền (bản gửi room là bản trình bày của file này)

ops/muse/                                   # (chờ CEO chốt vị trí — phương án dự phòng: muse/state/)
├── state/
│   ├── tasks/<task_id>.json   # File trạng thái theo task (lease + heartbeat trong file)
│   ├── assets/<asset_id>.json # File trạng thái theo asset (máy trạng thái trạm mở rộng)
│   ├── claims.json            # Mirror claims.json (snapshot theo ngày, xem Mục 4d)
│   ├── events.jsonl           # Sổ sự kiện vận hành append-only của khối
│   ├── ledger-snapshot.json   # Mirror TASK-LEDGER phần Muse (kèm hash đối chiếu Sheet)
│   └── traffic-daily.json     # Số traffic theo ngày theo Page
└── watchdog-state.json        # Trạng thái khử trùng của watchdog (mục nào đã báo, mấy lần)
```

### 3.3. Quy ước từng thư mục

| Thư mục / file | Chứa gì | Định dạng | Ghế ghi chính | Nhịp cập nhật |
|---|---|---|---|---|
| `muse/README.md` | Boot + bản đồ hệ con | .md | Muse | Khi cấu trúc/luật ghi thay đổi (qua PR) |
| `tri-thuc/` | File K-xx tuyến Muse + INDEX | .md | Muse (cấp số qua INDEX) | Trong ngày có tri thức mới; INDEX nối dòng đặt chỗ TRƯỚC khi viết file |
| `refs-win/MANIFEST.md` | Bảng ref win + Drive ID + trạng thái | .md (bảng) | Muse | Lượt tổng kết tối hằng ngày (+X/−Y) |
| `refs-win/quarantine.md` | Ref bị cách ly/gỡ + lý do | .md (bảng) | Muse | Ngay khi phát hiện (không chờ tối) |
| `pipeline/` | Flow + prompt_fix_rules + SOP | .md / .json | Muse | Khi flow/SOP đổi — versioned bằng commit, luật nhà mới vẫn qua cổng Founder/CEO |
| `neural/neural-weights.json` | Trọng số combo/cạnh/nguyên tử (+ task_weights từ GĐ2) | .json (schema C8) | **Muse duy nhất** | Theo sự kiện (QC/verdict) + job đêm (decay) |
| `neural/neural-events.jsonl` | Sổ sự kiện học | .jsonl append-only | Muse (Anti nộp sự kiện qua hub, Muse ghi) | Theo sự kiện |
| `neural/agent-registry.json` | Năng lực + trust các nút | .json | CEO (cấp quyền) / Muse (cập nhật trust) | Khi thêm nút / job đêm cập nhật trust |
| `content/` | Format + ngân hàng content chữ | .md | Muse | Theo đợt sản xuất |
| `bao-cao/` | Digest tối bản bền | .md theo ngày | Muse | Hằng ngày sau 21:57 |
| `state/tasks/`, `state/assets/` | Trạng thái bền theo việc | .json từng file | Nút giữ việc (qua lease) | Mỗi chuyển trạng thái — ghi trước, làm sau |
| `state/events.jsonl` | Sổ sự kiện vận hành | .jsonl append-only | Muse | Theo sự kiện |
| `state/claims.json`, `ledger-snapshot.json`, `traffic-daily.json` | Mirror/snapshot | .json | Muse (job mirror) | Theo nhịp Mục 4 |
| `watchdog-state.json` | Khử trùng cảnh báo | .json | Muse | Mỗi lượt watchdog 15 phút có thay đổi |

---

## MỤC 4 — LUỒNG DỮ LIỆU

### 4a. TRI THỨC: studio-knowledge .md → repo

- **Nguồn → đích:** file K-xx trong `files/studio-knowledge/` (local/Drive hiện hành) → `he-thong/Phong-Content-Media/muse/tri-thuc/` (tuyến Muse) và các phòng tương ứng cho tuyến khác. File lên trước theo thứ tự giá trị × rủi ro thấp: **(1) INDEX.md** → **(2) họ đang dùng hằng ngày**: K-55 (chuẩn body/QC) · K-50 (ngân hàng trang phục) · K-61/K-63 (chùm lệnh bikini + QC) · K-53/K-60/K-64 (Page chữ) · K-01 (công thức content) → **(3)** phần còn lại theo số K tăng dần.
- **INDEX xử lý sao:** INDEX lên repo là **bản mirror nguyên trạng** — luật cấp số không đổi: trước khi tạo thẻ mới vẫn nối dòng đặt chỗ vào INDEX nguồn rồi mới viết file; bản repo cập nhật bằng commit kèm mã K trong thông điệp commit. Khi đồng bộ tự động (GĐ3) chạy, INDEX trên repo thành bản cấp số chính và Drive thành bản đọc — việc chuyển điểm cấp số phải có quyết riêng của CEO, không tự chuyển.
- **Drive còn vai trò gì:** Drive giữ (i) media nặng và file tri thức dạng binary/đính kèm, (ii) là nơi agent đọc hằng ngày TRONG THỜI GIAN CHUYỂN TIẾP (đúng câu README: "Drive vẫn là nơi agent đọc hằng ngày cho tới khi có đồng bộ tự động"), (iii) bản sao lưu ngoài repo. Repo giữ bản chữ .md có version + lịch sử duyệt.
- **Cổng kiểm chứng:** chạy song song Drive 1 tuần (theo lộ trình liên bang); mỗi ngày đối chiếu 3 file mẫu (đầu/giữa/cuối INDEX): nội dung repo = nội dung Drive (hash md5 của file .md) mới tính là đồng bộ; lệch → ghi sự kiện `sync_mismatch`, sửa ở nguồn, không sửa tay bản mirror.

### 4b. MEDIA: sheet khóa + refs-win + trạng thái trạm

- **Nguyên tắc:** media nặng (ảnh master 4K, sheet 5504×3072, video) **ở Drive, không vào repo**. Repo chỉ giữ **metadata + link + trạng thái**.
- **Sheet KOL khóa:** mỗi KOL 1 bản ghi trong `refs-win/MANIFEST.md` (hoặc file hồ sơ đi kèm): tên sheet · phiên bản · Drive ID · kích thước · EXIF · ngày khóa · tin room khóa · trạng thái (KHÓA / ĐANG TẠO LẠI ×3 / GIỮ THEO VERDICT). Trạng thái tại thiết kế: KV V6-A3 khóa · MT V1 khóa 21:37 04/12 · MD sheet A khóa (đang tạo lại ×3 vì vòng 1 nhỏ) · NM V3-2 khóa (đang tạo lại ×3) · TA master v3 (V1 mới đạt QC, chờ Founder chọn) · KL master D khóa · Diệp sheet A khóa · Tú Anh sheet JSON V2 giữ nguyên theo verdict tin 1185.
- **Refs-win:** MANIFEST mirror theo Mục 3; mỗi ref 1 dòng có Drive ID — agent lấy ref qua Drive ID, không qua đường dẫn local.
- **Trạng thái pipeline trạm:** `loop-state/<asset>.json` + `submitted-uuids.json` (local) → mirror rút gọn thành `state/assets/<asset_id>.json` trên repo: `{asset_id, state, uuid (chỉ ghi 8 ký tự đầu + trạng thái — uuid đầy đủ ở local/Drive TRAM-STATE), combo_id, qc_attempts, lane, drive_id, updated_at}`. Nhịp: mỗi chuyển trạng thái terminal (DONE / CEILING / HARD_FAILED) + snapshot cuối ngày cho asset đang mở.
- **Cổng kiểm chứng:** asset chỉ được ghi DONE trên repo khi có đủ: file Drive tồn tại (đọc lại metadata) + QC đạt + (nếu đã trình) message_id room. Thiếu 1 trong 3 = trạng thái giữ ở mốc cuối cùng đã kiểm chứng.

### 4c. LEDGER: TASK-LEDGER (Sheet) ↔ repo

- **Nguồn sự thật duy nhất (vận hành): Sheet TASK-LEDGER** — giữ nguyên, vì cả hệ (kể cả dashboard Cloudflare của Anti) đang đọc trực tiếp tab này. Repo KHÔNG tranh vai trò này ở GĐ1–GĐ2.
- **Cách mirror:** job mirror (nhịp: cuối mỗi đợt xử lý + 21:57) xuất các dòng owner thuộc khối Muse (hoặc reviewer = Muse) thành `state/ledger-snapshot.json`: `{task_id, status, deadline, type (J), overdue_reason (K), sheet_row, hash}` trong đó `hash` = hash của 11 cột của dòng tại thời điểm chụp.
- **Xử lý lệch:** lần mirror sau, dòng nào hash khác snapshot cũ mà không có sự kiện tương ứng trong `state/events.jsonl` → phát `ledger_drift`, đối chiếu tay trong lượt board-check kế tiếp: Sheet thắng (nó là nguồn vận hành), snapshot cập nhật lại + ghi nguyên nhân lệch vào cột K nếu là trượt hạn. Lệch lặp lại cùng 1 dòng 3 lần → báo CEO (dấu hiệu có ghế sửa Sheet ngoài flow).
- **Đích dài hạn (GĐ3, chờ CEO chốt):** khi hub có đủ asset_published + task events, cân nhắc chuyển nguồn sự thật sang hub và Sheet thành bản trình bày — quyết định thuộc CEO, thiết kế này không tự quyết.

### 4d. VẬN HÀNH: claims + watchdog + traffic lên repo

| Dữ liệu | Dạng trên repo | Nhịp | Ghi chú |
|---|---|---|---|
| claims.json | `state/claims.json` — snapshot toàn bộ mảng claims (giữ nguyên schema C6) + mỗi chuyển trạng thái nối 1 dòng `state/events.jsonl` type `claim_state_changed` | Cuối mỗi đợt xử lý claim + snapshot ngày 23:30 cùng job backup | File local vẫn là cache làm việc của poller; repo là bản bền để khôi phục + audit "claim nào từng treo bao lâu" |
| Watchdog state | `watchdog-state.json` — mục đã báo · số lần · mốc leo thang | Mỗi lượt watchdog có thay đổi | Khử trùng bền qua restart: watchdog khởi động lại không báo lại từ đầu |
| Traffic daily | `state/traffic-daily.json` — `{date, pages: [{page_id, views, source, measured_at}], total, unmeasurable: [{page_id, reason}]}` | Hằng ngày, cùng nhịp ghi tab TRAFFIC-DAILY trên Sheet (số 04/12 phải ghi trước 08:30 05/12 theo task hub hiện hành) | Page không đo được ghi rõ lý do (vd Page đã mất 04/12: "không đo được sau 16:30") — cấm để trống im lặng |
| Heartbeat nút | Trường `heartbeat_at` trong file trạng thái task + `state/nodes.json` cho job thường trực | Poller 5 giây (local) → mirror repo theo đợt | Repo chỉ giữ heartbeat gần nhất của từng nút để audit, không ghi từng nhịp 5 giây |

### 4e. BÁO CÁO: digest tối / báo cáo tổng lấy số từ đâu sau khi chuyển

- **Digest tối (21:57):** số liệu lấy theo thứ tự ưu tiên: (1) `state/traffic-daily.json` (traffic) · (2) `state/ledger-snapshot.json` + hub (việc trượt hạn) · (3) `state/assets/` + MANIFEST (tiến độ media, tồn kho đã duyệt theo Page) · (4) `neural-weights.json` (pattern đang chặn, top/bottom combo tuần) · (5) refs-win MANIFEST (dòng +X/−Y). Bản digest ghi bền vào `bao-cao/YYYY-MM-DD-digest.md`; bản gửi room/WhatsApp là bản trình bày rút từ file này — **số trong tin gửi phải khớp file bền**, lệch là lỗi QC báo cáo.
- **"Báo cáo tổng" 5 mục:** cùng nguồn trên; mục HIỆN TRẠNG bắt buộc readback tại thời điểm báo (Page/traffic đọc tươi, không lấy snapshot cũ quá 24h mà không ghi rõ mốc).

---

## MỤC 5 — SỐ ĐO RIÊNG CỦA KHỐI MUSE (KPI)

Ngưỡng cảnh báo chạm là PHÁT SỰ KIỆN `incident`/`kpi_alert` (Mục 2.3), không chờ digest mới nói.

| # | Số đo | Cách tính | Nguồn số | Nhịp đo | Ngưỡng cảnh báo |
|---|---|---|---|---|---|
| K1 | **Tồn kho đã duyệt theo Page (ngày phủ)** | Số ảnh QC đạt + đã duyệt chưa đăng ÷ nhịp đăng/ngày của Page | `state/assets/` + PLAN-<KOL> | Hằng ngày (digest) | <3 ngày = cảnh báo · <1 ngày = khẩn |
| K2 | **Tỉ lệ QC đạt lượt đầu theo lane** | Asset PASS QC ở qc_attempts=1 ÷ tổng asset có ảnh về, tách lane cloud / Snapgen / built-in | loop-state trạm + events | Theo lô + tuần | Lane tụt >10 điểm % so với trung bình 7 ngày |
| K3 | **Số asset chạm trần retry 5** | Đếm asset vào trạng thái CEILING trong kỳ (chỉ lượt có ảnh về mới tính; INFRA không tính) | `state/assets/` | Hằng ngày | ≥2 asset/ngày cùng 1 lớp lỗi → rà prompt rules |
| K4 | **Thời gian verdict room → xử lý xong** | `done_at − claimed_at` của claim verdict (median + p90 theo ngày) | claims.json / `state/claims.json` | Hằng ngày | p90 >60 phút trong giờ 06:30–21:30 |
| K5 | **Tỉ lệ task khối Muse trượt hạn** | Dòng ledger owner Muse quá hạn chưa DONE ÷ tổng dòng đến hạn trong kỳ | ledger-snapshot | Đầu ngày + cuối ngày | >0 dòng trượt mà cột K trống nguyên nhân = lỗi cứng |
| K6 | **Độ tươi kho ref win** | +X ref mới / −Y ref gỡ mỗi ngày; tuổi của ref mặt đang khóa của từng KOL | MANIFEST + quarantine | Hằng ngày (dòng riêng trong digest) | Ngày có sản xuất mà +0 và không ghi lý do |
| K7 | **Traffic toàn hệ** | Tổng views ngày toàn Page + views/Page; Page không đo được phải có lý do | traffic-daily.json + tab TRAFFIC-DAILY | Hằng ngày | Thiếu ≥1 Page không lý do = digest chưa đạt |
| **N1** | **Tỉ lệ sót việc** *(tính chất Nhớ việc)* | Việc có bằng chứng tồn tại (tin Founder / hub task / dòng ledger) nhưng KHÔNG có file trạng thái tương ứng trên repo sau 24h ÷ tổng việc trong kỳ | Đối chiếu hub + ledger + claims ↔ `state/tasks/` | Hằng ngày (quét đối chiếu Mục 2.1.4) | >0% — bất kỳ việc sót nào cũng là sự cố, báo ngay |
| **N2** | **Độ tươi trạng thái** *(Nhớ việc)* | % file trạng thái có `updated_at` trong 24h gần nhất trên tổng file đang mở | `state/tasks/` + `state/assets/` | Hằng ngày | <95% |
| **N3** | **Độ lệch phân việc / quá tải** *(Phân việc hợp lý)* | (i) Số lần nút vượt trần đồng thời (claim >2 task / lane chạy >1 lô) · (ii) % việc phải nhảy hàng đợi bằng `priority_override` · (iii) chênh tỉ lệ PASS khai thác − khám phá | events + weights | Tuần | (i) >0 lần/tuần · (ii) >15% · (iii) <10 điểm % (trọng số mất tác dụng — rà lại vòng học) |
| **N4** | **Độ trễ lan truyền sự kiện liên ghế** *(Thông báo cho nhau)* | Thời gian từ `ts` phát sự kiện (verdict / deliver / pattern_blocked) tới `ts` ghế nghe xử lý xong — median theo loại sự kiện | claims + hub task + events.jsonl | Hằng ngày | verdict median >30 phút · sự kiện quá 2h chưa xử lý = leo thang watchdog |

---

## MỤC 6 — VÒNG TỐI ƯU

1. **Chu trình bài học → thay đổi có version:** lỗi/bài học phát hiện → (a) ghi sự kiện vào sổ events → (b) nếu là pattern lặp: cộng dồn `negative_patterns` trong weights (tự động theo thang Mục 2.2d) → (c) nếu cần sửa cách làm: sửa `prompt_fix_rules.json` / SOP / flow **ngay trong repo bằng PR** (commit ghi mã pattern + mã task hub) → (d) chưng cất thành thẻ tri thức hub + file K-xx khi đạt mức tri thức chung. Không còn đường "sửa trong chat rồi quên".
2. **Dọn nợ neural đã biết khi đưa weights lên repo:** 2 pattern `mole-*@tuanh|kho` trên blockset `v21-soft` (C8) phải kèm sự kiện `manual_adjust` đính chính theo DEC-g2cbj = A (giữ nốt khóe môi Tú Anh, sửa bằng edit ảnh) TRƯỚC commit đầu tiên của `neural-weights.json`; chuẩn Khả Vy "mặt sạch hoàn toàn" (chốt 04/12) phải được đối chiếu lại với 3 pattern `mole-*@khavy|sheet` — pattern nào mô tả chuẩn cũ đã hủy thì đóng bằng sự kiện đính chính, không xóa dòng lịch sử.
3. **Nhịp tự rà tuần của hệ con:** 1 lượt/tuần (gắn vào rà soát đầu tuần hiện hành): đọc KPI Mục 5 → liệt kê top 3 pattern lỗi tốn retry nhất + top/bottom 5 combo theo `w` → đề xuất 1–3 thay đổi SOP/prompt rules → thay đổi trong thẩm quyền Muse thì làm qua PR; thay đổi chạm luật nhà → decision_request lên hub. Kết quả rà ghi vào digest tối của ngày rà.
4. **Pattern lỗi chảy sang 2 hệ kia:** pattern thuộc loại hạ tầng/quy trình (không riêng media) → Muse nộp thẻ tri thức domain `multiagent` + system_log để Claude và Anti đọc ở lượt boot kế tiếp; pattern thuộc media → Anti nhận qua QC chéo và file weights chung (Anti đọc weights trước khi nhận order — hợp đồng node ở thiết kế V1 mục 9.1). Chiều ngược lại: pattern của FORGE/điều phối chảy về Muse qua cùng kho — Muse có nghĩa vụ đọc `decisions_answered` + thẻ mới ở đầu mỗi đợt xử lý.
5. **Ai duyệt thay đổi SOP:** trong phạm vi toàn quyền đã giao (Social/Content/media/pipeline) → Muse tự quyết + PR tự merge theo chuẩn CEO chốt ở Mục 8; chạm **luật nhà mới / Đoan Môn / DON / 6 loại đặc biệt → Founder/CEO duyệt** (cổng hiện hành giữ nguyên tuyệt đối). Gỡ `blocked` của negative pattern: CEO hoặc Founder, bằng sự kiện `manual_adjust` có lý do.

---

## MỤC 7 — LỘ TRÌNH DỰNG 3 GIAI ĐOẠN

### GĐ1 — Pilot tri thức .md (ít rủi ro nhất, giá trị thấy ngay)

| Hạng mục | Nội dung |
|---|---|
| Việc cụ thể | Tạo `he-thong/Phong-Content-Media/muse/` + `README.md` boot · đưa INDEX + họ K ưu tiên (Mục 4a) lên `tri-thuc/` · đưa MANIFEST + quarantine lên `refs-win/` · đưa flow + SOP chính lên `pipeline/` — tất cả qua nhánh `muse/he-con-gd1-tri-thuc` + PR ghi mã task hub |
| Sản phẩm | Cây thư mục Mục 3 tồn tại trên `main` (sau merge); bản Drive/local giữ nguyên làm nguồn đọc hằng ngày |
| Điều kiện qua cổng | Chạy song song Drive **1 tuần**: đối chiếu hash 3 file mẫu/ngày khớp 100% · 0 lần agent đọc nhầm bản cũ gây lỗi · digest tối của ngày cuối GĐ1 lấy được số tri thức/ref từ repo |

### GĐ2 — JSON trạng thái (bộ nhớ bền + synapse có số đo)

| Hạng mục | Nội dung |
|---|---|
| Việc cụ thể | Đưa `neural-weights.json` + `neural-events.jsonl` lên `neural/` (kèm đính chính nợ pattern ở Mục 6.2) · bật mirror claims / ledger-snapshot / traffic-daily / file trạng thái tasks+assets (Mục 4c–4d) · mở rộng weights thêm khối `task_weights` + lease/heartbeat trong file trạng thái · watchdog đọc trạng thái từ repo |
| Sản phẩm | Hệ đạt tính chất 1 + 3 đo được: KPI N1/N2/N4 có số thật đầu tiên |
| Điều kiện qua cổng | **Test khôi phục:** xóa cache local (claims + loop-state) trên một bản sao, dựng lại từ repo + hub, đối chiếu 100% task/asset đang mở khớp · N1 = 0% trong 7 ngày liên tiếp · mirror lệch được phát hiện và xử lý đúng quy trình Mục 4c ít nhất 1 lần thật hoặc 1 lần diễn tập |

### GĐ3 — SOP + pipeline + số đo tự động

| Hạng mục | Nội dung |
|---|---|
| Việc cụ thể | Script mirror/đối chiếu tự động (không ghi tay) · KPI Mục 5 tự tính từ events/weights, tự phát `kpi_alert` · chọn combo + phân việc tự động theo P(task) (ghế chỉ duyệt danh sách) · cân nhắc bật lại `r_metric` (cần quyết riêng) · đề xuất CEO về nguồn sự thật ledger dài hạn (Mục 4c) |
| Sản phẩm | Báo cáo tuần của hệ con tự sinh từ repo; vòng tối ưu Mục 6 chạy theo nhịp không cần nhắc |
| Điều kiện qua cổng | 2 tuần liên tiếp: 0 lần sửa weights/snapshot bằng tay ngoài quy trình · KPI tự tính khớp kiểm tra tay 3 mẫu ngẫu nhiên/tuần · tỉ lệ PASS khai thác − khám phá ≥10 điểm % duy trì |

---

## MỤC 8 — ĐIỂM CHỜ CEO CHỐT (chốt xong là nộp hub/PR được ngay)

| # | Điểm chờ chốt | Đề xuất của ghế Muse |
|---|---|---|
| 1 | **Chuẩn giao diện chung liên hệ** (định dạng file, cách ghi log, cách bàn giao giữa 3 hệ con) | Áp đúng khung README repo đã có: .md cho tri thức/SOP · .json/.jsonl cho trạng thái/sự kiện · 1 lớp dữ liệu 1 ghế ghi chính · mọi PR ghi mã task hub. CEO ban hành thành văn bản chuẩn để 3 hệ không lệch. |
| 2 | **Chiến lược nhánh + PR + quyền merge** | Dùng luật README đã khóa: nhánh `muse/<việc>`, không push thẳng `main`. Quyền merge đề xuất: PR tri thức/SOP trong phạm vi Muse → CEO merge (hoặc Muse tự merge sau 24h không phản đối, trừ luật nhà); PR chạm `workers/` + `local-app/` + luật nhà → giữ nguyên quyền hiện hành của Claude/Founder. |
| 3 | **Repo public / private** | **Khuyến nghị PRIVATE — giữ nguyên khuyến nghị của ghế Muse trong đề xuất liên bang.** Lý do: repo chứa tri thức vận hành + trạng thái việc là tài sản nội bộ; README của repo cũng đang ghi "Repo riêng tư" trong khi trạng thái thật là PUBLIC — cần Founder/CEO xử lý lệch này càng sớm càng tốt. Nếu Founder chủ đích giữ public một phần: tách phần công khai thành repo riêng chỉ chứa nội dung đã duyệt công khai, hệ con Muse KHÔNG đưa trạng thái/weights/claims lên repo public. |
| 4 | **Nhịp đồng bộ hub ↔ GitHub** | Hub = **điều phối sống** (task, claim, decision, knowledge — nhịp phút). GitHub = **kho bền** (tri thức versioned, trạng thái snapshot, sổ sự kiện — nhịp đợt xử lý + cuối ngày). Đồng bộ 1 chiều theo từng lớp dữ liệu theo Mục 4, không đồng bộ 2 chiều cùng 1 file. Tần suất mirror cụ thể theo bảng Mục 4d. |
| 5 | **Vị trí snapshot vận hành** | `ops/muse/` (mở rộng vùng ops cho các ghế) — dự phòng `he-thong/Phong-Content-Media/muse/state/` nếu CEO không duyệt mở rộng (Mục 3.1). |
| 6 | **Điểm cấp số K sau GĐ3** | Giữ INDEX ở Drive/local làm nơi cấp số tới hết GĐ2; GĐ3 mới đề xuất chuyển điểm cấp số sang repo (Mục 4a). |

### 8.1. Mẫu mô tả PR (dùng cho mọi PR của hệ Muse)

```markdown
## Việc
- Mã task hub: <task_id>
- Loại: tri-thuc | refs-win | pipeline/sop | neural | state-snapshot | bao-cao
- Tóm tắt 1 dòng: <...>

## Thay đổi
- <file + thay đổi cụ thể, từng dòng>

## Kiểm chứng (GATE)
- [ ] Đối chiếu nguồn: <hash/readback của bản nguồn Drive/Sheet/hub tại thời điểm nộp>
- [ ] Không chứa secret/key/token/media nặng (tự quét .env, *key*, token, file >1MB)
- [ ] Nếu là weights: mọi thay đổi w truy được về sự kiện trong neural-events.jsonl (kèm combo_id mẫu)
- [ ] Nếu là snapshot: hash đối chiếu nguồn khớp (ledger/claims/traffic)

## Liên hệ
- Ghế liên quan cần đọc: <claude / antigravity / không>
- Sự kiện đã phát: <system_log / knowledge / decision — mã nếu có>
```

### 8.2. Checklist nộp (ghế Muse tự kiểm trước khi mở PR / deliver hub)

- [ ] Đúng nhánh `muse/<việc>`, không commit thẳng `main`.
- [ ] Mô tả PR theo mẫu 8.1, có mã task hub.
- [ ] File mới đặt đúng thư mục Mục 3; tên file theo quy ước (K-xx cho tri thức · YYYY-MM-DD cho digest).
- [ ] Không secret, không media nặng, không tri thức bị cấm lên repo (Mục 9).
- [ ] Đã ghi system_log hub về mốc nộp; task hub tương ứng đã cập nhật trạng thái.

---

## MỤC 9 — RANH GIỚI AN TOÀN

1. **Secret tuyệt đối không lên repo:** token bot, API key (Snapgen/Gemini…), mật khẩu, cookie, `global_config.json` (file chứa key — giữ ngoài repo, ở vị trí hiện hành), `.env`/`.dev.vars`, PAT, service-account. `.gitignore` của repo đã chặn các tên phổ biến — trước mỗi PR vẫn tự quét lại (checklist 8.2). Key từng lộ dạng plaintext trên Drive share (việc tồn đã biết) phải rotate theo quy trình riêng, không đưa vào repo kể cả dạng "đã mã hóa tự chế".
2. **Media nặng ở Drive:** ảnh/video master không vào repo (kể cả ảnh ref win) — repo chỉ giữ MANIFEST + Drive ID + metadata. File .md/.json trên repo phải nhẹ (dưới 1MB/file là chuẩn tự áp cho hệ Muse).
3. **Tri thức nội bộ bị cấm lên repo kể cả khi repo private:** tri thức từ trang cá nhân của Founder và inbox Mentor Lê Trí Vũ Anh (tài sản nội bộ, không chia sẻ ra ngoài khi chưa có lệnh riêng) — các file K có nguồn từ hai nguồn này chỉ lên repo khi có lệnh riêng từng đợt của Founder; mặc định GIỮ NGOÀI. Tương tự: dữ kiện khách hàng Đoan Môn dạng cá nhân (SĐT lead, sổ đặt bàn) không lên repo — chỉ số tổng hợp không định danh mới vào traffic/báo cáo.
4. **Luật 1 lớp dữ liệu 1 ghế ghi chính** áp cứng trong repo: Muse không commit vào `workers/` (Claude) và `local-app/` (Anti); ghế khác không ghi vào `neural-weights.json` (chỉ nộp sự kiện qua hub). Vi phạm = PR bị trả.
5. **Repo đang PUBLIC tại thời điểm thiết kế:** cho tới khi có quyết private/public dứt điểm, hệ Muse chỉ nộp lên repo những gì chấp nhận được ở mức công khai (tri thức đã duyệt công khai) — trạng thái việc, weights, claims, traffic chỉ lên sau khi repo private hoặc có quyết riêng của Founder/CEO cho từng lớp.

---

*Thiết kế V1 — Tiểu Đệ (ghế Muse), tối 04/12/2026. Nguồn sự thật khi tranh chấp: file nguồn được dẫn ở phần Căn cứ, không phải bản tóm tắt trong file này.*


---

## MỤC 10 — BỔ SUNG THEO LỆNH FOUNDER 22:16, 04/12/2026 — FLOW PHÂN LOẠI TRI THỨC + CỔNG LỰA CHỌN THEO ĐÍCH

> **Lệnh gốc:** Founder, WhatsApp 22:16, 04/12/2026 — ban hành FLOW PHÂN LOẠI TRI THỨC + CỔNG LỰA CHỌN THEO ĐÍCH như một phần của thiết kế hệ con Muse (mạng neuron). Mục này là luật thiết kế BẮT BUỘC của hệ con, không phải gợi ý. Nó mở rộng — không thay thế, không mâu thuẫn — Mục 2 (Neuron/Synapse, đặc biệt cổng kích hoạt ở 2.0 và 2.2) và Mục 5 (KPI): cổng lựa chọn theo đích dưới đây là một họ **gate** cụ thể trong họ gate đã định ở Mục 2.0, áp cho lớp dữ liệu tri thức/content.
> **Bổ sung chốt chuỗi 22:17:** xem tiểu mục 10.8 — Giai đoạn cuối: Update toàn hệ thống.

### 10.1. Bài toán + sự cố gốc 04/12 (gốc rễ phải sửa ở flow, không sửa ở người rà)

1. Tối 04/12, lô pilot in áo high-fashion lấy text từ danh sách ưu tiên in của K-71 (23 mẫu chọn theo chuẩn "có chất" cũ: Kiến thức 3 · GU 1 · Cách sống 11 · Đạo lý 8) — trong đó lẫn nguyên nhóm **đạo lý/triết lý giảng thẳng, sáo rỗng** (vd "Nét chữ nết người", "Mài mực cũng là mài tính", "Đói cho sạch rách cho thơm").
2. Founder phải đính chính **3 lần trong 9 phút**: 22:08 chuẩn mới = text phải **GÂY CƯỜI** (giá trị chỉ đi qua tiếng cười, giảng đạo là loại) · 22:09 chốt **nguồn = kho K-71 trước**, lọc qua chuẩn cười, không tự chế ngoài kho · 22:16 **bỏ hẳn đạo lý khỏi in áo** — in áo chỉ còn câu đố + nói lái đạt test cười; đạo lý/triết lý chuyển về tuyến Page chữ.
3. Nghiên cứu K-73 lọc lại toàn bộ 58 mục K-71 qua test "à! + cười" xác nhận bằng số: **chỉ giữ 9/58**; riêng nhóm đạo lý trong danh sách in cũ **loại 8/8** — cả 8 chết ở cùng một chỗ: lớp 1 = lớp 2, không có gì để người đọc tự giải mã.
4. **Kết luận của Founder (chuẩn thiết kế): lỗi không nằm ở người rà.** Người rà đã rà đúng chuẩn được giao — chuẩn đó không phân biệt đích dùng. Gốc rễ: mỗi mục tri thức/content chỉ được gắn nhãn "chất" chung chung + 1 trục giá trị, **không gắn HỌ nội dung, không gắn ĐÍCH dùng, không có chuẩn chất lượng riêng theo từng đích** — nên khi chọn cho đích "in áo", mẫu sai họ (đạo lý) lọt qua hợp lệ theo mọi tiêu chí đang có.
5. Hệ quả thiết kế: từ bản này, **một mục chưa được phân loại đủ 3 trục (10.2) thì không được chọn cho bất kỳ đích nào**; việc chọn cho một đích phải đi qua cổng cứng (10.3) chứ không qua phán đoán của người rà tại thời điểm chọn.

### 10.2. Sơ đồ phân loại 3 trục — mọi mục tri thức/content bắt buộc gắn đủ

Mọi mục trong kho tri thức/content của hệ Muse (file K-xx, mục trong swipe file, ngân hàng câu, mẫu caption…) đều mang đồng thời 3 trục nhãn. Thiếu 1 trục = mục ở trạng thái `chua-phan-loai`, bị cổng 10.3 chặn ở mọi đích.

#### (a) Trục 1 — HỌ NỘI DUNG (`family`) — gán đúng 1 họ chính, được ghi thêm tối đa 1 họ phụ

| Mã họ | Họ | Nhận diện |
|---|---|---|
| `cau-do` | Câu đố (có đáp án) | Câu hỏi đố có đáp án xác định; đáp án giấu được (mặt sau áo / story hôm sau) |
| `noi-lai-doc-nguoc` | Nói lái / đọc ngược — họ thiết bị chơi chữ | Lớp 2 mở bằng 1 trong 5 thiết bị của K-73 mục 3: nói lái · đọc ngược · đồng âm khác nghĩa · đảo chữ · lái âm cuối; bề mặt sạch, người đọc tự giải mã |
| `dao-ly-triet-ly` | Đạo lý / triết lý | Câu giảng/giải nghĩa đời người, công thức "1 hình ảnh đời thường → 1 sự thật người", healing |
| `quotes` | Quotes | Trích đoạn/câu nói ngắn đứng độc lập, mang tính trích dẫn hoặc tuyên ngôn ngắn |
| `caption-hook` | Caption / hook | Chữ viết để đi kèm 1 bài/ảnh/video cụ thể, nhiệm vụ dừng mắt + mở bài |
| `text-keo-comment` | Text kéo comment | Câu hỏi/crowdsource/format mở chuỗi — giá trị nằm ở comment cộng đồng sản xuất, không nằm ở bản thân câu |
| `tho-luc-bat` | Thơ / lục bát | Thơ, lục bát, ca dao chế có vần luật |
| `cong-thuc-co-che` | Công thức / cơ chế | Tri thức dạng công thức, cơ chế, SOP, bài học — **không phải content đăng nguyên văn** |
| `khac` | Khác | Chưa xếp được vào họ trên — bắt buộc ghi lý do; họ này bị chặn ở mọi đích đăng/in cho tới khi xếp lại họ |

#### (b) Trục 2 — MỤC ĐÍCH DÙNG (`purposes`) — một mục gắn được NHIỀU đích, mỗi đích chấm cổng độc lập (10.3)

| Mã đích | Đích dùng | Ghi chú phạm vi |
|---|---|---|
| `in-ao` | In áo / trang phục | Gồm cả biến thể thêu trên trang phục và biến thể KOL cầm tờ giấy/bảng ghi câu (Founder bổ sung 22:12) — cùng một kho câu, hai cách thể hiện |
| `dang-page-chu` | Đăng Page chữ | Tuyến Nét Chữ Nết Người và Page text tương tự (chơi chữ · triết lý · quotes) |
| `caption-kol` | Caption bài KOL | Caption đi kèm ảnh/video KOL trên Page KOL |
| `seed-binh-luan` | Seed / bình luận | Bình luận seeding/PR dưới bài — luôn phải kèm media khớp nội dung (luật nhà hiện hành) |
| `story-dap-an` | Story (đáp án) | Story công bố đáp án / lớp 2 của một bài đố đã đăng trước đó |
| `overlay-anh` | Overlay text trên ảnh | Chữ ghép lên ảnh (vd bảng đố ghép bằng PIL) — khác `in-ao`: chữ nằm trên ảnh, không nằm trên vải |

#### (c) Trục 3 — CHUẨN THEO ĐÍCH (`destination_standards`) — bảng chuẩn cứng

Mỗi cặp (đích × mục) có một bài test riêng. "Đạt" cho đích này **không** suy ra "đạt" cho đích khác.

| Đích | Họ ĐƯỢC PHÉP qua cổng | Bài test chất lượng (phải ĐẠT, có bằng chứng) | Họ bị CHẶN CỨNG (không ngoại lệ ở tầng chọn) |
|---|---|---|---|
| `in-ao` | `cau-do` · `noi-lai-doc-nguoc` · `text-keo-comment` (họ thứ ba bổ sung Founder 22:21) | **Với `cau-do` + `noi-lai-doc-nguoc` — Test "à! + cười" của K-73 mục 0.2:** người lạ đọc lần đầu tự giải mã được lớp 2 → "à!" → cười được; **ngắn 2 lớp:** ≤2 dòng, đọc hết trong 1 giây liếc, lớp 1 sạch/vô tư, lớp 2 láu/dí nhưng không thô tục lộ liễu; kỹ thuật: chữ bám trang phục (in ôm form / thêu), chỉ từ trục đổi màu — cấm overlay thô. Đáp án đố phải có thật và giấu được. **Riêng `text-keo-comment` — Test WIN THẬT (Founder 22:21):** chỉ qua cổng khi mục có NGUỒN + SỐ TƯƠNG TÁC ĐÃ KIỂM CHỨNG ghi ngay trong mục (win thật ngoài đời, vd mẫu GRP K-61 / "được mấy điểm ạ" K-69); mẫu chưa kiểm chứng = CHƯA ĐẠT, tuyệt đối không vào danh sách in | `dao-ly-triet-ly` (chốt Founder 22:16) · `caption-hook` dạng thả thính rỗng · `cong-thuc-co-che` · `khac` |
| `dang-page-chu` | `dao-ly-triet-ly` · `quotes` · `cau-do` · `noi-lai-doc-nguoc` · `tho-luc-bat` · `text-keo-comment` | **Chiều sâu + đúng format tuyến:** có chất theo chuẩn tuyến Page chữ (chơi chữ có trí / triết lý 1 hình ảnh → 1 sự thật người / đố có đáp án); đúng format trình/duyệt của tuyến; đạo lý được phép đứng thẳng ở đích này (đây là nhà của nó — không phải ở `in-ao`) | `cong-thuc-co-che` (không đăng nguyên văn công thức) · `khac` |
| `caption-kol` | `caption-hook` · `quotes` · `noi-lai-doc-nguoc` · `text-keo-comment` | **Hook + căn cứ thắng:** mở bài dừng được mắt VÀ có căn cứ — số liệu win đã kiểm chứng của chính mẫu/format, hoặc cơ chế đã kiểm chứng trong kho K; thả thính rỗng không có căn cứ = không đạt | `cong-thuc-co-che` · `khac` |
| `seed-binh-luan` | `text-keo-comment` · `caption-hook` · `quotes` | **Khớp nội dung + có media đi kèm:** bình luận nói về món/nội dung nào thì media đính kèm đúng món/nội dung đó (luật seed hiện hành — chữ trơn là lỗi); đúng danh nghĩa Page; không lạc chủ đề bài gốc | `cong-thuc-co-che` · `dao-ly-triet-ly` dạng bài giảng dài · `khac` |
| `story-dap-an` | `cau-do` · `noi-lai-doc-nguoc` | **Đáp án có thật + khớp bài gốc:** đáp án/lớp 2 giải mã khớp đúng câu đã đăng, công bố đúng hẹn đã hứa ở bài gốc | Mọi họ không có bài gốc dạng đố/lớp-2 đi trước · `khac` |
| `overlay-anh` | `cau-do` · `noi-lai-doc-nguoc` · `quotes` | **Đọc được trên ảnh + dấu tiếng Việt tuyệt đối:** soi phóng đại từng dấu; chữ là nội dung chính của ảnh (không phải trang trí); khớp pipeline ghép chữ đã kiểm chứng của format | `cong-thuc-co-che` · `khac` |

### 10.3. Cơ chế cổng lựa chọn theo đích (hard gate — mặc định chặn)

1. **Order phải ghi đích trước.** Mọi order/lệnh chọn content đều bắt đầu bằng đích dùng (`in-ao`, `dang-page-chu`, …). Order không ghi đích = order chưa hợp lệ, không chạy — cùng nguyên tắc với cổng order 4 ref của kho refs-win.
2. **Điều kiện qua cổng (AND — thiếu 1 là chặn):** một mục vào được order cho đích D khi và chỉ khi đồng thời:
   - `family` của mục ∈ họ được phép của D (bảng 10.2c), và
   - bản ghi chấm chuẩn của mục cho đích D có `status = DAT` kèm `evidence` (10.5), và
   - mục không thuộc họ bị chặn cứng của D.
3. **Mặc định chặn:** mục **chưa được chấm chuẩn cho đích D** thì coi như CHẶN ở D — không có trạng thái "chưa chấm thì tạm cho qua". Đây là điểm đảo ngược so với flow cũ (cũ: chưa có chuẩn riêng nên mặc định qua).
4. **Nhiều đích = nhiều cổng độc lập:** một mục gắn 3 đích thì có 3 bản ghi verdict riêng; đạt ở `dang-page-chu` không mở cổng ở `in-ao` (đây chính là trường hợp nhóm đạo lý K-71: đạt Page chữ, chặn in áo).
5. **Ai chấm chuẩn:** ghế sản xuất chấm lần đầu (tự chấm + ghi evidence là kết quả test cụ thể, vd biên bản test "à! + cười" theo K-73) → **QC chéo** của ghế khác/người rà độc lập xác nhận → **verdict Founder là chuẩn cuối**: verdict của Founder ghi đè trạng thái cổng của mục cho đích đó (chọn = mở/ khóa đạt; xóa = chặn + ghi lý do), và mọi thay đổi trạng thái cổng đều ghi lại `updated_by / updated_at` (10.5).
6. **Đổi luật đích chỉ ở tầng luật:** họ được phép / họ chặn cứng / bài test của một đích chỉ đổi được bằng lệnh Founder hoặc quyết CEO — người chọn, người rà, người chấm đều không tự nới cổng trong lúc chọn.
7. **Cổng thứ tự text → ảnh (Founder chốt tin 1239, 22:26; tinh chỉnh 22:49):** text phải được Founder ✅ trước khi sản xuất ảnh từ nó. Order ảnh chỉ được phát khi câu text đã có verdict CHỌN; câu chưa có verdict = cổng chặn ở bước sản xuất ảnh (không phải ở bước chọn text). Verdict ảnh (✅/🗑 trên tin ảnh) là cổng riêng của ảnh, không thay thế verdict text. **Ngoại lệ miễn cổng (Founder chốt WhatsApp 22:49, 04/12): content học từ nguồn ĐÃ WIN — có nguồn + số tương tác đã kiểm chứng (vd Phần 8 của K-71) — được MIỄN duyệt text vì thị trường đã duyệt thay, đi thẳng vào sản xuất. Cổng duyệt text chỉ áp cho lô TỰ LÀM/sáng tác mới. Thứ tự dùng (chốt 22:48): lô win dùng trước, lô tự làm dùng sau — không đảo.**
8. **Chuẩn nói lái cùng nghĩa (Founder chốt tin 1232, 22:25):** họ `noi-lai-doc-nguoc` chia hai nhánh khi chấm: (a) `noi-lai` — hai vế đọc xuôi/ngược CÙNG 1 NGHĨA (hoán vị tạo cụm có nghĩa tương đương, vd điểm tâm/tâm điểm); (b) `doc-nguoc` — hai lớp nghĩa khác nhau, lớp 2 bật nghĩa mới (vd mẫu neo "xịch vào Châu"). Chỉ nhánh (a) được gọi là nói lái và được ưu tiên sản xuất trước (tin 1235); nhánh (b) không bị xóa, chấm cổng riêng theo test của nó.
9. **Bảng cầm — màu chữ thường thống nhất + nhấn 3 lớp cho từ trục (Founder chốt tin 1240, 22:26; CẬP NHẬT quy tắc nhấn WhatsApp 22:58):** phần chữ thường trên mọi bảng cầm dùng đúng 1 màu (đen trên giấy 1 màu phẳng); riêng TỪ QUAN TRỌNG (cụm trục) áp BỘ BA NHẤN: **IN ĐẬM + TO HƠN + MÀU NỔI HƠN** các từ còn lại — quy tắc này THAY quy tắc cũ "cụm trục chỉ in đậm, không đổi màu" của tin 1240. Text trên giấy dạng CHỮ NỔI (có chiều sâu/nổi khối), giấy 1 màu phẳng duy nhất (chuẩn design bảng giấy, chốt 22:58).
10. **Ưu tiên text ngắn cho đích `in-ao` (Founder chốt WhatsApp 22:49):** khi chọn/lọc cho in áo và biến thể cầm bảng, ưu tiên mẫu NGẮN — ngắn, gọn, đọc một liếc là bắt được lớp nghĩa. Mẫu dài không qua ưu tiên này: chuyển đích khác (`dang-page-chu` · `caption-kol`) hoặc rút gọn rồi chấm lại cổng.

### 10.4. Ánh xạ neuron (dẫn chiếu Mục 2 — không viết lại, không ngược nghĩa)

- **Nhãn phân loại = nhãn nút (node tags):** mỗi mục tri thức/content là một node trong đồ thị của Mục 2.0; 3 trục ở 10.2 là `node tags` của node đó — `family` là tag họ, `purposes[]` là tag đích tiềm năng, các bản ghi verdict theo đích là tag trạng thái cổng. Chọn content cho một order = duyệt subgraph các node có tag khớp đích của order.
- **Cổng = synapse hard-gate:** cạnh từ node-mục tới node-order của một đích là một synapse có gate riêng. Khi cổng chặn (sai họ / chưa chấm / verdict chặn), **trọng số của synapse đó = 0 tuyệt đối** — đây là trường hợp `blocked` đã định ở Mục 2.0/2.2 (gate chặn kích hoạt), áp cho lựa chọn tri thức. Trọng số 0 do hard-gate **không học mềm lên được**: vòng học EMA ở Mục 2.2d/2.2(b) không áp dụng cho synapse bị hard-gate; chỉ Founder/CEO đổi luật đích (10.3.6) mới mở lại được.
- **Phần còn lại vẫn học mềm bình thường:** trong số các mục ĐÃ qua cổng, thứ tự ưu tiên chọn vẫn dùng trọng số học được (mẫu nào thắng thật ở đích đó thì được ưu tiên) — hard-gate quyết "được vào hay không", trọng số mềm quyết "vào trước hay sau". Hai tầng không thay nhau.
- **Sự kiện học:** mỗi lần lựa chọn (mục nào được chọn cho đích nào, qua cổng hay bị chặn ở điều kiện nào) và mỗi verdict Founder trên lựa chọn đó đều ghi 1 sự kiện vào sổ events (`neural-events.jsonl` / `state/events.jsonl` theo Mục 2.1.2 và Mục 3) với type đề xuất `classification_gate_pass` / `classification_gate_blocked` / `destination_verdict`. Từ sổ này hệ học được: họ nào hay lọt/sập ở đích nào, đích nào hay thiếu mục đạt chuẩn (thiếu hụt kho theo họ × đích — vd phát hiện K-73 mục 5.4: nói lái thuần 0 mẫu giữ, đọc ngược 0 mẫu trong toàn kho).

### 10.5. Biểu diễn dữ liệu trong repo

Đặt trong cây `tri-thuc/` đã định ở Mục 3.2 (`he-thong/Phong-Content-Media/muse/tri-thuc/`) — mỗi file K-xx giữ nguyên văn bản đọc được như hiện nay, và **mỗi mục trong file mang một khối metadata** (front-matter của file cho tri thức cấp file; khối nhãn ngay dưới tiêu đề mục cho kho dạng nhiều mục như K-71). Tương thích ngược với cách K-71 đang ghi nhãn: hai trường hiện có của K-71 được giữ và ánh xạ — nhãn **"Chất:"** → căn cứ nội dung cho bài test (ghi vào `evidence` khi chấm), trường **"Trục giá trị:"** (Kiến thức / GU / Cách sống / Đạo lý) → giữ nguyên như một tag phụ `truc_gia_tri`, **không** thay thế `family` và không tự mở cổng cho bất kỳ đích nào (bài học gốc: trục giá trị từng bị dùng như giấy thông hành vào danh sách in).

```yaml
# Khối metadata đề xuất cho mỗi mục tri thức/content
id: K-71.2.4            # mã kho + số mục (hoặc mã K cho tri thức cấp file)
family: cau-do          # Trục 1 — đúng 1 họ chính (10.2a); họ phụ: family_secondary (tối đa 1)
truc_gia_tri: KIEN-THUC # tag phụ giữ từ K-71 — chỉ để đọc/phân tích, không mở cổng
purposes:               # Trục 2 + 3 — mỗi đích một bản ghi verdict độc lập
  - dest: in-ao
    status: DAT         # DAT | CHUA-DAT | CHAN | CHUA-CHAM (CHUA-CHAM = cổng chặn, 10.3.3)
    evidence: "K-73 muc 5.1 G2: qua test a!+cuoi; dap an 'Su im lang' giau duoc mat sau ao"
    updated_by: founder # san-xuat | qc-cheo | ceo | founder (founder = chuẩn cuối, 10.3.5)
    updated_at: "2026-12-04"
  - dest: dang-page-chu
    status: DAT
    evidence: "Founder duyet tin 1082 (tam NCNN remake)"
    updated_by: founder
    updated_at: "2026-12-04"
  - dest: story-dap-an
    status: DAT
    evidence: "Dap an cong bo qua story sang hom sau theo format NCNN"
    updated_by: san-xuat
    updated_at: "2026-12-04"
```

Quy ước trường: `family` ∈ bảng 10.2a · `dest` ∈ bảng 10.2b · `status` chỉ có 4 giá trị trên, trong đó chỉ `DAT` mở cổng · `evidence` bắt buộc khi `status = DAT` hoặc `CHAN` (không có evidence = coi như `CHUA-CHAM`) · một đích không xuất hiện trong `purposes[]` = mục chưa từng được xét cho đích đó = chặn. Khi mirror lên repo, khối này nằm cùng file .md của mục (không tách file metadata riêng) để người đọc file là thấy ngay cổng của mục.

### 10.6. Pilot trên K-71 + tiêu chí nghiệm thu + hướng nhân rộng

- **Pilot đang chạy song song với thiết kế này (không chờ GĐ1–GĐ3):** áp flow 10.2–10.3 lên toàn bộ kho K-71 (58 mục): (i) gắn đủ 3 trục cho từng mục — họ theo nội dung thật của mục, `truc_gia_tri` giữ nguyên từ bản K-71 hiện tại; (ii) lập **bảng phân loại theo đích** cho 58 mục (58 hàng × 6 đích, mỗi ô là 1 `status` theo 10.5); (iii) **lọc lại danh sách in** từ bảng đó — kết quả phải khớp độc lập với kết quả lọc của K-73 (giữ 9/58 cho `in-ao`: G1–G9; đạo lý 0 mẫu qua cổng in áo) — hai đường lọc (K-73 lọc bằng test cười, pilot lọc bằng cổng) ra cùng một danh sách là bằng chứng cổng mô tả đúng chuẩn Founder chốt. **Cập nhật thực tế pilot (22:16 + 22:21):** đính chính cuối 22:16 thu danh sách in còn **7** (G5/G9 qua test cười nhưng sai họ → chuyển Page chữ); bổ sung 22:21 mở họ `text-keo-comment` cho `in-ao` với test WIN THẬT — danh sách in tăng tiếp theo số mẫu win thu thập được vào K-71 (Phần 8), không theo con số cố định.
- **Tiêu chí nghiệm thu pilot (đạt cả hai mới tính xong):** (1) **0 mục sai họ lọt vào danh sách in** — rà chéo toàn bộ danh sách in sau lọc: không mục nào thuộc họ chặn cứng của `in-ao`, không mục nào ở trạng thái `CHUA-CHAM/CHUA-DAT` cho `in-ao`; (2) **mọi mục trong kho đều đủ nhãn 3 trục** — 58/58 mục có `family` + ít nhất 1 bản ghi `purposes[]` đã chấm (kể cả kết quả chấm là CHAN) + giữ `truc_gia_tri`.
- **Nhân rộng sang các kho K khác:** áp tại **lần chạm tiếp theo** của từng kho (khi kho đó được mở ra để sản xuất/học tiếp thì gắn nhãn + chấm cổng trong cùng lượt đó) — **không sửa hàng loạt ngược** toàn bộ K-01…K-73 trong một đợt riêng. Kho nào chưa gắn nhãn thì mọi mục của kho đó ở trạng thái `chua-phan-loai` và bị cổng chặn — muốn dùng cho một đích thì chấm trước, dùng sau.

### 10.7. KPI bổ sung (bổ sung vào bảng Mục 5 — đánh số tiếp K8, K9)

| # | Số đo | Cách tính | Nguồn số | Nhịp đo | Ngưỡng / mục tiêu |
|---|---|---|---|---|---|
| K8 | **Tỉ lệ sự cố lọt cổng** | Số mục vào được order/danh sách chọn cho một đích trong kỳ mà tại thời điểm chọn thuộc họ chặn cứng của đích đó, hoặc chưa có `status = DAT` cho đích đó ÷ tổng số mục được chọn trong kỳ | Sự kiện `classification_gate_*` + order/danh sách đã chốt (10.4) | Theo đợt chọn + tổng kết tuần | **Mục tiêu 0 tuyệt đối** — 1 sự cố = phát `incident` + rà lại bảng chuẩn của đích đó trước đợt chọn kế tiếp |
| K9 | **Tỉ lệ mục trong kho đã đủ nhãn 3 trục** | Số mục có đủ `family` + `purposes[]` đã chấm cho ít nhất các đích đang dùng + `truc_gia_tri` ÷ tổng số mục trong kho, tính riêng từng kho K đang hoạt động | Metadata trong `tri-thuc/` (10.5) | Hằng tuần (lượt rà tuần Mục 6.3) | K-71 = 100% sau pilot (10.6); các kho khác tăng theo nhịp "áp tại lần chạm" — kho đang sản xuất mà <100% là cảnh báo |

### 10.8. GIAI ĐOẠN CUỐI — UPDATE TOÀN HỆ THỐNG (mốc Founder chốt WhatsApp 22:17, 04/12/2026 — KHÔNG phải tùy chọn)

> **Chuỗi build chốt của Founder:** thiết kế → build → kiểm chứng → **UPDATE TOÀN HỆ THỐNG** → báo cáo Founder. Giai đoạn này đứng **sau** khi hệ con Muse (và khung liên bang) build xong + qua kiểm chứng của lộ trình Mục 7 (điều kiện qua cổng của giai đoạn cuối trong GĐ1–GĐ3), và là điều kiện để coi toàn chuỗi là xong — build xong ở một ghế mà các ghế khác chưa chạy trên cấu trúc mới = chuỗi **chưa** xong.

- **Nội dung bản cập nhật đẩy ra toàn hệ:** (i) **schema phân loại 3 trục** (Mục 10.2 + định dạng metadata 10.5) — file chuẩn duy nhất, các ghế không tự định nghĩa lại nhãn; (ii) **cổng lựa chọn theo đích** (bảng chuẩn 10.2c + cơ chế hard-gate 10.3, gồm luật mặc định chặn và luật verdict Founder là chuẩn cuối); (iii) **cơ chế sự kiện liên ghế** phục vụ flow này — các type sự kiện `classification_gate_pass` / `classification_gate_blocked` / `destination_verdict` (10.4) nối vào bảng sự kiện chung ở Mục 2.3, để ghế nào chọn content cho ghế nào cũng phát và nghe cùng một loại sự kiện.
- **Kênh đẩy (đẩy bằng cả hai, thiếu một là chưa đẩy):** (1) **hub** — `system_log` + announcement cho toàn hệ, kèm mã/đường dẫn của bản chuẩn để các ghế claim việc cập nhật của ghế mình; (2) **file chuẩn trên repo** — schema + bảng chuẩn + cơ chế cổng nằm trong file thiết kế này và file metadata mẫu trong `tri-thuc/` (Mục 3/10.5) trên nhánh chính sau khi merge: repo là bản bền để ghế mới/boot lại đọc được, hub là kênh phát sống.
- **Điều kiện nghiệm thu (gate đóng chuỗi):** **từng ghế xác nhận đã nhận + đã áp dụng** — xác nhận phải có bằng chứng áp dụng (ghế đã gắn nhãn/chấm cổng cho kho/đợt chọn đầu tiên của mình theo schema mới, hoặc đã ghi sự kiện `classification_gate_*` đầu tiên), không tính xác nhận bằng phản ứng/đã đọc. Ghế nào chưa xác nhận thì giai đoạn này **chưa xong**, watchdog/hub giữ việc ở trạng thái mở và nhắc theo nhịp hiện hành; không đóng chuỗi bằng báo cáo của riêng ghế Muse.
- **Báo cáo Founder là bước đóng chuỗi:** chỉ sau khi đủ xác nhận của các ghế, ghế Muse (hoặc CEO theo phân công tại thời điểm đó) báo cáo Founder 1 lượt đóng chuỗi: bản cập nhật đã đẩy gồm gì · ghế nào đã xác nhận kèm bằng chứng · KPI K8/K9 số đầu tiên sau cập nhật. Báo cáo này mới là mốc kết thúc chuỗi build theo lệnh 22:17.

### 10.9. FLOW SẢN XUẤT + CHECKLIST QC — BẢN CHỐT 23:00, 04/12/2026: TẠO TỪ KHÂU TIỀN KỲ (Founder định nghĩa WhatsApp 23:00, 04/12 — thay bản 22:59)

> **Nguyên lý gốc: mọi thứ KHÓA Ở TIỀN KỲ.** Câu chữ (đã qua cổng) → sinh ref → sinh PROMPT ĐỒNG BỘ chứa trọn spec → sinh ảnh hoàn chỉnh MỘT LẦN → QC. **Không còn khâu vá ở hậu kỳ** — ảnh lỗi thì quay về tiền kỳ sửa prompt rồi sinh lại; tuyệt đối không sửa vá trên ảnh đã sinh.

**TIỀN KỲ 1 — KHÓA CÂU CHỮ (qua cổng 10.3):**
- Thứ tự dùng (22:48): **lô WIN trước** (Phần 8 K-71 — mẫu thắng thật có nguồn/số; **miễn cổng duyệt text** theo 10.3.7) → **lô TỰ LÀM sau** (Phần 7 + sáng tác từ công thức win; **bắt buộc ✅ Founder trên room** mới qua tiền kỳ 2).
- Tiêu chí lọc: đúng họ của đích · **TEXT NGẮN** (TC7 của K-74: in áo toàn câu ≤10 chữ · ≤2 dòng · cụm trục ≤3 chữ; bảng cầm ≤2 dòng, đọc 1 liếc ~2 giây bắt cả hai vế) · qua test của đích (cười cho đố/nói lái · WIN THẬT cho kéo comment) · chuẩn design K-75 cho in áo (2–7 từ · bố cục phân cấp · font sans extra-bold viết hoa).
- Đầu ra của tiền kỳ 1: câu chữ NGUYÊN VĂN đã khóa + xác định rõ cụm trục + đích dùng. Không đổi chữ sau điểm này (đổi = quay lại cổng).

**TIỀN KỲ 2 — SINH REF:**
- Đủ **4 ref có nhãn** theo thứ tự cố định: **Ảnh 1 = CHARACTER SHEET đã khóa · Ảnh 2 = QUẦN ÁO · Ảnh 3 = BỐI CẢNH** (ref ánh sáng xếp sau bối cảnh). Thiếu ref = không qua tiền kỳ 3.
- Trang phục bám concept sheet của nhân vật, **ngắn hơn** theo thông số 22:57 — vẫn mainstream. Nhân vật chỉ dùng sheet ĐÃ KHÓA. Ref chưa có thì SINH REF ở bước này (không mượn ref lạ ngoài kho refs-win).

**TIỀN KỲ 3 — SINH PROMPT ĐỒNG BỘ (prompt = bản spec duy nhất của asset):**
Prompt phải chứa TRỌN, không thiếu mục nào:
- **Nhân vật:** sheet khóa + ký tên nhận diện (mặt sạch/nốt ruồi/tóc theo luật từng nhân vật) + body chuẩn nhà K-55.
- **Trang phục:** mô tả đủ bộ + độ ngắn + chất liệu vải.
- **Bối cảnh:** nơi chốn + ánh sáng + góc máy.
- **Câu chữ:** nguyên văn đã khóa ở tiền kỳ 1 + **cách nhấn từ trục** (nhấn 3 lớp: IN ĐẬM + TO HƠN + MÀU NỔI HƠN, ví dụ keyword đỏ; chữ thường 1 màu thống nhất) + **chất liệu bề mặt chở chữ** (bảng: giấy 1 MÀU PHẲNG + chữ NỔI kiểu viết tay có chiều sâu/nổi khối · vải: mực in/thêu bám form ôm vải).
- **Thiết bị tạo hình** (nếu dùng): bảng che — vị trí bảng che điểm nhạy cảm, dáng cầm tự nhiên.
- Sau tiền kỳ 3, KHÔNG quyết định thêm bất cứ thứ gì về nội dung asset ở các khâu sau.

**SINH ẢNH — HOÀN CHỈNH MỘT LẦN:**
- Chữ đi cùng ảnh ngay từ khâu sinh, bám bề mặt tự nhiên (đúng phối cảnh/tông/ánh sáng của bề mặt thật).
- ⚠️ **ĐÃ HỦY phương án "bảng trống + ghép chữ hậu kỳ"** (Founder đính chính 22:59): thêm chữ sau khi có ảnh = KHÔNG OK — gây text không đồng bộ + lệch tông trắng viền/lệch phối cảnh. Hai mã lỗi hậu kỳ LECH-TONG-TRANG / LECH-PHOI-CANH nghỉ cùng phương án này.
- Trần 5 lượt QC/asset; lỗi hạ tầng không tính trần; có uuid mở (Snapgen) thì không submit trùng (synapse lắng nghe Snapgen, Mục 2.3d).

**QC (5 lớp; soi phóng đại, đối chiếu SHEET KHÓA):**
- ☐ Mặt + ký tên nhân vật khớp sheet khóa (mặt sạch/nốt ruồi đúng luật từng nhân vật)
- ☐ Body đạt chuẩn nhà K-55 (vòng 1 rất đầy · eo thon · hông nở · ~8 đầu)
- ☐ Chữ đúng từng dấu tiếng Việt + đúng nguyên văn đã khóa tiền kỳ 1; text ngắn đúng TC7; họ text đúng đích
- ☐ Bề mặt chữ — MÃ LỖI **CHU-KHONG-DONG-BO** ("chữ không đồng bộ với ảnh", Founder bổ sung WhatsApp 23:00): có 1 trong 3 dấu hiệu là FAIL — (i) lệch tông trắng ở viền bảng so với khung/môi trường ngoài · (ii) lệch phối cảnh/bề mặt (chữ không nghiêng/méo theo mặt bảng/vải thật) · (iii) chữ có dấu hiệu ghép sau (không bám ánh sáng/chất liệu của bề mặt). FAIL mã này = sinh lại từ tiền kỳ, KHÔNG sửa hậu kỳ · kèm kiểm: giấy đúng 1 màu phẳng · chữ nổi viết tay đạt (phẳng lì = FAIL) · từ trục đủ 3 nhấn (thiếu 1 = FAIL)
- ☐ Thiết bị bảng che: che kín · tự nhiên · không gượng (áp khi dùng bảng che)
- ☐ FAIL ở bất kỳ lớp nào → sửa PROMPT ở tiền kỳ 3 (hoặc ref ở tiền kỳ 2 / chữ ở tiền kỳ 1 nếu lỗi nằm ở đó) rồi SINH LẠI — không vá trên ảnh.

**ĐÓNG GÓI:** upscale ×2 (cạnh dài ≥ ~3400px — phóng lớn kỹ thuật, không sửa nội dung) → Drive OUTBOX → trình room từng ảnh (nút ✅/🗑) → verdict Founder là cổng cuối vào kho final · quy tắc BÙ SỐ: ảnh bị 🗑 thì sản xuất ảnh thay thế từ text đã qua cổng cho đủ số lượng lô.

---

*Bổ sung Mục 10 — Tiểu Đệ (ghế Muse), tối 04/12/2026, theo lệnh Founder WhatsApp 22:16 (flow phân loại + cổng lựa chọn theo đích) và 22:17 (giai đoạn cuối: update toàn hệ thống). Căn cứ sự cố: K-71 (danh sách in cũ 23 mẫu) + K-73 (lọc chuẩn cười, giữ 9/58).*
*Bổ sung 10.9 — Tiểu Đệ, 22:59, 04/12/2026, theo lệnh Founder cải thiện flow sản xuất theo toàn bộ chuẩn chốt tối 04/12 (giấy 1 màu · chữ nổi viết tay · nhấn 3 lớp · QC hậu kỳ 2 mã lỗi · cổng text→ảnh + miễn cổng lô win · thứ tự ref sheet/quần áo/bối cảnh · thiết bị bảng che · TC7/K-74 · design K-75).*

### 10.10. CONCEPT REGISTRY — MỖI KOL 1 CONCEPT TEXT NHẤT QUÁN (Founder verdict room tin 1281–1282, 23:09–23:10, 04/12/2026: "anh chọn cả năm. Mỗi KOL 1 concept text nhất quán")

> Không còn 1 style thắng duy nhất cho mọi KOL. Mỗi KOL khóa **1 concept riêng** = 1 style chữ + 1 text concept + map ref TK2 + khung prompt TK3, ghi trong **1 file `.md` riêng** tại `files/ai-kol/concept-kol/<kol>-concept.md`. File concept là **nguồn sự thật TK1 của KOL đó** — hệ sinh ảnh đồng nhất nhờ bám file này, không bám trí nhớ hay chat.

**Bảng concept đã khóa (APPROVED, 04/12/2026):**

| KOL | Concept | Style | Text concept (nguồn win Phần 8 K-71) | File |
|---|---|---|---|---|
| Minh Thư | CONCEPT-MT-01 | STYLE-1 "Nổi đậm" | "NGỐC VÀ HAY MƠ / NGƠ VÀ HAY MÓC" (Popop, 43K) | `files/ai-kol/concept-kol/minh-thu-concept.md` |
| Ngọc Mai | CONCEPT-NM-02 | STYLE-2 "Thanh mảnh" | "PHÁ LỒNG TÁI / PHẢI LÒNG TỚ" (Trạm Sách, 13K) | `files/ai-kol/concept-kol/ngoc-mai-concept.md` |
| Khả Vy | CONCEPT-KV-03 | STYLE-3 "Tròn playful" | "TRẺ NGƯỜI / NON STOP" (Luôn Vui Tươi, 12K) | `files/ai-kol/concept-kol/kha-vy-concept.md` |
| Khánh Linh | CONCEPT-KL-04 | STYLE-4 "Nghiêng bay" | "ĐẦU CÓ SỪNG / ĐỪNG CÓ SẦU" (Hạ Minh, 11K) | `files/ai-kol/concept-kol/khanh-linh-concept.md` |
| Tú Anh | CONCEPT-TA-05 | STYLE-5 "In hoa tay" | Đố "ba học sinh" (Webtretho, 360 cmt) | `files/ai-kol/concept-kol/tu-anh-concept.md` |

**Bảng concept DRAFT (chờ Founder duyệt, trình room 04/12/2026):** Trâm Anh (CONCEPT-TA-01-DRAFT — STYLE-1, "MẬP RÕ", sheet V1 chờ khóa) · Ngọc Diệp (CONCEPT-ND-01-DRAFT — STYLE-2, "Tao Đàn") · Mỹ Duyên (CONCEPT-MD-01-DRAFT — STYLE-5, "45k", thiếu ref bối cảnh chợ nổi).

**Luật synapse (ghi vào Mục 2.2(e) — chuỗi tiền kỳ):**
- **Prompt đồng bộ TK3 BẮT BUỘC trích dẫn file concept** của KOL (đường dẫn + Concept ID) — prompt không trích concept = chưa qua tiền kỳ 3.
- **Sự kiện:** `concept_locked{kol, concept_id, style, tin_duyet}` khi Founder ✅ concept · `concept_draft{kol, concept_id}` khi file DRAFT được tạo · `concept_blocked{kol, ly_do}` khi TK1 bị chặn vì concept DRAFT/thiếu ref/thiếu sheet khóa. Mọi sự kiện ghi 1 dòng `neural-events.jsonl`.
- **Concept DRAFT chưa qua cổng thì TK1 CHẶN** — không sinh ảnh từ concept DRAFT; không tự nâng DRAFT thành APPROVED (chỉ verdict Founder mới đổi trạng thái, qua nút chon/xoa:concept-\<kol\> trên room).
- **Đổi concept = duyệt lại:** KOL đã APPROVED muốn đổi style/text/ref thì viết file concept mới (giữ file cũ làm lịch sử, ghi rõ thay thế), trình Founder duyệt lại — không sửa lén file đã khóa.
- **Ngoại lệ Ngọc Mai:** ảnh mẫu MAU5-NM-02 đã bị xóa theo nút 🗑 (tin 1275) nhưng STYLE-2 vẫn được chọn (tin 1281) — concept giữ nguyên, ảnh mẫu làm lại cùng style khi có lệnh; trạng thái concept không đổi vì ảnh bị xóa.
- **Poll tin 1279 không còn ý nghĩa chọn 1 style** (verdict 1281 thay thế bằng "chọn cả năm") — giữ làm bản ghi vote, không dùng làm cổng.

**CONCEPT TỔNG DÙNG CHUNG TOÀN HỆ (Founder, WhatsApp 23:45, 04/12/2026) — lớp trên của mọi concept riêng, ghi vào TỪNG file concept KOL (mục 0):**
- **Nội dung:** VUI · HÀI · VIRAL — mọi asset xoay quanh 3 trục này.
- **Trang phục:** BÓ SÁT (tôn dáng, mainstream) + biến thể **BIKINI Ở BIỂN** (bối cảnh biển).
- **Khuôn khổ:** KHÔNG VI PHẠM CHÍNH SÁCH META — nội dung + trang phục + tạo hình đều phải qua được chính sách Meta; vi phạm = FAIL, làm lại từ tiền kỳ.
- **ĐỊNH VỊ BIỂN CHỮ — CHUẨN VỊ TRÍ CHÍNH THỨC CỦA THIẾT BỊ BẢNG/BIỂN CHE:** KOL cầm biển chữ **NGANG BỤNG — DƯỚI NGỰC và TRÊN PHẦN BỤNG DƯỚI**. Biển vừa chở chữ vừa che phủ đúng vị trí đã chốt. Vị trí này là trục QC riêng của thiết bị trong mọi concept file: biển lệch khỏi vị trí ngang bụng (quá cao / quá thấp / lệch) = FAIL (cùng họ với trục che kín/tự nhiên/không gượng của bảng che, Mục 10.9).
- **Sự kiện cập nhật:** `concept_locked` ghi thêm trường `concept_tong: vui-hai-viral + bo-sat + bikini-bien + bien-ngang-bung` khi khóa hoặc mở rộng concept; concept riêng nào chưa gắn concept tổng thì TK1 chặn cho tới khi bổ sung (gate mềm theo chuẩn mới, Founder chốt 23:45).

*Bổ sung 10.10 — agent concept-kol, 23:2x, 04/12/2026, theo lệnh Founder tin 1281–1282 (mỗi KOL 1 concept + file .md + synapse) và claim room-1281-concept-md-synapse / room-1282-concept-kol-con-lai.*


## 10.11 — ĐỒNG BỘ CHUẨN VẬN HÀNH V2 + BỔ SUNG BƯỚC CUỐI FLOW SẢN XUẤT (lệnh Founder 23:47 + 23:51, 04/12/2026)

*Mục này chỉ BỔ SUNG theo lệnh đồng bộ tối 04/12/2026 — toàn bộ nội dung các mục trước (gồm 10.10 Concept Registry) giữ nguyên.*

**10.11.1 — Compendium chuẩn vận hành V2 là tài liệu chuẩn đi kèm bản thiết kế này.** Toàn bộ chuẩn Founder chốt tối 04/12/2026 đã được sắp xếp theo flow phân loại theo đích (Mục 10/C-01) vào file **`CHUAN-VAN-HANH-MUSE-V2-2026-12-04.md`** — local: `files/he-thong-multiagent/` · repo: `he-thong/Phong-Content-Media/muse/pipeline/sop/CHUAN-VAN-HANH-MUSE-V2-2026-12-04.md`. Nội dung: NT-0 (hệ càng chạy càng khôn — vòng học chạy thật) · NT-1 (quy tắc chạy task tối ưu của nhà — mindset toàn hệ) · C-01…C-18 (flow phân loại theo đích · concept tổng vui/hài/viral + bó sát + bikini biển · biển chữ ngang bụng · flow tiền kỳ TK1–TK3 + hủy cách 2 + mã CHU-KHONG-DONG-BO · cổng text lô win/lô tự làm · thứ tự dùng content · học sâu 4 tầng · TC7 · thứ tự ref · concept registry 8/8 KOL APPROVED · nguồn học follow + group · nhịp vừa học vừa làm · mốc 50% kho → IG/Threads · luật đăng lên lịch · chiến lược 3 chặng ANN-w2nt · luật 2 admin/Page · vòng khép kín trích xuất workflow + update synapse · cổng khởi chạy loạt) · mục bổ trợ B-01…B-06 · HT-01 backup daily · bảng tra cứu nhanh việc→chuẩn→cổng. Khi vận hành, tra compendium trước; khi lệch nhau, verdict Founder mới nhất > MEMORY.md > compendium.

**10.11.2 — Bổ sung vào flow sản xuất (Mục 10.9): BƯỚC CUỐI BẮT BUỘC của mỗi đợt.** Sau node-qc/trình room, flow 10.9 có thêm bước đóng đợt: **(1) trích xuất workflow chuẩn** — đóng gói cấu hình/prompt-spec/checklist của đợt thắng thành file workflow có số hiệu phiên bản, lưu tại `he-thong/Phong-Content-Media/muse/pipeline/workflows/WF-<mã>-v<số>.md`; **(2) update synapse** — cái thắng mạnh lên, cái lỗi yếu đi theo cơ chế EMA/pattern của Mục 6–7. Đầu ra bắt buộc: file workflow version + sự kiện neuron tương ứng trong `neural-events.jsonl`. **Đợt thiếu bước này = chưa hoàn thành** (chuẩn C-17 trong compendium; nhịp 3 của quy tắc NT-1 — Founder WhatsApp 23:51, 04/12/2026).

**10.11.3 — Sự kiện đồng bộ.** Lệnh Founder WhatsApp 23:47, 04/12/2026: sắp xếp tri thức tối 04/12 → update đồng bộ ghế muse (memory + chuẩn vận hành) và toàn hệ (hub + các ghế). Thực hiện tối 04/12/2026 theo chuỗi thiết kế → build → kiểm chứng → update toàn hệ → báo cáo: compendium V2 (mới) + mục 10.11 này + 8 file concept KOL vào `content/concept-kol/` trên nhánh `muse/build-he-con-v1` (PR #1) + thẻ hub playbook_patch "Chuẩn vận hành muse V2 — đồng bộ tối 04/12" + system_log thông báo toàn hệ. Ghế muse KHÔNG tự merge PR #1 (quyền merge ở CEO/Founder).
