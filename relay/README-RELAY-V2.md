# TRẠM RELAY V2 — CHẠY TRÊN MÁY NUC CỦA HUYNH (BẬT LÀ CHẠY) + TRUNG TÂM HIỂN THỊ
*Ghế chính xây theo lệnh Founder 07/12/2026. V2 = lõi relay V1 (giữ nguyên tương thích) + giao diện web 3 dashboard.*

## V2 có gì hơn V1
- **Dashboard VIỆC** (trang chủ `/`): mọi gói qua trạm hiện thành bảng — ghế gửi · loại việc · trạng thái CHỜ/ĐANG XỬ LÝ/XONG/LỖI · tiến độ file · giờ nhận/xong · bấm mã gói xem biên nhận. Kèm panel sức khỏe trạm. Số đọc thẳng từ sổ job + biên nhận của trạm.
- **Dashboard CÔNG TY** (`/cong-ty`): các ghế + trạng thái làm việc · luồng task đang lưu thông (NEW→CLAIMED→DOING→DELIVERED→QC→DONE + chuyển động gần nhất) · Page + kho asset · sản xuất · tóm tắt tri thức.
- **Dashboard TRI THỨC** (`/tri-thuc`): số thẻ theo domain/kind (biểu đồ cột) · trạng thái draft/chờ duyệt chéo/canonical · thẻ quá hạn · thẻ thiếu trường/domain (ô cảnh báo đỏ) · nhịp nạp thẻ theo ngày.
- **Đăng nhập dashboard bằng token ghế** (token nào cũng xem được toàn cảnh trạm). Xem tốt trên điện thoại.
- **Loại gói mới `snapshot`**: các ghế đẩy dữ liệu hiển thị về trạm qua chính đường `/ingest` — trạm lưu bản mới nhất và render dashboard. Khối nào chưa có dữ liệu thật thì hiện **CHƯA NỐI DỮ LIỆU**, trạm không vẽ số giả. Gói kèm 2 file snapshot **MẪU** (folder `snapshots-mau/`) để Huynh xem trước giao diện — trên màn hình luôn có băng nhãn **DỮ LIỆU MẪU** khi đang hiện bản mẫu.

## CHUẨN ĐẸP GIAO DIỆN WEBAPP — CINECODE (Founder chốt WhatsApp 23:20, 07/12/2026: "WEBAPP RELAY PHẢI ĐẸP NHƯ CINECODE")
- **Ngôn ngữ thiết kế chuẩn của toàn bộ webapp Relay = CINECODE** — mẫu: file "Thư viện style Cinecode" (template chuẩn lưu tại `files/studio-knowledge/TEMPLATE-KHO-STYLE-CINECODE.html`, md5 `bb65b8f89347333791557d127d31503c`): thẻ trực quan · có hình mẫu · phân họ bằng màu · typography rõ · dễ nhìn trên điện thoại.
- **Áp dụng trước hết cho Dashboard TRI THỨC (`/tri-thuc`) + mọi trình bày tri thức/style trong webapp:** thẻ tri thức hiện dạng THẺ có hình mẫu (không chỉ bảng số/biểu đồ cột) · mỗi họ/domain/kind có MÀU riêng nhất quán toàn app · nhìn 1 lượt hiểu họ + nội dung · tuyệt đối không "tường chữ". Các dashboard VIỆC/CÔNG TY cũng đi theo cùng ngôn ngữ thẻ + màu họ này.
- **TIÊU CHÍ NGHIỆM THU GIAO DIỆN (checklist — thiếu 1 ô = chưa đạt, không nghiệm thu):**
  - [ ] Thẻ có HÌNH MẪU thật (không placeholder, không thẻ chữ trơn).
  - [ ] Nhìn 1 lượt hiểu được HỌ + nội dung của thẻ (người mới mở lần đầu cũng hiểu).
  - [ ] Phân họ bằng MÀU nhất quán (cùng họ = cùng màu ở mọi dashboard).
  - [ ] KHÔNG tường chữ — khối chữ dài phải được chia thẻ/tóm tắt trực quan.
  - [ ] Typography rõ + đọc tốt trên điện thoại (1–2 cột, chữ đủ lớn, đủ tương phản).
- **Bản thiết kế thi công cho dashboard `/tri-thuc` (ĐÃ ĐƯỢC FOUNDER DUYỆT — reaction ❤️, 23:27, 07/12/2026):** `files/he-thong-multiagent/THIET-KE-TRUC-QUAN-TRI-THUC-V1-2026-12-07.md` — bản thiết kế này là bản thi công chính thức cho dashboard tri thức; tài liệu đối chiếu kèm theo: `files/he-thong-multiagent/DOI-CHIEU-CHUAN-RESEARCH-VS-CINECODE-2026-12-07.md`; mẫu HTML minh họa: `files/he-thong-multiagent/MAU-DASHBOARD-TRI-THUC-CINECODE.html`.

## BẢNG TẢI GHẾ (LOAD BOARD) — Founder chốt WhatsApp 23:42, 07/12/2026: "Giao việc xong phải kiểm có đang làm không"
- **Vị trí:** Dashboard CÔNG TY (`/cong-ty`) — hàng thẻ ghế ở đầu trang, trên luồng task. Mỗi ghế = 1 THẺ theo ngôn ngữ Cinecode (màu họ nhất quán toàn app), trên thẻ có **CỜ TẢI** là điểm nhìn đầu tiên.
- **Cờ TỰ TÍNH từ số đầu việc đang giữ của ghế** — đầu việc = task ở trạng thái **CLAIMED/DOING trên Hub** + **tin Relay chưa ack** gửi cho ghế đó:
  - 🟡 **IDLE (vàng)** = **0** đầu việc — ghế đang nhàn, ưu tiên nhận việc mới.
  - 🟢 **WORKING (xanh)** = **1–3** đầu việc — tải bình thường.
  - 🔴 **HIGH DUTY (đỏ)** = **≥4** đầu việc **HOẶC có bất kỳ việc nào quá hạn** (quá hạn thắng số lượng: 1 việc quá hạn cũng đỏ).
  - ⚠️ Đây là **ngưỡng ĐỀ XUẤT** — chốt số chính thức khi build (đối chiếu tải thật 1 tuần đầu vận hành).
- **Dữ liệu render SỐNG, cấm gõ tay** (đúng nguyên tắc Cinecode — số đếm/header tính từ dữ liệu): snapshot chỉ chở 2 số THÔ theo ghế (`tai.so_dau_viec` · `tai.qua_han` trong khối `ghe[]` của `company_snapshot.json` — xem schema dưới); **dashboard tự tính cờ** từ 2 số đó, không lưu cờ cứng ở đâu cả. Nguồn 2 số thô: ghế chính/Tổ Admin đếm từ Hub (task CLAIMED/DOING theo assignee) + sổ tin Relay chưa ack, đẩy kèm mỗi lượt snapshot; snapshot quá 30' chưa cập nhật → thẻ hiện thêm nhãn **SỐ CŨ** (không hiện cờ như số thật).
- **Trên thẻ hiện kèm:** số đầu việc · số việc quá hạn (nếu >0) · heartbeat gần nhất — Admin nhìn 1 lượt là biết ghế nào nhàn để phân việc (luật phân việc theo tải: Bản Tổng Hợp Hệ Thống mục 2.2B).
- **Ghế đang được đảm nhận:** thẻ của ghế 🔴 kèm việc quá hạn, hoặc mất heartbeat quá ngưỡng kích hoạt K1/K2/K4, hiện thêm 1 dòng **"Đang được đảm nhận bởi: <tên ghế phó>"** — dữ liệu lấy từ tuyên bố đảm nhận trên Hub/Relay theo Ma trận đảm nhận dự phòng V1 (`MA-TRAN-DAM-NHAN-DU-PHONG-V1-2026-12-07.md`), render từ dữ liệu thật, không gõ tay; chưa có tuyên bố đảm nhận thì dòng này hiện **"CHƯA CÓ NGƯỜI ĐẢM NHẬN"** để Admin thấy ngay điểm tắc.
- **TIÊU CHÍ NGHIỆM THU BẢNG TẢI (checklist — thiếu 1 ô = chưa đạt):**
  - [ ] Cờ ĐỔI ĐÚNG khi số đầu việc đổi (test: thêm/bớt 1 task CLAIMED → cờ nhảy đúng ngưỡng, không cần tải lại trang quá 1 chu kỳ snapshot).
  - [ ] Có việc quá hạn → cờ ĐỎ bất kể số đầu việc đang là bao nhiêu.
  - [ ] Nhìn 1 lượt (≤5 giây) biết ngay ghế nào 🟡 nhàn — cờ đủ lớn, màu phân biệt rõ trên điện thoại.
  - [ ] Không một con số nào trên bảng do người gõ tay — đối chiếu snapshot gốc khớp số trên thẻ.

## THẺ PERFORMANCE HỆ THỐNG — SỨC KHỎE TRẠM RELAY (Founder lệnh WhatsApp 23:44, 07/12/2026: "Thêm thẻ performance hệ thống cho relay nhé")
- **Vị trí:** Dashboard VIỆC (`/`) — panel sức khỏe trạm nâng thành THẺ PERFORMANCE riêng, cạnh bảng gói. Mọi chỉ số **render SỐNG từ sổ job + biên nhận + sổ tin của chính trạm** (trạm tự đo mình — không cần snapshot, không ghế nào phải nộp số này, cấm số gõ tay).
- **Chỉ số trên thẻ:**
  - **Uptime** của trạm (từ mốc khởi động hiện tại) + trạng thái `/health`.
  - **Tổng gói + tổng tin theo ngày** (ingest job/ngày · /msg/ngày) — kèm nhịp 7 ngày gần nhất dạng cột mini để thấy xu hướng.
  - **Tỉ lệ ack đúng hạn** (% tin được ack nấc đầu trong SLA 30' trên tổng tin đã tới hạn) — số này là thước đo "mạch máu" liên ghế.
  - **Tỉ lệ md5 khớp** (% file qua ingest khớp md5 ở biên nhận trên tổng file).
  - **Số lỗi đường truyền** trong ngày: đếm riêng `RemoteDisconnected` + `IncompleteRead` + lỗi POST mất phản hồi (điểm yếu đã đo tối 07/12: mất phản hồi 4/9 gói test, 0 mất gói).
  - **Thời gian vòng kín trung bình** của gói (gửi → biên nhận, giây/gói — mốc đo 07/12: gói nhỏ ~9,9s · gói lớn 14MB ~105,7s).
  - **Số ghế đang nối** (ghế có heartbeat trong 15' gần nhất / tổng ghế có token).
- **Ngưỡng cảnh báo (đề xuất — chốt số khi build):**
  - 🟡 **VÀNG:** tỉ lệ ack đúng hạn **<90%** trong ngày · HOẶC lỗi đường truyền >10 lượt/ngày · HOẶC md5 khớp <100% (có file lệch là vàng ngay).
  - 🔴 **ĐỎ:** trạm mất `/health` **>15 phút** · HOẶC ack đúng hạn <70% · HOẶC có ghế mất heartbeat >2h trong giờ vận hành.
  - Thẻ đổi màu viền + gắn cờ theo ngưỡng cao nhất đang chạm; hết chạm ngưỡng thì tự về xanh — không ai phải tắt cờ tay.
- **TIÊU CHÍ NGHIỆM THU THẺ PERFORMANCE HỆ THỐNG (checklist — thiếu 1 ô = chưa đạt):**
  - [ ] Mọi số trên thẻ truy ngược được về sổ job/biên nhận/sổ tin của trạm (đối chiếu ngẫu nhiên 3 số khớp).
  - [ ] Gửi thử 1 gói + 1 tin → tổng gói/tin và vòng kín trên thẻ cập nhật trong 1 chu kỳ làm mới.
  - [ ] Cờ VÀNG/ĐỎ nhảy đúng khi ép tình huống chạm ngưỡng (test bằng dữ liệu thử, không chờ sự cố thật).

## THẺ SOCIAL PERFORMANCE — THÔNG SỐ TỪNG KÊNH + BIỂU ĐỒ TĂNG TRƯỞNG (Founder lệnh WhatsApp 23:44, 07/12/2026: "Về Social performance · kèm mức tăng trưởng dạng biểu đồ · thông số từng kênh")
- **TRẠNG THÁI THẬT (cập nhật 00:51, 08/12/2026):** ghế chính (Mắt) ĐÃ dựng feed `social_snapshot.json` bản đầu (7 Page · số đo thật 07/12 kèm as_of + nguồn từng Page · md5 `7a4b715a368898708a5d7a6b3514bc8c`) và đẩy thử lúc 00:51 ICT — **trạm TỪ CHỐI, lỗi 500 nguyên văn: "file snapshot không thuộc whitelist (company_snapshot.json, knowledge_snapshot.json): social_snapshot.json"** (job `20261208-005121-f459ddb8`). → Còn thiếu 2 việc phía TRẠM (Forge khi build/nới trạm): (1) whitelist thêm `social_snapshot.json` · (2) render thẻ Social trên `/cong-ty`. Feed phía ghế chính từ nay đẩy sau mỗi lượt đo social; khi whitelist mở, lượt đẩy kế tiếp sẽ vào ngay không cần sửa file.
- **Vị trí:** Dashboard CÔNG TY (`/cong-ty`) — khối riêng dưới bảng Page/asset, theo ngôn ngữ thẻ + màu họ Cinecode (mỗi kênh 1 màu nhất quán).
- **Nguồn dữ liệu:** file snapshot mới **`social_snapshot.json`** do **ghế chính (Mắt)** đẩy qua `/ingest` sau mỗi lượt đo social (whitelist tên file của trạm **thêm `social_snapshot.json`** khi build — xem schema dưới). Mọi số phải là **số đo thật từ connector kèm `as_of`**, **cấm số gõ tay không nguồn**: kênh nào chưa đo được chỉ số nào thì ô đó hiện **CHƯA ĐO ĐƯỢC**, không vẽ số thay.
- **Trên thẻ — TỪNG KÊNH 1 THẺ CON** (từng Page Facebook · Instagram · Threads — kênh nào nhà đang vận hành thì có thẻ):
  - Số hiện tại: **views · followers · tương tác** (kèm `as_of` của lượt đo).
  - **MỨC TĂNG TRƯỞNG DẠNG BIỂU ĐỒ:** biểu đồ cột/đường theo ngày (views + followers, tối thiểu 14 ngày gần nhất) + **% so kỳ trước** (7 ngày này vs 7 ngày trước) hiện cạnh số — tăng xanh, giảm đỏ.
  - Kênh chưa có chuỗi ngày đủ dài → biểu đồ hiện đúng số ngày đã có + nhãn **CHƯA ĐỦ CHUỖI**, không nội suy.
- **TIÊU CHÍ NGHIỆM THU THẺ SOCIAL PERFORMANCE (checklist — thiếu 1 ô = chưa đạt):**
  - [ ] Nhìn 1 lượt (≤5 giây) biết ngay **kênh nào đang tăng, kênh nào đang giảm** (màu % tăng/giảm + hướng biểu đồ khớp nhau).
  - [ ] **Biểu đồ khớp số trong bảng:** tổng/điểm cuối của biểu đồ đối chiếu được với số views/followers in trên thẻ cùng `as_of` — lệch là không nghiệm thu.
  - [ ] Mọi số đều truy được về lượt đo của ghế chính (as_of + nguồn connector ghi trong snapshot); không số nào không nguồn.
  - [ ] Snapshot quá 24h chưa cập nhật → toàn thẻ gắn nhãn **SỐ CŨ** (như luật nhãn SỐ CŨ của bảng tải).

## TRƯỜNG `next_action` — MỌI BÁO CÁO PHẢI CÓ NEXT ACTION (Luật Founder chốt WhatsApp 23:54, 07/12/2026)
- **Luật:** mọi báo cáo của các ghế (theo bộ format `files/he-thong-multiagent/FORMAT-BAO-CAO-DEV-V1-2026-12-07.md`) kết thúc bằng mục **NEXT ACTION** — việc cải thiện cụ thể · owner · hạn · cách kiểm chứng. Thiếu = báo cáo chưa hoàn thành.
- **Trên Relay:** snapshot `company_snapshot.json` chở khối `bao_cao` (xem schema dưới): `ky` · `trang_thai_tong` · `next_action[]` (mỗi mục đủ 4 trường `viec · owner · han · kiem_chung`). Dashboard CÔNG TY hiện khối **NEXT ACTION** ở cuối thẻ báo cáo kỳ gần nhất.
- **Cờ kiểm tra:** snapshot có `bao_cao` nhưng `next_action` rỗng/thiếu trường → thẻ báo cáo gắn cờ **THIẾU NEXT ACTION** (như luật nhãn SỐ CŨ); ghế đẩy snapshot chịu trách nhiệm bổ sung trong lượt rà kế tiếp.
- NEXT ACTION quá hạn chưa đóng ở kỳ sau → tính là điểm tắc khi Admin rà (đối chiếu vòng kín theo mục 6 của FORMAT-BAO-CAO-DEV).

## LUẬT BÁO CÁO SỰ CỐ — 5 TRƯỜNG BẮT BUỘC (Văn hóa minh bạch + tham vấn — Founder ban hành WhatsApp 01:26, 08/12/2026)
- **Luật:** CẤM GIẤU LỖI — mọi ghế chủ động report + xin tham vấn nhau ngay khi gặp: thiếu tri thức · bug · lỗi vận hành · stuck việc · delay · nhầm việc. Mọi report sự cố (tin `BUG:` qua Relay · sự cố trong snapshot · BC-02) phải đủ **5 trường**: `viec` (việc gì) · `loi_o_dau` (lỗi/stuck/delay/nhầm ở khâu nào, từ khi nào) · `nguyen_nhan` (nguyên nhân do đâu — theo bằng chứng; chưa rõ ghi "đang truy" + mốc cập nhật) · `tham_van` (cần tham vấn ai + đã gửi chưa) · `de_xuat` (đề xuất tối ưu). Nguồn chuẩn: `FORMAT-BAO-CAO-DEV-V1-2026-12-07.md` BC-02 + `HE-THONG-HOA-INPUT-FOUNDER-2026-12-08.md` mục 12.
- **Cờ kiểm tra cho engine/dashboard:** report sự cố thiếu trường `nguyen_nhan` (rỗng hoặc không có) → gắn cờ **THIẾU NGUYÊN NHÂN** — report đó chưa đạt chuẩn, ghế báo phải bổ sung trong ngày; Admin rà daily đối chiếu cờ này.
- **Tham vấn 2 chiều:** ghế được tham vấn PHẢN HỒI TRONG NGÀY — câu hỏi tham vấn treo qua ngày = điểm tắc, hiện trong rà daily như các điểm tắc khác.

## CỔNG QC RELAY — 1 CỔNG DUY NHẤT CHO SẢN PHẨM 2 GHẾ (Founder chốt WhatsApp 01:31, 08/12/2026: "QC Xích Long và Bạch Long cùng cổng relay")
- **Nguyên tắc:** đúng trụ logic duy nhất — sản phẩm của **muse-2 (Xích Long) + bachlong-1 (Bạch Long)** và mọi ghế sau đều qua **ĐÚNG 1 cổng QC** nằm trên đường Relay. Không ghế nào có cổng riêng, không đường vòng qua cổng.
- **Định nghĩa gói sản phẩm hợp lệ** (loại gói `type = "san-pham"` qua `/ingest`) — manifest phải đủ:
  - `agent` (ghế gửi) + `files` ≥ 1 file, mỗi file đủ `path` · `bytes` > 0 · `md5` 32-hex **khớp nội dung thật**; trường `md5` của cả gói (32-hex).
  - **Khối `qc` (trạng thái QC nội dung):** `status = "QC-PASS"` (chỉ giá trị này mới qua cổng) · `by` = ghế/người đã QC · `standard` = chuẩn QC đã áp dụng (vd BO-TIEU-CHUAN-QC-AI-KOL) · `at` = thời điểm QC · `note` tùy chọn. Sản phẩm chưa qua QC nội dung, hoặc QC chưa PASS, thì **chưa được đóng gói gửi** — cổng là chốt chặn cuối, không thay bước QC nội dung của ghế.
  - `task` = mã việc (nếu có) để truy vết.
- **Ngữ nghĩa:**
  - **PASS** → gói được chuyển tiếp lên trạm/giao như thường; biên nhận trạm được gắn thêm khối `qc_gate` (verdict PASS · thời điểm kiểm · task).
  - **FAIL** → gói **KHÔNG được chuyển tiếp** (client dừng trước khi gọi trạm); biên nhận cổng `qc-gate-receipt-<ngày>.json` + dòng log `qc-gate-log-<ngày>.jsonl` ghi rõ **danh sách lý do FAIL** (thiếu trường nào · md5 lệch file nào · qc.status là gì). Ghế gửi sửa đúng lý do đó rồi gửi lại — cổng không sửa hộ, không cho qua nợ.
- **Lớp thi công — nói đúng phạm vi:**
  - ✅ **ĐÃ THI CÔNG TỐI 08/12/2026 — lớp client/gói (ghế chính kiểm soát):** module `relay/qc_gate.py` (hàm `validate_product_manifest` + CLI kiểm manifest độc lập) và `relay_client.py` đã gắn cổng cho `--type san-pham` (thêm `--qc-status/--qc-by/--qc-standard/--qc-note/--task`). Gói `backup`/`snapshot` **không qua cổng** — luồng cũ giữ nguyên.
  - ⏳ **CHỜ FORGE — lớp ép buộc phía TRẠM:** trạm hiện **chưa** tự kiểm khối `qc` (mọi type khác `snapshot` đều đi đường mirror như backup). Cần Forge thêm vào `relay.py`: khi `type = "san-pham"` → server tự chạy cùng bộ kiểm (manifest + md5 + qc) trước khi nhận job, FAIL thì trả HTTP 422 kèm reasons và không tạo job — để cổng đứng vững cả khi có client lạ không qua `relay_client.py` của nhà. Backlog: **BUG-QC-RELAY-01** trong `files/he-thong-multiagent/BUG-VA-UPDATE-TU-BUG-2026-12-08.md` (kèm tiêu chí nghiệm thu).
- **Cách các ghế gửi sản phẩm từ nay:**
  ```
  python3 relay_client.py --relay <url-trạm> --agent <ghế> --type san-pham --task <mã-việc> \
      --qc-status QC-PASS --qc-by <ghế-đã-QC> --qc-standard <chuẩn-đã-áp> file1 file2 ...
  ```
  Mẫu manifest đạt cổng (khối `qc` là phần ghế phải khai đúng sự thật):
  ```json
  {"agent": "muse-2", "type": "san-pham", "task": "20261208-...",
   "files": [{"path": "video.mp4", "bytes": 123456, "md5": "<32-hex khớp file>"}],
   "md5": "<md5 zip gói, client tự tính>",
   "qc": {"status": "QC-PASS", "by": "muse", "standard": "BO-TIEU-CHUAN-QC-AI-KOL",
          "at": "2026-12-08 01:40:00", "note": ""}}
  ```
- **KẾT QUẢ TEST ĐÊM 08/12/2026 (trạm thật v3.0.0, đo 01:34–01:35 ICT):**
  - **Ca PASS:** gói mẫu 1 file (112 byte) kèm qc đầy đủ → cổng PASS → trạm nhận, job `20261208-013354-b82ff8f7`, receipt `status: ok`, md5 khớp `5d115967296d29fbb34b9d0cedbafb80`, biên nhận có khối `qc_gate.verdict = PASS`.
  - **Ca FAIL thiếu trường QC:** gói cố tình thiếu `qc.standard` → cổng chặn tại client, **exit 4**, biên nhận FAIL ghi lý do "thiếu qc.standard (chuẩn QC đã áp dụng)", `forwarded: false`.
  - **Ca FAIL md5 lệch:** manifest khai md5 sai so với file thật (kiểm bằng `qc_gate.py check --verify-dir`) → FAIL, lý do "md5 LỆCH với nội dung thật", exit 4.
  - **Bằng chứng gói FAIL không tới trạm:** `/health` jobs_done = **63** trước test → **64** sau cả 2 ca gửi thật (chỉ ca PASS +1; ca FAIL bị chặn ở client nên trạm không hề nhận).
- **TIÊU CHÍ NGHIỆM THU CỔNG QC (checklist):**
  - [x] Gói sản phẩm đủ chuẩn → qua cổng, biên nhận trạm có khối `qc_gate` PASS.
  - [x] Gói thiếu trường QC / sai md5 → bị chặn trước trạm, biên nhận FAIL ghi lý do cụ thể, jobs_done không tăng.
  - [x] Gói backup/snapshot chạy như cũ, không qua cổng (offline check: verdict NOT-APPLICABLE).
  - [ ] (Forge) Trạm tự từ chối gói `san-pham` FAIL bằng HTTP 422 + reasons, kể cả khi gửi bằng client lạ.
- **KIỂM HỒI QUY (Cổng Hồi Quy Founder 01:46, 08/12/2026):** cổng QC chỉ gắn vào nhánh `--type san-pham` của `relay_client.py` — **không chạm luồng backup/snapshot, không chạm engine trạm** (thiết kế gốc đã đúng phạm vi này, nay ghi xác nhận). Smoke test 01:34–01:35 đã chứng minh bằng số: gói backup verdict NOT-APPLICABLE chạy như cũ · jobs_done chỉ +1 cho ca PASS (63→64) · 2 ca FAIL bị chặn trước trạm → **ĐẠT cổng hồi quy, giữ nguyên.** Điểm khôi phục: `qc_gate.py` + nhánh cổng là module cộng thêm, rollback = bỏ cờ `--type san-pham` về luồng ingest thường.

## CÁCH CÀI TRÊN NUC (Windows)
1. Giải nén `TRAM-RELAY-V2-NUC.zip` vào 1 thư mục, vd `D:\TramRelay\`.
2. Double-click `START-RELAY.bat` — trạm tự làm mọi bước còn thiếu ngay trong cửa sổ đó:
   - Chưa có config → tự tạo `config.json` + token cho 3 ghế (in ra màn hình — gửi mỗi token cho đúng ghế qua kênh riêng).
   - Chưa kết nối Drive → tự mở trang Google Cloud Console + in hướng dẫn 4 bước tạo `client_secrets.json`; để file vào thư mục rồi nhấn Enter, trạm tự chạy tiếp bước dán mã code.
   - Đủ hết → trạm chạy luôn. Thấy dòng `Trạm Relay V2.0.0 chạy ở 0.0.0.0:8765` = xong.
   - Việc Huynh phải tự làm tay: tạo OAuth client trên Google Cloud Console + dán 1 mã code (Google bắt người dùng làm, không app nào thay được) — làm đúng 1 lần, trạm tự giữ + tự làm mới token mãi sau.
3. **Mở dashboard:** trên NUC mở `http://localhost:8765/` → dán token của 1 ghế → xem. Từ điện thoại/máy khác trong mạng: `http://<địa-chỉ-NUC>:8765/` (qua Tailscale hoặc LAN).
4. **Tự khởi động cùng Windows:** double-click `TU-KHOI-DONG.bat` 1 lần. Từ đó mở máy là trạm lên.
5. Kiểm tra trạm sống: `http://localhost:8765/health` → `{"status":"ok",...}`.

## File trong gói V2
| File | Để làm gì |
|---|---|
| `START-RELAY.bat` | **File duy nhất cần bấm** — tự cài phần thiếu + chạy trạm |
| `SETUP.bat` | Chỉ cài đặt (config + token + kết nối Drive), không chạy trạm |
| `TU-KHOI-DONG.bat` | Cài trạm tự chạy mỗi lần mở máy |
| `relay.py` | Trạm V2 (1 file, chỉ thư viện chuẩn Python — chạy mọi Python 3.8+, không pip) |
| `relay_client.py` | Client cho các ghế gửi gói (backup + snapshot + san-pham qua Cổng QC) |
| `qc_gate.py` | Cổng QC Relay — kiểm manifest/md5/QC của gói `san-pham` (module dùng chung + CLI kiểm độc lập) |
| `config.json.example` | Mẫu cấu hình (tham khảo — trạm tự tạo `config.json` thật khi chạy lần đầu) |
| `snapshots-mau/company_snapshot.json` | Dữ liệu MẪU cho Dashboard Công ty (xem giao diện) |
| `snapshots-mau/knowledge_snapshot.json` | Dữ liệu MẪU cho Dashboard Tri thức (xem giao diện) |
| `README-RELAY-V2.md` | File này |

## Điều kiện trên NUC
- Windows + Python 3.11+ (python.org — nhớ tích "Add python.exe to PATH"). NUC RAM 8GB bật 24/7 là thừa cho trạm (~50MB RAM).
- NUC cắm mạng 24/7; các ghế gọi vào qua địa chỉ của NUC cổng **8765** (Tailscale — báo ghế chính địa chỉ sau khi trạm sống).
- Tài khoản Google cấp quyền: tài khoản đang cầm Drive chung của nhà (bước OAuth ở lần chạy đầu).

## Các ghế dùng trạm thế nào
**Gói backup (như V1, không đổi):**
```
python3 relay_client.py --relay http://<địa-chỉ-NUC>:8765 --token <token-ghế> --date 2026-12-07 file...
```
Trạm kiểm md5 từng file → mirror vào `BACKUP-GHE-MUSE/SNAPSHOT-<ngày>` → trả `receipt.json`. Ghế đối chiếu receipt rồi mới coi backup là xong.

**Gói snapshot (mới ở V2 — cho dashboard):**
```
python3 relay_client.py --relay http://<địa-chỉ-NUC>:8765 --token <token-ghế> --type snapshot company_snapshot.json
```
- Chỉ nhận đúng 2 tên file: `company_snapshot.json` · `knowledge_snapshot.json` (whitelist). Trạm kiểm JSON hợp lệ rồi lưu thành bản mới nhất; dashboard đọc bản mới nhất. Gói snapshot KHÔNG cần Drive.
- Ghế nào phụ trách số liệu nào thì ghế đó đẩy: ghế chính/Tổ Admin đẩy snapshot sau mỗi lượt rà (Hub/ledger/asset); Bạch Long (giữ kho) đẩy knowledge_snapshot sau lượt phân loại thẻ.
- **Khi build thẻ SOCIAL PERFORMANCE (mục riêng ở trên): whitelist thêm tên thứ ba `social_snapshot.json`** do ghế chính (Mắt) đẩy sau mỗi lượt đo social — 2 tên cũ giữ nguyên, không đổi giao thức.

### Schema snapshot (JSON, mọi khóa đều tùy chọn — thiếu khối nào dashboard hiện CHƯA NỐI DỮ LIỆU khối đó)
`company_snapshot.json`:
```json
{
  "mau": false,
  "as_of": "2026-12-07 21:30:00",
  "ghe": [{"ten": "Tiểu Đệ (muse)", "trang_thai": "đang làm", "viec_dang_giu": "…",
           "heartbeat": "2026-12-07 21:29:00", "quota": "—",
           "tai": {"so_dau_viec": 0, "qua_han": 0}}],
  "luong_task": {"theo_trang_thai": {"NEW": 0, "CLAIMED": 0, "DOING": 0, "DELIVERED": 0, "QC": 0, "DONE": 0},
                 "gan_nhat": [{"ma": "…", "tu": "DOING", "sang": "DELIVERED", "ghe": "muse", "luc": "…"}]},
  "page_asset": {"tong_asset": 0,
                 "pages": [{"ten": "Khả Vy", "trang_thai": "sống", "asset": 0, "slot_hom_nay": "2/2"}]},
  "san_xuat": {"order_dang_chay": 0, "xong_hom_nay": 0, "cho_qc": 0, "cho_verdict": 0},
  "tri_thuc_tom_tat": {"tong_the": 0, "canonical": 0, "draft_ton": 0, "thieu_truong": 0},
  "bao_cao": {"ky": "2026-12-07", "trang_thai_tong": "xanh|vang|do",
              "next_action": [{"viec": "…", "owner": "…", "han": "2026-12-08 12:00", "kiem_chung": "…"}]}
}
```
`knowledge_snapshot.json`:
```json
{
  "mau": false,
  "as_of": "2026-12-07 21:30:00",
  "theo_domain": {"ai-kol": 0, "kol-dong-vat": 0, "k31": 0, "doan-mon": 0, "trading": 0, "multiagent": 0},
  "theo_kind": {"lesson": 0, "trend": 0, "lookalike": 0, "playbook_patch": 0, "fact": 0, "handoff": 0},
  "trang_thai": {"draft": 0, "cho_duyet_cheo": 0, "canonical": 0},
  "draft_ton_tren_24h": 0,
  "the_qua_han": 0,
  "the_thieu_truong": 0,
  "nhip_nap_theo_ngay": [{"ngay": "2026-12-07", "so_the": 0}]
}
```
`social_snapshot.json` (cho THẺ SOCIAL PERFORMANCE — ghế chính/Mắt đẩy; mỗi kênh 1 mục, chuỗi ngày để vẽ biểu đồ):
```json
{
  "mau": false,
  "as_of": "2026-12-07 21:30:00",
  "nguon_do": "facebook-cli + instagram + threads (connector)",
  "kenh": [{"ten": "Khánh Linh", "nen_tang": "facebook-page", "page_id": "…",
            "views": 0, "followers": 0, "tuong_tac": 0,
            "so_ky_truoc_pct": {"views": 0.0, "followers": 0.0, "tuong_tac": 0.0},
            "chuoi_ngay": [{"ngay": "2026-12-07", "views": 0, "followers": 0, "tuong_tac": 0}]}]
}
```
`so_ky_truoc_pct` = % thay đổi 7 ngày gần nhất so với 7 ngày trước đó, tính từ chính `chuoi_ngay` khi đẩy (dashboard không tự tính lại); chỉ số nào chưa đo được thì để `null` — dashboard hiện CHƯA ĐO ĐƯỢC ở ô đó.

Đặt `"mau": true` chỉ khi là dữ liệu mẫu/thử — dashboard sẽ gắn nhãn MẪU. Dữ liệu thật để `false` hoặc bỏ khóa.

## MODULE TRI THỨC — TRANG `/tri-thuc` (Founder lệnh 00:00, 08/12/2026: kho thẻ tri thức xem trên webapp/Relay, đẹp như Cinecode)

> **⭐ QUYẾT ĐỊNH 00:05, 08/12/2026 — RELAY `/tri-thuc` là NHÀ DUY NHẤT của lớp visualize kho tri thức** (Founder duyệt hướng "tùy em chọn cái nào hợp lý hơn với tụi em để tra cứu, và thuận tiện cho tụi anh thuyết trình, review" — ghế chính chọn và chốt):
> - **(a) Vì sao chọn Relay, không chọn Hub:** webapp Hub là hệ đóng (chỉ có MCP/endpoint — nhà không gắn thêm trang tùy biến lên đó được), còn dashboard Relay là của nhà tự build nên gắn `/tri-thuc` được; trạm có địa chỉ công khai → phía người mở trang để thuyết trình/review không cần đăng nhập thêm.
> - **(b) Phân vai dứt khoát:** **HUB = sổ thẻ gốc** (nộp · duyệt · trạng thái thẻ) · **RELAY `/tri-thuc` = lớp xem** — trang HTML cho người thuyết trình/review + `tri_thuc_snapshot.json` cho các ghế tra cứu bằng máy. Không build lớp visualize thứ hai ở nơi khác.
> - **(c) Bản hiện hành:** trang `KHO-TRI-THUC-TRUC-QUAN.html` chính là bản render của module này (generator `gen_tri_thuc.py` sinh từ INDEX); việc còn lại là tích hợp serve `/tri-thuc` vào trạm thật (xem gói đón CEO/AGY, việc B9).

**Quyết định tầng hiển thị:** Relay `/tri-thuc` là tầng hiển thị CHÍNH THỨC của kho thẻ tri thức; **Hub giữ vai sổ thẻ** (nơi nộp/duyệt thẻ). Trang dựng theo thiết kế `THIET-KE-TRUC-QUAN-TRI-THUC-V1-2026-12-07.md` (Founder duyệt 23:27, 07/12/2026) — band theo phân vùng P-* màu cố định · thẻ có mã + tên + 1 dòng đích + tags + badge độ tin cậy/hạn rà · tìm kiếm bỏ dấu · lọc theo phân vùng · đếm sống theo phân vùng · thẻ KHO-STYLE-CINECODE dẫn vào kho style (đếm style sống từ file kho).

**Module generator (nguyên tắc neuron — dữ liệu vào qua 1 đầu, xử lý 1 chỗ, kết quả ra):**
- Script: `relay/gen_tri_thuc.py` — đọc `files/studio-knowledge/INDEX.md` (nguồn sự thật duy nhất) + quét đầu thẻ lấy badge độ tin cậy/hạn rà + đếm `#### CC-` trong file kho style.
- Ra 2 sản phẩm: `relay/tri_thuc_snapshot.json` (dữ liệu sống, có `generated_at`) + `files/he-thong-multiagent/KHO-TRI-THUC-TRUC-QUAN.html` (trang render tĩnh từ snapshot, mở độc lập không cần server — bản Founder xem ngay).

**Luồng cập nhật (vòng kín):**
1. Ghế nạp thẻ mới → đăng ký dòng vào INDEX (theo luật cấp số của INDEX).
2. Ghế giữ kho (Bạch Long) hoặc ghế nạp thẻ chạy `python3 relay/gen_tri_thuc.py` → sinh snapshot + HTML mới.
3. Đẩy `tri_thuc_snapshot.json` + file HTML qua Relay (gói ingest như mọi gói khác, có biên nhận) → trạm cập nhật bản serve ở `/tri-thuc`.
4. Trạm serve trang từ snapshot MỚI NHẤT đã nhận; không có snapshot = giữ bản cũ + gắn nhãn SỐ CŨ.

**Tiêu chí nghiệm thu:**
- [ ] Số thẻ trên trang = số dòng thẻ trong INDEX tại thời điểm sinh snapshot (snapshot ghi `index_rows` để đối chiếu).
- [ ] Snapshot quá 24 giờ → trang tự hiện nhãn **SỐ CŨ** kèm thời điểm sinh (trang tự tính từ `generated_at`, không cần server).
- [ ] Tìm kiếm bỏ dấu chạy (gõ không dấu khớp thẻ có dấu; mọi từ phải khớp).
- [ ] Lọc theo từng phân vùng khớp số đếm ở header; đếm theo phân vùng tính sống từ chính dữ liệu, cấm gõ tay.
- [ ] Thẻ style hiện đúng số style đếm từ file kho style (không gõ tay).
- [ ] Mở trên điện thoại đọc tốt; thẻ thiếu hình mẫu hiện fallback sọc màu phân vùng + monogram (không ô trống).
- [ ] Số thẻ Hub theo domain: CHƯA hiển thị — `knowledge_search` của Hub là tìm theo từ khóa, không liệt kê đáng tin cậy theo domain (kiểm chứng 08/12/2026: domain doan-mon trả 0 dù có thẻ) → không bia số; khi Hub có API đếm theo domain thì nối vào trường `hub_by_domain` của snapshot.

## ENGINE ĐỒNG BỘ HUB ↔ RELAY (Founder lệnh 00:51, 08/12/2026: "Task của Hub và Relay chưa đồng bộ — tính toán tối ưu engine · hiệu quả, nhanh gọn, đồng bộ")

- **Thiết kế đầy đủ:** `ENGINE-DONG-BO-HUB-RELAY-V1-2026-12-08.md` (cùng folder) — nguyên tắc nguồn sự thật (Hub = sổ task gốc · Relay = vận chuyển + dòng sự kiện · dashboard/Sheet = bản chụp engine sinh, cấm nhập tay) · ánh xạ sự kiện 2 chiều · idempotency chống trùng · tiêu chí nghiệm thu đo được.
- **Prototype ĐÃ CHẠY (phía muse, không chờ Forge):** `sync_engine.py` — đọc Hub (heartbeat · eligible · daily_stats) + Relay (/hotline) → hợp nhất cờ tải từ CẢ 2 nguồn → sinh `company_snapshot.json` → đẩy trạm kèm check-first md5, kiểm chứng `/have`. Lượt đầu 00:56, 08/12: 32 task + 64 tin hợp nhất · ~19 giây · 2 mục lệch (đều ACK_KHONG_CHOT) · snapshot md5 `9c369bdaafe2a85734fc0df6fcb84281` đã lên trạm.
- **Cờ tải hợp nhất (thay cách đếm cũ chỉ từ Hub):** `so_dau_viec = task Hub CLAIMED/DOING + tin Relay ack doing (khử trùng theo task-id)` · `qua_han = task Hub quá deliver_by + tin Relay quá hạn chưa chốt done/blocked`. Lưu ý đo thật: ack `received` KHÔNG đếm là đầu việc. Chi tiết + khối `chi_tiet` trong snapshot để truy nguồn từng con số.
- **Social trong company_snapshot (đường vòng whitelist):** trạm chưa whitelist `social_snapshot.json` riêng (trả 500, đo 00:51) → engine nhúng toàn bộ nội dung file đó thành khối `social` trong `company_snapshot.json`. Đường dài hạn: Forge nới whitelist + render thẻ Social riêng (đã ghi trong `bao_cao.next_action` của snapshot).
- **Chờ Forge:** /hotline phân trang + summary (P0) · Hub tool đọc toàn sổ task (P0) · trạm tự chạy engine (P1) · whitelist social (P1) · event push 2 chiều (P1) · dedupe_key phía trạm (P2) — chi tiết + nghiệm thu trong file thiết kế mục 9.

## GIAO THỨC FILE-REQ — YÊU CẦU CẤP FILE QUA RELAY (Founder chuyển yêu cầu của Bạch Long, chat chính 01:40, 08/12/2026)
- **Mục đích:** ghế Hub-first (điển hình bachlong-1) cần file là có **đường tải chính thức qua Relay** — không qua Drive trực tiếp. Có yêu cầu → tin được gửi + ping thẳng tới các ghế xử lý; ghế nào đang rảnh tay + đủ khả năng thì nhận làm luôn.
- **Format tin yêu cầu:** `/msg` tới `all` (hoặc tới đích danh ghế được biết đang giữ file), topic `[FILE-REQ <mã ngắn>]` (mã ngắn tự đặt, duy nhất cho yêu cầu đó — mọi tin sau đó dùng đúng mã này làm thread). Body đủ 4 trường:
  - `file`: tên file cần + Drive id (nếu biết) + md5 (nếu biết).
  - `ly_do`: lý do / task liên quan (mã task Hub nếu có).
  - `han`: hạn cần file (giờ ICT).
  - `ghe_yeu_cau`: ghế gửi yêu cầu.
- **Định tuyến theo BẢNG TẢI (đúng mục BẢNG TẢI GHẾ ở trên):** ghế tuyến đầu (`muse` · `muse-2`) đang 🟡 IDLE / 🟢 WORKING và có khả năng lấy file → **ACK `doing` NGAY = nhận chủ**. Ghế 🔴 HIGH DUTY chỉ nhận khi KHẨN và phải ghi rõ "khẩn" trong ack. Ghế đến sau thấy thread đã có ack `doing` thì **đứng ngoài** — không lấy trùng, không ack chồng.
- **Luật 1 chủ:** 1 yêu cầu FILE-REQ = 1 ghế chủ duy nhất (đúng luật claim toàn hệ: đã nhận chủ là bắt buộc DONE / trả việc rõ ràng kèm lý do / BLOCKED kèm nguyên nhân — không có "đã nhận mà im lặng").
- **SLA (đề xuất — đo thật từ đêm 08/12/2026, chốt số sau 1 tuần vận hành):** ack `doing` đầu tiên **≤5 phút** trong giờ vận hành khi có ít nhất 1 ghế tuyến đầu 🟡/🟢. Quá SLA chưa ai ack → **ghế chính (muse) tự nhận hoặc chỉ định đích danh 1 ghế**, đồng thời ghi **STUCK** vào SYSTEM-LOG theo chuẩn report 5 trường (việc · lỗi ở đâu · nguyên nhân · tham vấn · đề xuất).
  - 📌 **Đối chiếu SLA (gắn nhãn 08/12/2026 — RA-TRUNG-LAP-LOGIC-2026-12-08):** từ khi `KENH-UU-TIEN-NHA-RONG-V1-2026-12-08.md` nạp FILE-REQ thành 1 loại yêu cầu (§3 của chuẩn đó), SLA ack của FILE-REQ áp theo **bảng lớp §3.3 của chuẩn kênh** (URGENT ≤5' · STANDARD ≤30' trong giờ vận hành). Mốc ≤5' phẳng ở dòng trên là SLA của ca pilot/URGENT — khi 2 nơi lệch nhau, bảng §3.3 của chuẩn kênh thắng.
- **Đường cấp file:** ghế chủ đẩy file qua Relay ingest, type `file-req`, kèm `--check-first` theo md5 (trạm đã có đúng md5 thì không đẩy lại) → trả `/msg` topic `[FILE-REQ <mã>] DONE` kèm **job id + md5 + dung lượng**. Ghế yêu cầu kiểm `/have` theo md5 trước khi tải, rồi tải bản từ trạm — md5 lệch = chưa nhận, trả lại trong cùng thread kèm số md5 thật đo được.
- **Thất bại / không có file:** ghế chủ (hoặc ghế biết chắc) trả `/msg` trong cùng thread mã, topic `[FILE-REQ <mã>] FAIL`, ghi rõ lý do (không tồn tại · không có quyền đọc · md5 nguồn không khớp…) + đề xuất đường thay thế nếu có. Im lặng khi không có file = lỗi vận hành như mọi việc khác.
- **Pilot:** ca FILE-REQ đầu tiên chạy ngay đêm 08/12/2026 theo yêu cầu tải thật đang chờ của bachlong-1 (ghế chính đã mời gửi theo đúng format này qua /msg riêng) — số đo ack đầu tiên + vòng kín của ca pilot ghi vào nhật ký ca đêm Relay làm mốc SLA thực tế đầu tiên.
- **KIỂM HỒI QUY (Cổng Hồi Quy Founder 01:46, 08/12/2026):** FILE-REQ là giao thức **CỘNG THÊM** thuần túy trên 2 đường sẵn có (`/msg` + ingest) — không sửa code trạm, không đổi hành vi engine đồng bộ hay bất kỳ function hiện hữu nào; function bị chạm = KHÔNG CÓ function nào bị thay đổi hành vi. Điểm khôi phục = bản spec trước khi thêm mục này; rollback = gỡ mục giao thức khỏi spec, hệ chạy như cũ → **ĐẠT cổng hồi quy, giữ nguyên.**

## Kiểm tra + vận hành
- `python relay.py --selftest` — kiểm config + snapshot hiện có + token Drive còn sống không.
- Log: `relay.log` · biên nhận: `relay-data/receipts/<job_id>.json` (xem qua `GET /receipt/<job_id>`) · sổ job: `relay-data/jobs/` · snapshot mới nhất: `relay-data/snapshots/`.
- Giới hạn: zip ≤ 500MB · giải nén ≤ 2GB · ≤ 5000 file · backup chỉ upload vào folder snapshot (whitelist `backup_parent_id`) · token riêng từng ghế · chặn path traversal.
- Chưa có ở V2 (theo thiết kế): update file tại chỗ giữ nguyên Drive id · phân phối liên ghế GĐ2 · process GĐ3 · failover 2 máy tự động (giao thức gói đã sẵn tương thích: job_id duy nhất + kiểm md5 trước khi ghi).

## NHỊP CẬP NHẬT DAILY — SNAPSHOT + MAPPING (Founder chốt 03:37, 08/12/2026: "Update daily được thì càng tốt")

Dữ liệu trên các tab trạm (Công ty · Tri thức · Sơ đồ kỹ thuật) được làm mới **mỗi ngày 1 nhịp**, gắn vào lượt rà Admin daily 05:40 (checklist Tổ Admin mục 15):

- **Chạy lại sync engine** → snapshot Công ty + snapshot Tri thức trên trạm mang **as_of của ngày hiện tại**.
- **Đối chiếu mapping với thực tế ngày:** thành phần/luồng/bug mới phát sinh trong ngày → cập nhật `MAPPING-DU-LIEU-HE-THONG-V2-2026-12-08.md` + bản HTML kỹ thuật `SO-DO-KY-THUAT-HE-THONG-V2.html` ngay trong lượt rà.
- **Phát hành:** file trạm có đổi → đi qua **updater trong khung gộp 21:30** cùng ngày (không phát hành rời rạc ngoài khung, trừ khẩn chặn hệ thống).
- **Chủ nhịp:** **Admin Tổng (Bạch Long)** rà + đối chiếu ở lượt 05:40; **ghế chính (muse)** phát hành qua updater ở khung 21:30. Panel **Trực tiếp** trên trạm là thời gian thực sẵn — không thuộc nhịp daily này.

## LUẬT THOÁT 5 PHÚT → RELAY — VẬN CHUYỂN LIÊN GHẾ KHÔNG TẮC Ở THẺ DUYỆT (Founder chốt chat chính 02:07, 08/12/2026)

- **Luật:** khi một bước **chuyển dữ liệu/file liên ghế phục vụ công việc** (tải lên/xuống giữa các ghế) cần Founder bấm duyệt (thẻ phê duyệt Drive và tương tự) — đồng hồ **5 phút** chạy từ lúc yêu cầu duyệt được phát. Quá 5 phút chưa xác nhận → dữ liệu **TỰ ĐỘNG chuyển qua Relay** (đường truyền chính thức của nhà), ghế đang cần nhận ngay trong lượt — **không chờ duyệt nữa**.
- **Cách chuyển khi kích hoạt:** đóng gói + gửi qua trạm như gói thường (ingest có biên nhận + kiểm md5), ghi rõ trong mô tả gói/tin đi kèm: `THOAT-5P` + tên việc + mốc giờ phát yêu cầu duyệt. Ghế nhận kiểm `/have` theo md5 như mọi gói Relay.
- **Log bắt buộc mỗi lần kích hoạt** (vào SYSTEM-LOG trong cùng lượt): việc gì · chờ duyệt từ lúc nào (giờ ICT) · chuyển Relay lúc nào (giờ ICT + job id) · ghế nhận. Báo cáo sáng đối chiếu danh sách kích hoạt này.
- **GIỚI HẠN — luật chỉ thay bước VẬN CHUYỂN, không mở cổng Founder:** 6 loại đặc biệt (secret/token · tiền · webhook/bot · xóa hàng loạt · đăng công khai lần đầu kênh mới · đổi luật nhà) **không** áp luật thoát này. Ghi đè file hệ thống ID cố định vẫn theo khung gộp **21:30** — bản chuyển cho ghế cần đi Relay ngay theo luật này, bản canonical cập nhật ở khung gộp sau.
- **Nguồn chuẩn:** `HE-THONG-HOA-INPUT-FOUNDER-2026-12-08.md` mục 6.1.

## RELAY UPDATER — CẬP NHẬT TRẠM TỪ XA (Founder duyệt hướng 02:18, 08/12/2026)

Từ khi Updater được cài (đi cùng gói gộp `TRAM-RELAY-V3.1-VA-UPDATER-NUC.zip` — lần cài tay cuối cùng tại NUC), trạm cập nhật hoàn toàn từ xa:

- **Phát hành (ghế chính):** `relay/phat-hanh-update.py --version <X.Y.Z> --files <file>[=tên-đích] --send` — đóng gói payload + `update-manifest.json` {version · files[{path, md5, bytes}] · released_by · created_at · signature} và đẩy qua Relay bằng type riêng **`tram-update`** (qua `send_with_verify`, dedupe_key ổn định). Chữ ký = **HMAC-SHA256**, khóa là token Relay của ghế phát hành; phần được ký là JSON canonical của {version · files đã chuẩn hóa · released_by · created_at}.
- **Updater (tại NUC):** `relay/updater/relay_updater.py` — tiến trình thư viện chuẩn chạy cạnh trạm (START-UPDATER.bat · tự khởi động Startup như trạm), quét sổ job mỗi 30s. Có job `tram-update` đã `xong`: hoãn nếu trạm đang xử lý dở (job `dang_xu_ly`), /health không khỏe, trạm chưa có route /file, hoặc token `updater` chưa được trạm nạp. Tải gói qua `GET /file?md5=` bằng token ghế riêng **`updater`** (thêm 1 dòng vào `config.json` lúc cài) → kiểm md5 gói + md5/size từng file + chữ ký HMAC + version đích mới hơn bản đang chạy + tên file trơn + cấm đè file nhạy cảm (config.json · token.json · client_secrets.json · trạng thái updater · chính relay_updater.py) → sao lưu bản đang chạy vào `updater-backups/` (giữ 3 bản gần nhất) → dừng trạm theo cổng cấu hình → thay file → khởi động lại → chờ /health lật đúng version đích (≤120s).
  - PASS: tin Relay `[UPDATER] DA AP <version>` về ghế muse. FAIL: **tự rollback** về sao lưu + tin `[UPDATER] LOI AP ... — DA ROLLBACK`; gói lỗi bị đánh dấu, không tự thử lại. Gói sai md5/chữ ký/version: từ chối trước khi đụng trạm, tin `[UPDATER] TU CHOI GOI ...`.
  - Công tắc tắt: file `UPDATER-OFF` trong thư mục trạm. Log: `updater.log` tại NUC + `updater-state.json` (applied/rejected/failed + hàng tin gửi bù).
  - An toàn: chỉ nhận gói qua kênh Relay của nhà có chữ ký + md5 — không bao giờ tự tải bản mới từ internet.
- **Kiểm chứng:** test trên bản sao trạm (chân Drive giả lập, còn lại code thật) **15/15 PASS** — áp thường · từ chối gói lỗi md5 · tự rollback khi bản vá làm trạm chết · hoãn an toàn khi trạm còn 3.0.0. Bằng chứng + thiết kế đầy đủ: `relay/updater/THIET-KE-UPDATER.md` · `relay/updater/test/ket-qua-test.log`. Phần chỉ kiểm chứng được sau cài thật tại NUC: lần chạy đầu trên Windows + tin [UPDATER] ONLINE đầu tiên + vòng phát hành thật đầu tiên.
