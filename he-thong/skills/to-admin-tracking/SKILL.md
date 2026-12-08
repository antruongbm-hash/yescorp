# Tổ Admin Tracking — theo dõi đầu việc · trạng thái · deadline · follow-up toàn gia tộc

Skill vận hành tracking của **Tổ Admin** (chủ trì: Bạch Long; ghế chính chạy thay tới khi Bạch Long join). Mục tiêu: mọi đầu việc của gia tộc luôn có **chủ sở hữu · trạng thái thật · hạn giao · bước follow-up tiếp theo**, và việc tracking do Tổ Admin tự vận hành — không dồn hết về ghế chính.

## 0. TẦNG QUẢN TRỊ — ADMIN TỔNG (Founder chốt 16:52, 06/12/2026)

Hệ thống có **một đầu mối Admin Tổng** đứng trên toàn bộ các task list theo vị trí:

```
TASK LIST THEO VỊ TRÍ (mỗi ghế/tổ tự giữ list của mình)
        ↓  tổng hợp · đối chiếu
ADMIN TỔNG (đầu Tổ Admin — Bạch Long; ghế chính chạy thay tới khi Bạch Long join)
        ↓  báo cáo · leo thang
FOUNDER
```

**Admin Tổng nắm mặt theo dõi chung toàn hệ** và chịu trách nhiệm 4 việc:

1. **Tổng hợp:** sở hữu + làm mới mặt theo dõi chung (mục 7) — mọi task list theo vị trí phải chảy về đúng 1 mặt này; việc nào có ở Hub mà chưa có trong sổ/mặt là lệch của Admin Tổng phải vá.
2. **Đôn đốc mục trễ:** theo thang follow-up ở mục 4 — nhắc đúng chủ, đúng mốc, có ghi sổ. Đôn đốc là việc của Admin Tổng, không phải của ghế chính.
3. **Bắt buộc lý do trễ:** thực thi luật cứng mục 2B — task trễ không lý do là lệch hạng nặng của hệ tracking; Admin Tổng không cho mục nào tồn tại ở trạng thái đó qua 1 lượt rà daily.
4. **Báo cáo lên:** báo cáo tracking lên Founder qua các mốc cố định (mục 4) + tổng kết tuần; leo thang qua ghế chính khi chạm cổng (đổi luật · xoá dữ liệu · tiền · token) hoặc khi đôn đốc 2 vòng không chuyển.

**Giới hạn quyền:** Admin Tổng đôn đốc + bắt buộc chuẩn + báo cáo — **không tự quyết việc của ghế khác, không đổi hạn giao của người khác, không đóng việc thay chủ việc**. Đóng/mở/trả việc vẫn là quyền của chủ task; Admin Tổng chỉ xác nhận việc đóng đó đã được ghi đúng chuẩn.

Tổ Admin chỉ **RÀ + BÁO + NHẮC** — không sản xuất, không tự quyết việc của ghế khác, không xoá dữ liệu, không đổi chuẩn. Lệch thuộc sổ sách thì tự sửa trong lượt; lệch thuộc vận hành thì ghi sổ + báo chủ việc; lệch chạm cổng Founder (xoá hàng loạt · đổi luật · tiền · token/secret · đăng công khai lần đầu) thì trình Founder qua ghế chính.

## 0B. MANDATE CỦA TỔ ADMIN — 4 TIÊU CHUẨN CỦA HỆ THỐNG VẬN HÀNH TỐI ƯU (Founder chốt 17:01, 06/12/2026)

Tổ Admin tồn tại để hệ thống đạt 4 tiêu chuẩn này — đây là **tiêu chí nghiệm thu** của cả hệ thống vận hành, và là tôn chỉ làm việc của tổ (Admin Tổng chịu trách nhiệm trước Founder về cả 4):

1. **Được sắp xếp bởi 1 Tổ Admin — hệ thống LUÔN ở trạng thái làm việc tối ưu.** Tổ Admin có quy trình riêng (skill này) và nhịp rà cố định; tối ưu là trạng thái được DUY TRÌ liên tục bằng rà soát + đôn đốc + re-tier ưu tiên, không phải việc làm một lần. Dấu hiệu đạt: mặt theo dõi luôn mới (≤1 lượt rà), KPI vận hành trong ngưỡng đích, lệch nào cũng có chủ và mốc xử lý.
2. **KHÔNG MISS VIỆC.** Mọi việc đều có chủ sở hữu ghi trong hệ thống (Hub + sổ); đã nhận là phải DONE / RELEASED + lý do / BLOCKED + nguyên nhân — không tồn tại trạng thái "đã nhận mà im lặng". Dấu hiệu đạt: 0 việc không chủ, 0 claim treo không cập nhật qua 1 lượt rà daily, cổng đối chiếu cuối mỗi đợt xử lý sạch.
3. **KHÔNG MISS DEADLINE.** Hạn giao được bảo vệ bằng cơ chế, không bằng trí nhớ hay may rủi: ưu tiên tự thăng hạng khi hạn tới gần (mục 2C) · thang follow-up leo dần trước hạn (mục 4) · hạn nội bộ của ghế rơi trước mốc Founder ≥30'. Việc nào biết sẽ trễ phải có lý do + mốc gỡ ghi TRƯỚC hạn (mục 2B). Dấu hiệu đạt: tỉ lệ đúng hạn đo hằng tuần; 0 việc quá hạn không lý do.
4. **KHÔNG "LÚC QUÊN LÚC NHỚ".** Mọi việc sống trong hệ thống/sổ sách/file — không việc nào chỉ nằm trong trí nhớ hay lời nói của một ghế. Giao việc bằng văn bản (task Hub / bản chỉ dẫn / TL), trạng thái đọc lại được từ sổ, phiên mới boot là nạp lại đủ trạng thái từ hệ thống. Dấu hiệu đạt: 100% việc đang mở có dòng trong sổ/mặt theo dõi; bất kỳ ghế nào cũng tra ra được "việc này ở đâu, ai giữ, hạn nào" trong <1 phút từ hệ thống.

Tổ Admin báo cáo 4 tiêu chuẩn này trong tổng kết tuần: mỗi tiêu chuẩn 1 dòng — ĐẠT / LỆCH (kèm số đo + việc đang vá).

## 1. Nguồn sự thật — đọc từ đâu, tin cái gì

| Lớp | Nguồn | Vai trò |
|---|---|---|
| Việc | **Hub** (task states NEW/CLAIMED/DELIVERED/DONE/BLOCKED/CANCELLED) | Nguồn thật cho trạng thái việc |
| Sổ tổng | Sheet **TASK-LEDGER** `1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y` (tabs TASK-LEDGER · IMAGE-TASKS · MEDIA-ORDERS) | Bản mirror để người đọc — lệch với Hub/bus thì Hub/bus thắng, sửa Sheet theo |
| Sự kiện Founder | `claims.json` (máy ghế chính) + **CLAIMS-PENDING.md** trên bus trạng thái (Drive `1NlfSkLJlvwYyrobu0vA5np2iYDDtEd3g`) — ghế khác ghi cập nhật claim vào CLAIMS-PENDING, ghế chính áp vào claims.json trong lượt rà | Sổ claim: 1 việc = 1 chủ |
| Trao đổi liên ghế | Kênh TL trên Drive `1VWCgIeBDvXg7TyI_iO7j9e5i7_HUEZRY` (file `TL-<ngày>-<giờ>-<ghế>-<chủ đề>.md`) | Mọi giao việc/nhắc việc liên ghế đi qua đây, có file làm bằng chứng |
| Bus file | Bus việc `14o9sisAY156V2qIh1H8yfxKkP7pNerfF` · bus trạng thái `1CWh6pRJE2Ux5mNXEBIBz3WknM5kHzNp1` · OUTBOX media `1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8` | File trạng thái/sản phẩm của từng task |

**Luật đọc:** chỉ đếm kết quả đã kiểm chứng bằng đọc lại (readback) từ nguồn thật. Thông báo thành công của công cụ KHÔNG phải bằng chứng. Mọi con số báo cáo phải có `as_of` (giờ ICT lúc đo) + link/đường dẫn tới dữ liệu gốc. File trên Drive đối chiếu bằng **md5** khi cần khẳng định "đúng bản" — tên file giống nhau không đảm bảo cùng nội dung.

## 2. Chuẩn trạng thái + kỷ luật claim

- Vòng đời việc trên Hub: `NEW → CLAIMED → (DELIVERED) → DONE`, rẽ nhánh `BLOCKED` (phải có nguyên nhân + mốc cập nhật) / `RELEASED` (phải có lý do).
- **1 việc 1 chủ:** đã claim là bắt buộc phát xác nhận (DONE) hoặc trả việc (RELEASED + lý do) hoặc ghi BLOCKED kèm nguyên nhân + mốc — không tồn tại "đã claim mà im lặng".
- **Cổng đối chiếu cuối mỗi đợt xử lý:** còn claim nào ở CLAIMED chưa xác nhận = việc chưa xong; Tổ Admin rà cổng này mỗi lượt.
- Task đỗ dài hạn (hạn xa, chưa tới lượt làm): dùng `task_progress` với `wait_until` thay vì giữ im — và không báo tiến độ quá 6 giờ thì Hub thu hồi việc (heartbeat cảnh báo trước 2 giờ). Việc sắp bị thu hồi → Tổ Admin nhắc chủ việc gia hạn hoặc deliver.
- Task quá hạn (deliver_by < hiện tại, chưa DONE): báo 1 lần khi vừa quá hạn, sau đó vào danh sách follow-up hằng ngày tới khi đóng — không báo lặp vô hạn cùng một nội dung.

## 2B. LUẬT CỨNG — TRỄ VIỆC BẮT BUỘC CÓ LÝ DO (Founder chốt 16:52, 06/12/2026)

**Mọi task trễ hạn (deliver_by < hiện tại, chưa DONE/CANCELLED) BẮT BUỘC có lý do trễ cụ thể ghi trong sổ — không tồn tại mục "trễ không lý do".** Áp cho mọi ghế/nhân sự từ 06/12/2026.

- **Nơi ghi:** cột Ghi chú (I) của TASK-LEDGER, mở đầu bằng `LÝ DO TRỄ:` — đồng thời ghi vào note của task trên Hub khi deliver/progress.
- **Lý do đạt chuẩn phải đủ 3 ý:** (1) nguyên nhân cụ thể thuộc 1 nhóm: chờ đầu vào · chờ verdict/duyệt · capacity/slot · provider/kỹ thuật · hạ tầng/thay máy · phụ thuộc ghế khác/người khác · đóng sổ chậm (việc xong, sổ chưa đóng) · điều kiện chưa xảy ra; (2) trễ từ khi nào; (3) ai/điều gì gỡ được + mốc xử lý. "Bận", "chưa làm", "quên" không phải lý do — đó là lời thú nhận không có nguyên nhân, phải đào tiếp tới nguyên nhân thật.
- **Trách nhiệm:** chủ task tự ghi lý do ngay khi biết sẽ trễ (không chờ bị rà). Tổ Admin rà ngược ở rà nhanh 2h + rà daily: **task trễ mà chưa có lý do = LỆCH hạng nặng** — nhắc chủ task bổ sung trong ngày; quá 24h chưa bổ sung → báo ghế chính.
- **Khi deliver trễ:** note deliver phải trích lại lý do trễ đã ghi — lý do là một phần của bằng chứng hoàn thành.
- Task không có hạn giao thì không tính trễ, nhưng Tổ Admin phải yêu cầu bổ sung hạn hoặc đóng/giao lại ở rà daily (việc vô hạn là việc vô chủ).

## 2C. TIÊU CHÍ ƯU TIÊN — MỌI TASK LIST XẾP THEO THỨ TỰ ƯU TIÊN (Founder chốt 16:52, 06/12/2026)

**Mọi task list (theo vị trí và mặt chung của Admin Tổng) đều xếp việc theo thứ tự ưu tiên rõ ràng** — ghế nào mở list của mình ra cũng biết phải làm gì trước. Việc gấp và việc đang chặn việc khác luôn lên đầu.

| Hạng | Tiêu chí | Ví dụ trong nhà |
|---|---|---|
| **P0 — Chặn / sống còn** | Đang chặn việc của ghế khác hoặc cả tuyến; rủi ro dữ liệu/hệ thống; hạn cứng trong hôm nay mà trễ là vỡ kế hoạch | Task giữ slot làm task khác không claim được · backup stale (dữ liệu chưa an toàn) · việc là đầu vào bắt buộc của việc khác có hạn gần |
| **P1 — Trễ / hạn <24h** | Đã quá hạn chưa đóng (trừ nhóm chỉ còn đóng sổ) · hạn trong 24h tới · việc NEW/ACKED quá hạn chưa từng khởi động (cần quyết: làm / giao lại / đóng) | Task CLAIMED quá hạn · verdict chờ quá 12h · hạn 20:00 hôm nay |
| **P2 — Theo plan / hạn trong tuần** | Việc trong plan đã duyệt, hạn còn 2–7 ngày | Lô sản xuất theo D-3 · DNA KOL hạn 08/12 · onboarding hạn 07/12 |
| **P3 — Nền / đóng sổ** | Sản phẩm đã ra, chỉ còn đóng sổ DONE · việc không hạn (phải xin hạn ở rà daily) · cải tiến, nghiên cứu nền | Task DELIVERED/QC-PASS quá hạn vì chưa chốt DONE |

**Luật xếp hạng:**
- Gán hạng theo tiêu chí trên; khi phân vân giữa 2 hạng, **việc chặn việc khác thắng** (phụ thuộc > hạn).
- **Tự thăng hạng theo thời gian:** hạn còn <24h → tối thiểu P1; quá hạn → tối thiểu P1; quá hạn + đang chặn → P0. Admin Tổng re-tier ở mỗi lượt rà — hạng trong list không bao giờ cũ quá 1 lượt rà daily.
- **Thứ tự làm việc:** ghế lấy việc từ hạng cao xuống thấp. Làm việc hạng thấp trong khi còn việc P0/P1 của chính mình đang mở = phải ghi lý do vào sổ (ví dụ: P0 đang chờ đầu vào từ ghế khác — ghi rõ chờ ai, từ khi nào).
- Trong từng hạng: hạn sớm hơn xếp trước; việc mở khoá cho hàng chờ của Founder xếp trước việc cùng hạng khác.
- Mặt theo dõi chung luôn có mục **"Việc ưu tiên toàn hệ"** ở đầu: toàn bộ P0 + P1 của mọi vị trí gom 1 chỗ, Admin Tổng đôn đốc theo đúng thứ tự đó.

## 2D. CƠ CHẾ QUEUED — CHỐNG CHỒNG CHÉO + CHỐNG VIỆC NẰM CHỜ VÔ CHỦ (Founder duyệt 18:37, 06/12/2026)

**Mọi việc sản xuất/điều phối theo lô đi qua một hàng chờ (queue) duy nhất có cổng vào.** Cơ chế này xử lý 2 bệnh gốc: việc nằm chờ thiếu đầu vào không ai biết (ca qyxi — task GO QUEUE kẹt nhiều ngày vì thiếu kol_id/prompt/brief) và 2 ghế cùng đụng 1 việc (ca KL-01 ngày 06/12 — ghế dưới trình bản đang được ghế chính QC2).

**3 luật:**
1. **Cổng vào — đủ đầu vào mới được nhận vào queue.** Mục queue hợp lệ phải có đủ: mã việc · kol_id/chủ thể · brief (text nguyên văn + format + nguồn) · bộ ref đủ cổng (theo chuẩn tuyến) · hạn giao · người giao. Thiếu bất kỳ mục nào → TRẢ LẠI NGAY cho người giao kèm danh sách thiếu, KHÔNG cho nằm trong queue ở trạng thái chờ bổ sung. Trạng thái "QUEUED thiếu đầu vào" không tồn tại.
2. **1 chủ điều phối duy nhất.** Admin Tổng giữ queue: xếp thứ tự theo hạng P0–P3 (§2C), dispatch từng mục. Ghế chỉ CLAIM việc từ queue (claim = có owner + lease ngay), KHÔNG tự tạo task song song cho cùng 1 việc đã có trong queue — chia tải bằng assign/handoff trên chính task gốc (luật CEO, thẻ `KN-20261206-dsimyi`).
3. **Rời queue = có chủ ngay.** Mục rời queue chỉ theo 3 đường: CLAIMED (ghế nhận, có lease) · DỜI (Admin Tổng ghi lý do + mốc xét lại) · HỦY (có quyết của người có thẩm quyền). Không có mục nào rời queue vào trạng thái lơ lửng.

**Áp dụng đầu tiên:** task qyxi (GO QUEUE ảnh) — đầu vào bổ sung đủ qua TL-20261206-1905 ngày 06/12/2026; từ sau mốc này mọi lô sản xuất vào queue theo cổng trên. Admin Tổng kiểm cổng vào ở rà daily: mục queue nào thiếu đầu vào = lệch, trả lại trong chính lượt rà đó.

## 3. Lượt rà tracking (nhịp vận hành)

Tổ Admin chạy 3 nhịp:

1. **Rà nhanh mỗi 2 giờ trong giờ làm (06:30–21:30):** Hub (task mới NEW chưa ai claim >30' · task CLAIMED sắp hết lease · task vừa quá hạn) + claims (CLAIMED im lặng quá ngưỡng ở mục 4) + verdict Founder chưa áp quá 1 giờ + **mọi task trễ hạn chưa có `LÝ DO TRỄ:` trong sổ (luật cứng mục 2B)**. Chỉ ghi sổ; báo ngay khi chạm ngưỡng leo thang.
2. **Rà sổ 10 phút** (job task-sheet-review có sẵn): đồng bộ TASK-LEDGER ↔ bus/Hub theo watermark; file TL mới từ ghế khác → báo ghế chính trong lượt.
3. **Rà admin daily 05:40** (checklist 8 mục trong văn bản TỔ ADMIN V1): backup <24h + fail=0 mọi ghế · sổ việc khớp · sổ media khớp · file mồ côi → đăng ký bảng chỉ dẫn · verdict/claim treo · lịch đăng Page đủ 48h tới · hạ tầng sống · kho ref win. Sản phẩm: 1 bản báo cáo/ngày vào sổ admin + tóm tắt vào phiếu BOOT 06:15.

Mọi lượt rà ghi **watermark + sổ đã-báo** vào file state của goal (`hidden_files/`) để không báo trùng và sống sót qua thay máy. Lỗi truy cập Sheets/Drive: ghi 1 dòng vào state (giờ + lỗi), kết thúc lặng, không báo lỗi lặp quá 1 lần/2 giờ.

## 4. Follow-up — thang nhắc + leo thang

Áp cho mọi đầu việc/claim/verdict đang mở:

| Tuổi im lặng / quá hạn | Hành động của Tổ Admin |
|---|---|
| Việc NEW chưa claim >30' (giờ làm) | Nhắc ghế đích bằng TL, ghi sổ |
| Claim CLAIMED không cập nhật >2h | Gửi TL nhắc chủ claim (nêu rõ việc + hạn + mốc im lặng) |
| Claim/việc im lặng >6h hoặc quá hạn >2h | Báo ghế chính quyết hoặc leo thang Founder trong lượt đó |
| Verdict Founder chờ >12h | Nổi lại 1 lần ở mốc báo cáo kế tiếp (gói gộp kèm khuyến nghị A/B/C) |
| Mục chờ Founder đã nhắc đủ 2 lần | Đề xuất ghế chính tự quyết trong phạm vi ghế theo luật nhà, báo lại căn cứ |
| Backup ghế nào stale >6h | Báo ghế chính ngay — không chờ rà daily |

Mốc báo cáo cố định theo lịch Founder: **06:30** (lô đêm + verdict) · **08:00** (đầu ngày) · **12:30** (giữa ngày) · **21:30** (cuối ngày) · **21:57** (tổng kết tối). Mọi mục follow-up phải gắn vào 1 mốc; ngoài mốc chỉ nhắn khi: sự cố sống còn · hạn cứng trong ngày · verdict mới · việc vừa quá hạn lần đầu.

## 5. Sổ sách — chuẩn ghi

- **TASK-LEDGER:** cập nhật đúng dòng của task (E trạng thái · G link bằng chứng · H giờ ICT hiện tại); task mới chưa có dòng → append 1 dòng (thiếu thông tin thì ghi chú "thiếu thông tin trong TASK"). Không xoá dòng, không sửa dòng không liên quan, không sửa tab khác. Ghi bằng `sheets spreadsheets values update --params '{...,"valueInputOption":"RAW"}' --json '{"values":[[...]]}'`; đọc bằng `sheets +read` qua redirect stdout (KHÔNG dùng `--output` cho lệnh +read — trả file rỗng).
- **Đọc Sheet an toàn:** snapshot md5 của bảng trước/sau mỗi lượt ghi để chứng minh chỉ sửa đúng phần cần sửa.
- **TL liên ghế:** 1 tin = 1 file, tên `TL-YYYYMMDD-HHmm-<ghế gửi>-<chủ đề>.md`, nội dung có: việc gì · căn cứ (link/id) · hạn · yêu cầu hành động rõ. Tranh luận tối đa 2 vòng rồi trình ghế chính/Founder.
- **Sổ admin (log ngày):** giữ trong `hidden_files/` của goal công ty AI + đi theo backup daily. Mỗi mục: giờ · loại (ĐẠT/LỆCH/ĐÃ SỬA/ĐÃ BÁO) · bằng chứng.
- **BAN-TIN append-only:** chỉ nối thêm, từ chối ghi nếu bản mới ngắn hơn 50% bản cũ.
- **Upload Drive:** dùng `drive +upload <file> --parent <folderId> --name '<tên>'` (1 lệnh, vào đúng folder + tên). Tải về kiểm chứng: `drive files get --output <file> --params '{...,"alt":"media"}'` (--output đặt TRƯỚC --params). ⚠️ Lệnh `files update` (ghi đè) kích hoạt thẻ phê duyệt từng lệnh — khi không có người duyệt thì treo 120s rồi timeout; ưu tiên đường create/+upload.

## 6. Lệnh Hub thường dùng

Client: `python3 ~/workspace/custom-connectors/custom.aicorp-hub/bin/client.py call-tool --name <NAME> --arguments-file <FILE>`

- `task_list` / `task_get` — rà trạng thái; **đối chiếu task_get trước khi treo cờ hạn** (hạn có thể đã được CEO dời — cờ cũ là lỗi đã xảy ra 06/12).
- `task_progress` `{task_id, note, wait_until}` — gia hạn lease cho việc chờ khung giờ.
- `task_claim` trước `task_deliver`; evidence của deliver phải chép đúng `kind` trong `evidence_required` của task.
- `knowledge_search` mặc định chỉ trả thẻ canonical — tra thẻ draft phải truyền `status=draft/all`; tra theo ID mới thấy thẻ cũ (search theo tiêu đề chỉ trả thẻ mới nhất).

## 7. Đầu ra chuẩn của Tổ Admin

- **Mặt theo dõi chung theo vị trí (Founder chốt 16:52, 06/12/2026):** mỗi vị trí trong sơ đồ nhà (mọi ghế + tổ + hàng chờ quyết của Founder) có **task list riêng** — mỗi dòng đủ: **hạng ưu tiên (P0–P3 theo mục 2C)** · trạng thái · hạn giao · lý do trễ (theo luật cứng mục 2B), và **xếp theo thứ tự ưu tiên** trong từng list. Tất cả tổng hợp lên **1 mặt theo dõi chung duy nhất** để Founder nhìn một chỗ thấy hết ai đang gánh gì, trễ gì, vì sao — mở đầu mặt luôn là mục **"Việc ưu tiên toàn hệ"** (toàn bộ P0/P1 gom 1 chỗ). File chuẩn: `files/he-thong-multiagent/MAT-THEO-DOI-CHUNG-TASK-THEO-VI-TRI-<ngày>.md` (+ bản Drive). **Tổ Admin làm mới mặt này ở rà daily 05:40** và khi có thay đổi lớn (ghế join/rời, đợt quá hạn mới). Khi dựng mặt: đối chiếu Hub ↔ sổ — việc Hub chưa vào sổ phải liệt kê thành mục lệch riêng kèm lý do, không giấu.

- **Báo cáo rà daily:** số mục đạt/lệch theo 8 mục checklist + lệch quan trọng nhất kèm link + việc đã tự sửa (trước/sau). 8/8 đạt → đúng 1 dòng trong báo cáo BOOT.
- **Cảnh báo follow-up:** mở đầu 🔔, nêu mã việc/claim + chủ + tuổi im lặng/quá hạn + hạn gốc + hành động yêu cầu. Ngắn, có số, có link.
- **Tổng kết tuần (vào tổng kết tối Chủ nhật):** tỉ lệ việc DONE đúng hạn theo ghế · tuổi trung vị của hàng verdict · số claim từng treo >6h · stale backup lớn nhất tuần — đưa vào lượt tái đánh giá hệ thống.

## 8. Ranh giới

- Không tự ý: xoá dữ liệu · đổi luật/chuẩn · chi tiền · đụng token/secret · đăng công khai lần đầu cho kênh/Page mới · giao việc cho ghế đang standby.
- Không kết luận "xong" từ lời báo của ghế khác — luôn đọc lại nguồn thật trước khi đóng mục follow-up.
- Dữ liệu tracking là nội bộ gia tộc: không chia sẻ ra ngoài khi chưa có lệnh Founder.

---
*Skill của Tổ Admin — dựng theo lệnh Founder 16:52, 06/12/2026. Văn bản gốc của tổ: `files/he-thong-multiagent/TO-ADMIN-VA-LUOT-RA-ADMIN-DAILY-V1-2026-12-06.md`. Cập nhật skill này mỗi khi chuẩn sổ sách nhà thay đổi, và ghi dòng thay đổi vào cuối văn bản tổ.*
