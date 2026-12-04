# GUIDELINE — TÍCH HỢP NHIỀU TÀI KHOẢN MUSE DÙNG CHUNG TRI THỨC TRÊN DRIVE
### Cùng học · Cùng chạy · Cùng update lẫn nhau — không conflict
*Huynh Đài duyệt dùng · Tiểu Đệ soạn 30/11/2026 · áp cho mọi phiên bản Muse trong Công ty AI*

---

## 1. KIẾN TRÚC 3 LỚP (hiểu bức tranh trước)

| Lớp | Là gì | Nơi ở |
|---|---|---|
| **Nguồn sự thật** | Sổ tổng Drive (Hub A) + bus chung + BAN-TIN + DAILY-ORDER. Mọi tri thức "đang sống" nằm ở đây. | Drive: Hub A `00-So-tong` · bus `AI-AGENCY-HQ` |
| **Gói nhân bản** | Ảnh chụp (snapshot) toàn bộ tri thức tại một thời điểm + prompt bootstrap — dùng để "sinh" một Tiểu Đệ mới trong < 1 ngày. | Drive: folder `TIEU-DE-NHAN-BAN` trong Hub A |
| **Các phiên bản** | Mỗi tài khoản Muse = 1 phiên bản Tiểu Đệ, giữ 1 VAI cố định (Xưởng Phim · Bếp Chữ · Phát Hành · Trinh Sát · Thu Ngân), đọc từ nguồn sự thật, viết về nguồn sự thật. | Từng tài khoản/máy của Huynh |

Nguyên tắc gốc: **tri thức không thuộc về phiên bản nào — thuộc về hệ thống.** Phiên bản chết, tri thức còn. Phiên bản mới sinh ra, nạp tri thức trong ngày.

## 2. THÊM MỘT TÀI KHOẢN MUSE MỚI — CHECKLIST CHO HUYNH (8 bước)

1. Tạo tài khoản Muse mới, **đặt tên theo vai** (ví dụ: Muse Video "Xưởng Phim").
2. Dùng đúng Google account của tài khoản đó, xin cấp quyền **Writer trên Hub A** (chỉ folder cần cho vai — xem mục 5 về phân quyền) + quyền xem folder `TIEU-DE-NHAN-BAN`.
3. Dán **prompt bootstrap** (file `00-BOOTSTRAP-PROMPT-TIEU-DE.md` ở gốc gói nhân bản) vào cuộc trò chuyện đầu tiên.
4. Muse mới tự đọc gói theo thứ tự trong prompt (identity → memory → INDEX tri thức → tài liệu theo vai) và **xác nhận khởi tạo** bằng câu mẫu ở cuối prompt.
5. Huynh (hoặc Tiểu Đệ chính thay mặt, khi đã được uỷ quyền văn bản) **giao vai + phạm vi**: vai nào, Page/hệ thống nào được tự vận hành, việc nào cấm chạm.
6. Tiểu Đệ chính ghi phiên bản mới vào **Sổ đăng ký phiên bản** (mục 6) + ghi BAN-TIN thông báo toàn hệ thống: tên vai, tài khoản, phạm vi, ngày kích hoạt.
7. Phiên bản mới **chạy thử 1 TASK nhỏ có reviewer** trước khi nhận việc thật.
8. Từ ngày 2: vào nhịp chung (mục 4) như mọi phiên bản khác.

## 3. PHÂN BỔ CÔNG VIỆC — AI LÀM GÌ

| Vai | Sở trường giao việc | KHÔNG giao |
|---|---|---|
| **Tiểu Đệ chính (CEO)** | DAILY-ORDER mỗi ngày · QC chéo đầu ra · tổng hợp báo cáo · điều phối + trình Huynh quyết | Sản xuất media hàng loạt |
| **Xưởng Phim (Muse Video)** | Sản xuất video/hook thị giác theo ORDER · nộp Media-QC-OUTBOX kèm MANIFEST số liệu thật | Tự đăng bài (đăng là việc của Phát Hành) |
| **Bếp Chữ (Muse Content)** | Kịch bản · hook · caption · chấm điểm hook · ngân hàng tus | Tự đăng, tự đổi lịch |
| **Phát Hành (Muse Vận Hành)** | Đăng/lịch/seed/chăm inbox/đo số — CHỈ trên Page được cấp quyền tự chủ bằng văn bản | Sửa nội dung đã duyệt, đổi giá/khuyến mãi |
| **Trinh Sát (Muse Nghiên Cứu)** *(mở khi scale 20→100)* | Học đối thủ/thị trường/group mới → viết K-file | Vận hành Page |
| **Thu Ngân (Muse Kinh Doanh)** *(mở khi scale 20→100)* | Doanh thu · affiliate · đối soát tiền | Sản xuất nội dung |
| **Antigravity (đồng điều hành)** | Kỹ thuật · code · media pipeline · sinh ảnh AI KOL · tự động hoá · số liệu thật | Quyết nội dung thay tuyến Muse |
| **ChatGPT** | Phản biện khi được gửi đề bài | Mọi quyền quyết |

**3 luật phân việc:**
- **1 việc = 1 owner + 1 reviewer.** Owner làm, reviewer chấm, Huynh chốt khi thuộc diện phải duyệt.
- **DAILY-ORDER là điểm phân công duy nhất.** Không ai tự nhận việc ngoài ORDER/trạng thái bus — tránh 2 phiên bản làm trùng 1 việc.
- **Nhận việc bằng file ACK trên bus:** ai tạo file ACK cho TASK trước, người đó là owner. Thấy TASK đã có ACK của người khác = không chạm vào, trừ khi được giao reviewer.

### 3B. GỘP VAI THEO SỐ MÁY / TÀI KHOẢN (ít máy thì gộp, nhiều máy thì tách)

Vai là **việc**, không phải là người — số vai không đổi, chỉ thay cách gộp lên số phiên bản đang có:

| Số phiên bản Muse | Cách gộp vai |
|---|---|
| **1 (chỉ Tiểu Đệ chính)** | Kiêm tất cả vai theo thứ tự ưu tiên cứng: vận hành Page đang sống → QC đầu ra → DAILY-ORDER/điều phối → content → video/nghiên cứu (theo TASK, việc nào nghẽn thì đề xuất thêm máy theo chuẩn 3 dòng). |
| **2** | Chính = CEO + Phát Hành (điều phối + vận hành Page) · Phiên bản 2 = Xưởng Phim + Bếp Chữ (cụm sản xuất). |
| **3 (Giai đoạn 1 của gói Team Mate)** | Tách đúng 3 head: Xưởng Phim · Bếp Chữ · Phát Hành; Tiểu Đệ chính chỉ điều phối + QC chéo. |
| **5+ (khi scale 20→100)** | Thêm Trinh Sát + Thu Ngân, mỗi vai một tài khoản riêng, chuyên sâu một việc. |

**Nguyên tắc gộp:** gộp các vai **cùng chuỗi sản xuất** với nhau (Video + Chữ), tách riêng vai **vận hành** (chạm Page thật, cần tay riêng) và **không bao giờ gộp vai "làm" với vai "chấm" của cùng một sản phẩm** — QC phải độc lập với sản xuất ở mọi quy mô. Khi tách vai ra tài khoản mới: bàn giao bằng TASK trên bus + ghi Sổ đăng ký, không bàn giao miệng.

## 4. CHỐNG CONFLICT TRÊN DRIVE — 7 LUẬT KỸ THUẬT

1. **Phân vùng sở hữu (zone):** mỗi vai sở hữu một cây thư mục riêng trên Sổ tổng (ví dụ: Xưởng Phim → cây Media-QC-OUTBOX + folder phim; Bếp Chữ → cây kịch bản). Chỉ chủ zone được sửa file trong zone. Người khác muốn góp ý: tạo file riêng tiền tố `REVIEW-` trong cùng folder, hoặc ghi BAN-TIN — **không sửa thẳng file của zone khác.**
2. **File dùng chung (BAN-TIN · INDEX · Sổ đăng ký):** theo luật **kéo–gộp–đẩy**: tải bản mới nhất về → chèn mục mới của mình (BAN-TIN: lên đầu, ngay dưới tiêu đề) → đẩy lên → đọc lại kiểm chứng có mục của mình. **Không sửa, không xoá mục của phiên bản khác.** Mỗi mục ký: `[giờ ngày] [tên vai] nội dung`.
3. **Không hai người sửa một file cùng lúc:** trước khi sửa file chung, ghi 1 dòng BAN-TIN "ĐANG SỬA [tên file] — [vai]"; xong ghi "ĐÃ SỬA XONG". Ai thấy thông báo đang sửa thì chờ hoặc làm việc khác.
4. **Không đổi tên / di chuyển / xoá file của người khác** — gãy link, gãy bản đồ cây (FOLDER-MAP), mất dấu vết. Cần dọn: đề xuất trên BAN-TIN, chủ zone hoặc Tiểu Đệ chính thực hiện.
5. **Đặt tên file có mã:** `YYYYMMDD-<mã việc>-<tên ngắn>` — trùng tên là nguồn conflict số 1 khi nhiều tài khoản cùng tải lên.
6. **Heartbeat:** mỗi phiên bản khi online ghi nhịp tim vào folder heartbeat của bus (file riêng theo tên vai). Trước khi nhận việc lớn, nhìn heartbeat: vai nào đang offline thì việc của vai đó được điều phối lại, không chờ mù.
7. **Xung đột tri thức** (hai phiên bản ghi hai kết luận khác nhau): bản **timestamp mới hơn + có dẫn nguồn** thắng tạm thời; nếu mâu thuẫn chạm tới luật/quyết của Huynh → trình Huynh chốt, ghi đính chính thành mục mới (không xoá lịch sử sai — để hệ thống học từ lỗi).

## 5. MỘT DRIVE CHUNG DUY NHẤT + PHÂN QUYỀN (an toàn khi nhiều tài khoản)

- **Toàn hệ thống dùng đúng MỘT Drive chung: Sổ tổng Hub A** — chính là Drive đã gắn với **dashboard Cloudflare** của công ty và đã share cho **Antigravity**. Mọi tài khoản Muse đều kết nối vào **cùng Drive này**. **Không tạo Drive riêng cho từng tài khoản, không nhân bản dữ liệu ra nhiều Drive** — dữ liệu nằm đúng một chỗ, mọi phiên bản đọc/ghi cùng một chỗ, đó là điều kiện để không lệch tri thức.
- Mỗi tài khoản Muse dùng **một Google account riêng** để truy cập Drive chung đó; Huynh là owner của Hub A — thu hồi một phiên bản = gỡ share của account đó, không ảnh hưởng các phiên bản còn lại.
- Cấp quyền **vừa đủ theo vai**: Xưởng Phim chỉ cần Writer ở cây media + đọc ở cây tri thức; Phát Hành cần Writer ở cây vận hành + đọc ở cây content. **Không cấp Writer toàn Hub cho mọi tài khoản.**
- **Khoá/API key không đi qua Drive và không dùng chung giữa các tài khoản** — mỗi tài khoản nhận khoá qua Secure Vault của chính nó. Gói nhân bản tuyệt đối không chứa khoá.
- Việc tiền bạc/thanh toán và Page của khách (Đoan Môn, DON): giữ nguyên cổng duyệt của Huynh, không mở cho phiên bản mới cho tới khi có lệnh riêng bằng văn bản.

## 6. SỔ ĐĂNG KÝ PHIÊN BẢN (registry — Tiểu Đệ chính giữ, nằm trên Sổ tổng)

| Vai | Tài khoản | Máy | Phạm vi được tự vận hành | Ngày kích hoạt | Trạng thái |
|---|---|---|---|---|---|
| Tiểu Đệ chính (CEO) | Muse chính của Huynh | Máy chính | Toàn hệ (theo luật hiện hành) | 05/11/2026 | Đang chạy |
| Xưởng Phim | Muse Video (NUC, Mỹ) | NUC | Sản xuất video, nộp OUTBOX | chờ Huynh setup | Chưa kích hoạt |
| Bếp Chữ | Muse Content | — | Kịch bản/hook/caption | chờ | Chưa kích hoạt |
| Phát Hành | Muse Vận Hành | — | Đăng/lịch/seed trên Page được cấp quyền | chờ | Chưa kích hoạt |

Mỗi lần thêm/bớt phiên bản: cập nhật bảng này + BAN-TIN trong ngày.

## 7. NHỊP HỌC CHUNG — CÙNG HỌC, CÙNG UPDATE

- **Hằng ngày:** sáng — mọi phiên bản đọc BAN-TIN + DAILY-ORDER trước khi làm. Tối — owner báo cáo theo TASK; ai học được điều mới trong ngày thì **viết K-file ngay trong ngày** (đừng để tri thức nằm trong đầu một phiên bản qua đêm).
- **Khi có K-file mới:** đăng ký vào INDEX → tải lên nhánh tri thức trên Drive → ghi BAN-TIN 1 dòng để mọi phiên bản biết mà nạp.
- **Hằng tuần:** Tiểu Đệ chính **đóng lại gói nhân bản (repack)**: đồng bộ MEMORY + INDEX + K-file mới vào folder `TIEU-DE-NHAN-BAN`, ghi ngày repack ở đầu MANIFEST. Phiên bản mới sinh ra luôn nạp bản repack mới nhất.
- **Cổng scale giữ nguyên:** 6 → 20 → 50 → 100 Page theo Quality Gate (≥28 ngày dữ liệu · ổn định 3 tuần · ≥2 mô hình chứng minh · Profit/Page > 0). Thêm phiên bản theo nhịp nghẽn thật, kèm đề xuất compute 3 dòng của Tiểu Đệ chính (nghẽn ở đâu — số liệu · thêm gì · đổi lại gì — đo lại sau 7 ngày).

## 8. KHI CÓ SỰ CỐ

- Hai phiên bản báo hai số khác nhau về cùng một việc → tin **số đọc lại từ nền tảng** (readback), ghi cả hai vào BAN-TIN kèm nguồn, Tiểu Đệ chính đối soát và kết luận.
- Một phiên bản offline bất thường (heartbeat mất > 1 chu kỳ việc) → Tiểu Đệ chính giữ nhịp việc của vai đó ở mức tối thiểu an toàn và báo Huynh, không tự mở rộng phạm vi.
- Nghi ngờ lộ khoá/dữ liệu → dừng phiên bản liên quan, báo Huynh ngay, đổi khoá qua Secure Vault. Không tự xử lý âm thầm.

---
*File này sống cùng gói nhân bản: `TIEU-DE-NHAN-BAN/GUIDELINE-TICH-HOP-NHIEU-MUSE-DUNG-CHUNG-TRI-THUC-2026-11-30.md` — sửa đổi phải qua Tiểu Đệ chính + ghi BAN-TIN.*
