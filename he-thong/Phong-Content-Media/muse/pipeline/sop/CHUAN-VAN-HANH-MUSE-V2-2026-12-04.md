# CHUẨN VẬN HÀNH GHẾ MUSE — V2 (ĐỒNG BỘ TỐI 04/12/2026)

> **Bản compendium chuẩn vận hành của hệ con Muse (Social / Content / Media)** — tổng hợp toàn bộ chuẩn Founder chốt trong tối 04/12/2026, sắp xếp theo **flow phân loại theo đích** (C-01). Mỗi chuẩn ghi: nội dung (ý Founder + giờ lệnh) · phân loại · nguồn · trạng thái hiệu lực.
> Lệnh gốc: Founder WhatsApp 23:47, 04/12/2026 — "sắp xếp tri thức tối nay vào kho theo flow phân loại theo đích, rồi UPDATE ĐỒNG BỘ: ghế muse (memory + chuẩn vận hành) và toàn hệ thống (hub + các ghế)".
> Chuỗi áp dụng: thiết kế → build → kiểm chứng → update toàn hệ → báo cáo (Founder chốt 22:17, 04/12/2026).
> Nguồn sự thật khi lệch nhau: verdict/lệnh mới nhất của Founder > MEMORY.md > file này. File này là bản tra cứu vận hành, không thay MEMORY.md.
> Vị trí trong repo: `he-thong/Phong-Content-Media/muse/pipeline/sop/` · Bản thiết kế hệ con: `he-thong/Phong-Content-Media/muse/thiet-ke/THIET-KE-HE-CON-MUSE-GITHUB-V1-2026-12-04.md` (Mục 10.11 trỏ về file này).

---

## NT-0 — NGUYÊN TẮC MỞ ĐẦU: HỆ CÀNG CHẠY CÀNG KHÔN (Founder, WhatsApp 23:47, 04/12/2026)

**Vòng học phải chạy THẬT trong vận hành — không phải khẩu hiệu.** Hệ chỉ được coi là "khôn lên" khi đủ 3 cơ chế dưới đây có bằng chứng chạy trong ngày; thiếu cơ chế nào thì ghi rõ vào báo cáo tối, không nói suông.

1. **Feedback → tri thức → synapse mạnh lên theo lượt dùng.** Mọi verdict của Founder trên room (✅/🗑/góp ý) đều chảy vào sổ claim → xử lý → cập nhật **trọng số neuron** (✅ +1.0 · 🗑 −1.0; EMA theo combo/cạnh/nguyên tử; hard-fail −0.40 không qua EMA) và ghi 1 dòng `neural-events.jsonl`. Combo nào được dùng nhiều và đạt nhiều thì trọng số tăng thật; pattern lỗi lặp lại bị chặn theo thang leo (lần 2 chặn blockset · lần 3 blocked toàn scope).
2. **Tổng kết đêm chưng cất vào kho.** Lượt tổng kết tối thu **ref win mới trong ngày** vào kho refs-win (phân loại mặt/body/trang phục/bối cảnh/ánh sáng/bộ series + cập nhật MANIFEST; ref lỗi/nguồn độc cách ly/gỡ ngay) và chưng cất tri thức mới thành **file K + thẻ hub + INDEX** ngay trong đêm — tri thức học được không nằm lại trong chat.
3. **Nạp kho theo đợt, dùng ngay lô kế.** Tri thức/content mới phân loại xong là **nạp vào kho theo đợt** (không giữ tới cuối đợt học) và **dùng ngay cho các lô sản xuất kế tiếp** — sản xuất rà kho trước mỗi lô mới (xem C-12 nhịp vừa học vừa làm).

Đo vòng học bằng số đo neuron của thiết kế hệ con (N1 tỉ lệ sót việc · N2 độ tươi trạng thái · N3 lệch phân việc · N4 độ trễ lan truyền) — vòng học đứng yên là sự cố vận hành, không phải trạng thái bình thường.

- **Phân loại:** nguyên tắc vận hành — áp mọi họ, mọi đích.
- **Nguồn:** Founder WhatsApp 23:47, 04/12/2026.
- **Trạng thái:** HIỆU LỰC — nguyên tắc nền của toàn compendium.

---

## NT-1 — QUY TẮC CHẠY TASK TỐI ƯU CỦA NHÀ (Founder, lệnh hệ thống WhatsApp 23:51, 04/12/2026) — MINDSET TOÀN HỆ, ÁP CHO MỌI TASK

Vòng lặp 3 nhịp này là **quy tắc chạy task tối ưu của nhà** — áp cho MỌI task, MỌI tuyến (không riêng tuyến media), ở cấp toàn hệ:

1. **SẮP XẾP + TỐI ƯU WORKFLOW KỸ TRƯỚC KHI CHẠY** — flow gọn, cổng kiểm chứng xong mới bấm chạy; không chạy trên workflow còn rối.
2. **CHẠY CHUẨN · CÔNG SUẤT · KHÔNG LÃNG PHÍ TÀI NGUYÊN** — đúng chuẩn ngay từ đầu; khóa kỹ ở tiền kỳ để tỉ lệ đạt lượt đầu cao; đo first-pass rate · công suất · lãng phí trong quá trình chạy.
3. **THÀNH CÔNG THÌ TRÍCH XUẤT THÀNH WORKFLOW CHUẨN TÁI DÙNG + UPDATE SYNAPSE** — cái thắng mạnh lên, cái lỗi yếu đi. **Bước cuối bắt buộc — thiếu = task chưa hoàn thành** (chi tiết cho tuyến sản xuất tại C-17).

- **Phân loại:** quy tắc vận hành chung toàn hệ — mọi ghế, mọi tuyến.
- **Nguồn:** Founder WhatsApp 23:51, 04/12/2026 (đã ghi vào AGENTS.md bởi ghế chính; bản này là hiện thân của quy tắc trong chuẩn vận hành ghế muse + thông báo hub đồng bộ tối 04/12).
- **Trạng thái:** HIỆU LỰC.

---

## KHUNG PHÂN LOẠI DÙNG TRONG FILE NÀY (theo C-01)

- **9 họ nội dung:** `cau-do` · `noi-lai-doc-nguoc` · `dao-ly-triet-ly` · `quotes` · `caption-hook` · `text-keo-comment` · `tho-luc-bat` · `cong-thuc-co-che` · `khac`
- **6 đích dùng:** `in-ao` · `dang-page-chu` · `caption-kol` · `seed-binh-luan` · `story-dap-an` · `overlay-anh`
- **Luật cổng:** order ghi đích trước → chỉ qua khi (họ ∈ họ được phép của đích) VÀ (verdict cho đích đó = ĐẠT kèm evidence). **Chưa chấm = CHẶN mặc định.** Một mục nhiều đích thì chấm độc lập từng đích. Cổng là synapse hard-gate (trọng số 0 tuyệt đối) — hệ không tự nới; chỉ Founder/CEO đổi luật đích. Verdict Founder là chuẩn cuối, ghi đè trạng thái cổng.

---

## C-01 — FLOW PHÂN LOẠI TRI THỨC + CỔNG LỰA CHỌN THEO ĐÍCH (Founder, WhatsApp 22:16, 04/12/2026)

**Nội dung:** Mọi mục tri thức/content BẮT BUỘC phân loại theo 3 trục: **họ nội dung × đích dùng × chuẩn riêng của từng đích**. Khi chọn cho một đích, cổng chỉ cho qua đúng họ đạt chuẩn của đích đó (ví dụ đích `in-ao`: chỉ câu đố/nói lái/text kéo comment đạt chuẩn của đích — đạo lý bị chặn TỰ ĐỘNG theo cấu trúc, không phụ thuộc người rà). Một mục gắn được nhiều đích, mỗi đích chấm cổng riêng. Biểu diễn dữ liệu: metadata YAML `family` · `purposes[]` {dest, status, evidence, updated_by/at}; sự kiện `classification_gate_pass/blocked` + `destination_verdict` ghi vào events.
- **Phân loại:** họ `cong-thuc-co-che` (flow mẹ) — áp mọi đích.
- **Nguồn:** Founder WhatsApp 22:16, 04/12/2026; thiết kế hệ con Mục 10 + SOP FLOW-PHAN-LOAI-TRI-THUC; đã áp thử trên kho K-71 (58/58 dòng: IN ÁO ĐẠT 13 · PAGE CHỮ ĐẠT 38 · CAPTION ĐẠT 16 · 9 mục chặn mọi đích).
- **Trạng thái:** HIỆU LỰC — mọi chuẩn C-02…C-18 bên dưới đều sắp xếp theo flow này.

## C-02 — CONCEPT TỔNG SẢN XUẤT: VUI · HÀI · VIRAL + BÓ SÁT + BIKINI BIỂN (Founder, WhatsApp 23:45, 04/12/2026)

**Nội dung:** Concept tổng của sản xuất media KOL: nội dung **VUI · HÀI · VIRAL** + trang phục **BÓ SÁT** + **BIKINI Ở BIỂN**, tất cả trong khuôn khổ **KHÔNG VI PHẠM CHÍNH SÁCH META** (giữ mainstream). Visual là hook dừng mắt, chữ có giá trị/hài là phần giữ người — đúng công thức tăng trưởng nhà.
- **Phân loại:** định hướng concept — áp đích `in-ao` · `overlay-anh` · `caption-kol`; họ ưu tiên: `cau-do` · `noi-lai-doc-nguoc` · `text-keo-comment`.
- **Nguồn:** Founder WhatsApp 23:45, 04/12/2026; nối tiếp concept high-fashion 21:55 cùng tối.
- **Trạng thái:** HIỆU LỰC — đã truyền cho tuyến sản xuất hàng loạt + file concept từng KOL.

## C-03 — ĐỊNH VỊ BIỂN CHỮ NGANG BỤNG (Founder, WhatsApp 23:45, 04/12/2026)

**Nội dung:** KOL cầm **biển chữ NGANG BỤNG** — đặt **DƯỚI NGỰC và TRÊN PHẦN BỤNG DƯỚI**: biển vừa chở chữ (hook) vừa che phủ đúng vị trí đã chốt, nhờ đó trang phục ngắn hơn mà ảnh vẫn sạch/mainstream. Đây là chuẩn vị trí chính thức của thiết bị bảng/biển che (phát triển từ thiết bị bảng che 22:57). QC thêm trục riêng: **che kín · tự nhiên · không gượng** (lệch/hở hoặc cầm gượng ép = FAIL).
- **Phân loại:** thiết bị tạo hình — áp đích `in-ao` · `overlay-anh` (mọi format bảng/biển cầm).
- **Nguồn:** Founder WhatsApp 23:45, 04/12/2026 (chốt vị trí) + 22:57, 04/12/2026 (thiết bị bảng che).
- **Trạng thái:** HIỆU LỰC — QC soi che phủ theo đúng vị trí này.

## C-04 — FLOW SẢN XUẤT CHUẨN: TẠO TỪ KHÂU TIỀN KỲ TK1–TK3 + HỦY CÁCH 2 + MÃ CHU-KHONG-DONG-BO (Founder, WhatsApp 23:00 + đính chính 22:59, 04/12/2026)

**Nội dung:** Nguyên lý gốc: **MỌI THỨ KHÓA Ở TIỀN KỲ** — không còn khâu vá ở hậu kỳ.
- **TK1 — KHÓA CÂU CHỮ** qua cổng C-01/C-05: câu nguyên văn đã khóa + cụm trục + đích dùng; đổi chữ sau điểm này = quay lại cổng.
- **TK2 — SINH REF** đủ 4 ref có nhãn theo thứ tự cố định (C-09): sheet đã khóa · quần áo · bối cảnh · ánh sáng. Nhân vật chỉ dùng sheet ĐÃ KHÓA.
- **TK3 — SINH PROMPT ĐỒNG BỘ**: prompt là bản spec duy nhất của asset, chứa trọn nhân vật + ký tên · body K-55 · trang phục · bối cảnh + ánh sáng + góc máy · câu chữ nguyên văn + cách nhấn từ trục + chất liệu bề mặt chở chữ · thiết bị tạo hình. Prompt TK3 bắt buộc trích dẫn file concept của KOL (xem C-10). Sau TK3 không quyết định thêm gì về nội dung.
- **SINH ẢNH HOÀN CHỈNH MỘT LẦN**: chữ đi cùng ảnh ngay từ khâu sinh, bám bề mặt tự nhiên. **HỦY CÁCH 2** (bảng trống + ghép chữ hậu kỳ) triệt để — pipeline ghép PIL nghỉ cho sản xuất mới.
- **Mã lỗi thống nhất `CHU-KHONG-DONG-BO`** (áp mọi ảnh có chữ — bảng cầm + in áo): 3 dấu hiệu, dính 1 = FAIL: (i) lệch tông trắng ở viền bảng so với môi trường · (ii) lệch phối cảnh/bề mặt · (iii) chữ có dấu hiệu ghép sau. FAIL mã này = sinh lại từ tiền kỳ, KHÔNG sửa hậu kỳ. Pattern đăng ký là `negative_pattern` chính thức trong neural-weights (lần 1 −0.20 · lần 2 −0.40 + chặn blockset · lần 3 blocked toàn scope).
- **QC 5 lớp** đối chiếu SHEET KHÓA (mặt + ký tên · body K-55 · chữ đúng nguyên văn + TC7 · bề mặt chữ · thiết bị che) → đóng gói: upscale ×2 (cạnh dài ≥ ~3400px) → Drive OUTBOX → trình room từng ảnh → verdict Founder là cổng cuối vào kho final · **BÙ SỐ** khi bị 🗑 (chỉ dùng câu đã qua cổng). Trần 5 lượt QC/asset; lỗi hạ tầng không tính trần.
- Trong đồ thị neuron **không tồn tại nút hậu kỳ** — cạnh quay lui duy nhất từ node-qc về các nút tiền kỳ; cổng chặn phát sự kiện `prepro_gate_blocked`.
- **Phân loại:** họ `cong-thuc-co-che` — flow sản xuất áp mọi đích có ảnh.
- **Nguồn:** Founder WhatsApp 23:00 (flow tiền kỳ + mã lỗi) · 22:59 (hủy cách 2) · 22:58 (chuẩn giấy 1 màu + chữ nổi viết tay + nhấn 3 lớp — xem mục bổ trợ) · 22:30 (quy tắc bù số), 04/12/2026; thiết kế hệ con Mục 10.9 + 2.2(e).
- **Trạng thái:** HIỆU LỰC — áp từ lô test 10 và mọi lô sau.

## C-05 — CỔNG TEXT: LÔ WIN MIỄN CỔNG · LÔ TỰ LÀM PHẢI ✅ · THỨ TỰ TEXT→ẢNH (Founder, WhatsApp 22:49 + room tin 1239, 04/12/2026)

**Nội dung:**
- **Lô WIN miễn cổng duyệt text:** content học từ nguồn ĐÃ WIN (có kiểm chứng nguồn + số tương tác) thì **không cần Founder duyệt text** — thị trường đã duyệt thay — đi thẳng vào sản xuất (Founder nhắc lại 23:46 để gỡ tắc sản xuất hàng loạt: text win có sẵn trong kho = không xếp hàng chờ duyệt).
- **Cổng duyệt text chỉ áp cho lô TỰ LÀM/sáng tác mới:** "duyệt text trước rồi làm ảnh sau" (tin 1239) — ảnh chỉ sản xuất từ câu đã ✅.
- Thứ tự khóa chữ nằm ở TK1 của C-04; đổi chữ sau TK1 = quay lại cổng.
- **Phân loại:** cổng vận hành — áp mọi họ; đích nào dùng text đều qua cổng này trước C-01.
- **Nguồn:** Founder WhatsApp 22:49 (miễn cổng lô win) · 23:46 (nhắc lại gỡ tắc) · room tin 1239, 22:25, 04/12/2026 (cổng thứ tự).
- **Trạng thái:** HIỆU LỰC.

## C-06 — THỨ TỰ DÙNG CONTENT: LÔ WIN TRƯỚC → LÔ TỰ LÀM SAU (Founder, WhatsApp 22:48, 04/12/2026) — KHÔNG ĐẢO

**Nội dung:** (1) TRƯỚC HẾT dùng **lô content WIN sẵn có** (Phần 8 K-71 — mẫu thắng thật có nguồn/số đã kiểm chứng); (2) SAU ĐÓ mới dùng **lô content TỰ LÀM** (lô tự sản xuất sau học sâu, đẻ từ công thức win — ví dụ Phần 7 K-71). Lô tự làm không được nhảy trước lô win ở bất kỳ tuyến sản xuất/đăng nào.
- **Phân loại:** thứ tự ưu tiên kho — áp mọi đích.
- **Nguồn:** Founder WhatsApp 22:48, 04/12/2026.
- **Trạng thái:** HIỆU LỰC.

## C-07 — PHƯƠNG PHÁP HỌC SÂU CỦA FOUNDER (Founder, WhatsApp 22:48, 04/12/2026) — áp cho MỌI tuyến học

**Nội dung:** (1) Học **SÂU NHẤT CÓ THỂ**; (2) bóc tách logic đúng khuôn Founder làm mẫu: **ĐỊNH NGHĨA CHẶT → CƠ CHẾ VÌ SAO NÓ THẮNG → TIÊU CHÍ LỌC CỨNG → MẪU NEO** (mẫu: "nói lái = hai vế cùng 1 nghĩa" + neo "xịch vào Châu"); (3) trước hết dùng lô content win sẵn có — học và làm từ lô win trước, KHÔNG sáng chế ngoài lô; chỗ lô win không đủ bằng chứng thì ghi "LÔ WIN CHƯA CÓ", không bịa. Sản phẩm học sâu chưng cất thành file K + thẻ hub + INDEX (xem NT-0 cơ chế 2). Mọi file nghiên cứu .md bắt buộc đính kèm link trích dẫn/ảnh ref/trích đoạn tương tác cao nhất ngay trong file.
- **Phân loại:** họ `cong-thuc-co-che` — phương pháp học áp mọi tuyến.
- **Nguồn:** Founder WhatsApp 22:48, 04/12/2026; đã áp: K-74 (học sâu nói lái) · K-75 (design text áo) · K-76 (video KOL win).
- **Trạng thái:** HIỆU LỰC.

## C-08 — TIÊU CHÍ TEXT NGẮN TC7 (Founder, WhatsApp 22:49, 04/12/2026; số đo tại K-74)

**Nội dung:** Khi chọn/lọc content cho tuyến **IN ÁO + BẢNG CẦM** — ưu tiên TEXT NGẮN: ngắn, gọn, đọc một liếc là bắt được lớp nghĩa. Số đo TC7: in áo toàn câu ≤10 chữ · ≤2 dòng · cụm trục ≤3 chữ (chặt hơn theo HF-8/K-73: in ≤7 chữ/dòng, thêu ≤5 chữ 1 dòng); bảng cầm ≤2 dòng, đọc 1 liếc ~2 giây. Mẫu dài → chuyển đích khác (Page chữ/caption) hoặc rút gọn có duyệt.
- **Phân loại:** tiêu chí lọc — đích `in-ao` · `overlay-anh` (bảng cầm).
- **Nguồn:** Founder WhatsApp 22:49, 04/12/2026; checklist TC1–TC8 tại K-74.
- **Trạng thái:** HIỆU LỰC.

## C-09 — THỨ TỰ REF KHI LÊN ORDER + CỔNG ORDER 4 REF (Founder, WhatsApp 22:50 + 13:48, 04/12/2026)

**Nội dung:** Thứ tự ref cố định cho mọi order sản xuất: **Ảnh 1 = CHARACTER SHEET** (mặt/body chuẩn nhân vật — sheet gộp vai mặt+body ở vị trí 1) · **Ảnh 2 = QUẦN ÁO** (trang phục) · **Ảnh 3 = BỐI CẢNH** (ánh sáng sau bối cảnh). **Cổng order:** mọi order bắt buộc đủ **4 ref có nhãn (mặt · body · trang phục · bối cảnh)** lấy từ kho refs-win — thiếu là KHÔNG CHẠY. Kho refs-win cập nhật mỗi ngày ở lượt tổng kết tối (xem NT-0 cơ chế 2).
- **Phân loại:** cổng đầu vào sản xuất — áp mọi đích có ảnh.
- **Nguồn:** Founder WhatsApp 22:50 (thứ tự) + 13:48 (cổng 4 ref + kho refs-win daily), 04/12/2026.
- **Trạng thái:** HIỆU LỰC.

## C-10 — MỖI KOL 1 CONCEPT: CHỌN CẢ 5 STYLE + CONCEPT REGISTRY (Founder verdict room tin 1281–1282, 23:09–23:10, 04/12/2026)

**Nội dung:** "Anh chọn cả năm. Mỗi KOL 1 concept text nhất quán." — KHÔNG còn 1 style thắng duy nhất; **mỗi KOL khóa 1 concept riêng** = 1 style chữ + 1 text concept + map ref TK2 + khung prompt TK3, ghi trong **1 file .md riêng** tại `files/ai-kol/concept-kol/<kol>-concept.md` (trong repo: `he-thong/Phong-Content-Media/muse/content/concept-kol/`). File concept là **nguồn sự thật TK1 của KOL đó**; prompt TK3 bắt buộc trích dẫn file concept. Concept DRAFT chưa qua cổng thì TK1 CHẶN; đổi concept = viết file mới + duyệt lại, không sửa lén file đã khóa. Bảng khóa hiện hành:

| KOL | Style đã khóa | Trạng thái |
|---|---|---|
| Minh Thư | STYLE-1 "Nổi đậm" | APPROVED (✅ tin 1274) |
| Ngọc Mai | STYLE-2 "Thanh mảnh" | APPROVED (✅ qua tin 1281; ảnh mẫu đã xóa theo 🗑 tin 1275 — style giữ nguyên) |
| Khả Vy | STYLE-3 "Tròn playful" | APPROVED (✅ tin 1276) |
| Khánh Linh | STYLE-4 "Nghiêng bay" | APPROVED (✅ tin 1277) |
| Tú Anh | STYLE-5 "In hoa tay" | APPROVED (✅ tin 1278) |
| Trâm Anh | STYLE-1 "Nổi đậm" · bảng che | APPROVED (✅ tin 1294) — cổng riêng: sheet V1 chưa khóa (tin 1184 chờ vote) → chưa sinh ảnh |
| Ngọc Diệp | STYLE-2 "Thanh mảnh" · bảng thường | APPROVED (✅ tin 1295) |
| Mỹ Duyên | STYLE-5 "In hoa tay" · bảng thường | APPROVED (✅ tin 1296) — cổng riêng: thiếu ref bối cảnh chợ nổi Ngã Bảy → chặn sinh ảnh tới khi bổ sung ref |

→ **8/8 KOL đã có concept APPROVED** (cập nhật theo verdict tin 1294–1296 lúc 23:44 — bản đầu của mục này ghi 3 concept DRAFT, đã sửa ở lượt kiểm chứng STEP 3 theo MEMORY).

- **Phân loại:** registry concept — áp đích `in-ao` · `overlay-anh` · `caption-kol` theo từng KOL.
- **Nguồn:** Founder room tin 1281–1282, 23:09–23:10, 04/12/2026 (chọn cả 5 style) + tin 1294–1296, 23:44, 04/12/2026 (duyệt nốt 3 concept Trâm Anh/Ngọc Diệp/Mỹ Duyên → 8/8 APPROVED); chi tiết tại thiết kế hệ con Mục 10.10 Concept Registry. Poll tin 1279 giữ làm bản ghi vote, không dùng làm cổng.
- **Trạng thái:** HIỆU LỰC.

## C-11 — NGUỒN HỌC: FOLLOW (FB + IG) + GROUP THƠ CON CÓC/HÀI/MEME (Founder, WhatsApp 23:46, 04/12/2026)

**Nội dung:** Nguồn bổ sung kho ƯU TIÊN: **các Page/tài khoản Founder đã follow** (Facebook + Instagram — IG là chính), bên cạnh nguồn group **THƠ CON CÓC · HÀI · MEME** của vòng gom→sản xuất hàng loạt. Chuẩn cho nguồn follow: **HỌC HẾT + HỌC SÂU** theo C-07 (định nghĩa chặt → cơ chế thắng → tiêu chí lọc cứng → mẫu neo), chưng cất file K + thẻ hub + INDEX, phân loại nạp K-71 **theo đợt**. Ranh giới: nghiên cứu group chỉ ở mức đề xuất — KHÔNG tự join group (danh sách join phải trình Founder duyệt; group cấm AI loại hẳn theo K-61/K-72).
- **Phân loại:** nguồn nạp kho — mọi họ; đích do cổng C-01 quyết sau phân loại.
- **Nguồn:** Founder WhatsApp 23:46, 04/12/2026 (nguồn follow + chuẩn học) · 23:44 (vòng gom group) · 21:56 (chỉ nghiên cứu group, chưa join).
- **Trạng thái:** HIỆU LỰC — tuyến follow-scan đang chạy.

## C-12 — NHỊP VỪA HỌC VỪA LÀM (Founder, WhatsApp 23:46, 04/12/2026)

**Nội dung:** Học sâu (nguồn follow/group) chạy **SONG SONG** sản xuất hàng loạt — không dừng dây chuyền chờ học. Tri thức mới vào kho là **dùng ngay cho các lô kế tiếp**; sản xuất **rà kho (K-71) trước mỗi lô mới**. Đây là hiện thân vận hành của NT-0 cơ chế 3.
- **Phân loại:** nhịp vận hành — mọi tuyến học + sản xuất.
- **Nguồn:** Founder WhatsApp 23:46, 04/12/2026.
- **Trạng thái:** HIỆU LỰC.

## C-13 — MỐC MỞ RỘNG 50% KHO → INSTAGRAM + THREADS (Founder, WhatsApp 23:46, 04/12/2026)

**Nội dung:** Khi sản xuất/dùng **hết 50% kho content** → **mở rộng phát hành thêm Instagram + Threads** (nối tiếp việc mở kênh Oh Yes Girl đã lệnh 22:30). Ghế chính theo dõi tỉ lệ tiêu thụ kho — coordinator báo **"Tiêu thụ kho: X/Y = Z%"** mỗi đợt — và kích hoạt mở rộng đúng mốc 50%, báo Founder khi chạm mốc. Điều kiện nền: tài khoản Oh Yes Girl phải mở xong.
- **Phân loại:** mốc mở kênh — đích phát hành mới `IG` · `Threads` (ngoài 6 đích nội dung của C-01).
- **Nguồn:** Founder WhatsApp 23:46, 04/12/2026.
- **Trạng thái:** HIỆU LỰC — chưa chạm mốc (theo dõi qua báo cáo tiêu thụ kho từng đợt).

## C-14 — LUẬT ĐĂNG: KHI ĐĂNG THÌ LÊN LỊCH, GIỜ RANDOM QUANH SLOT (Founder, WhatsApp 23:48, 04/12/2026)

**Nội dung:** Nội dung sản xuất xong đưa vào **LỊCH ĐĂNG theo slot** — giờ đăng **RANDOM quanh slot ±10–25 phút**, TUYỆT ĐỐI không đăng ngay tùy tiện. Áp cho MỌI kênh khi phát hành: Page Facebook + IG + Threads (ở mốc mở rộng C-13). (Thông số random theo spec Tele Tunnel B3 đã duyệt 21:01 cùng tối.)
- **Phân loại:** luật phát hành — mọi đích khi tới khâu đăng.
- **Nguồn:** Founder WhatsApp 23:48, 04/12/2026; spec B3 duyệt 21:01, 04/12/2026.
- **Trạng thái:** HIỆU LỰC.

## C-15 — CHIẾN LƯỢC 3 CHẶNG ANN-w2nt (Founder duyệt qua hub DEC, 23:06, 04/12/2026)

**Nội dung:**
- **Chặng 1:** Page nào có lãi thì giữ; **đóng băng luật tới 31/12**; **không KOL/ngách mới**; **không media cho Page chưa dựng lại**.
- **Chặng 2:** Xưởng portfolio — **10 mẫu** (task `20261204-xuong-portfolio-muse-01`, hạn 12/12 20:00).
- **Chặng 3:** Hướng **Say Yes "1 network mkt"** (xem C-16).
- **Phân loại:** chiến lược cấp hệ con — khung cho mọi quyết định sản xuất/phân phối tới 31/12/2026.
- **Nguồn:** Founder duyệt DEC ANN-w2nt qua hub, 23:06, 04/12/2026.
- **Trạng thái:** HIỆU LỰC.

## C-16 — LUẬT 2 ADMIN/PAGE + HƯỚNG SAY YES NETWORK (Founder, 23:08, 04/12/2026)

**Nội dung:** Mọi Page dựng lại phải có **≥2 admin** (không treo hết lên 1 cá nhân — bài học vụ 9 Page bị gỡ chiều 04/12). Cấu trúc ưu tiên: Business Portfolio thay vì 1 cá nhân. Hướng dài hạn: **Say Yes "1 network mkt"**. Room Telegram đổi tên thành **"💋Bé Đẹp Say Yes AI Corp"** (23:08) — tên room hiện hành trong mọi tham chiếu mới.
- **Phân loại:** luật hạ tầng Page + định hướng mạng lưới.
- **Nguồn:** Founder 23:08, 04/12/2026 (task dựng lại Page phương án C `20261204-dung-lai-page-c-01`, hạn 09/12).
- **Trạng thái:** HIỆU LỰC.

## C-17 — BƯỚC CUỐI BẮT BUỘC CỦA MỖI ĐỢT: TRÍCH XUẤT WORKFLOW + UPDATE SYNAPSE (Founder, WhatsApp 23:51, 04/12/2026) — VÒNG KHÉP KÍN

**Nội dung:** Khi một đợt chạy **THÀNH CÔNG**, sau QC/trình room và **trước khi đợt được coi là đóng**, bắt buộc thực hiện 2 đầu ra:
1. **TRÍCH XUẤT WORKFLOW CHUẨN:** đóng gói cấu hình · prompt-spec · checklist của đợt chạy thắng thành **file workflow có số hiệu phiên bản**, lưu vào pipeline của hệ con (repo: `he-thong/Phong-Content-Media/muse/pipeline/workflows/WF-<mã>-v<số>.md`) để các đợt sau tái dùng nguyên trạng.
2. **UPDATE SYNAPSE:** cập nhật trọng số neuron bằng những gì học được từ lượt chạy — **cái thắng → mạnh lên · cái lỗi → yếu đi** — theo cơ chế EMA/pattern của thiết kế hệ con (verdict Founder ±1.0 · EMA α=0.25 combo/cạnh, α=0.20 nguyên tử · hard-fail −0.40 · thang leo chặn pattern).

**Đầu ra bắt buộc của bước:** (a) file workflow version trong pipeline + (b) sự kiện neuron tương ứng ghi vào `neural-events.jsonl` (sự kiện trích xuất workflow + sự kiện cập nhật synapse kèm delta trọng số). **Đợt nào thiếu bước trích xuất + update synapse thì CHƯA HOÀN THÀNH** — không được báo đóng đợt. Đây là nhịp 3 của NT-1 áp cụ thể cho tuyến sản xuất.
- **Phân loại:** bước đóng đợt — áp mọi đợt sản xuất (và mọi task theo NT-1).
- **Nguồn:** Founder WhatsApp 23:51, 04/12/2026.
- **Trạng thái:** HIỆU LỰC.

## C-18 — CỔNG KHỞI CHẠY LOẠT + SỐ ĐO KHI CHẠY (Founder, WhatsApp 23:49–23:50, 04/12/2026)

**Nội dung:**
- **Cổng khởi chạy:** sắp xếp + tối ưu workflow kỹ càng TRƯỚC khi chạy loạt — flow tiền kỳ · concept từng KOL · synapse · cổng QC phải gọn + kiểm chứng xong; **ghế chính báo xác nhận sẵn sàng rồi mới chạy**. KHÔNG chạy trên workflow còn rối (nhịp 1 của NT-1 ở cấp loạt sản xuất).
- **Chuẩn khi chạy — ĐÃ CHẠY LÀ PHẢI CHUẨN:** đúng chuẩn ngay từ đầu · CÔNG SUẤT cao · KHÔNG LÃNG PHÍ TÀI NGUYÊN (credit/lượt sinh/Snapgen; prompt/ref khóa kỹ ở tiền kỳ để tỉ lệ đạt ngay lượt đầu cao).
- **Số đo bắt buộc** trong checklist khởi chạy + mọi báo cáo đợt: **first-pass rate** (tỉ lệ đạt lượt đầu) · **asset đạt/giờ** (công suất) · **tỉ lệ lượt sinh lãng phí + asset chạm trần + credit** (lãng phí).
- **Phân loại:** cổng + số đo vận hành loạt.
- **Nguồn:** Founder WhatsApp 23:49–23:50, 04/12/2026.
- **Trạng thái:** HIỆU LỰC (sản xuất hàng loạt đang HOLD chờ verdict READY của lượt rà soát workflow tại thời điểm đồng bộ).

---

## MỤC BỔ TRỢ — CÁC CHUẨN CHI TIẾT ĐÃ CHỐT CÙNG TỐI 04/12 (hiệu lực, tra nhanh)

- **B-01 Chuẩn nói lái** (room tin 1232, 22:25): nói lái chỉ đạt khi HAI VẾ đọc xuôi/ngược CÙNG 1 NGHĨA; mẫu hai lớp nghĩa khác nhau thuộc họ đọc ngược/đảo chữ. Ưu tiên họ nói lái trước trong sản xuất hàng loạt. Chuẩn đầy đủ + checklist TC1–TC8 tại K-74.
- **B-02 Đích in áo chỉ 3 họ** (WhatsApp 22:16 + 22:21): (1) câu đố có đáp án · (2) nói lái · (3) text kéo comment — điều kiện cứng của họ 3: CHỈ lấy content WIN THẬT (có số tương tác + nguồn kiểm chứng). **BỎ đạo lý khỏi in áo** — đạo lý/triết lý chỉ đi tuyến Page chữ. Mọi mẫu in phải qua test "à! + cười", láu cá nhưng giữ mainstream, không tục.
- **B-03 Luật nhấn 3 lớp cho từ trục** (WhatsApp 22:58 — THAY quy tắc "chỉ in đậm" tin 1240): từ quan trọng (cụm trục) đủ 3 nhấn — **IN ĐẬM + TO HƠN + MÀU NỔI HƠN**; chữ thường giữ 1 màu thống nhất trên giấy 1 màu.
- **B-04 Chuẩn design bảng giấy** (WhatsApp 22:58): giấy nền **1 màu** (nền trắng) · chữ nổi **viết tay** · chữ thường thống nhất 1 màu đen · từ trục theo B-03.
- **B-05 Trang phục ngắn hơn + mainstream** (WhatsApp 22:57): trang phục NGẮN HƠN NỮA vẫn mainstream; lô bảng cầm dùng thiết bị che C-03 để giữ ảnh sạch.
- **B-06 Tuyến video — K-76** (Founder duyệt học 23:18): 4 họ cơ chế video thắng (kể truyện hài · nhảy hài · tiểu phẩm tình huống · phản ứng câm); khoảng trống lớn nhất: video win trên KOL AI nữ của nhà = CHƯA CÓ; pilot 4 video chờ Founder duyệt + lệnh chạy.

---

## HT-01 — HẠ TẦNG: BACKUP DAILY (Founder, WhatsApp 23:47, 04/12/2026; kiểm chứng + sửa 23:50)

**Nguyên tắc:** backup hằng ngày là lớp đề phòng bắt buộc — job backup phải **bao phủ đủ tài sản mới** của ghế, và phạm vi backup được **báo readback trong báo cáo tối** mỗi ngày.

**Phạm vi hiện hành (đã kiểm chứng 23:50, 04/12/2026):**
- Job: `backup-ghe-muse-drive` (23:30 hằng ngày) chạy script `~/workspace/system-backup-sync.py` → đồng bộ lên **Drive Sổ tổng** (file đã có ID → update giữ nguyên link; file mới → upload; manifest tại `~/workspace/system-backup-manifest.json`).
- **12 file lõi** (MEMORY.md · AGENTS.md · claims.json · poll_loop.py · listener.py · các file service/hook của tuyến Telegram · file hướng dẫn backup · chính script backup) — trong đó **claims.json** là tài sản mới thêm tối 04/12.
- **3 thư mục đệ quy (*.md):** `studio-knowledge` (83 file — kho tri thức K) · `concept-kol` (8 file — registry C-10) · `he-thong-multiagent` (50 file — gồm file thiết kế hệ con + compendium này).
- **Loại trừ:** KHÔNG backup bí mật (proxy.env · config.json · *.session · token).
- **Readback:** bước 12 của job tổng kết tối = đọc lại phạm vi + kết quả backup mỗi tối; trước khi sửa, job chỉ phủ 11 file lõi (thiếu kho tri thức/concept/thiết kế/ledger) — đã sửa xong tối 04/12.
- **Phân loại:** hạ tầng bảo toàn — áp toàn bộ tài sản tri thức/thiết kế của ghế muse.
- **Trạng thái:** HIỆU LỰC.

---

## BẢNG TRA CỨU NHANH — VIỆC GÌ → CHUẨN NÀO → CỔNG NÀO

| Việc | Chuẩn áp dụng | Cổng phải qua |
|---|---|---|
| Chạy bất kỳ task nào | NT-1 (3 nhịp) · NT-0 | Workflow tối ưu + kiểm chứng xong mới chạy; đóng task phải có trích xuất + update synapse (C-17) |
| Nhận 1 mục content/tri thức mới vào kho | C-01 · C-07 | Phân loại họ × đích + chấm cổng từng đích; chưa chấm = CHẶN |
| Chọn text cho in áo | C-01 · B-02 · C-08 (TC7) · C-05 | Chỉ 3 họ đạt chuẩn đích in-ao; lô tự làm phải ✅ Founder; lô win miễn cổng |
| Chọn text cho Page chữ | C-01 · B-02 | Họ đạo lý/quotes/thơ đi đích này; không lấy nhầm kho in áo |
| Lên order sản xuất ảnh | C-09 · C-04 (TK1–TK3) · C-10 | Đủ 4 ref có nhãn từ refs-win, đúng thứ tự sheet→quần áo→bối cảnh→ánh sáng; prompt trích dẫn file concept của KOL |
| Sinh ảnh có chữ (bảng/biển/in áo) | C-04 · C-03 · B-03 · B-04 | Chữ sinh cùng ảnh (cách 2 đã hủy); QC soi mã CHU-KHONG-DONG-BO + vị trí biển ngang bụng |
| QC 1 asset | C-04 (QC 5 lớp) | Đối chiếu SHEET KHÓA; trần 5 lượt; FAIL = quay về tiền kỳ |
| Trình Founder duyệt | C-04 · C-05 | Từng ảnh 1 tin kèm nút ✅/🗑; verdict Founder là cổng cuối vào kho final |
| Bù số sau khi bị 🗑 | C-04 · C-06 | Chỉ dùng câu đã qua cổng; ưu tiên lô win trước |
| Học 1 nguồn mới (follow/group/bài thắng) | C-07 · C-11 · C-12 | Học sâu 4 tầng → file K + thẻ hub + INDEX → nạp kho theo đợt, dùng ngay lô kế |
| Mở rộng kênh phát hành | C-13 · C-14 | Chạm 50% tiêu thụ kho → IG + Threads; đăng = lên lịch, giờ random ±10–25' |
| Dựng lại / tạo Page | C-15 · C-16 | ≥2 admin/Page; không media cho Page chưa dựng lại; không KOL/ngách mới tới 31/12 |
| Đóng 1 đợt sản xuất | C-17 · NT-1 nhịp 3 | File workflow version trong pipeline + sự kiện neuron update synapse; thiếu = chưa hoàn thành |
| Khởi chạy 1 loạt sản xuất | C-18 · NT-1 nhịp 1 | Rà soát workflow READY + ghế chính xác nhận sẵn sàng; báo cáo đợt kèm 3 số đo |
| Cuối ngày | NT-0 · HT-01 | Tổng kết tối: thu ref win + chưng cất tri thức + readback backup (bước 12) |

---

*Hết compendium V2. Đồng bộ kèm: thiết kế hệ con Mục 10.11 (trỏ về file này) · 8 file concept KOL tại `content/concept-kol/` · thẻ hub playbook_patch "Chuẩn vận hành muse V2 — đồng bộ tối 04/12" · system_log thông báo toàn hệ. PR #1 chờ CEO/Founder merge — ghế muse không tự merge.*
