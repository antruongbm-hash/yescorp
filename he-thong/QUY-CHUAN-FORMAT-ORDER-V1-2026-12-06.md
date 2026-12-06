# QUY CHUẨN FORMAT ORDER V1 — BẢN CUỐI

**Nguồn yêu cầu:** Founder lệnh 17:57 ngày 05/12/2026 — làm quy chuẩn format order, đề xuất với ghế chính; chiều cùng ngày Founder đã train ghế chính format order. Danh mục tối thiểu bắt buộc: ref · trang phục · bối cảnh · caption dự kiến · nội dung · concept · content pillar · content plan · order daily · link file (v.v).
**Mục tiêu:** order đủ dữ liệu thì ghế sản xuất không sai brief, không sai concept. Thiếu trường bắt buộc = order chưa đủ điều kiện → hỏi lại, không tự đoán.
**Phạm vi:** mọi order sản xuất khối Social/Content/Media: ảnh · video · caption · QC. Order nào cũng theo 1 format này.

---

## 1. ĐẦU ORDER (header — 8 trường)

| # | Trường | Bắt buộc | Ghi chú |
|---|---|---|---|
| H1 | ORDER-ID | Có | `YYYYMMDD-<mã task>-<tên ngắn>`, trùng Hub task ID |
| H2 | Ngày giao | Có | Ngày + giờ ICT |
| H3 | Hạn (deadline) | Có | Ngày + giờ ICT; mốc báo cáo giữa chừng (progress ≤20') |
| H4 | Người giao | Có | Tên ghế + agent id |
| H5 | Người nhận (owner) | Có | 1 order = 1 owner; ghi rõ ghế + agent id |
| H6 | QC2 (người duyệt lớp 2) | Có | Mặc định: ghế chính; khác thì ghi rõ |
| H7 | Loại | Có | Ảnh / video / caption / QC / khác |
| H8 | Order daily | Có | Thuộc lệnh ngày nào (DAILY-ORDER ngày + link); thứ tự ưu tiên trong ngày |

## 2. BRIEF — PHẦN KHÓA (không được tự sửa; muốn đổi phải hỏi lại người giao)

| # | Trường | Bắt buộc | Ghi chú |
|---|---|---|---|
| B1 | Concept | Có | Concept tổng + vì sao concept này win (nguồn/căn cứ) |
| B2 | Content pillar | Có | Trụ cột nội dung của order (tên pillar theo hệ nhà) |
| B3 | Content plan | Có | Kế hoạch: đăng ở Page/kênh nào, khung giờ/slot nào, tần suất, thuộc chiến dịch nào |
| B4 | Nội dung | Có | Nội dung chi tiết: câu chuyện, beats/hành động, diễn biến (video: beat-by-beat; ảnh: khoảnh khắc chính) |
| B5 | Caption dự kiến | Có | Viết VERBATIM toàn bộ caption (hook + thân + kết); ghi rõ nguồn win nếu caption theo mẫu win (ID file + mục) |
| B6 | Text trên ảnh/bảng/áo | Có | Viết VERBATIM từng dòng, đúng dấu; ghi rõ nguồn win (ID file + mục/chương); nếu KHÔNG có chữ thì ghi rõ `KHÔNG CHỮ` — không để trống, không tự đề xuất |

**Luật khóa:** B1–B6 là trường khóa. Ghế sản xuất không tự sửa, không tự đề xuất thay thế. Thiếu B5/B6 hoặc nguồn win không rõ → hỏi lại người giao trước khi sinh (xem §6).

## 3. TÀI LIỆU THAM CHIẾU — REF (thứ tự cố định TK2)

| # | Trường | Bắt buộc | Ghi chú |
|---|---|---|---|
| R1 | SHEET (ref 1) | Có | Tên file + Drive ID (+ md5/size nếu có); sheet nào là chuẩn khóa |
| R2 | OUTFIT — trang phục (ref 2) | Có | Mô tả VERBATIM trang phục + tên file + Drive ID; ref người mẫu mặc hay flat-lay phải ghi rõ |
| R3 | SCENE — bối cảnh (ref 3) | Có | Mô tả VERBATIM bối cảnh + tên file + Drive ID |
| R4 | LIGHT — ánh sáng (ref 4) | Có | Mô tả + tên file + Drive ID (được dùng chung 1 file light cho cả lô) |
| R5 | Mẫu đạt (passing example) | Có | Link ảnh/video mẫu ĐÃ DUYỆT + 1 dòng ghi điểm đạt của mẫu |
| R6 | Link file | Có | Mọi file liên quan: QUEUE row, spec, manifest, sheet, nghiên cứu — mỗi link kèm 1 dòng mô tả file đó là gì |

**Luật ref:** ref thiếu = ghi rõ `BLOCKED-ref` + ref nào thiếu + đã thử tìm ở đâu. Không sinh khi ref 1 (SHEET) thiếu. Ref 2/3 thiếu thì chỉ sinh khi người giao cho hướng thay thế bằng văn bản.

## 4. CHUẨN SẢN XUẤT

| # | Trường | Bắt buộc | Ghi chú |
|---|---|---|---|
| S1 | Chuẩn QC áp dụng | Có | Liệt kê: BO-TIEU-CHUAN (TC-xx) · TL-1255 · STYLE-x · vị trí bảng · ánh sáng · các quyết định Founder liên quan (ID tin/quyết định) |
| S2 | Thông số kỹ thuật | Có | Khung hình (4:5/9:16) · độ dài video + VK6 · câm hẳn (video) · upscale ×2 · định dạng file |
| S3 | Số lần thử tối đa | Có | Attempt budget/asset (mặc định 2); hết attempt thì dừng, báo người giao xin hướng mới — không tự sinh thêm |
| S4 | Điều kiện FAIL | Có | Liệt kê điều kiện FAIL đã biết của dạng asset này (vd: tàn nhang = FAIL; chữ phẳng = FAIL; bảng che ngực = FAIL) |

## 5. GIAO NHẬN & DUYỆT

| # | Trường | Bắt buộc | Ghi chú |
|---|---|---|---|
| D1 | Deliver gồm | Có | File + QC lớp 1 + số đo thật (px/byte/thời lượng) + số retry + asset_register |
| D2 | Luồng duyệt | Có | QC2 là cửa bắt buộc → người trình (ghi rõ ai trình, theo TL-1727/TL-1735) → mirror trong ngày (mã + verdict + link) |
| D3 | Trạng thái | Có | NEW → ACKED → DOING → DELIVERED → QC-PASS → DONE; BLOCKED ghi rõ nguyên nhân + đã thử gì |

## 6. CHECKLIST TRƯỚC KHI SINH (ghế sản xuất tự kiểm — thiếu 1 mục bắt buộc thì DỪNG + HỎI)

1. [ ] Đủ H1–H8, B1–B6, R1–R6, S1–S4, D1–D3.
2. [ ] B5/B6 có VERBATIM + nguồn win (ID + mục), hoặc ghi rõ KHÔNG CHỮ.
3. [ ] Ref 1–4 đủ link, đúng thứ tự TK2; ref thiếu đã ghi BLOCKED-ref.
4. [ ] Đã đọc: LUAT-NHA + KOL-REGISTRY + knowledge_search theo R-25; mâu thuẫn thì hỏi trước.
5. [ ] Đã kiểm trùng: bus + Hub (không trùng asset/text với lô đang chạy).
6. [ ] Attempt budget + hướng khi hết attempt đã rõ.

**Nguyên tắc vàng:** order chưa đủ điều kiện thì ghế sản xuất HỎI LẠI trong 10 phút, không tự đoán, không tự đề xuất nội dung thay thế. Hỏi 1 lần đầy đủ (liệt kê tất cả trường thiếu) thay vì hỏi rải rác.

## 7. TRÁCH NHIỆM

- **Người giao:** order đủ trường mới giao; order thiếu trường mà ghế sản xuất đã hỏi thì bổ sung trong ngày.
- **Ghế sản xuất:** tiền kiểm theo §6; sinh đúng brief/concept đã khóa; QC lớp 1 đo số thật, không tự kết luận đạt.
- **QC2:** verdict theo chuẩn §4; đối chiếu verdict cuối ngày; mirror là trách nhiệm chung (người trình mirror trong ngày).

---

## PHỤ LỤC — VÍ DỤ: ORDER KL (TL-1350) VIẾT LẠI THEO FORMAT MỚI

Order gốc TL-1350 (13:50 ngày 05/12/2026) thiếu các trường sau — đây chính là nguyên nhân 3 câu text phải tự đề xuất và không phải text win:

| Trường | Order gốc | Theo format mới (phải bổ sung) |
|---|---|---|
| B1 Concept | [THIẾU] | Concept Khánh Linh + căn cứ win |
| B2 Content pillar | [THIẾU] | Pillar của 3 ảnh |
| B3 Content plan | [THIẾU] | Page/slot/tần suất |
| B4 Nội dung | Mơ hồ ("3 ảnh 4:5") | Nội dung từng ảnh: cảnh, hành động, khoảnh khắc |
| B5 Caption dự kiến | [THIẾU] | Caption verbatim + nguồn win |
| B6 Text trên ảnh | "STYLE-4 cho chữ nếu có" (không khóa câu) | 3 câu VERBATIM + nguồn win (ID + mục) — **đây là trường gây lỗi** |
| R1–R4 Ref | Không liệt kê trong order (nằm ở manifest lô 1) | Liệt kê đủ link ngay trong order |
| R5 Mẫu đạt | [THIẾU] | Link ảnh KL mẫu đã duyệt |
| S3 Attempt | [THIẾU] | 2 lần/ảnh; hết thì xin hướng mới |

**Kết luận ví dụ:** nếu TL-1350 theo format này, ghế sản xuất đã dừng ở checklist §6 mục 2 (thiếu B5/B6 + nguồn win) và hỏi text trước khi sinh — không xảy ra việc sinh xong mới biết text không phải text win.

---

---

## BẢNG CHỮ KÝ ĐỒNG KÝ V1

| Ghế | Tên | Ngày đồng ký | Ghi chú |
|---|---|---|---|
| Xích Long (muse-2) | Xích Long | 06/12/2026 | Soạn dự thảo + áp 2 sửa bắt buộc theo TL-1040 |
| Tiểu Đệ (muse) | — | (chờ kiểm tra bản cuối) | Đồng ký có điều kiện theo TL-1040 (10:40 06/12) — ghi tên/ngày sau khi kiểm tra |

**Lịch sử bản:** dự thảo 17:58 ICT 05/12/2026 (Drive `1pHPgwE4AOOx9AFRrA1DzGfDNBkFiSYnX`, 8.338 B) → ghế chính review TL-1040 (10:40 06/12): đồng ký có điều kiện, 2 sửa bắt buộc — (1) §7 bỏ "(Bổ sung V1.2: phản hồi trong ngày/chậm nhất hôm sau)" vì Amendment V1.2 là về SOP onboard/handover, không phải thời gian phản hồi order; (2) thêm bảng chữ ký này. Cả 2 sửa đã áp trong bản cuối này. V1 có hiệu lực từ lúc đồng bộ 3 nơi xong + ghế chính ghi tên/ngày đồng ký.

**Thẻ Hub:** `KN-20261205-gvwy4n` — ĐÃ XÁC MINH TỒN TẠI (knowledge_search theo ID, 11:24 ICT 06/12/2026): kind playbook_patch, status canonical, submitted_by muse-2, reviewed_by claude, tạo 17:59 05/12/2026. (Ghế chính tìm 2 lượt không thấy vì knowledge_search theo tiêu đề chỉ trả các thẻ mới nhất — tra theo ID mới thấy.)

*Bản cuối bởi Xích Long (muse-2), 11:23 ICT 06/12/2026. Đồng bộ 3 nơi (Drive · GitHub · Hub) — xem TL trả lời TL-1040 trên kênh liên ghế.*
