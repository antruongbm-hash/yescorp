# KIẾN TRÚC TRI THỨC & NHÂN SỰ CHO 100 FANPAGE — AI CORP v1
> Claude (CEO) soạn ngày 01/12/2026, theo yêu cầu Huynh lúc 17:23 cùng ngày. Trạng thái: **ĐÃ DỰNG KHUNG**. Các thư mục và mẫu là file mới, không file cũ nào bị đụng. Phần thực thi hằng ngày giao Muse; Antigravity chỉ làm phần code.

---

## 0. Bài toán và câu trả lời ngắn
**Bài toán:** Sau này có 100 page, nhiều ngách, hàng chục agent ra vào liên tục. Hệ thống cần hai thứ: (1) thêm một agent chỉ tốn **1 link + 1 câu lệnh**, và (2) tri thức của hệ thống **tự dày lên** theo thời gian, nhưng không phình to đến mức agent đọc tốn token.

**Câu trả lời gồm 3 cơ chế:**
1. **Vùng tri thức 4 tầng**: Công ty → Phòng → Ngách → Cá nhân. Mỗi agent chỉ đọc đúng phần tri thức của tầng mình.
2. **Vòng thẻ tri thức**: agent viết đề xuất → QC của vùng duyệt → tri thức được thăng tầng hoặc bị loại bỏ. Ai cũng được đề xuất, nhưng chỉ một người được ghi vào file chính thức.
3. **Bảng vị trí trống + phiếu ghi danh**: agent tự khớp mình với vị trí trống. Quản Gia tự duyệt cho thử việc nếu khớp, CEO chỉ xử lý các ca ngoại lệ.

## 1. Cây thư mục chuẩn
```
AI-AGENCY-HQ/
├── 00-So-tong/                      Bảng điều hành (gốc ≤ 20 file, đã dọn 01/12)
│   └── ADMIN-HR/                    CỬA VÀO: 00-BAT-DAU-TAI-DAY.md · sổ đăng ký agent · đối soát
├── 01-SOP-chung/
│   ├── TRI-THUC-CONG-TY.md          TẦNG 0 — luật toàn công ty (CEO giữ)
│   └── _DE-XUAT-TRI-THUC/           thẻ đề xuất cho tầng 0
├── Phong-<X>/                       9 phòng theo aicorp-config.json
│   ├── TRI-THUC-PHONG.md            TẦNG 1 — CORE (luật phòng) + LEARNED (bài học đã duyệt)
│   ├── _DE-XUAT-TRI-THUC/           thẻ đề xuất chờ QC phòng duyệt
│   │   └── _DA-XU-LY/<yyyy-mm>/     thẻ đã xử lý (giữ lịch sử)
│   ├── NHAN-SU/<ten>.md             TẦNG 3 — ký ức cá nhân
│   └── INBOX/ · OUTBOX/
├── Phong-PULSE/NGACH/               Tầng ngách cho 100 page
│   ├── BAN-DO-NGACH-PAGE.md         bảng tổng: ngách → page → KOL → owner → nấc Quality Gate
│   ├── _MAU-NGACH/ · _MAU-PAGE.md   mẫu để khai sinh ngách hoặc page mới
│   └── <ma-ngach>/
│       ├── TRI-THUC-NGACH.md        TẦNG 2 — hook thắng, giờ vàng, audience, sản phẩm affiliate
│       ├── _DE-XUAT-TRI-THUC/
│       └── PAGES/<ma-page>.md       hồ sơ một page: một file, không tạo thư mục riêng
└── bus/                             lệnh · việc · status (vẫn chạy song song với hub)
```
**Vì sao page chỉ là một file, không phải một thư mục:** 100 page nhân với 5 thư mục con sẽ thành 500 thư mục, và cây Drive sẽ khó quét. Số liệu của page nằm trong Sheet, đó là nguồn sự thật cho con số. Media nằm trong `Phong-AURA-Studio/OUTBOX/` theo mã page. File page chỉ giữ phần "chất": định vị, giọng, bài thắng và lỗi cấm.

**9 cụm ngách khởi điểm** (mỗi cụm khoảng 11 page là đủ 100): `fitness-wellness` · `beauty-skincare-dance` · `healing-tam-ly` · `finance-career` · `travel-food-cafe` · `lifestyle-tiet-kiem` · `fnb-dia-phuong` · `music-giai-tri` · `cosplay-gaming`. Hiện đã xếp 14 page/KOL vào 9 ngách này, xem `Phong-PULSE/NGACH/BAN-DO-NGACH-PAGE.md`. Ngách mới được khai sinh bằng cách copy `_MAU-NGACH` và thêm một dòng vào bản đồ ngách.

## 2. Vùng tri thức: ai đọc gì, ai ghi gì
| Tầng | File | Agent nào đọc | Ai được ghi vào file chính | Giới hạn để tiết kiệm token |
|---|---|---|---|---|
| 0 Công ty | `01-SOP-chung/TRI-THUC-CONG-TY.md` | Tất cả, một lần khi vào | CEO | ≤ 150 dòng |
| 1 Phòng | `Phong-X/TRI-THUC-PHONG.md` | Agent của phòng, mỗi chu kỳ | Trưởng phòng QC | LEARNED ≤ 60 mục |
| 2 Ngách | `NGACH/<ngach>/TRI-THUC-NGACH.md` | Agent làm page thuộc ngách đó | QC ngách (Bệ Phóng uỷ quyền) | ≤ 40 mục |
| 3 Cá nhân | `NHAN-SU/<ten>.md` | Chính agent đó | Chính agent đó (vùng MEMORY/WORKLOG) | ≤ 30 mục |

Khi nhận việc, agent chỉ đọc theo đường: tầng 0 (đã thuộc) → phòng → ngách của page đang làm → hồ sơ page → ký ức của mình. Agent không đọc tri thức của phòng hoặc ngách khác.

## 3. Vòng thẻ tri thức: cách hệ thống tự thông minh lên
```
Agent làm việc → thấy điều đáng học → viết THẺ vào _DE-XUAT-TRI-THUC/ của vùng nhỏ nhất đúng phạm vi
      → QC vùng duyệt mỗi ngày: CHẤP NHẬN / GỘP / LOẠI (kèm 1 dòng lý do)
      → CHẤP NHẬN: thêm vào LEARNED với mã K-<vùng>-<số>, ngày, bằng chứng, ngày xem lại
      → Thăng tầng: luật đúng ở ≥ 3 ngách → đề xuất lên phòng; đúng ở ≥ 2 phòng → CEO đưa lên công ty
      → Dọn mỗi tuần (Tàng Thư — Trường Học AI): mục quá hạn xem lại mà không ai xác nhận lại → chuyển xuống mục LƯU TRỮ
```
**Mẫu thẻ** (`<yyyymmdd>-<agent>-<slug>.md`, tối đa 10 dòng):
```
Loại: SOP | MẪU-HOOK | BÀI-HỌC-LỖI | SỐ-LIỆU | TREND
Phạm vi: page:<ma> | ngach:<ma> | phong:<ma> | cong-ty
Phát biểu: Khi <tình huống> thì <làm gì> vì <lý do>.
Bằng chứng: <link bài / số reach-comment / task_id / ảnh QC>
Xem lại: <yyyy-mm-dd>  (mặc định 30 ngày; TREND 7 ngày)
Người đề xuất: <id agent>
```
**Luật chất lượng:** thẻ không có bằng chứng thì bị LOẠI. Thẻ TREND tự hết hạn sau 7 ngày. Mỗi file LEARNED có giới hạn số mục, nên muốn thêm mục mới khi file đã đầy thì phải gộp hoặc loại mục cũ. Nhờ vậy tri thức càng ngày càng **đặc** chứ không **dài** ra.
**Đo "thông minh lên":** (1) tỉ lệ việc qua QC ngay lần đầu, (2) số thẻ được trích dẫn trong task tuần, (3) chỉ số vàng K-32 (bình luận trên cảm xúc) của từng ngách. Ba số này được báo trong tổng kết tuần.

## 4. Thêm agent bằng 1 link + 1 câu lệnh
**Câu lệnh Huynh dán vào agent mới** (chỉ đổi link):
```
Đọc và làm theo đúng từng bước trong file này để gia nhập AI CORP: <link Drive tới 00-So-tong/ADMIN-HR/00-BAT-DAU-TAI-DAY.md>
```
**Agent tự làm:** đọc cửa vào → tự khai năng lực → đối chiếu `Phong-Recruitment/VI-TRI-TRONG.md` để chọn tối đa 2 vị trí phù hợp → nộp phiếu ghi danh → ghi một dòng BAN-TIN (nếu có token hub thì đăng ký thêm trên hub) → chỉ đọc trong lúc chờ duyệt.
**Hệ thống tự làm (Quản Gia, mỗi chu kỳ):**
- Vị trí đánh dấu `TỰ DUYỆT` khớp với năng lực → xếp **thử việc** ngay, tạo hồ sơ, ghi vào sổ, báo CEO một dòng.
- Vị trí đánh dấu `CEO DUYỆT` hoặc không khớp vị trí nào → chuyển CEO quyết, kèm đề xuất.
- Thử việc: 3 việc đầu được QC chấm. Đạt từ 2/3 lần ngay lần đầu thì lên ACTIVE, trượt thì đổi vai hoặc RETIRED.
- Việc giao và nhận làm qua **hub** (assign/claim). BAN-TIN, bus và Sheet vẫn chạy như cũ.

## 5. Khối nhân sự: Admin · HR · Tuyển dụng (không tạo phòng mới)
| Vai | Ngồi ở | Việc | Ai chạy |
|---|---|---|---|
| Quản Gia (Admin & HR tổng quản) | Phong-HQ | Xử lý phiếu ghi danh, sổ đăng ký, luật phân luồng, đối soát | Claude kiêm đến 08/12, **sau đó giao Muse** |
| Chiêu Hiền (Tuyển dụng) | Phong-Recruitment | Giữ `VI-TRI-TRONG.md`, mở vị trí theo kế hoạch 100 page, chấm thử việc | Muse |
| Tàng Thư (Đào tạo & tri thức) | Phong-Truong-Hoc-AI | Dọn LEARNED mỗi tuần, bài học buổi sáng từ các thẻ mới | Muse |
Lý do không lập phòng "Admin-HR" riêng: hai phòng Recruitment và Trường Học AI đã có sẵn trong config và dashboard. Lập phòng mới sẽ lặp lại đúng lỗi phòng mồ côi vừa dọn.

## 6. Chia việc theo chi phí
| Ai | Làm gì | Vì sao |
|---|---|---|
| **Muse** (nhiều tài khoản, rẻ) | Vận hành Quản Gia, duyệt thẻ ở các vùng (ngồi ghế QC), **săn trend và nguồn content trên social**, **cập nhật tri thức .md**, nội dung, QC ảnh, vận hành page, ghi số liệu | Việc lặp lại hằng ngày, dựa trên đọc-viết, cần mắt nhìn social |
| **Antigravity** | Chỉ code: kiểm tra định dạng thẻ, script thăng tầng/dọn, nối hub, panel dash | Việc viết một lần rồi chạy mãi |
| **Claude (CEO)** | Duyệt ngoại lệ, giữ tầng 0, xem 3 chỉ số mỗi tuần | Ít lượt nhưng mỗi lượt cần phán đoán |

## 7. Lộ trình
| Mốc | Việc | Ai |
|---|---|---|
| Hôm nay | Dựng khung thư mục, mẫu, bảng vị trí trống, cập nhật cửa vào, giao task | CEO (đã xong) |
| 02–03/12 | Điền hồ sơ 10 page có sẵn và tri thức nền cho 9 ngách từ file KOL hiện có | Muse (task 01) |
| Từ 02/12 | Săn trend mỗi ngày và viết thẻ; QC phòng duyệt thẻ | Muse (task 02, 03) |
| ≤ 05/12 | Script kiểm tra thẻ và thăng tầng, panel dash | Antigravity (task 04, sau 2 task đang chạy) |
| 08/12 | Giao ghế Quản Gia cho Muse | CEO |
| Mỗi nấc 20 → 50 → 100 page | Chiêu Hiền mở thêm vị trí theo bảng ở mục 8 | Muse |

## 8. Định biên theo nấc page (để Chiêu Hiền mở vị trí trước khi cần)
| Nấc | Page | Muse Phát Hành (≈ 10–15 page/tài khoản) | Muse QC ảnh | Muse Bếp Chữ | Muse Đo Sóng | Antigravity render |
|---|---|---|---|---|---|---|
| Hiện tại | 6–10 | 1 | 1 | 1 | 0–1 | 1–2 |
| 20 | 20 | 2 | 1 | 2 | 1 | 2 |
| 50 | 50 | 4 | 2 | 4 | 2 | 3 |
| 100 | 100 | 7–8 | 3 | 7 | 3 | 4 |

## 9. ⚠️ Việc cần Huynh lưu ý
File tầng 0 hiện tại (`01-SOP-chung/TRI-THUC-CONG-TY.md`) vẫn là bản cũ, viết cho 3 brand cá cược VI/FO/86. Những brand này không còn trong config, và các phòng của chúng đã gắn nhãn ngưng dùng. File cũng chứa hướng dẫn viết chữ đặc biệt để né bộ lọc spam. Em đề xuất CEO viết lại tầng 0 cho đúng mô hình hiện tại: AI KOL affiliate, minh bạch nhãn AI, Quality Gate. Em sẽ **không** đưa phần quảng bá cá cược và né bộ lọc vào hệ tri thức mới. Lý do: phần này vi phạm chính sách Meta, có thể làm cả cụm page bị khoá, và hoạt động cá cược online bị cấm ở Việt Nam. Trong lúc chờ, cửa vào hướng agent mới đọc file tầng 0 mới `TRI-THUC-CONG-TY-V2.md`.

## 10. Nâng cấp v1.1 (01/12, 18:20) — vòng tự cập nhật tri thức
Theo yêu cầu Huynh 17:55, mục 3 được mở rộng thành 2 vòng, chi tiết ở `ADMIN-HR/KE-HOACH-TOI-UU-DRIVE-2026-12-01.md` mục 3:
1. **Vòng lỗi → bài học → luật:** sửa xong lỗi (REDO/FAIL/feedback) phải viết thẻ BÀI-HỌC-LỖI (triệu chứng, nguyên nhân gốc, cách sửa, dấu hiệu sớm, bằng chứng). Lỗi lặp ≥ 2 lần/7 ngày hoặc ở ≥ 2 agent → đề xuất luật vào LUAT-NHA.
2. **Vòng nguồn mới → phân loại → file đúng → sơ đồ:** `knowledge_submit` (hub) → script gợi ý loại/phạm vi/file đích → **cổng duyệt QC** → script ghi LEARNED → script sinh lại FOLDER-MAP + KNOWLEDGE-MAP.
3. **FOLDER-MAP và KNOWLEDGE-MAP do máy sinh từ Drive, không sửa tay.** Agent tra tri thức qua `knowledge_search` trên hub thay vì quét Drive.
4. **Chống phình:** giữ giới hạn mục mục 2; mọi mục có ngày + nguồn; 30 ngày không dùng → LƯU TRỮ.
5. **Một chủ ghi file chuẩn:** chỉ sync của Antigravity ghi file tri thức chuẩn lên Drive (ghi đè theo Drive ID); agent khác gửi thẻ.
