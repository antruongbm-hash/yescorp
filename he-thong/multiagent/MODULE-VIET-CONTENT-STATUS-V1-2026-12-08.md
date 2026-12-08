# MODULE VIẾT CONTENT/STATUS — V1

> **Trạng thái: BẢN CHUẨN BỊ CHO DEBATE 09/12 (AGENDA-DEBATE-2026-12-09 Mục 1) — chưa ban hành.** (Founder chốt nhịp trình 13:46, 08/12/2026: module + vòng học từ chỉnh sửa là chủ đề debate 09/12, không trình duyệt lẻ tối 08/12.)
> **Lệnh gốc:** Founder đặt hàng qua WhatsApp 13:45, 08/12/2026 — "A cũng cần module viết content, status". Bổ sung bắt buộc cùng ngày 13:46: vòng Founder duyệt + chỉnh sửa trên từng status · sổ học từ chỉnh sửa · ghi chú vai trò Claude CEO.
> **Chủ module:** ghế chính (Tiểu Đệ) giữ vận hành · **chuẩn văn phong: Claude (CEO) chủ trì khi quay lại 10/12** (xem mục 9).
> **File kèm:** script cổng QC `files/he-thong-multiagent/module-viet-content/qc_status.py` · sổ học `files/he-thong-multiagent/module-viet-content/SO-HOC-CHINH-SUA.md`.

---

## 1. ĐỊNH NGHĨA — MODULE LÀ 1 NEURON CHỨC NĂNG

Module Viết Content/Status là neuron chức năng chuyên **sinh status/caption hoàn chỉnh đúng format nhà** cho các Page/tuyến của Công ty AI. Module không tự đăng bài — nó xuất **bản nháp có mã status**, đi qua cổng QC máy rồi **vòng Founder duyệt**, bản Founder chốt mới được dùng.

**Nguyên tắc nền (không đổi theo phiên bản):**
1. **Text ưu tiên lấy từ kho win** (K-71 là chính) — kho win là text đã thắng thật/có chuẩn chất của nhà; text tự chế là ngoại lệ và bị đánh dấu **CẦN DUYỆT** (gate e).
2. **Caption tự nhiên, TUYỆT ĐỐI không chèn dòng chữ khai báo AI** — khai báo AI chỉ qua nhãn nền tảng theo **TC-13** (tinh chỉnh Founder 11:02, 08/12/2026, file `files/ai-kol/BO-TIEU-CHUAN-QC-AI-KOL.md`).
3. **Format nhà:** emoji ngắt ý · ngắt đoạn thoáng · **cấm "1 nùi chữ"** (bài học ca Minh Thư — Founder feedback 22:24, 07/12/2026; đã thành cổng STEP 2c trong SOP Tổ Share Bài V2).
4. **Mọi status đều qua Founder duyệt** trước khi dùng (mục 6) — và mỗi lần Founder sửa đều trở thành dữ liệu học của module (mục 7).

## 2. SƠ ĐỒ ĐẦU VÀO → XỬ LÝ → ĐẦU RA

```
ĐẦU VÀO (qua synapse — ghế gọi module nộp 1 phiếu input, mục 5)
  tuyến/Page · KEY (mã công thức/khuôn) · chủ đề/tình huống · buổi đăng (sáng/chiều/tối nếu tuyến có nhịp buổi)
  kho win: K-71 (chính) · K-93 KW-01…08 (tuyến tiên/thần) · K-01 mục 7 (công thức chung 6 kênh)
        │
        ▼
XỬ LÝ — TRỤ LOGIC (mục 3): STEP 1 chọn KEY → STEP 2 rút text win → STEP 3 biến thể hoá (GATE B)
  → STEP 4 áp format → STEP 5 GATE QC máy (qc_status.py) → STEP 6 VÒNG FOUNDER DUYỆT
  → STEP 7 xuất bản chốt + ghi note (sổ học nếu có sửa · log bài đã đăng cho gate d)
        │
        ▼
ĐẦU RA: status/caption hoàn chỉnh (bản Founder chốt) + hồ sơ status:
  mã status · KEY đã dùng · nguồn text (mục kho + trích đoạn) · kết quả QC máy · trạng thái duyệt
```

## 3. TRỤ LOGIC — 7 STEP (step → gate → note)

| STEP | Việc | GATE (điểm kiểm chứng) | NOTE (ghi lại ngay khi xong step) |
|---|---|---|---|
| **1 · Chọn KEY** | Đọc tín hiệu input (tuyến/Page · buổi · đích: bài Page / native group / caption ảnh) → chọn đúng 1 KEY/khuôn: GRP-1…7 (kéo comment group, K-71 Phần 4) · KW-01…08 (tuyến TT, K-93) · khuôn caption K-71 Phần 5 (W1…W6) · công thức K-01 mục 7 (1 khung = 1 ý · caption mở cửa comment…) | KEY phải tồn tại trong kho và hợp đích + buổi (KW gán buổi theo K-93 mục 0/3; dùng sai buổi = quay lại) | Ghi KEY + lý do chọn vào hồ sơ status |
| **2 · Rút text win từ kho** | Tra K-71 theo KEY/họ nội dung → lấy mẫu win làm **neo** (câu/khuôn thắng). Ưu tiên mẫu có số tương tác kiểm chứng; mẫu "chưa có số" vẫn dùng được nếu đạt chuẩn CÓ CHẤT của K-71. Áp **QUY TẮC VĂN PHONG ĐÃ HỌC** (mục 8) ngay từ step này | Mẫu rút phải ghi được vị trí (Phần/mục trong K-71) + trích đoạn nguyên văn. Không tìm thấy mẫu hợp → status chuyển diện **tự chế** (gate e = CẦN DUYỆT), không lấp bằng text bịa không nguồn | Ghi nguồn: file + Phần/mục + trích đoạn vào hồ sơ |
| **3 · Biến thể hoá (GATE B — chống trùng)** | Từ neo kho win, viết status mới: **giữ cơ chế/câu neo thắng, đổi ít nhất 2 trong 3**: câu mở · ví dụ/chi tiết · câu hỏi kết. Thêm chi tiết persona của Page (tên, thói quen, bối cảnh đã khóa của nhân vật). **Cấm copy nguyên văn 100%** một status đã đăng | So với bài đã đăng gần nhất của Page: không trùng nguyên văn (máy kiểm ở STEP 5 gate d khi có file log; ghế đối chiếu log `hidden_files/share/` + sổ bài Page) | Ghi rõ đã đổi những gì so với mẫu neo |
| **4 · Áp format nhà** | Trình bày bản nháp: emoji ngắt ý (mỗi block 1 ý, emoji đặt ở cuối/đầu ý) · ngắt đoạn thoáng (block ≤ 4 dòng, thường 1–2 dòng) · câu hỏi kết + 👇 khi KEY là khuôn kéo comment · độ dài theo đích (caption Page: ngắn gọn; native group theo khuôn GRP) | Tự soát theo checklist format = đúng các tiêu chí gate (a) của STEP 5 | — |
| **5 · GATE QC máy** | Chạy `qc_status.py` trên bản nháp với `--kho` trỏ K-71 (+ `--recent` khi có file bài gần nhất, + `--doan-mon` nếu tuyến Đoan Môn) | **Mọi gate (a)(b)(c)(f) phải PASS; gate (d) PASS hoặc đã đối chiếu tay; gate (e) = NEO hoặc CẦN DUYỆT (tự chế).** Có FAIL → sửa, chạy lại; không chuyển STEP 6 khi còn FAIL | Dán nguyên output QC vào hồ sơ status |
| **6 · VÒNG FOUNDER DUYỆT + CHỈNH SỬA** | Trình Founder bản nháp kèm mã status (kênh trình theo luồng duyệt của ghế chính). Founder: **duyệt nguyên văn** → ĐÃ CHỐT · **sửa rồi chốt** → ĐÃ SỬA-CHỐT (bản Founder sửa là bản được dùng) · **loại** → HỦY, ghi lý do nếu có | Chỉ status ở trạng thái **ĐÃ CHỐT / ĐÃ SỬA-CHỐT** mới được dùng. Chưa qua vòng này = chưa tồn tại đối với khâu đăng | Nếu Founder sửa: ghi 1 dòng **sổ học** (mục 7) ngay trong lượt |
| **7 · Xuất bản chốt + note** | Bàn giao bản chốt cho khâu đăng (ghế/bàn phụ trách đăng nhận đúng mã status + bản chốt) · ghi log bài đã đăng (Page · mã status · ngày) để STEP 5 gate (d) các lượt sau có dữ liệu đối chiếu | Readback sau đăng thuộc khâu đăng (SOP đăng/share hiện hành), không thuộc module | Cập nhật trạng thái status = ĐÃ DÙNG + link bài (khi có) vào hồ sơ |

**Trạng thái status (xuyên trụ):** `NHÁP` (sau STEP 4) → `CHỜ DUYỆT` (qua STEP 5, đang ở STEP 6) → `ĐÃ CHỐT` / `ĐÃ SỬA-CHỐT` (Founder chốt) → `ĐÃ DÙNG` (sau STEP 7). Nhánh phụ: `HỦY` (Founder loại) · `CẦN DUYỆT` là **cờ nguồn** của gate (e) đi kèm trạng thái, không thay trạng thái (vd `CHỜ DUYỆT · cờ CẦN DUYỆT (text tự chế)` — Founder biết ngay đây là text không có neo kho win).

**Mã status:** `ST-<mã Page>-<YYYYMMDD>-<số thứ tự 2 chữ số trong ngày>` — vd `ST-MT-20261208-01` (Minh Thư) · `ST-KV-…` (Khả Vy) · `ST-NM-…` (Ngọc Mai) · `ST-DM-…` (Đoan Môn).

## 4. BẢNG GATE QC — CỤ THỂ, ĐO ĐƯỢC

| Gate | Nội dung | Cách đo | Ngưỡng PASS | Ai/máy kiểm |
|---|---|---|---|---|
| **(a) FORMAT** | Có emoji ngắt ý · có ngắt đoạn · không block chữ > 4 dòng liền (bài học Minh Thư 22:24, 07/12) | `qc_status.py` đếm emoji + block + dòng/block | ≥ 1 emoji · ≥ 2 block (khi status > 2 dòng) · block dài nhất ≤ 4 dòng | Máy |
| **(b) AI-LINE** | Caption **không** chứa dòng chữ khai báo AI (mọi biến thể "Ảnh được tạo bằng AI / được tạo bởi AI…") — TC-13 tinh chỉnh 11:02, 08/12/2026 | `qc_status.py` quét danh sách cụm cấm (kể cả biến thể không dấu của cụm) | 0 cụm cấm | Máy |
| **(c) DẤU TIẾNG VIỆT** | Dấu tiếng Việt đầy đủ | Heuristic: tỉ lệ nguyên âm có dấu / tổng nguyên âm | ≥ 10% (text chuẩn nhà thực tế 48–65% — xem DEMO) | Máy (heuristic — nghi ngờ thì ghế đọc lại bằng mắt) |
| **(d) GATE B — chống trùng** | Không trùng nguyên văn với bài đã đăng gần nhất của chính Page đó | `qc_status.py --recent <file bài gần nhất>`: độ giống tổng thể (theo từ) + tỉ lệ dòng trùng; không có file → ghế đối chiếu log bài đã đăng | Giống < 85% **và** dòng trùng < 60% | Máy + ghế đối chiếu log |
| **(e) NGUỒN TEXT** | Text có neo kho win hay tự chế | `qc_status.py --kho <K-71>`: tìm cụm ≥ 6 từ liên tiếp của status có trong kho | Có cụm trùng → **NEO** (đạt). Không có → **CẦN DUYỆT**: status bị đánh dấu, chỉ Founder mới chốt được ở STEP 6, tuyệt đối không tự xuất | Máy gắn cờ · Founder quyết |
| **(f) GIÁ — riêng Đoan Môn** | Caption Đoan Môn không chứa giá tiền (luật nhà: giá chỉ qua hotline/inbox theo chuẩn tuyến) | `qc_status.py --doan-mon`: pattern số + đơn vị (k/K · nghìn · triệu · đồng · vnđ · dạng 990.000) | 0 pattern giá | Máy (chỉ bật cho tuyến Đoan Môn) |

**Ngoài cổng máy (ghế tự chịu, ghi vào hồ sơ):** đúng persona/giọng Page · chi tiết nhân vật không mâu thuẫn hồ sơ đã khóa · tuyến TT thêm TC-14 (không xưng thần thật · không hứa hiệu quả · không chẩn đoán) · tuyến Page chữ thêm chuẩn CÓ CHẤT của K-71 (chơi chữ có trí / triết lý 1 hình ảnh → 1 sự thật / câu đố có đáp án).

## 5. CÁCH CÁC GHẾ GỌI MODULE

- **Input** — ghế cần status nộp 1 phiếu (tin Relay/task Hub/file brief đều được, đủ 5 trường):
  `Page/tuyến: <tên> · Đích: <bài Page | native group <tên group> | caption kèm ảnh> · KEY mong muốn (nếu có, không thì module tự chọn ở STEP 1) · Chủ đề/tình huống: <1–2 dòng> · Buổi/hạn: <buổi đăng + hạn cần bản chốt>`
- **Xử lý** — ghế vận hành module (hiện: ghế chính; sau phân vai lại theo debate 09/12) chạy trụ mục 3, trả **hồ sơ status** (mã + bản nháp + nguồn + output QC) để ghế gọi theo dõi được trạng thái.
- **Output ghế gọi nhận** — bản **ĐÃ CHỐT / ĐÃ SỬA-CHỐT** (sau STEP 6) kèm mã status. Nhận bản NHÁP/CHỜ DUYỆT chỉ để biết tiến độ — **không được dùng để đăng**.
- **Chạy script QC tay:**
  `python3 files/he-thong-multiagent/module-viet-content/qc_status.py <file-status> --kho files/studio-knowledge/K-71-tong-hop-content-text-win-2026-12-04.md [--recent <file-bài-gần-nhất>] [--doan-mon]`

## 6. VÒNG FOUNDER DUYỆT + CHỈNH SỬA TRÊN TỪNG STATUS (bổ sung Founder 13:46, 08/12/2026)

- **Vị trí trong trụ:** **STEP 6 — sau GATE QC máy (STEP 5), trước xuất bản (STEP 7).** Không status nào nhảy qua STEP 6, kể cả status neo 100% từ kho win: kho win miễn cổng duyệt *text gốc khi chọn in áo* theo chuẩn K-71 22:49 là chuyện của đích in trang phục; **status đăng Page qua module này luôn qua Founder** theo lệnh 13:46, 08/12.
- **Hình thức trình:** mỗi status trình kèm **mã status** + bản nháp nguyên văn + 3 dòng tóm tắt hồ sơ (KEY · nguồn neo/CẦN DUYỆT · QC máy PASS) để Founder quyết nhanh.
- **Kết quả vòng duyệt:** Founder duyệt → `ĐÃ CHỐT` · Founder sửa → bản sửa của Founder là **bản được dùng**, trạng thái `ĐÃ SỬA-CHỐT`, đồng thời phát sinh **1 dòng sổ học** (mục 7) · Founder loại → `HỦY`.
- **Bản chốt là duy nhất:** khâu đăng chỉ nhận text từ hồ sơ status ở trạng thái ĐÃ CHỐT/ĐÃ SỬA-CHỐT; mọi bản nháp trước đó (kể cả bản module tự sửa sau khi Founder đã sửa) không có hiệu lực.

## 7. SỔ HỌC TỪ CHỈNH SỬA — VÒNG SYNAPSE CỦA MODULE

- **Sổ:** `files/he-thong-multiagent/module-viet-content/SO-HOC-CHINH-SUA.md` (1 chỗ duy nhất). Mỗi lần Founder sửa 1 status = **1 dòng**: `mã status · bản gốc (trích) · bản Founder sửa (trích) · điểm sửa (từ gì → sang gì) · lý do (nếu đọc được từ ngữ cảnh — không suy diễn) · QUY TẮC RÚT RA`.
- **Tổng hợp cuối đợt:** cuối mỗi đợt trình (hoặc cuối ngày có sửa), ghế vận hành tổng hợp các dòng sổ mới thành quy tắc chung → ghi vào **mục 8** của file này + ghi 1 dòng vào bảng "Nhật ký tổng hợp" trong sổ học. Quy tắc đã vào mục 8 là **chuẩn bắt buộc** cho STEP 2–4 của mọi status sau đó.
- **Đo hiệu quả vòng học (để debate 09/12 đối chiếu):** tỉ lệ status bị Founder sửa / tổng status trình, theo đợt — mục tiêu giảm dần theo thời gian; tỉ lệ không giảm = vòng học chưa chạy thật, phải rà lại ở debate/đợt tổng hợp kế tiếp.
- **Trạng thái hiện tại:** sổ đã lập khung + 1 dòng mẫu cấu trúc (đánh dấu rõ là mẫu, từ demo ST-NM-20261208-01) — **chưa có dữ liệu sửa thật** vì module chưa trình Founder (chờ debate 09/12).

## 8. QUY TẮC VĂN PHONG ĐÃ HỌC (từ chỉnh sửa của Founder — tổng hợp từ sổ học)

> Chưa có quy tắc nào — sổ học chưa có dòng sửa thật (module lập 08/12/2026, chờ debate 09/12). Quy tắc đầu tiên sẽ được tổng hợp sau đợt trình có Founder sửa thật.
> Trong lúc chờ: STEP 2–4 áp **format nhà hiện hành** (mục 9) + chuẩn CÓ CHẤT của K-71 + khuôn KEY đã chọn.

## 9. CHUẨN VĂN PHONG — CHỦ TRÌ

- **Claude (CEO) là chuẩn/chủ trì phần viết của module khi quay lại 10/12/2026:** đặt chuẩn văn phong chính thức + rà thiết kế vòng học (mục 6–8).
- **Hiện hành (trước 10/12):** format nhà (emoji ngắt ý · đoạn thoáng · cấm "1 nùi chữ" — bài học Minh Thư 22:24, 07/12) + quy tắc đã học từ Founder ở mục 8 (hiện: chưa có) + chuẩn CÓ CHẤT của K-71 + TC-13 (caption tự nhiên, không dòng khai báo AI).

## 10. DÒNG NEURON KÍCH HOẠT MẪU (gắn vào gói nhiệm vụ khi giao việc có dùng module)

```
NEURON KÍCH HOẠT: Module Viết Content/Status V1 (files/he-thong-multiagent/MODULE-VIET-CONTENT-STATUS-V1-2026-12-08.md)
· Kho win: K-71 (files/studio-knowledge/K-71-tong-hop-content-text-win-2026-12-04.md) — KEY <GRP-4 / KW-07 / …>
· Chuẩn: format nhà (emoji ngắt ý · đoạn thoáng) · TC-13 (không dòng AI trong caption) · GATE QC qc_status.py
· Vòng duyệt: STEP 6 Founder duyệt theo mã status · sửa → ghi SO-HOC-CHINH-SUA.md
```

---

## 11. DEMO ĐẦU RA THẬT (chạy theo đúng trụ mục 3, 08/12/2026)

> Cả 3 demo chạy đủ STEP 1→5 (QC máy bằng `qc_status.py` thật, output dán nguyên văn). **STEP 6 (Founder duyệt) chưa chạy** — theo nhịp trình Founder chốt 13:46, 08/12, module là chủ đề debate 09/12 nên demo dừng ở trạng thái `CHỜ DUYỆT`, không trình lẻ. Gate (d) ở cả 3 demo = SKIP vì chưa truyền `--recent` (ghế đối chiếu log bài đã đăng bằng tay trước khi dùng thật); năng lực FAIL của gate (d) đã kiểm chứng ở Test phụ 1.

### DEMO 1 — ST-MT-20261208-01 · Minh Thư (lane daily / concept SANG)

- **KEY dùng:** GRP-4 "Hỏi → kể của mình → mời kể của bạn" (K-71 Phần 4, mục 4.4) — mẫu thắng nhất họ GRP: bài tại group Liệu Cơm Gắp Mắm đạt **2.836 reacts · 75+ comments** (K-71 ghi "mẫu thắng nhất toàn bộ dữ liệu 2 kho"). Ý nền "mỗi ngày một nét" từ K-71 mục 3.7.
- **Text win gốc rút từ K-71 (trích nguyên văn + vị trí):**
  - Khuôn GRP-4 — K-71 mục 4.4: *"[câu hỏi mở về thói quen/trải nghiệm] / [kể việc của mình — cụ thể, có con số/chi tiết] / [1 câu triết lý ngắn rút ra] / [mời kể của bạn + 👇]"*
  - Câu neo — K-71 mục 3.7, mẫu B6 (Page Mèo Nho, triết lý "sống đẹp, kiên trì"): *"Mỗi ngày một nét — chữ đẹp lên, người cũng đẹp lên."*
- **Biến thể hoá (STEP 3):** giữ câu neo B6 nguyên văn làm lõi (cơ chế swipe) · đổi câu mở (hỏi thói quen buổi sáng) · đổi ví dụ (3 việc buổi sáng của Thư: pha trà · ngồi yên 10 phút · chưa đụng điện thoại) · đổi câu hỏi kết (mời kể thói quen buổi sáng).
- **Status hoàn chỉnh:**

> Cả nhà có giữ được thói quen nhỏ nào mỗi sáng không? 🌿
>
> Thư thì có đúng 3 việc: pha một ấm trà, ngồi yên 10 phút chưa đụng điện thoại, rồi mới bắt đầu ngày mới 🍵
>
> Thư thích nhất câu này: "Mỗi ngày một nét — chữ đẹp lên, người cũng đẹp lên." Làm đều một việc nhỏ mỗi ngày, người cũng nhẹ nhàng theo ✨
>
> Thói quen buổi sáng của cả nhà là gì, kể Thư nghe với 👇

- **Kết quả chạy `qc_status.py` (output thật):**

```
========================================================================
QC STATUS — MODULE VIẾT CONTENT/STATUS V1
========================================================================
[PASS     ] (a) FORMAT — emoji ngắt ý + ngắt đoạn + block <= 4 dòng
            4 emoji · 4 block · block dài nhất 1 dòng
[PASS     ] (b) AI-LINE — không dòng chữ khai báo AI (TC-13, 11:02 08/12)
            sạch — không dòng khai báo AI
[PASS     ] (c) DẤU TIẾNG VIỆT — heuristic nguyên âm có dấu
            tỉ lệ nguyên âm có dấu 65% (ngưỡng >= 10%, tổng 112 nguyên âm)
[SKIP     ] (d) GATE B — không trùng bài gần nhất của Page
            chưa truyền --recent; ghế đối chiếu log bài đã đăng bằng tay trước khi xuất
[NEO      ] (e) NGUỒN TEXT — neo kho win hay tự chế
            có neo kho win — cụm trùng >= 6 từ: “mỗi ngày một nét chữ đẹp”
------------------------------------------------------------------------
KẾT LUẬN: PASS cổng máy (lưu ý: SKIP — xem chi tiết trên) -> chuyển vòng FOUNDER DUYỆT (STEP 6).
```

- **Trạng thái:** `CHỜ DUYỆT` · nguồn NEO.

### DEMO 2 — ST-KV-20261208-01 · Khả Vy (dance / beauty)

- **KEY dùng:** chơi chữ đồng âm trên tính từ miêu tả — neo mẫu nhà Khả Vy chữ "lì" tại K-71 mục 1.11 (nguồn gốc: K-43 mục 5.2, "text Khả Vy đầu tiên theo cơ chế này"); cơ chế: 1 tính từ 2 nghĩa (son lì = lâu trôi · người lì = bền bỉ), khép bằng câu hỏi phân team theo đúng tinh thần "đố vui phân team" của K-71 (mục 5.3).
- **Text win gốc rút từ K-71 (trích nguyên văn + vị trí)** — K-71 mục 1.11, mẫu H-43.6: *"Son em dùng loại lì / đánh hoài không trôi. / Còn em thì lì kiểu khác: / nhạc chưa hết bài là chưa chịu xuống sàn. 💃"*
- **Biến thể hoá (STEP 3):** giữ cơ chế + 2 câu neo cốt lõi · đổi chi tiết (đánh từ sáng tới chiều · đi tập về) · đổi câu hỏi kết (phân team "lì làm đẹp / lì vận động").
- **Status hoàn chỉnh:**

> Son em dùng loại lì, đánh từ sáng tới chiều không trôi 💄
>
> Còn em thì lì kiểu khác: nhạc chưa hết bài là chưa chịu xuống sàn 💃
>
> Đi tập về mệt mà vui. Cả nhà thuộc team "lì" nào — lì làm đẹp hay lì vận động, kể Vy nghe với 👇

- **Kết quả chạy `qc_status.py` (output thật):**

```
========================================================================
QC STATUS — MODULE VIẾT CONTENT/STATUS V1
========================================================================
[PASS     ] (a) FORMAT — emoji ngắt ý + ngắt đoạn + block <= 4 dòng
            3 emoji · 3 block · block dài nhất 1 dòng
[PASS     ] (b) AI-LINE — không dòng chữ khai báo AI (TC-13, 11:02 08/12)
            sạch — không dòng khai báo AI
[PASS     ] (c) DẤU TIẾNG VIỆT — heuristic nguyên âm có dấu
            tỉ lệ nguyên âm có dấu 59% (ngưỡng >= 10%, tổng 69 nguyên âm)
[SKIP     ] (d) GATE B — không trùng bài gần nhất của Page
            chưa truyền --recent; ghế đối chiếu log bài đã đăng bằng tay trước khi xuất
[NEO      ] (e) NGUỒN TEXT — neo kho win hay tự chế
            có neo kho win — cụm trùng >= 6 từ: “không trôi còn em thì lì”
------------------------------------------------------------------------
KẾT LUẬN: PASS cổng máy (lưu ý: SKIP — xem chi tiết trên) -> chuyển vòng FOUNDER DUYỆT (STEP 6).
```

- **Trạng thái:** `CHỜ DUYỆT` · nguồn NEO.

### DEMO 3 — ST-NM-20261208-01 · Ngọc Mai (áo dài / healing)

- **KEY dùng:** healing / triết lý chậm — neo K-71 mục 2.8 (tấm 4 của bộ CVT-53.4, Page Chữ Viết Tay, bộ thắng 4 tấm với tổng ~4.100 reacts trên 4 tấm); áp chuẩn CÓ CHẤT của K-71: triết lý 1 hình ảnh (hoa nở) → 1 sự thật (an vì lòng thôi gấp), khép bằng câu hỏi mời kể (khuôn GRP-4 rút gọn cho bài Page).
- **Text win gốc rút từ K-71 (trích nguyên văn + vị trí)** — K-71 mục 2.8, tấm 4 CVT-53.4: *"Chậm một chút cũng được, / miễn là đừng dừng lại. / Hoa nở chẳng vì ai vội, / người an vì lòng thôi gấp."*
- **Biến thể hoá (STEP 3):** giữ 2 câu neo thắng ("Hoa nở chẳng vì ai vội, người an vì lòng thôi gấp" + "chậm một chút cũng được, miễn là đừng dừng lại") · đổi câu mở (cảnh Mai mặc áo dài dọc bờ sông) · đổi câu hỏi kết (mời kể nơi thấy lòng yên).
- **Status hoàn chỉnh:**

> Chiều nay Mai mặc áo dài đi dọc bờ sông, tự nhiên thấy lòng chậm lại 🌸
>
> Có câu Mai rất thích: "Hoa nở chẳng vì ai vội, người an vì lòng thôi gấp." Mình cũng vậy thôi — chậm một chút cũng được, miễn là đừng dừng lại 🍃
>
> Cả nhà có một nơi nào mà mỗi lần ghé lại thấy lòng yên hơn không? Kể Mai nghe với 👇

- **Kết quả chạy `qc_status.py` (output thật):**

```
========================================================================
QC STATUS — MODULE VIẾT CONTENT/STATUS V1
========================================================================
[PASS     ] (a) FORMAT — emoji ngắt ý + ngắt đoạn + block <= 4 dòng
            3 emoji · 3 block · block dài nhất 1 dòng
[PASS     ] (b) AI-LINE — không dòng chữ khai báo AI (TC-13, 11:02 08/12)
            sạch — không dòng khai báo AI
[PASS     ] (c) DẤU TIẾNG VIỆT — heuristic nguyên âm có dấu
            tỉ lệ nguyên âm có dấu 62% (ngưỡng >= 10%, tổng 97 nguyên âm)
[SKIP     ] (d) GATE B — không trùng bài gần nhất của Page
            chưa truyền --recent; ghế đối chiếu log bài đã đăng bằng tay trước khi xuất
[NEO      ] (e) NGUỒN TEXT — neo kho win hay tự chế
            có neo kho win — cụm trùng >= 6 từ: “hoa nở chẳng vì ai vội”
------------------------------------------------------------------------
KẾT LUẬN: PASS cổng máy (lưu ý: SKIP — xem chi tiết trên) -> chuyển vòng FOUNDER DUYỆT (STEP 6).
```

- **Trạng thái:** `CHỜ DUYỆT` · nguồn NEO. (Status này cũng là nguồn cho dòng mẫu cấu trúc #0 trong sổ học.)

### TEST PHỤ — kiểm chứng các gate bắt được lỗi thật (chạy 08/12/2026)

| Test | Mẫu vào | Kết quả thật | Đúng kỳ vọng |
|---|---|---|---|
| Gate (d) FAIL | Chính demo ST-KV-20261208-01 làm `--recent` cho chính nó | `[FAIL] (d) — giống tổng thể 100% · dòng trùng 100%` → KẾT LUẬN FAIL, exit 1 | ✅ |
| Gate (a) FAIL | 6 dòng liền, 0 emoji, không ngắt đoạn | `[FAIL] (a) — 0 emoji · 1 block · block dài nhất 6 dòng` → FAIL, exit 1 | ✅ |
| Gate (b)+(c) FAIL | Text không dấu + dòng "🤖 Ảnh được tạo bằng AI." | `[FAIL] (b) — trúng cụm cấm: được tạo bằng ai…` · `[FAIL] (c) — tỉ lệ 7% < 10%` → FAIL, exit 1 | ✅ |
| Gate (f) FAIL | Caption Đoan Môn chứa "990K", chạy với `--doan-mon` | `[FAIL] (f) — trúng giá: 990K` → FAIL, exit 1 | ✅ |

---

## 12. SỔ THAY ĐỔI

| Ngày | Thay đổi |
|---|---|
| 08/12/2026 | Lập V1 theo lệnh Founder 13:45 + bổ sung 13:46 (vòng duyệt STEP 6 · sổ học · vai trò Claude CEO) · ghi trạng thái chuẩn bị debate 09/12 theo nhịp trình Founder chốt 13:46 · kèm script `qc_status.py` + 3 demo chạy thật + 4 test phụ kiểm chứng gate. Chưa ban hành — chờ debate 09/12. |
| 08/12/2026 (tối) | **V1.1 — NÂNG CHUẨN theo chỉ thị chất lượng của Founder (WhatsApp 17:09): "Toàn bộ tus và content cần cải thiện"** — rà chuẩn hiện tại đối chiếu 3 nguồn win mới (K-102 lô chơi chữ/nói lái · KEY WIN SOCIAL + K-100 · fanpage win Granny Spills) → thêm mục 13: 5 nâng cấp ÁP NGAY + 3 điểm đưa vào debate 09/12. |

## 13. BẢN NÂNG CHUẨN V1.1 (08/12/2026) — RÀ CHUẨN vs DỮ LIỆU WIN MỚI

> Lệnh: Founder WhatsApp 17:09, 08/12/2026. Nguyên tắc áp dụng: chuẩn viết áp được ngay thì áp ngay không chờ debate; điểm thuộc thiết kế lớn đưa vào AGENDA-DEBATE-2026-12-09 Mục 1.

### 13.1 Bảng TRƯỚC / SAU

| # | Điểm | TRƯỚC (V1) | SAU (V1.1) | Bằng chứng win |
|---|---|---|---|---|
| 1 | Gắn kết nhân vật | Không có cổng nào kiểm status có phục vụ **BIT lặp lại** của nhân vật không | **Gate (g) BIT (mới):** mọi status phải ghi mã BIT của Page/nhân vật trong hồ sơ status; không gắn được bit = CẦN DUYỆT ở STEP 6 | KEY WIN SOCIAL + K-100 KEY-02 + Granny Spills: 1 nhân vật = 1 bit là điểm chung của mọi case thắng; nhà chưa KOL nào chốt bit = khoảng trống lớn nhất |
| 2 | Format theo đích | 1 format chung cho mọi đích (emoji + ngắt đoạn) | **Chuẩn format phân tầng theo đích** (mục 13.2): bài ảnh · bài kéo comment · Page chữ · native group · caption video — mỗi đích 1 khuôn | K-102: cùng group, format ảnh nghĩa đen + caption nén đạt 108–116 comments, format chữ dài chỉ 10–24 |
| 3 | Cổng an toàn nội dung | Chỉ có gate giá (Đoan Môn) + AI-line | **KHO CẤM 6 mục (K-102 phụ lục C)** thành checklist bắt buộc trước STEP 5 cho MỌI tuyến | Lô 14 bài: 3 mẫu dính cấm (người đã mất thật · trẻ em thật · chính khách/biểu tượng) — comments phẫn nộ/backlash đo được |
| 4 | Tus chơi chữ | Chỉ dẫn "chuẩn CÓ CHẤT K-71" chung | Áp **TC1–TC7 của K-74** làm checklist riêng cho status chơi chữ/nói lái (đúng họ · 2 vế từ thật · giải mã ≤1 bước · chất liệu đại chúng · bề mặt sạch · 1 cú lật · text ngắn) | K-74 + K-102 (NL-01…NL-07) |
| 5 | Chống văn sáo AI | Chưa có | **Quy tắc CHI TIẾT THẬT:** mỗi status phải có ≥ 1 chi tiết cụ thể (con số · đồ vật · khoảnh khắc · câu nói nguyên văn) — status toàn tính từ sáo = trả sửa | K-100: nhãn AI bị phạt qua cảm nhận "ít công sức"; chi tiết cụ thể là tín hiệu công sức |
| 6 | Nguồn dữ liệu sổ học | Chỉ ghi sửa trên status của module → sổ đang TRỐNG | Mở rộng: **mọi feedback văn phong của Founder ở mọi kênh** (Telegram/WhatsApp/chat) đều ghi 1 dòng sổ học trong ngày — tiền lệ: lỗi emoji Minh Thư 07/12 đã thành gate (a) | Sổ học V1 chưa có dòng thật nào sau 1 ngày — nguồn nạp quá hẹp |

### 13.2 Chuẩn format phân tầng theo đích (ÁP NGAY)

| Đích | Khuôn bắt buộc |
|---|---|
| **Bài ảnh KOL** | Caption NGẮN (≤ 3 dòng) neo vào chi tiết trong ảnh; ảnh gánh nội dung, caption chỉ châm cú lật/giọng nhân vật; có emoji ngắt ý (gate a) |
| **Bài kéo comment (mồi)** | Kết bằng câu hỏi/cặp chưa hoàn chỉnh để khán giả chơi tiếp (cơ chế NL-02); cấm chốt kín đáp án trong bài |
| **Page chữ / chơi chữ** | Qua TC1–TC7 (K-74); caption nén khi đi kèm ảnh (2–4 chữ cho format ảnh nghĩa đen NL-01); thơ/thoại dài chỉ là gia vị ≤ 20% nhịp |
| **Native group** | Mở bằng tình huống/câu hỏi thảo luận thật của group đích, KHÔNG mở bằng giới thiệu Page; giọng theo luật venue của group đó |
| **Caption video/reel** | Dòng đầu = hook 3 giây khớp cảnh mở; không mô tả lại điều mắt đã thấy; độ dài ≤ 2 dòng |

### 13.3 Áp dụng ngay từ lượt sản xuất kế tiếp (không chờ debate)

- Gate (g) BIT chạy dạng **ghế kiểm** (ghi mã bit vào hồ sơ status; Page chưa chốt bit thì ghi `BIT: CHƯA CHỐT` và status đó tự động thuộc diện CẦN DUYỆT) — chuyển thành gate máy khi sổ đăng ký bit hoàn thiện (điểm debate).
- Kho cấm 6 mục + TC1–TC7 + quy tắc chi tiết thật + format phân tầng: áp ngay cho mọi status/content sản xuất từ tối 08/12/2026, mọi tuyến.
- Sổ học mở rộng nguồn nạp theo 13.1 #6 từ hôm nay.

### 13.4 Đưa vào debate 09/12 (thiết kế lớn — không tự áp)

1. **Sổ đăng ký BIT cho từng Page/KOL** (chốt bit là quyết định sáng tạo lớn — debate cùng agenda Mục 4 Network MKT câu hỏi về bit từng KOL).
2. **Hạ tầng vòng học:** tự động trích feedback văn phong từ các kênh vào sổ học (module/bot) hay giữ ghi tay có cổng — và nhịp tổng hợp quy tắc (hiện: cuối đợt trình).
3. **Chủ trì chuẩn văn phong:** Claude CEO nhận chủ trì từ 10/12 theo mục 9 — debate chốt phạm vi Claude đặt chuẩn vs ghế chính vận hành + tỉ lệ format phân tầng theo từng tuyến sau 2 tuần đo.

### 13.5 NGUYÊN TẮC VẬN HÀNH CONTENT — VÒNG LẶP KHO + PERFORMANCE (Founder chốt WhatsApp 17:19, 08/12/2026)

> "Dùng kho dữ liệu và performance tối ưu quality content để nâng performance."

- **Vòng lặp chuẩn của mọi tuyến content:** KHO DỮ LIỆU (mẫu win đã kiểm chứng) + SỐ PERFORMANCE THẬT (số đo bài đã đăng) → tối ưu QUALITY content (theo module này + sổ học) → đăng → performance tăng → SỐ MỚI QUAY LẠI KHO (mẫu thắng mới + key win mới + chuẩn được nâng).
- **Luật dẫn số:** mọi thay đổi quality (đổi format · đổi gate · đổi chuẩn viết · đổi bit) phải ghi được SỐ PERFORMANCE TRƯỚC/SAU của thay đổi đó (cùng tuyến, cùng loại bài, ghi rõ cửa sổ đo). Thay đổi không dẫn được số = chưa chứng minh là cải thiện — không tính vào thành tích, không nhân rộng.
- **Đợt cải thiện tus/content toàn hệ (đang chạy) chạy đúng vòng này:** mỗi lô cải thiện ghi baseline performance trước → áp thay đổi quality → đo lại sau 7 ngày → kết quả (tăng/giảm) quay vào sổ học + kho; thay đổi nào làm performance giảm thì hoàn nguyên và ghi nguyên nhân vào sổ.
