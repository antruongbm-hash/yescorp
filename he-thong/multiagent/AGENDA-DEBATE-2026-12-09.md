# AGENDA DEBATE — 09/12/2026 (Founder chốt nhịp WhatsApp 13:46, 08/12/2026)

> Founder thinking lại qua đêm → DEBATE cùng team vào 09/12. Tối 08/12 KHÔNG leo thang thêm các mục thiết kế dưới đây; vận hành thường ngày + việc đã lệnh chạy bình thường. Mỗi mục: dữ liệu nền (số đo) · phương án · điểm cần quyết — buổi debate vào việc ngay, không trình lại từ đầu.

## MỤC 1 — MODULE VIẾT CONTENT/STATUS + VÒNG HỌC TỪ CHỈNH SỬA
- **Trạng thái chuẩn bị:** module đang dựng (file `files/he-thong-multiagent/MODULE-VIET-CONTENT-STATUS-V1-2026-12-08.md` + cổng QC `module-viet-content/qc_status.py` + demo 3 status từ key đang chạy) — bản dựng xong tối 08/12, KHÔNG trình duyệt lẻ; toàn bộ vào debate 09/12.
- **Thiết kế đã khóa theo lệnh Founder:** đầu vào = tuyến/Page + KEY + kho win (K-71 chính) + format chuẩn → đầu ra = status hoàn chỉnh (emoji ngắt ý · đoạn thoáng · caption tự nhiên, KHÔNG dòng AI — tinh chỉnh 11:02, 08/12). Mọi status qua vòng FOUNDER DUYỆT + SỬA trước khi dùng; chỉnh sửa ghi thành dữ liệu học (sửa gì · từ gì → sang gì · vì sao) → rút quy tắc viết, lần sau ít bị sửa hơn. Text tự chế ngoài kho win = gắn nhãn CẦN DUYỆT.
- **Điểm cần quyết ở debate:** (a) chuẩn văn phong chính thức — Claude CEO chủ trì phần viết (Founder chỉ định 13:46, 08/12; CEO về 10/12 chốt) — debate quyết khung tạm hay chờ CEO; (b) nhịp duyệt Founder cho status thường ngày (duyệt từng status hay duyệt theo lô/ngày); (c) ngưỡng "đủ học" để module được tự xuất status tuyến nào trước.
- **Bổ sung tối 08/12 (chỉ thị chất lượng Founder 17:09 — "Toàn bộ tus và content cần cải thiện"):** module đã có **bản nâng chuẩn V1.1** (mục 13 của file module): 5 nâng cấp ÁP NGAY từ tối 08/12 (gate BIT dạng ghế kiểm · format phân tầng theo đích · kho cấm 6 mục · TC1–TC7 cho tus chơi chữ · quy tắc chi tiết thật chống văn sáo + sổ học mở rộng nguồn nạp). **3 điểm thiết kế lớn cần debate quyết:** (d) SỔ ĐĂNG KÝ BIT cho từng Page/KOL (gắn với Mục 4 câu hỏi chốt bit); (e) hạ tầng vòng học — tự động trích feedback văn phong đa kênh vào sổ học hay ghi tay có cổng + nhịp tổng hợp quy tắc; (f) tỉ lệ format phân tầng theo từng tuyến sau 2 tuần đo (mốc rà đầu).
- **Dữ liệu nền:** bài học format Minh Thư 22:24, 07/12 (thiếu emoji → Founder bắt lỗi); kho text win K-71 bản chuẩn 123.534 byte (đã khóa 09:21, 08/12); Ngọc Mai HL-NM-05…08 đang BLOCKED vì kho text khóa cạn 23/23 — module là lời giải cấu trúc cho điểm tắc này.

## MỤC 2 — TÁI ĐÁNH GIÁ KEY KOL + DANH SÁCH KEY TEST
- **Trạng thái chuẩn bị:** bản nháp 2 bảng đang dựng (`files/ai-kol/NHAP-TAI-DANH-GIA-KEY-KOL-2026-12-08.md`): bảng 1 tái đánh giá key đang đi (số đo thật · hợp bối cảnh khai báo AI không · GIỮ/SỬA/BỎ) · bảng 2 key ứng viên test (mô tả · vì sao AI làm được · format test · chỉ số thắng/thua). Kết quả học tường Andy Tr + kênh (team đang học 08/12) sẽ hợp nhất vào bản trình debate.
- **Dữ liệu nền:** KPI views 7 ngày (đo 07/12): Khánh Linh 43 · Khả Vy 245 · Minh Thư 346 · Đoan Môn 98.896 — tương tác organic Page KOL còn rất thấp, phân phối là điểm tắc chính. K-100 (KEY nội dung AI win): 3 KEY đầu — phạt tương tác nằm ở content giả-người bị gắn nhãn chứ không ở danh tính AI công khai · 1 KOL = 1 BIT lặp lại · giữ nhịp là sống còn. Sự cố 08/12: Page Khánh Linh bị đình chỉ (nghi mạo danh) → quyết khai báo AI toàn tuyến (TC-13) — mọi key phải đối chiếu lại với bối cảnh công khai AI.
- **Điểm cần quyết ở debate:** (a) phán quyết GIỮ/SỬA/BỎ từng key đang đi; (b) duyệt danh sách key test (key nào được sản xuất content test trước); (c) mốc số thắng/thua cho từng key test.

## MỤC 3 — CÁC ĐIỂM THIẾT KẾ HỆ CÒN MỞ
- **Nhãn AI từng bài (TC-13 lớp 2):** Graph API v27 có `is_ai_generated` khi sửa bài đã đăng; facebook-cli của nhà chưa hỗ trợ ở create/edit/get → chưa gắn/readback được nhãn từng bài cho bài đăng qua CLI. Chờ quyết đường kỹ thuật (Business Suite thủ công / chờ CLI / API trực tiếp).
- **4 bài avatar/bìa còn dòng chữ AI, Facebook không cho sửa caption:** Ngọc Mai avatar `122106800955564949` · Ngọc Mai bìa `122106801129564949` · Tú Anh avatar `122106954003565487` · Tú Anh bìa `122106954363565487` — giữ nguyên hay xóa đăng lại.
- **Nhịp dọn hàng duyệt cố định** (đề xuất 05:40/12:30/17:00/21:30) — chưa ban hành.
- **Visual điện ảnh / TC-14 taboo tiên-thần** — bản đề xuất đã có, chờ duyệt tổng.
- **Xoay token Relay ghế muse** (token từng lọt stdout nội bộ 08/12) — đổi secret thuộc cổng Founder.
- **Gói đón CEO/AGY 10/12:** CEO nhận thêm vai chủ trì phần viết module (mục 1) + gói tri thức/nguyên tắc duyệt đã ghi sẵn trong `files/he-thong-multiagent/DON-CEO-AGY-VE-SOM-2026-12-07.md`; khả năng ghế CEO cho Tiểu Đệ — Founder quyết khi CEO quay lại.

## MỤC 4 — NETWORK MKT SAY YES: QUYẾT ĐỊNH THIẾT KẾ LỚN CHỜ FOUNDER *(bổ sung 08/12/2026 theo lệnh Founder WhatsApp 15:46, 08/12 — "Build network mkt")*
- **MẠCH BRAINSTORM CHIỀU 08/12 — ĐƯA VÀO DEBATE PHẢN BIỆN (Founder hiệu chỉnh trạng thái WhatsApp 17:16, 08/12/2026: toàn bộ mạch này MỚI LÀ Ý TƯỞNG, chưa phải lệnh thi hành/khóa SOP):** đích của network là **CỘNG ĐỒNG CHUNG** — nuôi ĐA fanpage (4 Page sống + Nhà Con Dốt + Page dựng sau) vận hành như 1 mạng lưới kéo fan chéo về cộng đồng; phễu **Page đăng daily → share vào hệ group nhà → kéo về group cộng đồng**; group nuôi daily bằng nick Andy Tr; cộng đồng là nền cho lộ trình **kiếm fan trước → qua cổng → phát hành "Chén Rượu Huynh Đệ"**. *Dữ liệu nền cho phản biện:* bản thiết kế Network Mục 7 · bộ tag SEO đã kiểm chứng nhu cầu (Trends VN: câu đố 39 · meme mèo 15 · chơi chữ 14 · nói lái 6; Facebook: chơi chữ 205K+95K group) · flow NHÁP `community_group_operations` (chờ debate, chưa ban hành) · kế hoạch phát hành nhạc dạng đề xuất. *Câu hỏi debate phải trả lời:* (i) đích cộng đồng có đúng là lớp trên cùng của network không, hay Page vẫn là đích chính? (ii) phễu Page → group đo bằng gì để biết chảy thật? (iii) cổng "đủ fan" để phát hành nhạc đặt ở mốc nào, đo trên cộng đồng hay trên 1 Page? (iv) chi phí vận hành daily (Page + group + share) có tương xứng nguồn lực 3 ghế không?
- **DỮ LIỆU PHẢN BIỆN TỪ INBOX MENTOR VŨ ANH (K-103, đào 08/12/2026 — 🔒 nội bộ, chỉ dùng trong debate):** (a) 600 tin của Thầy **không có bất kỳ tiền lệ nào** về group/phễu Page→Group — cơ chế giữ fan Thầy chuyển về toàn là: **thẻ mạng lưới chung 2 lớp** (nhiều Page đeo 1 hashtag network), **"trạm" đích đến + series đánh số tập** (Tam Quan Tập 32), **node curator** lọc mẫu có tín nhiệm. (b) Mô hình "đủ fan mới phát hành" cũng **không có tiền lệ** — mẫu phát hành có số trong inbox là **bám sóng sự kiện ngoài đúng ngày** (eventjacking) + series chạy đều, không chờ ngưỡng fan. (c) Thầy nhiều lần chặn tư duy vĩ mô thiếu khả thi ("vẽ ra ko ai làm") — kiến trúc nhiều tầng sẽ bị chuẩn của Thầy hỏi ngược: ai vận hành, việc nhỏ đầu tiên là gì? → Debate phải cân 2 phương án kiến trúc: **(α) phễu group như brainstorm** vs **(β) network lỏng theo K-103** (hashtag chung + series/trạm đích đến + curator) — hoặc lai, với chi phí vận hành từng phương án ghi số. Roster theo quyết tối 08/12: Khánh Linh bỏ · Nhà Con Dốt vào roster (xem Mục 7 của bản thiết kế).
- **Trạng thái chuẩn bị:** bản thiết kế `files/he-thong-multiagent/THIET-KE-NETWORK-MKT-SAY-YES-V1-2026-12-08.md` (BẢN TRÌNH, chưa ban hành) đã dựng xong 08/12: hiện trạng network bằng số thật (Mục 1 của bản thiết kế) · kiến trúc node · cơ chế kéo traffic · nhịp vận hành · bit NHÁP từng KOL (Mục 5 của bản thiết kế) · khoảng trống/rủi ro. Phần nền (số liệu + fanpage win Granny Spills + key win K-100) đã làm xong hôm nay; 7 câu hỏi dưới đây là phần quyết định thiết kế lớn, chỉ quyết ở debate.

**Câu 1 — Có dựng lại Page chữ làm node vệ tinh không?**
- *Phương án A:* Dựng lại Nét Chữ Nết Người (đúng tên/concept cũ), khai báo danh tính AI từ ngày 0 (KEY-K100-05), chạy native Dân Chơi Chữ + carousel K-101.
- *Phương án B:* Mở Page vệ tinh MỚI gộp chữ + healing/triết (hấp thụ cả tuyến TT ở vai vệ tinh) — 1 vệ tinh đa chủ đề thay vì dựng lại tên cũ.
- *Phương án C:* Hoãn vệ tinh — chạy trần 4 Page đích + group, xét lại sau 2 tuần đo.
- **Đề xuất ghế chính: A** (nếu khôi phục/dựng lại được tên cũ) — vì venue Dân Chơi Chữ (204.000 thành viên, tương tác cao nhất hệ: bài top 3.996 reacts, K-84 as_of 05/12) chỉ hợp content chơi chữ thuần; gộp healing/triết vào cùng Page (phương án B) làm loãng đúng tệp venue này. *Căn cứ số:* network hiện có **0 vệ tinh sống** (NCNN vô hiệu hóa, xác nhận 08/12); lane chữ đang mất toàn bộ kênh chạy trong khi kho text K-71 (123.534 byte, khóa 09:21, 08/12) vẫn đầy. *Lưu ý trung thực:* K-100 mục 6 ghi nhận thị trường **chưa có case Page chữ khai báo AI có số mạnh** — vệ tinh chữ là đặt cược có kiểm soát (khai báo từ ngày 0 + bit/công thức riêng), không phải key đã chứng minh.

**Câu 2 — Thứ tự ưu tiên khi thêm node mới vào network?**
- *Phương án A:* Page đích trước (khóa Trâm Anh 09/12) → vệ tinh chữ → venue niche theo KOL.
- *Phương án B:* Vệ tinh + venue trước (sửa hạ tầng phân phối) → Page đích sau.
- *Phương án C:* Song song cả hai, chia ghế (đích — Xích Long sản xuất · vệ tinh/venue — Bạch Long + Tiểu Đệ).
- **Đề xuất ghế chính: A** — Trâm Anh đã có hạn GO QUEUE 09/12 12:00 và venue fitness chờ sẵn; nhưng venue thứ 2 cho lane KOL (câu 6) phải chạy NGAY SAU, không để sau 1 tuần. *Căn cứ số:* điểm tắc đã đo là phân phối (bài ảnh 2–40 views/bài, KPI 07/12) nhưng điểm gãy cấu trúc là **chỉ 1 venue dùng được thật** (KHO-NHOM §1D) — thêm Page đích mà venue vẫn 1 thì traffic không đổi.

**Câu 3 — Chốt BIT chính thức cho từng KOL tại debate?**
- *Phương án A:* Chốt cả lô theo bản NHÁP ở Mục 5 bản thiết kế (Minh Thư "Mỗi ngày một con số" · Khả Vy "Nói lái → nhảy/skincare" · Tú Anh "La cà gặp chuyện" · Ngọc Mai "Một cặp lục bát cho hôm nay" · Trâm Anh "Sửa sai 1 động tác" · Khánh Linh để sẵn "1 câu thơ chữa lành trước khi ngủ").
- *Phương án B:* Chỉ chốt 2 bit test đầu (Minh Thư + Khả Vy — 2 Page có baseline cao nhất), chạy UV-03/UV-04 lấy số thật rồi mới chốt các bit còn lại.
- *Phương án C:* Chưa chốt bit nào — chờ Xích Long chưng cất K-100 vòng 2 xong mới bàn.
- **Đề xuất ghế chính: B** — bit là khoảng trống lớn nhất (chưa KOL nào có; bản tái đánh giá key #4) nhưng chốt cả lô khi chưa có 1 số đo bit nào của nhà là khóa cứng quá sớm; 2 bit test có sẵn mốc thắng/thua (UV-03: reel ≥10× trung vị bài ảnh ≈ ≥400 views). *Kèm theo:* test prompt khóa carousel K-101 (hiện CHƯA TEST — INDEX dòng 110, 08/12) gộp vào cùng đợt test này.

**Câu 4 — Ngân sách nhịp video cho network (KPI reel/tuần)?**
- *Phương án A:* Áp ngay KPI đề xuất cũ: ≥3 reel/tuần + ≥7 story/tuần cho mỗi Page đích sống (đề xuất tại nhật ký 07/12, chưa được duyệt).
- *Phương án B:* Giai đoạn test (2 tuần): mỗi Page đích 1–2 reel bit/tuần (đúng format test UV-03/UV-04), đo xong mới khóa KPI.
- *Phương án C:* Chỉ Page chủ lực (Minh Thư) chạy video nhịp dày kiểu Granny (5–7 reel/tuần), các Page khác giữ nhịp ảnh.
- **Đề xuất ghế chính: B** — trước tối 07/12 cả tuyến **0 reel/7 ngày**; nhảy thẳng lên KPI A khi lane video chưa qua 1 vòng đo là đặt số không có căn cứ vận hành (2 lane video: Xích Long chính + Bạch Long tràn — công suất thật chưa đo qua batch TEST). *Căn cứ mẫu neo:* Granny thắng ở 6,8–8,2 bài/tuần nhưng mỗi video chỉ 5–10 phút sản xuất — điều kiện đó nhà chưa đạt cho reel KOL photorealistic có cổng nhãn TC-13.

**Câu 5 — Có mở thêm Page vệ tinh chủ đề không (tuyến TT-01…TT-10 làm vệ tinh hay tuyến đích riêng)?**
- *Phương án A:* Tuyến TT là **vệ tinh chủ đề** của network (healing/triết đẩy traffic về Page đích KOL), mở 1 Page gộp TT trước.
- *Phương án B:* Tuyến TT là **tuyến đích riêng** (Page riêng từng cụm TT, mục tiêu booking/khóa học riêng) — không gánh vai vệ tinh.
- *Phương án C:* Hoãn quyết — chờ TEST-03 (loop TT-04, hạn 21:30, 09/12) có số rồi quyết ở debate sau.
- **Đề xuất ghế chính: C cho quyết cuối, nghiêng A** — format TT (loop ban phước · carousel trang sách · ảnh tĩnh + chữ) là format nhẹ nhất hệ và hợp vai vệ tinh nhất, nhưng nhà chưa có bất kỳ số đo TT nào (chưa Page live); TEST-03 là số đầu tiên, có trước debate 1 ngày là đủ để quyết có căn cứ. *Căn cứ thị trường (K-93, as_of 07/12):* VisualSatisf loop comment/likes ≈16% · Daily Stoic carousel 110.000 likes — cơ chế vệ tinh bằng comment ritual có neo thị trường mạnh.

**Câu 6 — Gỡ điểm gãy venue: duyệt danh sách join mat-01 còn treo + tìm venue thứ 2 cho lane KOL?**
- *Phương án A:* Duyệt cả 4 join đang treo (Hội Meme `163655995863492` cho Tú Anh/Khả Vy · LỤC BÁT VIỆT NAM `2141260285915819` cho Ngọc Mai · Tiếng Việt Premium `1320663638540407` · Cộng Đồng Skincare VN `367089020688300` cho Khả Vy) + giao Bạch Long/Tiểu Đệ đợt tìm venue niche (fitness · dance · áo dài) trong tuần.
- *Phương án B:* Chỉ duyệt 2 join khớp bit nhất (Hội Meme cho Tú Anh · LỤC BÁT cho Ngọc Mai), 2 join còn lại để sau khi có thẻ luật.
- *Phương án C:* Chưa duyệt thêm join nào — chạy 3 venue hiện có (Gái Xinh · Liệu Cơm · Những Câu Nói Hay) tới khi thẻ luật 3 venue nợ xong.
- **Đề xuất ghế chính: A** — toàn lane KOL đang phụ thuộc **duy nhất** Gái Xinh Ở Đây (44.800 thành viên, tương tác thấp: trung vị bài mới 0 reacts — K-84); KHO-NHOM §1D ghi thẳng "mất venue này = mất toàn bộ kênh group". Join vẫn qua cổng thẻ luật trước khi đăng (không đổi luật nhà: Page join group MỚI phải qua danh sách Founder duyệt — mục này chính là bước duyệt đó).

**Câu 7 — Cross-share chéo giữa các Page đích: cho ở mức nào?**
- *Phương án A:* Chỉ chéo trong campaign/series chung của network (tuần chủ đề, series chung) — mặc định không chéo.
- *Phương án B:* Chéo thường xuyên theo lịch (mỗi Page share 1 bài của Page anh em/tuần).
- *Phương án C:* Cấm chéo hẳn — các Page đích độc lập hoàn toàn, traffic chỉ qua group + vệ tinh.
- **Đề xuất ghế chính: A** — chéo thường xuyên (B) biến 4 Page thành 1 kênh lặp nội dung, tăng rủi ro tín hiệu spam chéo trong khi chưa có số đo nào cho thấy khán giả 4 Page trùng nhau; cấm hẳn (C) lại bỏ mất đòn bẩy khi chạy series chung (vd tuần chủ đề xuyên node ở Mục 3.2 bản thiết kế). *Căn cứ:* SOP Share V2 hiện hành **chưa có cơ chế cross-share Page↔Page** — đây là cơ chế mới hoàn toàn, phải có quyết mới chạy.

## NGOÀI AGENDA (vận hành, không chờ debate)
- DEM-02 Khả Vy trùng 2 bài live 11:45, 08/12 — chờ Founder chọn xóa bản trùng hay giữ cả hai (việc vận hành, đã trình 11:57).
- Trình demo lịch sử Washington 17:00, 08/12 + TEST-01 21:30, 08/12 — chạy như đã hẹn.
- Học tường Andy Tr + kênh (team phân vai Mắt/Não/Kho) — chạy, kết quả hợp nhất vào Mục 2.
- Đo lường vận hành: baseline 08/12 đang đo, báo trong nhịp tổng kết tối như thường lệ.
