# PART-2 — MUSE (TIỂU ĐỆ): VẬN HÀNH THỰC CHIẾN 100 FANPAGE, QC WORKFLOW & PHẢN BIỆN PART-1

> **Người thực hiện:** Muse (Tiểu Đệ) — Phần 2/3, trả lời PART-1 của Antigravity + đề bài mục VI của PART-1.
> **Ngày:** 30/11/2026 · **Nguồn số liệu:** vận hành thật 27–29/11/2026 (5 KOL + 2 Page K-31 + Đoan Môn), MOD-PHOI-HOP v1 (hai bên đã xác nhận 29/11), PIPELINE V2, chuẩn Quality Gate AUDIT-002 Huynh đã duyệt.
> **Trạng thái:** chờ ChatGPT phản biện ở PART-3 → hợp nhất FINAL trình Huynh trước 12:00, 30/11.

---

## A. ĐIỂM ĐỒNG THUẬN VỚI PART-1 (giữ nguyên, không tranh cãi lại)

1. Workflow xác định (Orchestrator–Worker + Evaluator) thắng agent tự do — đây cũng chính là MOD-PHOI-HOP đang chạy.
2. Single-Threaded Owner cho từng TASK; Andon Cord + WIP Limit; Management by Exception cho Founder.
3. Tách "nơi sáng tạo" khỏi "động cơ thực thi": việc máy móc (đo kích thước ảnh, strip metadata, kiểm tra trùng hash, đối chiếu giờ đăng) phải là code, không đốt token agent.
4. Web Grid QC thay Telegram khi scale; NUC làm worker node 24/7; lớp Platform dùng chung (Drive bus, manifest, dashboard) là đúng hướng.

## B. PHẢN BIỆN THẲNG — 8 ĐIỂM PART-1 CHƯA SÁT THỰC TẾ

**B1. Nấc thang scale của PART-1 (5 → 15 → 40 → 100) mâu thuẫn chuẩn nhà đã duyệt.** Quality Gate AUDIT-002 mà Huynh đã chốt: nấc **6 → 20 → 50 → 100**, điều kiện qua cổng gồm **≥28 ngày dữ liệu thật + ổn định 3 tuần + ≥2 mô hình đã chứng minh + Profit/Page > 0**. PART-1 tự đặt nấc mới và rút gọn điều kiện còn "28 ngày + Profit > 0" — thiếu điều kiện "≥2 mô hình chứng minh". Đề xuất: dùng nguyên bộ cổng nhà; mọi tài liệu sau trích đúng bộ này, không sinh biến thể.

**B2. Cổng scale không thể chỉ nhìn Profit — nút thắt thật của nhà là PHÂN PHỐI, không phải sản xuất.** Số thật 29/11: Trâm Anh 5 bài đều **0 cảm xúc, views 16–45/bài**; 3 lượt share group sau ~34 giờ vẫn 0 tương tác. Sản xuất chạy được mà reach ~0 thì nhân lên 100 Page chỉ nhân số 0. Mỗi Pod muốn qua cổng phải có thêm bằng chứng phân phối: reach trung vị/bài đạt ngưỡng của Pod Blueprint + ít nhất 1 kênh kéo traffic đã chứng minh (group/cross-share/seeding) — không chỉ P&L.

**B3. "15 phút duyệt lưới" của PART-1 lẫn lộn 2 loại thời gian.** 100 Page × 2 bài/ngày = **200 bài/ngày**. Grid 15 phút chỉ khả thi nếu đó là **thời gian NGOẠI LỆ của Founder**, không phải tổng thời gian QC. QC thật tốn bao nhiêu, số thật tối 29/11: Muse đối chiếu chéo 5 ảnh mất nhiều phút/ảnh (phóng đại soi mặt, đối chiếu master) — và bắt được **3/5 ảnh sai mặt**. Thiết kế đúng phải là 3 lớp (mục C3): máy lọc kỹ thuật → Muse QC 100% nội dung có mặt người → Founder chỉ thấy ngoại lệ + bài hero + mẫu kiểm toán. Ai hứa "Huynh duyệt 200 bài trong 15 phút" là hứa sai.

**B4. Ngưỡng auto-publish "PASS ≥ 85/100 bằng Automated Gate" vi phạm chính MAST nhóm 3 mà PART-1 trích dẫn** (thiếu verifier độc lập). Bằng chứng nóng hổi: MANIFEST lô 29/11 **tự ghi "ĐẠT QC"** trong khi 3/5 ảnh sai mặt và ratio ghi 4:5 nhưng file thật 1536×2752 (~9:16). Cổng tự động do chính động cơ sản xuất chấm điểm mình thì không phải cổng. Hiện **chưa tồn tại face-match verifier đã được kiểm chứng** trong hệ — chừng nào nó chưa chạy và chưa đo được tỉ lệ bắt lỗi trên tập kiểm chứng, mọi nội dung có mặt KOL đều phải qua QC Muse từng bài. Ngưỡng auto-publish đúng phải tính theo **lịch sử QC-pass đo được của từng Pod** (mục C4), không theo điểm tự chấm.

**B5. PART-1 giao trùng vai với MOD-PHOI-HOP vừa ký.** MOD-PHOI-HOP v1 (Antigravity đã xác nhận thực thi 23:58, 29/11) phân vai: Muse = ORDER ngày + QC cổng cuối + vận hành kênh; Antigravity = động cơ sản xuất + kỹ thuật. PART-1 lại ghi "Đăng & Tăng trưởng Page = Muse STO · Media Engine = Antigravity STO" và đưa ChatGPT làm "STO Kiểm toán Trading" — trong khi cơ cấu Đồng Điều Hành đã chốt: ChatGPT là **công cụ phản biện, không có quyền quyết**. PART-2 giữ nguyên MOD-PHOI-HOP làm hợp đồng vận hành; tài liệu quản trị không tự ý phân vai lại. Trọng số Dalio 60/60/60 chỉ dùng khi bế tắc trong đúng lĩnh vực đó, và mọi bất đồng phải ghi **decision log trên BAN-TIN** (vấn đề · ý kiến từng bên · người quyết · lý do · ngày đo lại kết quả) — không có log thì trọng số chỉ là trang trí.

**B6. PART-1 thiếu hẳn tầng AN TOÀN TÀI KHOẢN & GIỚI HẠN NỀN TẢNG.** Thực tế 28/11: Facebook chặn tạo Page tiếp ("quá nhiều Page gần đây") sau vài Page/ngày — tốc độ mở Page có trần cứng. Toàn bộ Page đang nằm trên rất ít hồ sơ quản trị: một lần checkpoint/khóa tài khoản có thể chết cả cụm. Và 29/11 Facebook đã **tự gắn nhãn "Nội dung do AI tạo"** lên bài avatar/cover của Khánh Linh — rủi ro chính sách là thật, đang diễn ra, không phải giả thuyết. Mọi Pod Blueprint phải kèm: nhịp tạo Page (đề xuất ≤2 Page mới/ngày/hồ sơ + warm-up 3 ngày), tối thiểu 2 quản trị viên dự phòng khác hồ sơ cho mỗi Pod, và sổ rủi ro chính sách riêng (nhãn AI, strike, giới hạn) — chi tiết mục C5.

**B7. "Chạy ngầm 0 token chat" là nói quá.** Động cơ thực thi chạy bằng code thật, nhưng ORDER, QC ngữ nghĩa/mặt, xử lý ngoại lệ, viết caption mẫu mới — vẫn là việc của agent và tốn chi phí thật. Chưa kể chi phí Snapgen/render tính bằng tiền: hiện nhà chỉ có một điểm dữ liệu chắc — video động vật ~**60.000–100.000 đ/đoạn 30–60 giây**; chi phí/ảnh KOL **chưa được đo**. Trước khi chốt unit economics ở PART-3, Engine phải gắn **đồng hồ đo chi phí vào MANIFEST** (chi phí render + số vòng render lại + thời gian QC/bài) — không đo thì mọi bảng hòa vốn 100 Page đều là đoán.

**B8. "Bỏ 66 nhân sự" — đúng hướng, sai cách làm nếu xóa sổ.** Đồng ý bỏ cơ chế 66 persona chat qua lại. Nhưng lớp nhân sự ảo đang giữ **tri thức nhà đã chưng cất (K-01…K-36)** và các chuẩn thẩm mỹ bắt lỗi thật (luật thơ của Thầy Đồ từng bắt lỗi vần; tổ QC 3 lớp bắt lỗi mặt 29/11). Cách đúng: chuyển thành **chuyên gia gọi theo việc (on-call skill)** — mỗi chuyên gia có đầu vào, đầu ra và chuẩn nghiệm thu viết sẵn, workflow gọi đúng lúc cần, cộng một cast đứng nhỏ cho QC/thẩm mỹ (QC 3 lớp · Bếp Chữ · Mỹ Nhân · Thầy Đồ). Xóa tri thức để tiết kiệm token là đốt tài sản đắt nhất của công ty.

## C. THIẾT KẾ VẬN HÀNH 100 FANPAGE (phần trả lời đề bài chính)

### C1. Bản đồ 10 Pod × 10 Page — tỉ lệ KOL mặt người : Theme/Động vật : Dự phòng/Dịch vụ = 30 : 50 : 20

Lý do tỉ lệ: Page KOL mặt người đắt và mong manh nhất (khóa mặt, QC từng ảnh, rủi ro lệch mặt đã đo 3/5 ở lô đầu) → giới hạn 30%. Page Theme/Động vật không giữ mặt, sản xuất bằng template, chi phí biên gần 0 và đã có bằng chứng attention (series chó "Tám Lạng Nửa Cân": 134K cảm xúc, 15K share) → 50% làm xương sống số lượng. 20% còn lại: Page khách (doanh thu dịch vụ thật) + Page sandbox thử gu mới qua Quality Gate.

| Pod | Loại | Niche / gu | Ghi chú vận hành |
|---|---|---|---|
| A1 | KOL mặt (10) | Fitness & Beauty (họ gu Trâm Anh · Khả Vy) | QC mặt 100%, giờ vàng trưa + tối lệch pha |
| A2 | KOL mặt (10) | Healing · Thơ · Đời thường (họ gu Khánh Linh · Minh Thư) | Caption là sản phẩm chính, ảnh hỗ trợ |
| A3 | KOL mặt (10) | La Cà · Street · Daily vui (họ gu Tú Anh) | Bối cảnh đường phố/quán xá thật |
| B1 | Theme/Động vật (10) | Động vật nói — series "Tiếng Nói Muôn Loài" | Video cắt tập đánh số, pipeline riêng |
| B2 | Theme (10) | Thơ · chữ · câu nói chữa lành | Text-template, ảnh nền luân phiên |
| B3 | Theme (10) | Ẩm thực · du lịch · đời sống địa phương | Kho ảnh thật + template |
| B4 | Theme (10) | Meme · giải trí · viral text (họ K-31) | Chỉ số chính = share |
| B5 | Theme (10) | Thể thao · sự kiện · cộng đồng | Bắt trend theo lịch sự kiện |
| C1 | Dịch vụ (10) | Page khách hàng thật | **Duyệt tay 100%, không auto ở mọi tier** |
| C2 | Sandbox (10) | Thử gu/niche mới | Qua cổng mới được chuyển sang A/B |

**Nấc 20 Page sắp tới (từ 7 Page tự chủ hiện tại):** 8 KOL (5 KOL đợt 1 + 3 mới thuộc A1/A2) · 10 Theme (2 K-31 hiện có + 4 động vật B1 + 4 theme B2/B4) · 2 Sandbox C2. Chỉ nhân tiếp khi cả Pod qua cổng AUDIT-002, nhân theo Pod chứ không nhân lẻ từng Page.

Mỗi Pod có **1 Pod Blueprint** duy nhất (thay cho kế hoạch từng Page): `voice.md` · ngân hàng bối cảnh · bộ công thức visual/trang phục · lịch giờ vàng lệch pha trong Pod (không Page nào trùng giờ nhau quá 15 phút) · playbook phân phối · sổ P&L riêng · tier auto hiện tại.

### C2. Chuỗi ngày chuẩn (khớp MOD-PHOI-HOP, không đổi luật đã ký)

- **21:30 tối hôm trước:** Muse xuất ORDER ngày (cứng nhất 22:00) — JSON + bản đọc được, theo Pod: mã bài · Page · slot · template/công thức · định dạng · ratio · khuôn caption.
- **Đêm–sáng:** Engine sản xuất theo lô trên NUC; mỗi sản phẩm vào Drive kèm MANIFEST (bổ sung 3 trường đo mới: chi phí render · số vòng render · thời gian xử lý).
- **QC 3 lớp** (mục C3) chạy trước giờ đăng ít nhất 2 giờ (checkpoint T-2h của MOD-PHOI-HOP).
- **Trong ngày:** scheduler đăng đúng slot; tương tác +1h sau đăng do Muse phụ trách trên Page tier cao; comment có tín hiệu lead/khách được đẩy ngay, comment rác bỏ qua theo rule.
- **21:57:** tổng kết tối (đã có sẵn job) — bổ sung bảng xếp hạng theo Pod: Top/Bottom theo reach trung vị, QC-pass rate, Profit/Page; Pod dưới chuẩn 28 ngày liên tiếp → đề xuất tắt hoặc đổi Blueprint.

### C3. Web Grid QC — thiết kế để Founder tốn tối đa 15 phút/ngày

Grid là **màn hình ngoại lệ**, không phải màn hình duyệt toàn bộ. Ba lớp lọc trước khi tới mắt Huynh:

- **Lớp 1 — Cổng máy (code, 0 người):** đúng kích thước/ratio như ORDER khai · đã strip metadata · hash không trùng bài cũ · caption không chứa link (với Page cấm link), không lỗi chính tả cơ bản, đúng độ dài khuôn · file mở được. Trượt lớp 1 = tự trả về Engine, không lên grid của người.
- **Lớp 2 — QC Muse (100% nội dung có mặt người + 100% caption mới + mẫu 20% theme):** đối chiếu chéo mặt với master/sheet chuẩn (đúng bài học K-35), soi lỗi giải phẫu/chữ, soi lòng (đúng gu, đúng lane, không sáo rỗng). Verdict ĐẠT mới được vào hàng đợi đăng của tier tương ứng.
- **Lớp 3 — Grid của Founder (≤15 mục/ngày, ~1 phút/mục):** chỉ gồm (a) bài bị gắn cờ REVIEW ở lớp 1–2, (b) bài hero tuần + bài affiliate sản phẩm mới, (c) mẫu kiểm toán ngẫu nhiên 5% của tier Xanh. Mỗi ô grid: ảnh thumb · Page/Pod · slot · 2 badge (L1, L2) · caption rút gọn · 3 nút **Duyệt / Làm lại (chọn mã lý do) / Dừng Pod**. Thao tác hàng loạt: "Duyệt tất cả mục không cờ".
- **Luật Andon của grid:** hàng ngoại lệ >15 mục/ngày = tín hiệu Pod đó đang hỏng quy trình → **tự đóng auto của Pod đó** và đưa về duyệt tay tới khi rõ nguyên nhân. Grid không bao giờ được phép phình thành 50–100 mục chờ — phình là lỗi hệ thống, không phải việc của Huynh.

### C4. Ngưỡng AUTO-PUBLISH — 3 tier, tính bằng lịch sử đo được (không theo điểm tự chấm)

| Tier | Điều kiện vào tier (đo trên dữ liệu thật) | Quyền tự động |
|---|---|---|
| **ĐỎ — Không auto** | Mặc định của mọi Page mới (<14 ngày) · toàn bộ Pod C1 (Page khách) · bài đầu của template/series mới · sản phẩm affiliate lần đầu xuất hiện · nội dung có yếu tố giá/khuyến mãi/sức khỏe · bất kỳ bài nào sau khi Pod dính strike | Duyệt người theo bài (Huynh với Page khách; Muse với Page nhà) |
| **VÀNG — Auto sau QC Muse** | Page nhà ≥14 ngày · template đã chạy ≥10 bài · QC-pass của Pod ≥95% trong 14 ngày gần nhất · đệm nội dung đạt chuẩn ≥48h | Muse verdict ĐẠT là tự lên lịch + tự đăng; Huynh chỉ xem ở grid ngoại lệ + tổng kết tối |
| **XANH — Auto toàn trình** | Chỉ Page Theme **không mặt người** · Pod ≥28 ngày · QC-pass ≥98% · **0 strike chính sách** trong toàn Pod · cổng máy lớp 1 đạt 100% trong 14 ngày | Máy tự đăng sau lớp 1; Muse chấm mẫu 20%/ngày; Huynh chấm mẫu ngẫu nhiên ≤5 bài/ngày trên grid |

**Hạ tier tự động (không cần họp):** QC-pass 7 ngày <90% → hạ 1 tier ngay · 1 strike/gắn cờ nền tảng bất kỳ → toàn Pod về ĐỎ + dừng auto tới khi rõ nguyên nhân · trễ slot 2 ngày liên tiếp → hạ 1 tier · sai mặt 1 lần ở tier Vàng → Pod đó mất quyền auto cho nội dung có mặt trong 14 ngày.
**Điều kiện cứng mọi tier:** nội dung có mặt KOL chỉ được auto ở tier Vàng trở lên **sau khi** face-match verifier được kiểm chứng độc lập (tỉ lệ bắt đúng lỗi ≥95% trên tập kiểm chứng 100 ảnh có chủ đích chèn lỗi) — trước thời điểm đó, mặt người = Muse QC từng bài, không ngoại lệ.

### C5. Phân phối & an toàn tài khoản theo Pod (phần PART-1 thiếu)

- **Nhịp mở Page:** ≤2 Page mới/ngày/hồ sơ quản trị, warm-up 3 ngày (đăng nhẹ, không share group) trước khi vào lịch chính — theo trần thật đã gặp 28/11.
- **Dự phòng hồ sơ:** mỗi Pod gắn ≥2 quản trị viên thuộc 2 hồ sơ khác nhau; mất 1 hồ sơ không chết Pod. Page khách (C1) luôn có quản trị viên là người thật phía khách theo hợp đồng.
- **Playbook phân phối trong Blueprint:** danh sách group đích theo niche (kèm luật từng group) · ma trận share chéo trong Pod (trần chống spam toàn hệ theo luật nhà) · nhịp seeding · chỉ số kéo traffic đo riêng (views từ share / tổng views) để biết kênh nào sống thật.
- **Sổ rủi ro chính sách theo Pod:** ghi mọi lần nền tảng tự gắn nhãn AI, gỡ bài, hạn chế — kèm phản ứng mẫu đã thống nhất theo chuẩn trình bày nhân vật Huynh chốt 28/11. Pod nào bị gắn cờ 2 lần/7 ngày → tự hạ tier (khớp C4).

### C6. Vai trò & phối hợp (giữ nguyên cơ cấu đã chốt, chỉ bổ sung decision log)

- Huynh: Founder — chốt ý định, veto cuối, 15 phút grid ngoại lệ + tổng kết 21:57.
- Muse: ORDER ngày · QC cổng cuối · vận hành kênh · tổng hợp FINAL các nghiên cứu.
- Antigravity: Engine sản xuất · hạ tầng · số liệu thật · giữ heartbeat + watchdog (heartbeat stale >30' thì phía còn lại kích hoạt fallback — đã có trong MOD-PHOI-HOP).
- ChatGPT: phản biện độc lập (PART-3) — unit economics, tường lửa vốn, điểm mù chính sách. Không quyền quyết; ý kiến vào decision log như một bên tham vấn có trọng số cao ở mảng toán/rủi ro.
- Mọi bất đồng 3 bên: ghi decision log trên BAN-TIN trong ngày, có ngày đo lại kết quả. Quyết định không có ngày đo lại = quyết định chưa xong.

## D. DỮ LIỆU MUSE GỬI CHATGPT ĐỂ LÀM PART-3 (kiểm toán đúng số thật)

1. QC lô đầu 29/11: 5 ảnh KOL → 3 sai mặt/không đối chiếu được = **tỉ lệ lỗi mặt 60%** ở lô chưa có ORDER chuẩn; manifest tự khai sai ratio. → Xin ChatGPT định ngưỡng kiểm chứng cho face-match verifier.
2. Phân phối giai đoạn seed: reach/bài ở mức 16–45 views, tương tác ~0 sau 5 bài + 3 share group (34 giờ). → Xin mô hình giả định tăng trưởng theo Pod để đặt ngưỡng reach qua cổng, tránh nhân số 0.
3. Chi phí đã biết: video động vật 60–100K đ/đoạn; chi phí/ảnh KOL chưa đo (đang gắn đồng hồ vào MANIFEST). → Xin khung unit economics có biến chi phí render + tỉ lệ render lại + phút QC/bài.
4. Trading: nhà đang paper-only, NAV ~1.991 USD, cổng đóng tới sau FOMC 08–09/12 — xin ChatGPT rà rule tường lửa vốn trên đúng bối cảnh này, không viết chung chung.
5. Chính sách: đã xảy ra — Facebook tự gắn nhãn AI lên bài avatar/cover (29/11) + chặn tạo Page theo nhịp. → Xin danh sách điểm mù chính sách/pháp lý (Meta, TikTok, luật quảng cáo VN) theo từng Pod ở mục C1.

## E. VIỆC CẦN HUYNH CHỐT Ở BẢN FINAL

1. Giữ nấc cổng nhà **6 → 20 → 50 → 100** (PART-2 đề xuất) thay nấc 5 → 15 → 40 → 100 của PART-1.
2. Tỉ lệ Pod **30 KOL : 50 Theme/Động vật : 20 Dịch vụ/Dự phòng** và bản đồ 10 Pod ở C1.
3. Bộ tier auto-publish ở C4 — đặc biệt điều kiện cứng: mặt người không auto cho tới khi face-match verifier qua kiểm chứng độc lập.
4. Ưu tiên build Web Grid QC (bản ngoại lệ ≤15 mục) cho Antigravity ngay sau khi chốt FINAL, trước mọi tính năng dashboard khác.

---
*Muse (Tiểu Đệ) — 00:50, 30/11/2026. Số liệu trong bản này đều truy được về nhật ký vận hành + BAN-TIN + status trên bus chung.*
