# CHUẨN HÓA VẬN HÀNH TOÀN HỆ SOCIAL — V1

> **Trạng thái: BẢN TRÌNH — chờ Founder duyệt, CHƯA ban hành.** Soạn: ghế chính (Tiểu Đệ), 07/12/2026, theo lệnh Founder 17:09 cùng ngày: *"Tụi em chuẩn hóa format order, báo cáo, quy trình share và workflow linh hoạt, dự phòng các tình huống kịch bản bị lỗi / die nick hay gì đó để hệ thống luôn vận hành"* + luật mới cùng lượt: **content và trang phục tránh trùng nhau**.
> Nền dẫn chiếu: cơ chế QUEUED + cổng vào (skill `to_admin_tracking` §2D) · flow sản xuất Mục 10.9 + QUEUE.md/PROMPT-SPEC-HL.md (đợt hàng loạt 04/12) · Bộ tiêu chuẩn QC AI KOL (TC-01…TC-11) · Chuẩn Gói Skill Sản Xuất V1 (mẫu: GS-BODY-K55) · K-83 nấc share B · luật gom file ngày + khung gộp 21:30 · luật trình media qua bot Tiểu Đệ (@tieude_aicorp_bot).
> Sau khi Founder duyệt: 5 phần dưới đây là chuẩn duy nhất; các mẫu rải rác trước đây (spec bullet trong PROMPT-SPEC-HL · brief tự do qua TL · báo cáo tùy ghế) hết hiệu lực cho việc mới.

---

# PHẦN 0 — NGUYÊN TẮC KIẾN TRÚC

## NGUYÊN TẮC 0 — TRỤ LOGIC DUY NHẤT (nguyên tắc kiến trúc CAO NHẤT của hệ workflow)

> Founder chốt WhatsApp 22:28, 07/12/2026: *"Các ghế khác đi qua 1 trụ logic workflow được thiết kế kỹ càng, tỉ mỉ."*

1. **Mọi ghế chạy QUA ĐÚNG 1 TRỤ LOGIC WORKFLOW chung** — thiết kế kỹ 1 lần, dùng cho mọi ghế, mọi tuyến. Không ghế nào tự chế logic chạy việc riêng.
2. **Trụ gồm 4 thành phần bất biến:**
   - **(a) Step → Gate → Note:** mọi đầu việc chia nhỏ thành step rõ ràng; mỗi step có GATE (điểm kiểm chứng/readback, qua gate mới sang step sau) và NOTE (ghi lại vào file/hub ngay khi xong step). Việc không có step/gate/note = việc dễ miss — không chạy theo trí nhớ hay cảm tính.
   - **(b) Chuẩn format chung:** order, báo cáo, thẻ trình… theo đúng mẫu chuẩn của hệ (Phần 1 + Phần 2 của chuẩn này và các chuẩn sở hữu tuyến dẫn chiếu tại đây) — không ghế nào tự chế format riêng.
   - **(c) Cổng QC / readback:** chỉ đếm kết quả có readback độc lập từ nền tảng/kho; thông báo thành công của công cụ không phải bằng chứng.
   - **(d) Vòng feedback → update synapse:** mỗi feedback/bắt lỗi của Founder chạy đủ 4 bước — sửa vụ việc lẻ · cập nhật NEURON (chuẩn/thẻ tri thức/gói skill liên quan) · vá SYNAPSE (thêm cổng chặn ở khâu nối để lỗi không lặp lại, cổng phải kiểm chứng được) · ghi sổ thay đổi trong ngày. Thiếu bước neuron hoặc synapse = feedback chưa xử lý xong.
3. **Ghế khác nhau ở VAI, không khác ở logic:** Mắt (đo số) · Não (chưng cất) · giữ kho/Admin Tổng · sản xuất — vai quyết ghế làm việc gì, trụ quyết mọi ghế chạy việc theo cùng một logic.
4. **Update sửa TẠI TRỤ:** mọi cải tiến workflow cập nhật vào đúng 1 nguồn chuẩn duy nhất (file này và các chuẩn sở hữu tuyến được dẫn chiếu), kiểm tra các khâu nối trước/sau còn khớp sau update; bản cũ hết hiệu lực rõ ràng khi bản mới ban hành. Update rời rạc nhiều nơi lệch nhau = không ban hành.

---

# PHẦN 1 — FORMAT ORDER CHUẨN (SẢN XUẤT MEDIA)

## 1.1 Mẫu order — 11 trường bắt buộc

Một order = 1 asset. Order chỉ được nhận vào QUEUE khi đủ cả 11 trường (cổng vào §2D của skill Tổ Admin: thiếu 1 trường → trả lại ngay cho người giao kèm danh sách thiếu; trạng thái "QUEUED thiếu đầu vào" không tồn tại).

| # | Trường | Chuẩn ghi |
|---|---|---|
| 1 | **Mã việc** | `HL-<KOL>-<số>` (ảnh) / hậu tố lượt sinh `-c2`, `-b`… Mã là khóa duy nhất xuyên suốt: QUEUE · IMAGE-TASKS · claim verdict · sổ Page |
| 2 | **kol_id + sheet khóa** | Mã KOL (MT/NM/KV/KL/TA/TrA/ND/MD) + sheet danh tính đã khóa: tên file + Drive id + phiên bản (theo BẢNG CHỈ DẪN mục A — chỉ sheet Founder khóa; sheet hệ tự sinh không là nguồn) |
| 3 | **Text + phân tuyến** | Mã text trong kho (mã T của K-71) · nguyên văn đầy đủ dấu · đáp án giấu (nếu câu đố) · số chữ · số dòng · cụm trục (≤3 chữ theo TC-07) · **tuyến suy ra theo luật độ dài text** (Founder 00:18, 05/12: ≤10 chữ · ≤2 dòng · trục ≤3 chữ → IN ÁO; dài hơn → CẦM GIẤY/BẢNG) · format chốt (in áo / bảng che / bảng thường / BIỂN bikini / BIỂN bó sát) · style chữ của KOL. Lệch tuyến → chỉ đánh dấu ⚠, ghế chính quyết khi GO, không tự đổi format |
| 4 | **Bộ ref 4 nhãn** | Đúng thứ tự cố định: Ảnh 1 = CHARACTER SHEET · Ảnh 2 = QUẦN ÁO (ghi mã trang phục TP-/D- theo TC-05) · Ảnh 3 = BỐI CẢNH · Ảnh 4 = ÁNH SÁNG. Mỗi ref ghi đường dẫn trong refs-win + md5. Thiếu 1 nhãn = không chạy (tiền lệ đúng: HL-MD-01/02 BLOCKED-ref3) |
| 5 | **Gói skill áp dụng** | Mã gói (vd GS-BODY-K55) + các clause bắt buộc đã khóa vào prompt: clause BODY-K55 · clause da (`clean skin, absolutely no freckles, no spots on cheeks`) · khóa bảng 1902 khi có bảng · lane sinh (Muse cloud; Snapgen chỉ tạo sheet) |
| 6 | **Kết quả tra chống trùng** | 3 ô PASS/FAIL theo §1.2: text · outfit · combo — kèm tên người tra + giờ tra. Thiếu mục này order không qua cổng vào |
| 7 | **Hạn + hạng** | Hạn giao (giờ ICT) · hạng ưu tiên P0–P3 (§2C) · slot đăng đích (Page + ngày/giờ) nếu đã có |
| 8 | **Người giao / ghế nhận** | Người giao + ghế sản xuất nhận (claim từ queue, có lease — không tự tạo task song song cho cùng 1 việc) |
| 9 | **Ngân sách lượt sinh** | Trần 5 lượt QC/asset theo flow Mục 10.9 (lô biển khóa 2/2 theo tiền lệ NM-04 thì ghi rõ 2/2) · số lượt đã dùng |
| 10 | **Cổng QC áp dụng** | QC1 ghế sản xuất (5 lớp + CHU-KHONG-DONG-BO) → QC2 ghế chính (cổng so mặt TC-01 · so body TC-03 · soi tay TC-03 · khối bằng chứng quality TC-08) → trình room → verdict → cổng quality TC-08 trước khi vào kho/lên lịch |
| 11 | **Truy vết pillar/direction** | Pillar nội dung + direction (hướng chiến lược/tuyến) mà asset phục vụ, ghi theo mã pillar/direction của kế hoạch đang chạy — trường truy vết bắt buộc để cổng đo win ở GĐ6 của WORKFLOW-TONG-QUAN-MKT-V1 chấm theo pillar được; order không ghi pillar/direction = thiếu trường, trả lại như các trường khác |

**Đường đi của order (không đổi so với flow đang chạy, nay ghi thành chuẩn):** cổng vào QUEUE → TK1 khóa chữ → TK2 đủ 4 ref → TK3 prompt đồng bộ → sinh 1 lần lane cloud → QC → upscale ×2 (Lanczos + UnsharpMask 2.2/68/2, cạnh dài ≥ ~3400px) → Drive OUTBOX → IMAGE-TASKS → trình room từng ảnh qua bot Tiểu Đệ kèm 4 nút verdict → verdict Founder → vào kho / lên lịch.

## 1.2 CỔNG CHỐNG TRÙNG — content × trang phục × bối cảnh (luật Founder 17:09, 07/12/2026)

**Bằng chứng gốc:** rà chung 2 ghế TL-2303 (06/12/2026) phát hiện **7 cặp trùng text xuyên KOL** vì 8 KOL × 4 asset cùng rút từ kho ~17 text mà không có cổng kiểm chéo: 3 cặp đã duyệt cả 2 bên (C6: HL-KV-03 + HL-KL-01 · D1: MT-9CW2-02 + HL-KL-04 · D2: MT-9CW2-01 + HL-ND-03) — đổi 1 bên = sinh lại ảnh đã duyệt; 4 cặp còn trong kế hoạch (L1 · L4 · L6 · C3). Cùng gốc: váy bodycon cam đang là ref 2 cho 5 asset của 4 KOL khác nhau (KV-03 · KL-03 · TA-03 · TRA-04 · KV-04) và nền biển `bien-minhthu-trial-03.webp` là ref 3 cho 6 asset — combo outfit × bối cảnh lặp xuyên KOL chưa từng được kiểm.

**Sổ tra — TEXT-USED (sổ dùng text xuyên KOL):** lập tại `hidden_files/san-xuat-hang-loat-0412/TEXT-USED.md`, mỗi text 1 dòng: mã T · nguyên văn rút gọn · đáp án giấu · KOL đã gán · mã asset · trạng thái (QUEUED / ĐÃ DUYỆT / ĐÃ ĐĂNG / ĐÃ XÓA) · ngày gán. Cập nhật ngay trong lượt có verdict/GO — không chờ cuối ngày. Ma trận combo tra trực tiếp trên QUEUE.md (mỗi dòng asset đã có đủ ref 2 + ref 3) đối chiếu với TEXT-USED.

**5 luật chống trùng:**

| Luật | Nội dung | Mức |
|---|---|---|
| **T1 — text dùng 1 lần** | 1 text (theo mã T; tính cả biến thể viết lại mà đáp án giấu + họ text không đổi) chỉ gán cho **1 KOL · 1 asset**. Đã gán ở bất kỳ trạng thái nào từ QUEUED trở đi = khóa. Ngoại lệ duy nhất: asset bị 🗑 XÓA hẳn và text chưa từng đăng → Admin Tổng ghi `RELEASE-TEXT` vào TEXT-USED kèm lý do, text được tái dùng tối đa 1 lần | Cứng |
| **T2 — outfit × bối cảnh × text** | Bộ ba (trang phục × bối cảnh × text) trùng tuyệt đối ở bất kỳ KOL nào = **cấm** | Cứng |
| **O1 — cùng KOL, cặp outfit × bối cảnh** | Cùng 1 KOL: cặp (ref 2 × ref 3) không lặp trong vòng **7 ngày** hoặc trong cùng 1 lô (mốc nào chặt hơn thì theo mốc đó) | Cứng |
| **O2 — cùng KOL, outfit đơn lẻ** | Cùng 1 outfit không xuất hiện trong **3 order liên tiếp** của cùng 1 KOL — phải luân phiên outfit khác trong kho trang phục của KOL đó (palette khóa TC-05) | Cứng |
| **O3 — xuyên KOL** | Cùng 1 outfit lên 2 KOL khác nhau **cùng ngày đăng** = cấm (đổi bối cảnh + text vẫn chưa đủ — phải lệch ngày hoặc đổi outfit). Cùng outfit + cùng bối cảnh cho 2 KOL = cấm tuyệt đối kể cả lệch ngày (combo nhận diện). Lane biển giữ tỉ lệ 50/50 bikini/bó sát và mỗi bikini 1 design không lặp trong cùng lô (TC-05) | Cứng |

**Ai kiểm · chặn ở đâu:**
1. **Cổng vào QUEUE (người lập order / Admin Tổng):** tra TEXT-USED + ma trận combo trước khi mục được nhận. Trùng → trả order về người giao kèm đề xuất thay 1 trục theo thứ tự rẻ nhất: **đổi text trước** (kho text còn nhiều) → **đổi bối cảnh** → **đổi outfit cuối cùng** (ref outfit khan nhất).
2. **Cổng GO (ghế chính, QC0):** tra lại lần 2 đối chiếu TEXT-USED **và** verdict record (inbox/claims) — không chỉ tin QUEUE.md. Bài học KL-04 (06/12): ghế chính tin dòng QUEUE lỗi thời, suýt báo sai "chưa sản xuất" cho asset đã duyệt từ tin 1643. Trạng thái asset chỉ chốt khi 2 nguồn khớp.
3. **Trùng phát hiện sau khi đã sinh:** asset đóng băng ở trạng thái chờ quyết — không tự đăng, không tự đổi text đã duyệt. Trình Founder 3 phương án (giữ bên này đổi bên kia / đổi text = sinh lại / bỏ 1 bên) kèm chi phí lượt sinh. Tiền lệ đang chờ quyết đúng dạng này: 3 cặp đã duyệt cả 2 bên ở TL-2303.

---

# PHẦN 2 — FORMAT BÁO CÁO CHUẨN

## 2.1 Báo cáo lượt (sau mỗi đợt xử lý — chat chính / TL liên ghế)

Đúng 4 khối, mỗi khối tối đa vài dòng. Không có khối nào thì ghi "— không có", không bỏ khối.

```
[LƯỢT <giờ ICT> — <ghế> — <phạm vi việc>]
XONG: <việc> — bằng chứng: <link / post id / message id / file + md5 nếu cần>
TREO: <việc> — chủ: <ghế> · lý do: <nhóm nguyên nhân> · mốc xử lý: <giờ>
SỐ ĐO: <px · byte của file giao> · <post id + scheduled_for readback> · <số đếm kèm as_of>
CẦN QUYẾT: <việc> — khuyến nghị: <A/B/C + phương án đệ nghiêng>
```

Luật kèm: claim của chính ghế phải đóng ngay trong lượt báo cáo này (DONE / RELEASED + lý do / BLOCKED + nguyên nhân + mốc) — báo cáo lượt mà còn claim CLAIMED của mình chưa xác nhận = lượt chưa xong (cổng đối chiếu §2 skill Tổ Admin).

## 2.2 Báo cáo ngày của ghế — 3 phần bắt buộc

Áp cho mọi ghế ở các mốc cố định **06:30** (lô đêm) · **08:00** (đầu ngày) · **12:30** (giữa ngày) · **21:30** (cuối ngày) · **21:57** (tổng kết tối). Nội dung phát sinh trong ngày gom vào 1 file `FILE-NGAY-<YYYY-MM-DD>.md` (tạo bằng `drive +upload`, 0 thẻ duyệt); file hệ thống ID cố định chỉ ghi đè trong **khung gộp 21:30**, trừ việc khẩn chặn đứng hệ thống.

**PHẦN 1 — SỐ THẬT (đã kiểm chứng):** mỗi con số bắt buộc có `as_of` (giờ ICT lúc đo) + nguồn readback + link/đường dẫn dữ liệu gốc. Số không có readback không được vào phần này (chuyển xuống Phần 3 dạng "chưa đo được + lý do"). Media luôn kèm px + byte; bài đăng luôn kèm post id + trạng thái đọc lại trên Page.

**PHẦN 2 — VIỆC CHỜ FOUNDER:** mỗi mục 1 dòng: mã việc · chờ từ khi nào (tuổi chờ) · nội dung quyết cần · khuyến nghị A/B/C của ghế. Mục đã nhắc đủ 2 lần mà chưa có quyết → ghi rõ "đã nhắc 2 lần" để ghế chính cân nhắc tự quyết trong phạm vi ghế theo luật nhà.

**PHẦN 3 — NGHẼN + ĐỀ XUẤT:** mỗi nghẽn: hiện tượng · nguyên nhân (theo nhóm chuẩn: chờ đầu vào · chờ verdict · capacity · provider/kỹ thuật · hạ tầng/thay máy · phụ thuộc ghế khác · đóng sổ chậm) · đề xuất xử lý · ai quyết · mốc. Việc trễ hạn trong ngày phải có `LÝ DO TRỄ:` đủ 3 ý theo luật cứng §2B (nguyên nhân · trễ từ khi nào · ai/điều gì gỡ + mốc).

## 2.3 Mẫu báo cáo verdict (khi trình media)

Caption trình room là 1 dạng báo cáo thu nhỏ, chuẩn cố định: `MÃ ASSET · KOL · kết quả QC2 (điểm /50) · text nguyên văn · ref chính · số đo px + byte của đúng file sẽ đăng · slot đích`. Thiếu số đo = chưa qua cổng quality TC-08 = không trình. Trình **chỉ** qua bot Tiểu Đệ @tieude_aicorp_bot (`telegram_cli.py` của connector custom.telegram-tieude, lệnh send-photo + --buttons-file 4 nút duyet/tailai/gopy/xoa) — xem kịch bản 4(b).

---

# PHẦN 3 — QUY TRÌNH SHARE CHUẨN (BẢN TÓM GỌN)

> Bản chi tiết (khung giờ + bảng phân bổ Page × group) nằm ở `LICH-SHARE-BAI-DEU-DAN-V1-2026-12-07.md` (đang thiết kế riêng). Phần này là khung quy trình bất biến để gắn kèm lịch đó. Chuẩn số: K-83 **nấc B đã duyệt** (Founder duyệt 20:33, 05/12/2026) + thẻ luật venue K-84 + kho nhóm (bản cải thiện KHO-NHOM-SHARE-V2 đang dựng).

## 3.1 Trần nấc B theo tuổi Page (đơn vị: hành động phân phối / ngày / Page — share thẳng + bài thảo luận native gộp chung)

| Tầng Page | Tổng hành động/ngày | Group tối đa | Giãn cách | Tỉ lệ share : native |
|---|---|---|---|---|
| < 7 ngày | 2–3 | 3 | ≥45' | 1 : 2 |
| 7–30 ngày | 4–5 | 5 | ≥30' | 1 : 1 |
| > 30 ngày | 5–7 | — (theo kho venue) | ≥30' | 2 : 1 |

Trần cứng mọi tầng: **1 bài / group / ngày** · giãn cách random ±10–25' (không cố định nhịp máy) · không share cùng 1 bài vào >1 group trong cùng 10 phút · xin vào group mới cũng tính vào tần suất.

## 3.2 Quy trình 1 hành động share/native — 6 bước, 2 gate

1. **Kiểm Page đầu ngày (gate 0):** mở Account Status / Page Quality của Page chạy share. Có cảnh báo/hạn chế → Page đó **dừng toàn bộ lane share** ngày đó, ghi sổ, báo ghế chính; khi hết hạn quay lại ở **50% nhịp, giữ nửa nhịp ≥7 ngày**.
2. **Chọn bài đích:** bài của chính Page đó đã LIVE (có post id đọc lại được). Không share bài chưa live, không share bài của Page khác.
3. **Tra thẻ luật group:** group cho share thẳng hay chỉ native? có cấm link ngoài không? có duyệt admin không? (K-84 + kho nhóm). Group cấm link/chỉ native → hành động chuyển thành **bài thảo luận native viết riêng cho group đó** (câu hỏi · chơi chữ · xin ý kiến bằng danh nghĩa Page). Không có thẻ luật → không share, ghi "thiếu thẻ" về kho nhóm bổ sung trước.
4. **Viết caption:** caption share **không trùng nguyên văn** giữa các group — tối thiểu 3 biến thể luân phiên; không dùng cùng caption cho 2 group liên tiếp; bài native viết riêng từng group, không copy.
5. **Thực hiện + GATE READBACK:** sau khi bấm share/đăng, đọc lại ngay: thấy bài trong group (kèm link/post id) = LIVE · hiện "chờ duyệt" = PENDING (ghi rõ, không tính là đã phân phối) · không thấy gì = CHƯA XÁC NHẬN — **không báo xong**, thử kiểm chứng qua kênh thứ hai rồi mới kết luận.
6. **Ghi log trong lượt:** 1 dòng / hành động vào sổ share ngày: giờ · Page · post id bài gốc · group · loại (share/native) · caption biến thể số mấy · trạng thái readback (LIVE/PENDING/CHƯA XÁC NHẬN) · link. Log là đầu vào của recap 21:30 — hành động không có dòng log = coi như chưa làm.

**Dừng khẩn:** bất kỳ cảnh báo spam/hạn chế nào xuất hiện giữa ngày → dừng toàn lane của Page đó ngay trong lượt + báo ghế chính (không chờ hết ngày) + chuyển quota còn lại sang Page khác cùng lane nếu còn trần — xem thêm kịch bản 4(g).

---

# PHẦN 4 — WORKFLOW LINH HOẠT + KỊCH BẢN DỰ PHÒNG

Nguyên tắc chung cho mọi kịch bản: **(1)** sự cố ở 1 điểm không dừng cả hệ — chỉ khoanh vùng bị lỗi dừng, phần còn lại chạy tiếp; **(2)** mọi chuyển đường đều ghi vào sổ trong lượt (việc nào dừng · việc nào chạy tiếp · ai quyết · mốc xét lại); **(3)** không thử lại vô hạn cùng 1 đường đã lỗi — 2 lần lỗi cùng dấu hiệu thì chuyển đường dự phòng; **(4)** kết luận tình trạng chỉ từ readback độc lập, không từ thông báo của công cụ.

## 4(a) — Nick / Page die, checkpoint, mất truy cập

**Bằng chứng thật:** Page Don Cốt (`1467586583102556`) mất truy cập qua tài khoản Andy Tr — tới 07/12 là **ngày thứ 10 liên tiếp lỗi**, 14 ngày không đo được số liệu. 4 Page KOL (Trâm Anh · Tú Anh · Lê Ngọc Diệp · Nét Chữ Nết Người) hiện **không đọc được** qua đường hiện tại — chờ Founder nhập lại mật khẩu Facebook Andy Tr qua Secure Vault. Page Đoan Môn: **15 lần chặn passkey liên tiếp 14–15/11/2026** khi mở Business Suite (5 lần ngày 14/11 + 10 lần ngày 15/11) — thoát được từ 11:02 ngày 15/11 bằng đường Hộp thư trực tiếp.

- **Dấu hiệu:** facebook-cli trả lỗi quyền / danh sách Page thiếu Page đích · trình duyệt đòi passkey hoặc mật khẩu · bài đã đặt lịch không lên và Page không đọc lại được.
- **Hành động ngay:** dừng mọi thao tác ghi trên Page đó (không đăng thử lặp — tránh khóa nặng thêm); ghi sự cố vào sổ Page + báo ghế chính trong lượt; kiểm chứng chéo bằng kênh độc lập (Founder mở app) trước khi kết luận "die" — thông báo lỗi của 1 đường không phải bằng chứng Page chết.
- **Đường thay thế:** lịch đăng dồn sang Page còn sống cùng lane (asset kho đã duyệt giữ nguyên, chỉ dời slot + ghi `LÝ DO TRỄ:`); passkey chặn ở Trang chủ Business Suite → đi đường trực tiếp vào Hộp thư (tiền lệ 15/11); mật khẩu cần nhập lại → **chỉ qua Secure Vault do Founder nhập** — ghế tuyệt đối không xin/nhận mật khẩu qua chat.
- **Dừng / chạy tiếp:** tuyến của Page lỗi dừng đăng; sản xuất vào kho + mọi Page khác chạy bình thường.
- **Ai quyết:** Founder quyết khôi phục tài khoản/mật khẩu; ghế chính quyết dời lịch + phân bổ lại slot; Admin Tổng rà "Page có đọc được không" trong checklist daily để phát hiện ≤24h (thay vì để kéo 10 ngày như Don Cốt).

## 4(b) — Bot Telegram chết / nút verdict không ăn

**Bằng chứng thật:** 16:54, 07/12/2026 — Founder bấm ✅ trên thẻ HL-KV-04-b bị báo **"Thẻ cũ, không còn hiệu lực"**, trạng thái không đổi. Gốc lỗi: thẻ trình qua bot Bé Đẹp @bedepsayyes_bot (connector custom.telegram) — bot đó **không có handler callback**; bộ nghe verdict chỉ chạy trên bot Tiểu Đệ @tieude_aicorp_bot. Đã sửa trong lượt: trình lại qua bot Tiểu Đệ (tin 1769/1770), thẻ cũ edit caption ⛔ + gỡ nút, luật ghi vào AGENTS.md cùng ngày. Tiền lệ liên quan: Founder phải bấm ✅ 2–3 lần vì tin không đổi trạng thái kịp (tin 1448 bấm 2 lần · tin 1455 bấm 3 lần, 05/12) → đã có luật edit caption trạng thái (bước 4B của job canh feedback).

- **Dấu hiệu:** bấm nút không đổi trạng thái / hiện toast lỗi · sau >5' không thấy claim verdict sinh trong claims.json · Founder báo "bấm không ăn".
- **Hành động ngay:** không bấm lại vô hạn, không trình thẻ mới chồng lên thẻ cũ. Ghế chính kiểm claims.json + inbox: verdict có thể đã vào mà chưa hiển thị. **Đường verdict dự phòng có hiệu lực ngay:** Founder gõ tin chữ trong room theo mẫu `<MÃ ASSET> DUYỆT / TẠO LẠI / XÓA + góp ý` — ghế chính tạo claim tay từ tin chữ đó + edit caption trạng thái tay (đúng bước 4B), giá trị ngang nút bấm.
- **Đường thay thế:** trình lại bằng `present_media.py` (wrapper gọi `telegram_cli.py` send-photo của connector custom.telegram-tieude + --buttons-file). TUYỆT ĐỐI không trình qua bot Bé Đẹp. Thẻ cũ phải edit caption "⛔ THẺ CŨ" + gỡ nút trước khi thẻ mới lên, tránh Founder bấm nhầm 2 thẻ.
- **Dừng / chạy tiếp:** chỉ khâu verdict của asset đó treo; sản xuất vào kho chạy tiếp; asset chờ verdict quá 12h → nổi lại ở mốc báo cáo kế tiếp kèm khuyến nghị (luật follow-up Tổ Admin).
- **Ai quyết:** ghế chính xử lý kỹ thuật + ghi sổ; verdict nội dung vẫn chỉ thuộc Founder — đường dự phòng không đổi người quyết.

## 4(c) — Ghế thay máy giữa việc

**Bằng chứng thật:** Xích Long thay máy **20 lần trong ngày 07/12/2026** (lần 20 khoảng 16:38 — poller khôi phục bằng nohup lúc 16:41, offset `122600704` nguyên vẹn, 0 lượt bấm mất; đường unit systemd chưa dựng lại được từ lần thay máy 15, đề xuất vá watchdog đang chờ đồng ký). Vụ gốc 23:20, 05/12: lớp instant chạy bằng process nền **không có unit systemd** → VM thay phiên 22:48 giết process, heartbeat kẹt 22:48:43, ~31' sau feedback-watch mới phát hiện. Vụ 00:58, 06/12: VM thay phiên làm mất unit trong /etc — hook 60s dựng lại cả 2 unit từ bản lưu bền trong home (kiểm chứng có kiểm soát: gỡ unit → hook dựng lại sau 38s).

- **Dấu hiệu:** heartbeat của ghế cũ >10' · task CLAIMED không có `task_progress` mới (Hub thu hồi việc nếu >6 giờ không progress) · ghế mất khỏi kênh TL giữa chừng.
- **Hành động ngay:** Admin Tổng/ghế chính kiểm sổ claim của ghế mất: việc CLAIMED được **giữ nguyên chủ** nếu ghế boot lại trong 30'; quá 30' chưa boot → reassign qua Hub trên chính task gốc (chia tải bằng assign/handoff — cấm tạo task song song, §2D). Việc đang dở dừng ở step an toàn cuối cùng đã có NOTE.
- **Đường thay thế:** ghế boot lại theo **BOOT-NAP-LAI-SAU-RESET đủ 5 bước** + file setup của vai; trạng thái nạp từ Hub + folder công khai của vai + sổ — **không nạp từ trí nhớ phiên cũ**. Mọi daemon dài hạn bắt buộc: unit systemd thật + enabled + bản lưu unit trong `~/workspace/telegram-tieude/systemd/` + kiểm chứng `systemctl status` sau cài; "đang chạy bằng process nền" = chưa xong.
- **Dừng / chạy tiếp:** chỉ việc của ghế mất máy tạm dừng; các ghế khác + các tuyến không phụ thuộc chạy tiếp. Backup của ghế mất máy stale >6h → báo ghế chính ngay (không chờ rà daily).
- **Ai quyết:** ghế chính điều phối reassign; Admin Tổng cập nhật mặt theo dõi chung; sửa cơ chế watchdog/unit thuộc việc hệ thống — trình Founder khi đổi luật vận hành.

## 4(d) — Drive dính cổng duyệt `files update`

**Bằng chứng thật:** mỗi lệnh `files update` (kể cả trash) kích hoạt 1 thẻ phê duyệt riêng. Lượt chạy bù backup 06:30–07:23, 06/12: **3 timeout 120s liên tiếp làm chết cả lượt**, 22 file thiếu vẫn chưa lên Drive. Kiểm chứng 01:08, 07/12: `permissions.preapprove` cho `google_drive files.update` trả `not_preapprovable` cho cả 2 job backup — **không có đường duyệt trước**. Lượt backup nền 07/12 chết sau gần 2 giờ với ~1.873 FAIL vì script gọi files update dồn dập.

- **Dấu hiệu:** lệnh files update treo đủ 120s rồi timeout · thẻ duyệt dồn nhiều cái cùng lúc · script ghi Drive chết giữa chừng không log rõ.
- **Hành động ngay:** **dừng ngay chuỗi files update** — không retry dồn (3 timeout liên tiếp giết cả lượt, không chỉ 1 file). Kiểm kê file nào đã lên / chưa lên bằng readback danh sách folder, ghi vào sổ.
- **Đường thay thế (đã chốt + đang chạy):** (1) ghi mới bằng `drive +upload` — 1 lệnh, vào đúng folder + tên, **0 thẻ duyệt**; (2) backup theo cơ chế **snapshot**: mỗi lượt vào 1 folder `SNAPSHOT-<ngày>` riêng (đã tạo sẵn 07→13/12/2026), không xóa/trash file lẻ; (3) ghi đè file hệ thống ID cố định chỉ trong **khung gộp 21:30** khi Founder duyệt theo loạt; (4) đường dài hạn: **Trạm Relay V1** trên NUC của Founder (gói đã giao 07/12) — trạm giữ credential Drive riêng, gọi API trực tiếp, không qua cổng thẻ; thông tuyến khi có job backup thật + receipt đối chiếu.
- **Dừng / chạy tiếp:** ghi đè tại chỗ dừng tới khung 21:30 hoặc khi có người duyệt; upload mới + đọc + checkpoint 15' chạy tiếp bình thường.
- **Ai quyết:** ghế chạy việc tự chuyển đường theo chuẩn này (đã là luật nhà, không cần xin); Founder duyệt thẻ chỉ khi chủ động chọn đường ghi đè.

## 4(e) — Poller / instant layer Telegram chết

**Bằng chứng thật:** cùng gốc vụ 23:20, 05/12 ở 4(c): instant layer chết ~31' mới có lượt feedback-watch phát hiện (heartbeat kẹt 22:48:43). Sau vá: cả poller và instant đều có unit thật (`tieude-poller.service` · `tieude-instant.service`, enabled, Restart=always) và hook inbox 60s canh sức khỏe (heartbeat >180s → restart; thiếu unit → dựng lại từ bản lưu home, kiểm chứng dựng lại sau 38s ngày 06/12). Watchdog 15' là lưới an toàn cuối — không thay flow đúng.

- **Dấu hiệu:** `heartbeat.json` / `instant-heartbeat.json` quá 10' không mới · inbox.jsonl đứng offset trong khi room có tin mới · verdict Founder không sinh claim.
- **Hành động ngay:** kiểm `systemctl status` cả 2 unit; unit thiếu → chờ 1 chu kỳ hook 60s tự dựng, chưa hồi thì dựng/restart tay từ bản lưu `~/workspace/telegram-tieude/systemd/` + kiểm chứng heartbeat mới trước khi báo "đã hồi". Ghi sự cố + khoảng mù (từ heartbeat cuối tới lúc hồi) vào sổ.
- **Đường thay thế trong lúc chết:** ghế chính rà room thủ công mỗi 30' bằng CLI (get-updates/inbox) để không miss verdict/câu hỏi Founder; verdict xử lý tay toàn bộ (tạo claim tay · edit caption tay · ghi processed) — khoảng mù được quét bù toàn bộ khi poller hồi, đối chiếu offset để chắc chắn 0 sự kiện lọt.
- **Dừng / chạy tiếp:** flow verdict chậm lại nhưng không dừng; sản xuất không phụ thuộc verdict vẫn chạy; asset chờ verdict treo có ghi lý do `provider/kỹ thuật`.
- **Ai quyết:** ghế chính giữ hạ tầng Telegram (đầu nhận duy nhất theo flow claim 04/12); thay đổi cơ chế canh (nhịp hook/watchdog) trình Founder.

## 4(f) — Tool sinh ảnh lỗi / kịch bản sản xuất lỗi giữa lô

**Bằng chứng thật:** HL-NM-04: c1 FAIL format (chữ dính trên da) → c2 FAIL TC-02 (còn 1 chấm má ~1,5px, đếm ở crop 200%) → **ngân sách 2/2 hết → BLOCKED chờ Founder quyết** (bỏ / inpaint / thêm lượt). HL-ND-03 c3: Founder đính chính sau ✅ nhầm — ngón trỏ quá dài; QC2 đã PASS c3 mà **không kiểm tỉ lệ ngón, lỗi QC2 lần 2 trong ngày** → đã bổ sung CỔNG SOI TAY vào TC-03. MT-9CW2-05: bản gốc FAIL vì bảng gỗ nâu → b2 sửa thành bảng giấy trắng, Founder vẫn 🗑 (đúng quyền verdict — QC PASS không đồng nghĩa được dùng). HL-KL-02: ref 2 trong kho thực chất là ảnh biển, **md5 trùng ref 3** — kho ref sai nhãn, đệ dọn kho 07/12 theo quyết Founder. Pilot gói GS-BODY-K55 lượt 1 (07/12): bảng bị render thành **ván lướt sóng khổ lớn che cả rốn** vì gói V1 chưa khóa hình dạng bảng → vá gói thành V1.1 trước khi chạy lượt 2 (đạt ~44/50). HL-MD-01/02: thiếu ref 3 → cổng queue chặn sinh từ đầu — cơ chế chặn đúng thiết kế, không phải lỗi.

- **Dấu hiệu:** QC1/QC2 FAIL **cùng 1 trục 2 lượt liên tiếp** · ref mở ra không khớp nhãn (đối chiếu md5 thấy trùng ref khác) · tool sinh trả lỗi/timeout giữa lô · ảnh ra lệch hẳn spec đã khóa (sai hình dạng bảng, sai format).
- **Hành động ngay:** dừng asset đó tại FAIL thứ 2 cùng trục — **không đốt thêm lượt**; ghi mã lỗi + trục FAIL + số lượt đã dùng vào dòng QUEUE của asset; các asset khác trong lô chạy tiếp. Ref sai nhãn → gắn tiền tố `QUARANTINE-` cách ly ngay + báo Admin Tổng dọn kho.
- **Đường thay thế:** lỗi chỉ được sửa ở **tiền kỳ** (prompt / ref / gói skill) rồi mới sinh lại — cấm vá hậu kỳ chắp vá. Lỗi do gói skill thiếu tham số → **vá gói + tăng version trước** (mẫu: GS-BODY-K55 V1 → V1.1), không chạy lại trên gói cũ. Ngân sách lượt hết → asset sang BLOCKED kèm 3 phương án trình Founder (bỏ · sửa có kiểm soát — vd inpaint điểm lỗi · thêm lượt sinh). Slot đăng của asset lỗi được lấp bằng asset kho đã duyệt khác nếu có — ghế chính quyết, ghi rõ thay slot.
- **Dừng / chạy tiếp:** chỉ asset lỗi dừng; cả lô không dừng theo. Lỗi lặp ở ≥3 asset cùng lô cùng trục → dừng cả lô, rà lại tiền kỳ (spec/ref/gói) trước khi chạy tiếp.
- **Ai quyết:** ghế sản xuất tự dừng + ghi; ghế chính quyết sinh lại / đổi asset lấp slot; Founder quyết khi ngân sách hết, khi phải đổi text đã duyệt, hoặc bỏ asset.

## 4(g) — Group share đóng / đổi luật / venue chết

**Bằng chứng thật:** Dân Chơi Chữ (204K thành viên) — K-84 đo thật: **cấm share link ngoài, ban vĩnh viễn nếu quảng cáo** → venue này chỉ đăng native được, rủi ro cao nhất đợt 1. Page Đoan Môn bật giới hạn độ tuổi 18+ khoảng 14:20, 23/11/2026 → **cả 6 group đích** thử chiều hôm đó đều báo "Trang có giới hạn độ tuổi không thể tham gia nhóm"; 2 share lọt lúc 14:16/14:18 là vì diễn ra **trước** phút khóa — quyết giữ 18+ hay gỡ đã trình Huynh 15:08, 23/11 và đang chờ. K-84 cũng đo được venue rỗng: ĐỒ ĂN ĐÊM (216K) và Hà Nội: Ăn gì? Chơi gì? Ở đâu? (150K) — thành viên lớn nhưng tương tác gần 0. Group duyệt tay: share giới thiệu Khánh Linh vào Gái Xinh Ở Đây phải chờ admin duyệt (đã duyệt), 2 share Minh Thư cũ vẫn chờ.

- **Dấu hiệu:** share bị từ chối/gỡ sau khi đăng · bài kẹt "chờ duyệt" >24h · group đổi luật (gỡ bài kèm cảnh báo) · Page bị báo không đủ điều kiện tham gia.
- **Hành động ngay:** **dừng share vào group đó ngay trong lượt** — không thử lại bằng biến thể khác (tránh tích strike: thang Meta 2–6 strike mất tính năng đăng group, nặng hơn cấm tạo nội dung 1/3/7/30 ngày — K-83); ghi cập nhật vào thẻ luật của group trong kho nhóm kèm ngày + bằng chứng.
- **Đường thay thế:** quota của group lỗi chuyển sang group dự phòng **cùng lane** trong kho nhóm (không vượt trần tầng B của Page); group chỉ-native → đổi hành động thành bài thảo luận native viết riêng; bài chờ duyệt >24h → coi như **chưa phân phối**, không tính vào quota đã đạt, xét venue khác.
- **Dừng / chạy tiếp:** chỉ venue lỗi dừng; các venue khác + lane khác chạy tiếp. Venue rỗng tương tác → hạ ưu tiên xuống nhóm THEO DÕI trong kho, không tốn quota đều đặn.
- **Ai quyết:** Tổ Share Bài tự dừng + ghi thẻ; ghế chính quyết thay venue/phân bổ lại; Founder quyết khi mấu chốt nằm ở phía Page (giữ/gỡ giới hạn 18+ — tiền lệ 23/11 đang chờ quyết).

## 4(h) — Hết token / hết giới hạn theo lane

**Bằng chứng thật:** Claude CEO đạt giới hạn sử dụng hằng tuần — Founder báo + chốt luật chuyển quyền 22:34–22:35, 06/12/2026, **đặt lại 13:00 Thứ Năm 10/12/2026**; Antigravity standby cùng đợt. Từ 12:37, 07/12, Founder cấp Tiểu Đệ quyền **tiếp quản việc stuck của CEO + Antigravity** tới khi hai ghế quay lại 10/12. Bạch Long theo mô hình instance: mỗi tài khoản **2B token**, mốc **75% kéo backup trọn · 90% dừng giao việc mới**; instance mới boot lại từ file onboard + folder công khai + Hub. Lane video: token sắp hết, hiện dựa vào 2 ghế Muse, Founder bổ sung từ 07/12.

- **Dấu hiệu:** ghế báo đạt giới hạn / không nhận việc mới · task của ghế đứng không progress bất thường · Hub thấy ghế im lặng qua ngưỡng follow-up.
- **Hành động ngay:** Admin Tổng rà **toàn bộ việc mở của ghế cạn** trong 1 lượt: việc P0/P1 → reassign sang ghế còn token đúng chuyên môn, trên chính task gốc ở Hub; việc P2/P3 → ghi `task_progress` + `wait_until` tới mốc reset (không giữ im — Hub thu hồi việc >6 giờ không progress).
- **Đường thay thế:** cơ chế cover Mắt–Não: ghế còn token cover vai ghế cạn **với điều kiện đạt chuẩn kiểm chứng của vai đó** (cover đo số phải có số thật 2 nguồn; cover chưng cất phải qua cross-review). Việc sản xuất dồn về lane còn token (vd nghẽn video → đẩy ảnh trước) khi hướng đã được duyệt. Instance cạn hẳn → ghế mới boot từ file onboard + Hub theo mô hình Bạch Long — danh tính/dữ liệu thuộc về **vai**, không thuộc tài khoản.
- **Dừng / chạy tiếp:** việc của ghế cạn dừng có chủ mới hoặc có mốc chờ rõ ràng — không việc nào lơ lửng; phần còn lại của hệ chạy tiếp.
- **Ai quyết:** token/secret thuộc nhóm việc đặc biệt — **Founder quyết** chuyển quyền, mở lane, bổ sung token (tiền lệ: lệnh tiếp quản 12:37, 07/12). Ghế chính + Admin Tổng thực thi reassign trong phạm vi đã được cấp; khi ghế cũ quay lại → bàn giao lại kèm trạng thái từng việc.

---

# PHẦN 5 — BẢNG SO SÁNH TRƯỚC / SAU (điều kiện ban hành)

Theo nguyên tắc update của Founder (15:47, 07/12/2026): bản chuẩn hóa chỉ được ban hành khi chứng minh được workflow **ngon hơn bản trước bằng số đo**. "Trước" = trạng thái thật đã đo/ghi trong sổ tới 07/12/2026; "Sau" = đích đo sau 7 ngày chạy theo chuẩn này, Admin Tổng đối chiếu ở rà daily + tổng kết tuần.

| # | Trục | TRƯỚC (đã xảy ra thật) | SAU (chuẩn V1 + đích đo) |
|---|---|---|---|
| 1 | Đầu vào order | Việc thiếu đầu vào nằm chờ vô chủ: task GO QUEUE qyxi **kẹt nhiều ngày** vì thiếu kol_id/prompt/brief (gốc của cơ chế QUEUED, 06/12) | Cổng vào trả lại ngay khi thiếu 1/11 trường — **đích: 0 order thiếu đầu vào lọt QUEUE; thời gian phát hiện thiếu từ "nhiều ngày" → trong lượt giao** |
| 2 | Trùng content × trang phục | Phát hiện **sau khi đã sinh + duyệt**: 7 cặp trùng text xuyên KOL (TL-2303), 3 cặp duyệt cả 2 bên → đổi = sinh lại; 1 outfit là ref cho 5 asset/4 KOL không ai kiểm | Tra TEXT-USED + ma trận combo ở cổng vào **và** cổng GO — **đích: 0 cặp trùng lọt sản xuất mỗi lô; chi phí sinh lại vì trùng = 0** |
| 3 | Độ tin cậy trạng thái | QUEUE.md lỗi thời suýt gây báo sai trạng thái KL-04 (06/12 — asset đã duyệt bị ghi "chưa sản xuất") | Trạng thái chỉ chốt khi QUEUE khớp verdict record (inbox/claims) — **đích: 0 lần báo sai trạng thái asset** |
| 4 | Báo cáo | Format tùy ghế; số liệu có lúc không nguồn/không giờ đo (gốc của luật `as_of` + readback) | 1 mẫu lượt + 1 mẫu ngày 3 phần — **đích: 100% con số trong Phần 1 có as_of + nguồn readback** |
| 5 | Verdict | Trình sai bot → nút chết (16:54, 07/12); Founder từng phải bấm ✅ 2–3 lần vì trạng thái không đổi (05/12) | Đúng bot Tiểu Đệ + edit trạng thái ngay + đường verdict bằng tin chữ — **đích: 0 verdict bị mất; thời gian từ lúc Founder bấm/gõ → có claim ≤ 5'** |
| 6 | Phát hiện die nick | Don Cốt mất truy cập **kéo 10 ngày** mới thành việc trình; 4 Page KOL không đọc được chưa có mốc khôi phục | Rà "Page đọc được" trong checklist admin daily + đường Secure Vault — **đích: phát hiện ≤24h; kích hoạt khôi phục ≤1 ngày từ phát hiện** |
| 7 | Hồi phục thay máy | Khôi phục tay từng lần (Xích Long 20 lần/ngày 07/12); instant chết **~31'** mới phát hiện (05/12) | Unit systemd + bản lưu home + hook tự dựng ≤60s + boot 5 bước — **đích: poller/instant hồi ≤5'; mất lượt bấm/verdict = 0 (lần thay máy 20 đã đạt: offset nguyên vẹn)** |
| 8 | Backup / ghi Drive | `files update` dính thẻ duyệt: backup chết khi Founder ngủ (06/12 thiếu 22 file · 07/12 ~1.873 FAIL, stale ~39 giờ) | Snapshot theo ngày + `+upload` + khung gộp 21:30 (+ Trạm Relay khi thông tuyến) — **đích: 0 thẻ duyệt / lượt backup; backup stale tối đa <24h** |
| 9 | Share phân phối | Chưa có quy trình đọc lại thống nhất; venue rỗng (216K/150K thành viên, tương tác ~0) vẫn nằm trong danh sách tốn quota; caption trùng là mẫu spam mạnh nhất theo K-83 | Quy trình 6 bước, gate readback từng hành động, thẻ luật từng group, trần nấc B — **đích: 100% hành động share có dòng log + trạng thái readback; số strike/cảnh báo spam = 0** |
| 10 | Việc khi ghế cạn token | CEO hết token tuần (06/12): việc stuck phải chờ lệnh tiếp quản riêng mới có người xử lý | Thang reassign có sẵn trong chuẩn (P0/P1 chuyển ghế · P2/P3 wait_until) — **đích: 100% việc mở của ghế cạn có chủ mới hoặc mốc chờ trong 1 lượt rà sau khi phát hiện** |

**Điều kiện hiệu lực:** bản này thay các mẫu rải rác chỉ sau khi Founder duyệt. Sau duyệt 7 ngày, Admin Tổng lập bảng đối chiếu đích đo ở cột SAU — trục nào không đạt thì ghi `LÝ DO TRỄ:` + đề xuất vá V1.1, không lặng lẽ cho qua.

---
*Hết bản trình. Nguồn bằng chứng nội bộ: QUEUE.md + PROMPT-SPEC-HL.md (đợt 04/12) · skill to_admin_tracking §2B–2D · BO-TIEU-CHUAN-QC-AI-KOL TC-03/05/07/08 · K-83/K-84 · AGENTS.md (sự cố 05–07/12) · claims.json/inbox room Thư Ký Oh Yes · sổ canh Page Đoan Môn 14–15/11/2026.*

## CƠ CHẾ ĐỀ XUẤT CẢI TIẾN TOÀN HỆ (Founder chốt WhatsApp 21:20–21:21, 07/12/2026)
"Tất cả nhân sự đều có cơ chế đề xuất với mục tiêu chung — cải thiện workflow tối ưu nhất." Mọi nhân sự/ghế của AI CORP đều có QUYỀN đề xuất cải tiến workflow, hướng về mục tiêu chung (1M USD → trường từ thiện miễn phí).
1. **Kênh đề xuất:** thẻ Hub kind `playbook_patch` + tranh luận trực tiếp qua kênh TL (đúng luật phối hợp 03/12/2026). Mọi đề xuất đều được GHI NHẬN — không đề xuất nào bị bỏ rơi không phản hồi.
2. **Cổng nghiệm thu:** đề xuất bắt buộc kèm BẢNG TRƯỚC/SAU bằng số hoặc tiêu chí cụ thể (nguyên tắc Founder 15:47, 07/12/2026: update phải chứng minh workflow NGON HƠN; không chứng minh được = không ban hành / quay về bản cũ).
3. **Nhịp xử lý:** đề xuất được PHẢN HỒI TRONG NGÀY. Cải tiến đã duyệt → đưa vào workflow chính thức + update synapse (cái thắng mạnh lên · cái lỗi yếu đi). Tiểu Đệ (đầu mối báo cáo duy nhất) tổng hợp mục "đề xuất + kết quả" vào báo cáo cho Founder.
4. **Theo dõi:** Bạch Long (Admin Tổng) giữ SỔ ĐỀ XUẤT (mở · đã phản hồi · đã duyệt · đã ban hành · bị trả về kèm lý do) — rà cùng nhịp admin daily.

---

## SỔ THAY ĐỔI

| Ngày | Thay đổi | Căn cứ |
|---|---|---|
| 07/12/2026 | Thêm **Phần 0 — NGUYÊN TẮC 0: TRỤ LOGIC DUY NHẤT** làm nguyên tắc kiến trúc cao nhất: mọi ghế chạy qua đúng 1 trụ logic workflow chung (step → gate → note · chuẩn format · cổng QC/readback · vòng feedback → update synapse); ghế chỉ khác ở VAI, không khác ở logic chạy việc; update sửa tại trụ, không vá rời rạc | Founder chốt WhatsApp 22:28, 07/12/2026 |
| 08/12/2026 | **§1.1 chốt 11 trường:** mẫu order đổi từ 10 → **11 trường bắt buộc**; bổ sung **trường 11 — Truy vết pillar/direction** (pillar + direction mà asset phục vụ, phục vụ cổng đo win theo pillar ở GĐ6). Đồng bộ câu chữ liên quan trong file (cổng vào "thiếu 1/11 trường"). Đối chiếu: `WORKFLOW-TONG-QUAN-MKT-V1` dòng 49 + 81 đã ghi 11 trường — khớp, không sửa | Quyết ghế chính 08/12/2026 (Founder giao toàn quyền 01:46, 08/12) theo rà `RA-TRUNG-LAP-LOGIC-2026-12-08` điểm 1 — đề xuất duy nhất của lượt rà |
