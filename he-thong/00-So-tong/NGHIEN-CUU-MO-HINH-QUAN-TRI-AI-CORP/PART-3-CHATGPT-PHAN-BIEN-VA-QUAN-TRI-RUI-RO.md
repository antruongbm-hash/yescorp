# PART-3 — CHATGPT: PHẢN BIỆN VÀ QUẢN TRỊ RỦI RO AI CORP
### ĐỘC LẬP PHẢN BIỆN — Phần 3/3

> **Người thực hiện:** ChatGPT — Risk & Quant Auditor (vai trò tham vấn độc lập, không có quyền quyết định thay Founder).
> **Ngày:** 30/11/2026 · Nhận qua cuộc trò chuyện ChatGPT "Phản biện quản trị rủi ro" (tài khoản An Truong) — Muse gửi đề bài + PART-1 + PART-2 theo lệnh Huynh Đài, mang toàn văn về nộp folder Tổ Nghiên Cứu.
> **Mục tiêu:** Kiểm toán tính khả thi về kinh tế, vốn, pháp lý, chính sách nền tảng và độ tin cậy của QC trước khi AI CORP mở rộng từ 7 Page hiện tại lên 100 Page.

---

## I. BẢNG VERDICT TỔNG HỢP

| Vấn đề được xem xét | Verdict | Lý do ngắn gọn |
|---|---|---|
| Kiến trúc 1 Founder – 4 BU – 10 Pod | ĐỒNG Ý | Phân tầng hợp lý, giảm coordination tax. |
| Nấc scale 5→15→40→100 của PART-1 | BÁC | Phải giữ cổng AUDIT-002: 6→20→50→100. |
| Nấc scale và điều kiện của PART-2 | ĐỒNG Ý CÓ ĐIỀU KIỆN | Bổ sung kiểm chứng phân phối và unit economics trước khi nhân Pod. |
| Tỷ lệ 30 KOL : 50 Theme : 20 Dịch vụ/Dự phòng | SỬA | Chấp nhận làm danh mục mục tiêu, không phải quota buộc phải sản xuất ngay. |
| Auto-publish theo điểm Automated Gate ≥85 | BÁC | Engine đã tự khai sai ratio và lô KOL lỗi mặt 3/5. |
| Ba tier auto-publish của PART-2 | SỬA | Giữ cấu trúc, bổ sung kill switch, kiểm toán độc lập và ngưỡng kinh tế. |
| Founder chỉ QC ngoại lệ trong 15 phút | ĐỒNG Ý CÓ ĐIỀU KIỆN | Chỉ khả thi khi QC nội bộ thực sự được đo và phân bổ đủ nguồn lực. |
| Tổ Chứng khoán/Coin paper-only | ĐỒNG Ý | Không mở giao dịch tiền thật trong trạng thái bằng chứng hiện tại. |
| NAV khoảng 1.991 USD là ngân sách trading | BÁC | NAV tham chiếu không đồng nghĩa vốn được phép chịu rủi ro. |
| Face-match verifier đạt 95% là đủ để auto | SỬA | Phải kiểm chứng cả false acceptance, false rejection và độ bền theo điều kiện ảnh. |
| Tăng trưởng 100 Page bằng cách nhân sản lượng | BÁC | Reach hiện tại 16–45 views/bài, tương tác gần 0; nút thắt đang là phân phối. |
| Chạy NUC 24/7 đồng nghĩa chi phí gần 0 | BÁC | Render, QC, tài khoản, API, lưu trữ và vận hành đều có chi phí. |
| Tách rủi ro pháp lý theo Pod | ĐỒNG Ý | Mỗi nhóm nội dung có hồ sơ tuân thủ riêng, không dùng một bộ luật chung. |

**Kết luận điều hành:** AI CORP hiện chưa ở trạng thái sẵn sàng scale 100 Page. Đang có bằng chứng về năng lực sản xuất, nhưng chưa có bằng chứng đầy đủ về phân phối, lợi nhuận đơn vị, độ tin cậy của face verifier và khả năng vận hành tài khoản an toàn. Quyết định đúng lúc này là xây hệ thống đo lường và kiểm soát trước, không phải tăng sản lượng trước.

## II. NGUYÊN TẮC KIỂM TOÁN VÀ DỮ LIỆU ĐẦU VÀO

### 2.1. Số liệu được phép sử dụng

| Hạng mục | Số liệu thực tế | Trạng thái |
|---|---|---|
| Page đang tự chủ | 7 | Đã cung cấp |
| Mục tiêu cuối | 100 Page | Mục tiêu |
| Cơ cấu Page | 30/50/20 | Đề xuất PART-2 |
| Lỗi mặt lô đầu | 3/5 = 60% | Đã quan sát |
| Reach seed | 16–45 views/bài | Đã quan sát |
| Tương tác | Gần 0 sau 5 bài | Đã quan sát |
| Share group | 3 lượt trong 34 giờ | Đã quan sát |
| Video động vật | 60.000–100.000 đ/30–60 giây | Đã đo |
| Chi phí ảnh KOL | Chưa đo | Thiếu |
| NAV tham chiếu trading | ~1.991 USD | Paper-only |
| Cổng giao dịch | Đóng đến sau FOMC 08–09/12 | Quyết định hiện hành |
| Facebook | Tự gắn nhãn AI 29/11 | Đã xảy ra |
| Facebook | Chặn tạo Page mới 28/11 | Đã xảy ra |

Quy tắc của báo cáo: Không biến số chưa đo thành số thực. Những con số đặt ra dưới đây được phân loại thành: Dữ liệu thật (đã có trong nhật ký vận hành) · Ngưỡng kiểm soát đề xuất (giới hạn quản trị để bảo vệ công ty) · Biến cần đo (chưa đủ bằng chứng để kết luận hiệu quả kinh tế).

### 2.2. Một điều phải sửa trong tư duy quản trị

100 Page không đồng nghĩa 100 đơn vị kinh doanh có lợi nhuận. Một Page chỉ được coi là tài sản kinh doanh khi đồng thời có: (1) Nội dung hợp lệ và có thể sản xuất ổn định. (2) Phân phối thực tế đến người xem. (3) Có cơ chế chuyển đổi thành doanh thu hoặc giá trị kinh doanh đo được. (4) Doanh thu đóng góp lớn hơn tổng chi phí trực tiếp và phần chi phí hạ tầng được phân bổ.

Page có 100.000 lượt xem nhưng không có mô hình kiếm tiền chưa chắc tốt hơn Page có 10.000 lượt xem tạo ra lợi nhuận thực.

## III. KIỂM TOÁN UNIT ECONOMICS — 100 FANPAGE

### 3.1. Cấu trúc chi phí phải được đo

Tôi đề nghị bổ sung một bảng chi phí độc lập vào MANIFEST của từng sản phẩm. Không chỉ ghi trạng thái PASS/FAIL. Mỗi sản phẩm phải có dấu vết kinh tế.

| Biến | Ký hiệu | Đơn vị | Hiện trạng |
|---|---|---|---|
| Số bài sản xuất | N | Bài/tháng | Chưa chốt lịch sản lượng 100 Page |
| Chi phí render lần đầu | R | VNĐ/bài | Chưa đo ảnh KOL |
| Số lần render lại trung bình | r | Lần/bài | Chưa đo |
| Chi phí mỗi lần render lại | Rr | VNĐ/lần | Chưa đo riêng |
| Phút QC nội dung | Q | Phút/bài | Chưa đo chuẩn |
| Chi phí nhân lực QC | H | VNĐ/giờ | Chưa xác định |
| Chi phí API/token | A | VNĐ/bài | Chưa tổng hợp |
| Chi phí tài khoản/Page | P | VNĐ/Page/tháng | Chưa tổng hợp |
| Chi phí công cụ chung | T | VNĐ/tháng | Chưa tổng hợp |
| Chi phí phân phối | D | VNĐ/Page/tháng | Chưa đo |
| Doanh thu thực thu | V | VNĐ/Page/tháng | Chưa có dữ liệu đủ |
| Phí thanh toán/affiliate | F | VNĐ/tháng | Chưa đo |

Đặc biệt, phải phân biệt: Chi phí tạo ra một sản phẩm · Chi phí tạo ra một sản phẩm đạt chuẩn · Chi phí duy trì một Page · Chi phí duy trì một Pod · Chi phí để có một đồng doanh thu. Nếu chỉ lấy tiền render chia số ảnh được tạo, công ty sẽ đánh giá thấp chi phí thực vì bỏ quên ảnh lỗi, render lại và QC.

### 3.2. Công thức unit economics chuẩn

Đặt: N (số bài đăng trong tháng) · R (chi phí render một lần) · r (số lần render lại trung bình trên mỗi bài) · Q (phút QC trung bình trên mỗi bài) · H (chi phí một giờ QC) · A (chi phí API/token bình quân mỗi bài) · P (chi phí tài khoản và công cụ riêng của Page) · T (chi phí hạ tầng dùng chung được phân bổ) · D (chi phí phân phối) · O (chi phí vận hành khác).

- Chi phí render: **C render = N × R × (1 + r)**
- Chi phí QC: **C QC = N × Q / 60 × H**
- Chi phí tổng: **C total = C render + C QC + N × A + P + T + D + O**
- Lợi nhuận đóng góp: **Profit = Revenue − C total**
- Chi phí bình quân mỗi bài đạt chuẩn: **C pas = C total / N pas** (N pas = số bài thực sự được QC chấp nhận, không phải số file engine đã sinh).

Lưu ý về tỷ lệ render lại: nếu một bài có 0,5 lần render lại trung bình, chi phí render kỳ vọng là 1,5 lần render đầu. MANIFEST phải lưu riêng: `initial_render_cost` · `retry_count` · `retry_cost_total` · `total_render_cost` · `qc_minutes` · `final_status`. Không để engine tự ghi chi phí bằng giá trị ước lượng không có hóa đơn hoặc log API đối chiếu.

### 3.3. Công thức hòa vốn theo từng Pod

Công ty phải tính hòa vốn theo từng Pod, không lấy lợi nhuận của một Pod tốt bù cho một Pod lỗ rồi kết luận toàn hệ thống hiệu quả.

- **Revenue BE, pod = C total, pod**
- Nếu có doanh thu từ affiliate, tính doanh thu đóng góp sau hoàn trả, hủy đơn, hoa hồng và phí: **CM = Revenue × Margin**; ngưỡng doanh thu gộp hòa vốn: **Revenue BE = C total / Margin** (Margin là tỷ lệ doanh thu còn lại sau các chi phí biến đổi chưa nằm trong C total; không tính trùng chi phí).

Ngưỡng bắt buộc: Profit/Page phải lớn hơn 0 · Profit/Pod phải lớn hơn 0 · Phải có dữ liệu thực thu, không dùng giá trị đơn hàng chưa thanh toán · Phải tính cả chi phí nhân công QC, kể cả khi hiện tại Muse hoặc Founder chưa nhận lương. Nếu không tính giá trị thời gian của con người, AI CORP có thể tạo ra lợi nhuận kế toán giả nhưng thực tế đang mua doanh thu bằng thời gian lao động miễn phí.

### 3.4. Kiểm toán riêng từng nhóm Pod

**Nhóm A — 30 Page KOL mặt người — RỦI RO CHI PHÍ VÀ QC CAO** (A1 Fitness & Beauty · A2 Healing, thơ, đời thường · A3 La Cà, Street, Daily). Chi phí chủ yếu: render ảnh; render lại khi sai mặt/cơ thể/trang phục/bối cảnh; QC mặt đối chiếu master; QC caption; quản lý hồ sơ nhân vật và quyền sử dụng hình ảnh. Vấn đề nghiêm trọng nhất là tỷ lệ lỗi 3/5 của lô đầu — nhưng 3/5 chỉ là mẫu quan sát rất nhỏ, không được dùng làm ước lượng tỷ lệ lỗi ổn định của toàn bộ sản xuất. Ngưỡng vận hành đề xuất: QC mặt 100% cho đến khi verifier được kiểm chứng · Không tự động nhân số lượng ảnh để bù ảnh lỗi · Mọi nhân vật phải có master identity và lịch sử phiên bản · Mỗi bài có một mã định danh nội dung và bằng chứng QC. Công thức chi phí riêng: **C A = N A [ R A (1 + r A ) + A + Q A H / 60 ] + P A + T A + D A**. Điểm chưa thể kết luận: chưa đo được R A, r A, Q A, P A — vì vậy chưa thể đưa ra con số hòa vốn VNĐ/Page cho A1–A3.

**Nhóm B — 50 Page Theme/Động vật — ƯU TIÊN THỬ NGHIỆM KINH TẾ** (B1 Động vật nói · B2 Thơ và chữa lành · B3 Ẩm thực, du lịch, địa phương · B4 Meme và giải trí · B5 Thể thao và cộng đồng). Đây là nhóm nên ưu tiên thử nghiệm kinh tế vì không phải duy trì tính nhất quán khuôn mặt nhân vật. Tuy nhiên, không được kết luận chi phí biên gần 0. Dữ liệu duy nhất hiện có cho B1: video 30–60 giây = 60.000–100.000 VNĐ/đoạn. Kịch bản kiểm toán giả định 2 video/Page/ngày cho 10 Page B1: 10 × 2 × 30 = 600 video/tháng; chi phí render 600 × 60.000 = 36.000.000 đ đến 600 × 100.000 = 60.000.000 đ (đây là kịch bản theo lịch giả định, không phải chi phí hiện tại hay kế hoạch đã được Founder duyệt). Nếu render lại: **C B1 = N video × R video × (1 + r video) + C QC + C tool + C distribution**. Kết luận: không được nhân sản lượng B1 trước khi đo chi phí mỗi video đạt chuẩn và lợi nhuận đóng góp của series. B2–B5 phải đo riêng chi phí template, tư liệu, bản quyền, xử lý nội dung và QC; không lấy chi phí B1 đại diện cho cả nhóm B.

**Nhóm C — 20 Page Dịch vụ/Dự phòng** (C1 Page khách hàng thật · C2 Sandbox) — hai nhóm không được dùng cùng một cách tính doanh thu. C1: **Profit C1 = Service Fee − Production Cost − QC − Account Cost − Delivery Cost**; bắt buộc có hợp đồng và phạm vi công việc, quyền sử dụng hình ảnh/tài sản, trách nhiệm duyệt nội dung, chi phí sửa đổi vượt phạm vi, điều khoản xử lý nội dung vi phạm; C1 không được auto-publish toàn trình chỉ vì đạt điểm QC kỹ thuật. C2: Sandbox được phép lỗ trong ngân sách thử nghiệm do Founder phê duyệt nhưng phải có trần chi phí; mỗi thử nghiệm phải có giả thuyết, ngân sách tối đa, số bài thử, thời gian kiểm chứng, chỉ số thành công, điều kiện dừng.

### 3.5. Bảng ngưỡng hòa vốn thực thi

| Pod | Page | Chi phí trọng tâm | Ngưỡng hòa vốn |
|---|---|---|---|
| A1 | 10 | Ảnh KOL, QC mặt | Doanh thu đóng góp ≥ tổng chi phí thực |
| A2 | 10 | Ảnh KOL, QC mặt, caption | Doanh thu đóng góp ≥ tổng chi phí thực |
| A3 | 10 | Ảnh KOL, QC mặt, bối cảnh | Doanh thu đóng góp ≥ tổng chi phí thực |
| B1 | 10 | Video 60–100K/đoạn | Doanh thu đóng góp ≥ tổng chi phí video và vận hành |
| B2 | 10 | Template, nội dung, bản quyền | Doanh thu đóng góp ≥ tổng chi phí thực |
| B3 | 10 | Tư liệu, hình ảnh, bản quyền | Doanh thu đóng góp ≥ tổng chi phí thực |
| B4 | 10 | Template, nội dung, phân phối | Doanh thu đóng góp ≥ tổng chi phí thực |
| B5 | 10 | Dữ liệu sự kiện, kiểm chứng thông tin | Doanh thu đóng góp ≥ tổng chi phí thực |
| C1 | 10 | Nhân lực, hợp đồng, sản xuất | Phí dịch vụ thực thu ≥ tổng chi phí hợp đồng |
| C2 | 10 | Chi phí thử nghiệm | Chỉ tiếp tục trong ngân sách được duyệt |

Không điền các giá trị doanh thu hòa vốn tuyệt đối khi chưa có đủ chi phí và doanh thu thật. Đó sẽ là ngụy tạo độ chính xác.

### 3.6. Kế hoạch đo trong 7 ngày

| Ngày | Việc phải làm | Đầu ra |
|---|---|---|
| D1 | Gắn cost logger vào Engine | Chi phí render theo mã bài |
| D2 | Ghi retry count | Tỷ lệ render lại theo Pod |
| D3 | Bấm giờ QC | Phút QC/bài theo loại |
| D4 | Tổng hợp tài khoản và công cụ | Chi phí cố định/Page và Pod |
| D5 | Tổng hợp doanh thu thực thu | Revenue ledger |
| D6 | Ghép P&L từng Pod | Bảng lãi/lỗ |
| D7 | Kiểm tra chéo log và hóa đơn | Báo cáo unit economics v1 |

Nguyên tắc: Chưa có dữ liệu 7 ngày thì chưa được tuyên bố đã biết chi phí thực; dữ liệu 7 ngày cũng chưa thay thế yêu cầu 28 ngày của AUDIT-002.

## IV. TƯỜNG LỬA VỐN — TỔ CHỨNG KHOÁN & COIN — PAPER-ONLY — CẤM VỐN THẬT

### 4.1. Phán quyết đối với trạng thái hiện tại

Dữ liệu nhà cung cấp: NAV tham chiếu khoảng 1.991 USD · Trạng thái paper-only · Cổng giao dịch đóng tới sau FOMC ngày 08–09/12 · Chưa có bằng chứng trong hai tài liệu rằng hệ thống đã hoàn thành một chu kỳ paper trading đủ điều kiện để cấp vốn thật.

**Quyết định của PART-3: Giữ nguyên paper-only.** Ngày FOMC kết thúc không phải ngày mặc định mở khóa tiền thật. Không được biến việc một sự kiện vĩ mô kết thúc thành bằng chứng chiến lược đã có lợi thế thống kê.

### 4.2. Sáu lớp tường lửa vốn

**Lớp 1 — Cách ly tài sản:** BU-2 không được quyền rút tiền từ ngân sách Media · BU-1 không được sử dụng tài khoản giao dịch làm tài khoản thanh toán công cụ · BU-3 không được tự ý lấy vốn trading để phát triển app/game · Không dùng tiền khách hàng hoặc tiền dành cho mục tiêu xây trường học làm vốn đầu cơ · Tách riêng tài khoản paper, tài khoản dữ liệu và tài khoản tiền thật nếu sau này được phê duyệt. NAV 1.991 USD hiện chỉ là số tham chiếu của môi trường paper, không phải hạn mức được phép giao dịch.

**Lớp 2 — Cấm giao dịch thật trong trạng thái hiện tại:** (1) Nạp vốn thật để kiểm tra chiến lược. (2) Kết nối API có quyền đặt lệnh thật. (3) Chuyển từ paper sang live chỉ bằng một thay đổi cấu hình. (4) Tự động mở lệnh theo tín hiệu do LLM tạo. (5) Sử dụng đòn bẩy để tăng tốc kết quả kiểm thử. (6) Cho phép agent tự nâng hạn mức giao dịch. API key nếu được dùng để lấy dữ liệu phải ở chế độ read-only. Không lưu API key rút tiền hoặc quyền chuyển tài sản trong worker node.

**Lớp 3 — Hạn mức rủi ro paper** (dùng NAV 1.991 USD làm mẫu số kiểm soát thống nhất cho paper, không phải vốn được phép mất):

| Chỉ số | Ngưỡng đề xuất | Giá trị quy đổi |
|---|---|---|
| Rủi ro tối đa/lệnh | 0,25% NAV | 4,98 USD |
| Lỗ tối đa/ngày | 1% NAV | 19,91 USD |
| Lỗ tối đa/tuần | 2% NAV | 39,82 USD |
| Drawdown cảnh báo | 5% NAV | 99,55 USD |
| Drawdown dừng chiến lược | 8% NAV | 159,28 USD |

Đây là giới hạn thử nghiệm được đề xuất, không phải thông số được suy ra từ một chiến lược đã chứng minh. Cách tính: Risk trade = NAV × 0,0025; Daily Loss Limit = NAV × 0,01; Max DD Stop = NAV × 0,08. Các ngưỡng áp dụng cho tổng danh mục, bao gồm vị thế tương quan, phí giao dịch và trượt giá giả lập. Quy tắc: chạm ngưỡng lỗ ngày thì dừng mở lệnh mới; chạm drawdown 8% thì đóng băng chiến lược và yêu cầu kiểm toán nguyên nhân.

**Lớp 4 — Điều kiện chứng minh chiến lược** (trước khi được đề xuất mở cổng live):

| Kiểm tra | Điều kiện đề xuất |
|---|---|
| Thời gian paper | Tối thiểu 60 ngày |
| Số lệnh | Tối thiểu 100 lệnh đã đóng |
| Backtest | Có dữ liệu ngoài mẫu |
| Phí | Đã tính phí và trượt giá |
| Drawdown | Không vượt giới hạn được duyệt |
| Profit Factor | Trên 1 sau chi phí |
| Kỳ vọng lợi nhuận | Dương sau chi phí |
| Kiểm tra dữ liệu | Không look-ahead, không survivorship bias |
| Kiểm tra mô hình | Ít nhất 2 phương pháp độc lập |
| Stress test | Có kịch bản biến động mạnh và thanh khoản suy giảm |

100 lệnh không đảm bảo có ý nghĩa thống kê cho mọi chiến lược; chiến lược giao dịch ít thường xuyên cần thời gian dài hơn. Sharpe cao trong backtest không đủ để cấp vốn nếu kết quả phụ thuộc một giai đoạn thị trường duy nhất.

**Lớp 5 — Quy trình phê duyệt:** DỮ LIỆU THỊ TRƯỜNG → ANTIGRAVITY (Data Validation) → CHATGPT (Quant/Risk Review) → MUSE (Kiểm tra logic vận hành) → PAPER TRADING 60 NGÀY+ → ĐÁNH GIÁ ĐỘC LẬP → FOUNDER PHÊ DUYỆT → CẤP QUYỀN LIVE RIÊNG BIỆT. ChatGPT chỉ phản biện, không phê duyệt vốn. Muse không được phép chuyển trạng thái giao dịch. Antigravity không được phép tự sửa giới hạn vốn. Chỉ Founder có quyền quyết định mở cổng live.

**Lớp 6 — Kill Switch:** tự động khóa giao dịch khi: vượt lỗ ngày hoặc drawdown · dữ liệu giá bị stale · API mất kết nối hoặc trả dữ liệu bất thường · phát hiện vị thế trùng hoặc lệnh trùng · giá thực tế lệch khỏi dữ liệu giả lập quá ngưỡng · chiến lược giao dịch ngoài khung thời gian cho phép · không xác định được trạng thái lệnh · có dấu hiệu lỗi tính khối lượng vị thế. Không được tự động mở lại sau khi kill switch kích hoạt.

### 4.3. Điều kiện sau FOMC 08–09/12

Sau FOMC, chỉ được phép: (1) Tiếp tục paper. (2) Kiểm tra biến động và độ ổn định dữ liệu. (3) Đối chiếu kết quả chiến lược trước và sau sự kiện. (4) Kiểm tra mức trượt giá giả lập. (5) Ghi nhận quyết định tiếp tục hoặc dừng. **Không có điều khoản tự động chuyển sang live vào ngày 10/12.** Quan điểm của ChatGPT: trong giai đoạn công ty đang phải kiểm chứng kinh tế của 100 Page và studio, việc đưa tiền thật vào trading chưa có bằng chứng lợi thế là phân bổ vốn sai thứ tự ưu tiên.

## V. ĐIỂM MÙ PHÁP LÝ VÀ CHÍNH SÁCH NỀN TẢNG

### 5.1. Ba tầng phải phân biệt

(1) Vi phạm pháp luật: có thể phát sinh trách nhiệm hành chính, dân sự hoặc hình sự tùy hành vi. (2) Vi phạm điều khoản nền tảng: có thể bị gỡ nội dung, hạn chế phân phối, khóa tài khoản hoặc mất quyền kiếm tiền. (3) Rủi ro uy tín: nội dung có thể không vi phạm luật nhưng khiến người xem cảm thấy bị lừa dối. Được Facebook cho đăng không đồng nghĩa được pháp luật Việt Nam cho phép quảng cáo. Được pháp luật cho phép không đồng nghĩa TikTok phải phân phối nội dung.

### 5.2. Khung pháp lý cần áp dụng tại thời điểm 30/11/2026

Báo cáo này đối chiếu các văn bản: Luật Quảng cáo sửa đổi số 75/2025/QH15, có hiệu lực từ 01/01/2026 · Nghị định 342/2025/NĐ-CP hướng dẫn Luật Quảng cáo, có hiệu lực từ 15/02/2026 · Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, có hiệu lực từ 01/01/2026.

Một điểm pháp lý đặc biệt quan trọng: Điều 15a của Luật Quảng cáo sửa đổi quy định trách nhiệm của người chuyển tải sản phẩm quảng cáo. Người có ảnh hưởng khi quảng cáo phải xác minh độ tin cậy của người quảng cáo, kiểm tra tài liệu liên quan và không giới thiệu sản phẩm mình chưa sử dụng hoặc chưa hiểu rõ. Đồng thời phải thông báo việc quảng cáo ngay trước và trong khi thực hiện quảng cáo. Do đó, không được mặc định rằng tạo một nhân vật KOL AI là đã loại bỏ trách nhiệm quảng cáo của doanh nghiệp vận hành. Đây là điểm cần luật sư Việt Nam xác nhận cụ thể về tư cách pháp lý của từng nhân vật ảo và vai trò của tổ chức vận hành.

### 5.3. Ma trận rủi ro theo từng Pod

| Pod | Meta/Facebook | TikTok | Pháp lý Việt Nam |
|---|---|---|---|
| A1 Beauty/Fitness | AI label, impersonation, nội dung cơ thể nhạy cảm | AIGC label, false endorsement | Quảng cáo mỹ phẩm, thực phẩm bổ sung, tuyên bố công dụng |
| A2 Healing/Thơ | Nội dung lặp, AI label, thông tin gây hiểu nhầm | Nội dung giả dạng người thật | Quyền tác giả, quyền hình ảnh, quảng cáo dịch vụ |
| A3 Street/Daily | Giả mạo danh tính, quyền hình ảnh | Likeness, nội dung AI chân thực | Quyền riêng tư, hình ảnh người xuất hiện |
| B1 Động vật | Spam nội dung lặp, bản quyền | AIGC disclosure, animal welfare | Bản quyền, thông tin sai về động vật |
| B2 Thơ/Chữa lành | Bản quyền, spam | Nội dung gây hiểu lầm | Quyền tác giả, quảng cáo dịch vụ sức khỏe nếu có |
| B3 Ẩm thực/Du lịch | Sai lệch thông tin, spam | Thông tin địa điểm giả | An toàn thực phẩm, quảng cáo du lịch, giá |
| B4 Meme/Giải trí | Bản quyền, nội dung xúc phạm | Bản quyền, misinformation | Quyền tác giả, danh dự, nhân phẩm |
| B5 Thể thao | Bản quyền truyền hình, tin sai | Bản quyền clip, nội dung giả | Quyền khai thác hình ảnh, quảng cáo tài trợ |
| C1 Dịch vụ | Tài khoản khách, quảng cáo sai | Branded content | Hợp đồng, trách nhiệm quảng cáo, dữ liệu khách |
| C2 Sandbox | Rủi ro thử nghiệm tài khoản | Rủi ro nội dung thử nghiệm | Quyền hình ảnh, bản quyền, quảng cáo |

### 5.4. Meta/Facebook — Những điều phải sửa ngay

**Rủi ro 1 — Facebook tự gắn nhãn AI:** Đây không phải lỗi kỹ thuật đơn thuần. Meta đã công bố cơ chế gắn nhãn AI dựa trên tín hiệu kỹ thuật và thông tin người dùng tự khai báo. Vì vậy: không tìm cách xóa dấu vết AI để né nhãn · không coi nhãn AI là lỗi cần sửa bằng cách làm cho nội dung trông như ảnh thật · không cam kết với khách hàng rằng ảnh KOL AI chắc chắn không bị gắn nhãn · lưu lại tình trạng nhãn của từng bài. Đề xuất: KOL AI phải có quy chuẩn minh bạch riêng, không giả danh người nổi tiếng hoặc người thật.

**Rủi ro 2 — Nhân bản 100 Page có thể bị nhìn nhận là spam network:** Meta đã công bố các biện pháp giảm phân phối đối với tài khoản chia sẻ nội dung spam, nội dung trùng lặp và mạng lưới tương tác giả. 100 Page không tự động là vi phạm, nhưng 100 Page đăng nội dung gần như giống nhau, cùng thời điểm, cùng cách kéo tương tác và phối hợp chia sẻ hàng loạt có thể tạo ra tín hiệu hành vi bất thường. Do đó phải bỏ tư duy "cứ có 10 Page trong một Pod là phải share chéo cho nhau". Thay bằng: nội dung phải có giá trị riêng cho từng Page · không mua tương tác · không tạo bình luận giả · không dùng nhóm tài khoản để tạo cảm giác bài viết đang viral · không tạo hồ sơ mới để né giới hạn của Facebook · không tìm cách vượt checkpoint bằng việc xoay hồ sơ quản trị.

**Rủi ro 3 — Nhịp tạo Page:** PART-2 đề xuất ≤2 Page/ngày/hồ sơ và warm-up 3 ngày. Tôi không xác nhận đây là giới hạn an toàn chính thức của Meta; không có bằng chứng trong dữ liệu hiện tại rằng 2 Page/ngày là một safe harbor. Sửa thành: tuân thủ giới hạn thực tế mà Meta áp dụng cho tài khoản · khi xuất hiện thông báo hạn chế, dừng tạo mới · không luân chuyển tài khoản để vượt giới hạn · chỉ mở tiếp sau khi xác định được nguyên nhân và quyền tạo Page được khôi phục. Hai quản trị viên dự phòng mỗi Pod là biện pháp dự phòng vận hành, không phải giấy phép tạo mạng lưới tài khoản giả.

**Rủi ro 4 — Branded Content và Affiliate:** Khi có trao đổi giá trị giữa thương hiệu và người sáng tạo, nội dung có thể thuộc phạm vi branded content và phải sử dụng công cụ gắn nhãn phù hợp của Meta. Meta nêu rõ nội dung có affiliate link cũng thuộc tình huống cần chú ý nhãn Paid Partnership trong chính sách branded content. Vì vậy: affiliate không được ngụy trang thành trải nghiệm cá nhân tự nhiên · quà tặng sản phẩm có thể vẫn là trao đổi giá trị · bài có tài trợ phải có dấu hiệu nhận diện · cần lưu hợp đồng, thông tin sản phẩm và bằng chứng công bố.

### 5.5. TikTok — Chính sách nội dung AI

TikTok yêu cầu gắn nhãn đối với nội dung AI có hình ảnh, âm thanh hoặc video chân thực thuộc phạm vi quy định. Đặc biệt, TikTok cấm một số trường hợp sử dụng hình ảnh người thật không có sự cho phép, trong đó có người trưởng thành là cá nhân riêng tư, và một số hình ảnh người dưới 18 tuổi. Việc gắn nhãn không làm cho nội dung bị cấm trở nên hợp lệ.

Áp dụng vào AI CORP — A1–A3: nhân vật KOL AI phải có hồ sơ nhận diện là nhân vật tổng hợp · không dùng khuôn mặt người thật để tạo KOL mà không có quyền sử dụng phù hợp · không tạo giọng nói giả của người nổi tiếng · không dùng AI KOL để giả vờ chứng thực sản phẩm đã sử dụng · nội dung quảng cáo phải có dấu hiệu nhận diện quảng cáo. B1–B5: video động vật AI phải tránh giả mạo sự kiện có thật gây hiểu lầm · không lấy video của người khác rồi thay giọng hoặc hình ảnh để tái sử dụng trái phép · meme phải kiểm tra bản quyền và quyền hình ảnh · tin thể thao phải phân biệt hình ảnh minh họa với cảnh quay thật. C1: khách hàng phải biết nội dung nào được AI tạo · quyền sử dụng hình ảnh và giọng nói phải nằm trong hợp đồng · không sử dụng tài sản khách hàng cho Page khác nếu chưa được phép.

### 5.6. Luật Quảng cáo Việt Nam — Các điểm phải đưa vào Quality Gate

**A. Nhận diện quảng cáo:** Nội dung quảng cáo trên môi trường mạng phải có dấu hiệu nhận diện để phân biệt với nội dung không quảng cáo; nội dung quảng cáo được tài trợ cũng cần được phân biệt theo quy định. Hệ thống phải có trường `commercial_relationship` với giá trị: NONE · AFFILIATE · SPONSORED · PAID_AD · GIFTED_PRODUCT · CLIENT_CAMPAIGN. Khi giá trị khác NONE, workflow phải kiểm tra yêu cầu disclosure trước khi đăng.

**B. Người chuyển tải quảng cáo:** Nếu AI CORP hoặc nhân vật do công ty quản lý tham gia hoạt động quảng cáo, không được mặc định rằng trách nhiệm chỉ thuộc về khách hàng. Cần kiểm tra: chủ thể ký hợp đồng · chủ thể tạo nội dung · chủ thể phát hành · chủ thể chuyển tải · chủ thể nhận tiền quảng cáo · chủ thể chịu trách nhiệm về thông tin sản phẩm. Đặc biệt, nghĩa vụ của người có ảnh hưởng theo Điều 15a cần được đánh giá riêng cho mô hình KOL AI.

**C. Sức khỏe, làm đẹp, thực phẩm:** Đối với A1, B3 và các bài có sản phẩm liên quan: không cam kết chữa khỏi bệnh nếu không có căn cứ pháp lý · không tự tạo bằng chứng trước/sau · không dựng kết quả sử dụng sản phẩm · không khẳng định công dụng vượt quá hồ sơ được phép · không dùng hình ảnh KOL AI làm chứng cứ sử dụng thật · kiểm tra điều kiện quảng cáo chuyên ngành trước khi xuất bản. Các nội dung về thuốc, thực phẩm bảo vệ sức khỏe, mỹ phẩm và dịch vụ khám chữa bệnh cần được đưa vào danh sách kiểm duyệt chuyên biệt, không cho chạy qua template quảng cáo phổ thông.

**D. Quyền hình ảnh và dữ liệu cá nhân:** Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 đặt ra yêu cầu về sự đồng ý có hiểu biết, cụ thể và có thể kiểm chứng trong trường hợp xử lý dữ liệu cá nhân dựa trên sự đồng ý; luật cũng có quy định riêng về dữ liệu sinh trắc học. Vì vậy, nếu AI CORP sử dụng ảnh người thật để tạo master face, đối chiếu khuôn mặt, tạo ảnh biến thể, huấn luyện/tinh chỉnh mô hình, hoặc lưu embedding nhận diện — thì phải xem xét đây là hoạt động xử lý dữ liệu cá nhân, có thể bao gồm dữ liệu sinh trắc học. Không được coi ảnh đã đăng công khai là tài sản miễn phí để dùng nhận diện hoặc tạo biến thể. Yêu cầu quản trị: (1) Có sự đồng ý phù hợp với mục đích sử dụng. (2) Lưu chứng cứ cấp quyền. (3) Giới hạn người được truy cập master face. (4) Mã hóa dữ liệu. (5) Quy định thời gian lưu giữ. (6) Có quy trình thu hồi quyền và xử lý dữ liệu khi hợp đồng kết thúc. (7) Đánh giá nghĩa vụ pháp lý khi chuyển dữ liệu sang dịch vụ AI hoặc hệ thống đặt máy chủ ngoài Việt Nam.

## VI. PHẢN BIỆN THẲNG PART-1 VÀ PART-2

### 6.1. Phản biện PART-1 — Antigravity

Tôi đồng ý kiến trúc tổng thể nhưng không đồng ý một số giả định định lượng.

| Nội dung PART-1 | Verdict | Phản biện |
|---|---|---|
| 1 Founder – 3 AI điều hành | ĐỒNG Ý | Giữ phân quyền, Founder có veto cuối. |
| 4 BU độc lập | ĐỒNG Ý | Phải có sổ chi phí và rủi ro riêng. |
| 10 Pod × 10 Page | SỬA | Đây là cấu trúc đích, không phải yêu cầu lập tức có đủ 100 Page. |
| 5→15→40→100 | BÁC | Không khớp AUDIT-002. |
| Automated Gate ≥85 | BÁC | Engine tự khai sai ratio và lô mặt lỗi 60%. |
| Founder duyệt 15 phút | SỬA | Chỉ duyệt ngoại lệ; QC nội bộ là chi phí thực. |
| 66 skill giảm 80% token | SỬA | Không có baseline token để chứng minh mức giảm 80%. |
| NUC chạy 24/7 | ĐỒNG Ý CÓ ĐIỀU KIỆN | Phải có watchdog, backup và cost monitoring. |
| Trading lỗ ngày -2% | SỬA | Không đủ chặt cho giai đoạn kiểm chứng; phải có giới hạn tổng danh mục và drawdown. |

**Phản biện định lượng 1 — Tỷ lệ lỗi mặt:** Lô đầu có 3/5 = 60%. Đây là một cảnh báo nghiêm trọng. Nếu một hệ thống được phép đăng tự động chỉ vì Automated Gate đạt 85 điểm, nhưng Gate không phát hiện được lỗi mặt thì điểm 85 không có giá trị bảo đảm an toàn. Đây là lỗi thiết kế kiến trúc: hệ thống tự tạo sản phẩm, tự khai báo chất lượng và tự cho phép đăng. Cần một verifier độc lập.

**Phản biện định lượng 2 — Sản lượng không tạo ra phân phối:** Giả sử kịch bản 2 bài/Page/ngày: 7 Page hiện tại = 420 bài/tháng · 20 Page = 1.200 bài/tháng · 50 Page = 3.000 bài/tháng · 100 Page = 6.000 bài/tháng. Với 100 Page và reach seed hiện tại 16–45 views/bài: 6.000 × 16 = 96.000; 6.000 × 45 = 270.000 — tức chỉ khoảng 96.000–270.000 lượt xem cộng gộp/tháng trong kịch bản này nếu mọi bài đều đạt đúng reach hiện tại. Đây là tổng lượt xem, không phải người xem duy nhất. Không được suy luận rằng 100 Page sẽ tạo ra 6.000 bài có hiệu quả kinh doanh. Nếu phân phối không cải thiện, hệ thống chỉ mở rộng khối lượng sản xuất.

**Phản biện định lượng 3 — Mức giảm 80% token:** PART-1 tuyên bố chuyển 66 persona thành Skill Templates sẽ giảm 80% token. Tôi đồng ý bỏ việc cho 66 persona trò chuyện tự do, nhưng không xác nhận tỷ lệ 80%. Muốn tuyên bố mức giảm phải có: Saving = (Token before − Token after) / Token before × 100%, đo trên cùng số lượng công việc, cùng chất lượng đầu ra, cùng số vòng sửa. Không có baseline thì đây là mục tiêu, chưa phải kết quả.

### 6.2. Phản biện PART-2 — Muse

PART-2 sát thực tế hơn PART-1, đặc biệt trong việc giữ nguyên MOD-PHOI-HOP, AUDIT-002 và QC 3 lớp. Tuy nhiên, có 6 điểm tôi đề nghị sửa.

**B1. Cơ cấu 30:50:20 không được biến thành quota — SỬA.** Tôi chấp nhận tỷ lệ 30 KOL : 50 Theme : 20 Dịch vụ/Dự phòng như cơ cấu danh mục mục tiêu. Nhưng không chấp nhận lệnh bắt buộc sản xuất đủ 30 KOL trong khi: 3/5 ảnh sai mặt · chi phí ảnh chưa đo · face verifier chưa được kiểm chứng · reach hiện tại chưa chứng minh hiệu quả phân phối. Sửa: 30:50:20 là cấu trúc danh mục chiến lược; số Page thực tế ở từng nhóm phụ thuộc cổng kinh tế và an toàn.

**B2. 7 Page hiện tại và mốc 20 Page.** PART-2 nêu nấc 20 Page sắp tới từ 7 Page tự chủ. Nhưng việc mở thêm 13 Page không được hiểu là cứ có đủ điều kiện kỹ thuật thì mở. Phải kiểm tra đồng thời: (1) Quyền tạo Page của Meta. (2) Chi phí mỗi Page. (3) Chất lượng phân phối. (4) Khả năng QC. (5) Khả năng chứng minh doanh thu. Không được dùng hồ sơ khác để né giới hạn tạo Page.

**B3. Ngưỡng QC-pass 95% và 98%.** Tôi đồng ý đây là chỉ số vận hành hữu ích, nhưng phải tách: QC-pass kỹ thuật · QC-pass ngữ nghĩa · QC-pass khuôn mặt · QC-pass chính sách · QC-pass sau khi kiểm toán độc lập. Một Pod đạt 98% QC-pass kỹ thuật không có nghĩa đạt 98% chất lượng tổng thể. Ví dụ: nếu 100 bài đều đúng ratio nhưng 5 bài sử dụng hình ảnh nhân vật sai danh tính, tỷ lệ kỹ thuật 100% không cứu được rủi ro.

**B4. Ngưỡng face verifier 95%.** Tôi không đồng ý dùng ngưỡng 95% trên 100 ảnh làm điều kiện cuối cùng để auto-publish KOL. Lý do: 100 ảnh là mẫu nhỏ · có thể trùng ảnh hoặc trùng cùng một điều kiện · không đo được khả năng chống false acceptance trên các kiểu lỗi khác nhau · không kiểm tra được sự thay đổi ánh sáng, góc mặt, che khuất và độ phân giải · không chứng minh được khả năng tổng quát hóa. Tôi đề xuất chuẩn cao hơn tại mục VII.

**B5. Warm-up 3 ngày và ≤2 Page/ngày.** Đây là đề xuất vận hành, không phải quy định an toàn được Meta xác nhận. Không được biến chúng thành cách vượt hạn chế nền tảng. Nếu Meta báo giới hạn, phải dừng.

**B6. Chưa có điều kiện hòa vốn theo Pod.** PART-2 đã yêu cầu Profit/Page > 0 nhưng chưa xác định Profit tính theo cách nào. Tôi bổ sung: **Profit/Page = Revenue/Page − Direct Cost/Page − Allocated Overhead/Page**. Chi phí phải bao gồm thời gian QC. Nếu bỏ thời gian QC của Muse khỏi P&L thì công ty đang định giá sai năng lực vận hành.

### 6.3. Các điểm thống nhất cuối cùng giữa ba bên

| Nội dung | Phương án PART-3 đề nghị |
|---|---|
| Kiến trúc | Giữ 1 Founder – 4 BU – 10 Pod |
| Vai trò | Giữ MOD-PHOI-HOP v1 |
| Nấc scale | 6→20→50→100 |
| Điều kiện scale | AUDIT-002 + phân phối + unit economics |
| Cơ cấu Pod | 30:50:20 là mục tiêu, không phải quota |
| QC | 3 lớp |
| KOL | QC mặt 100% |
| Theme | Có thể tiến tới auto theo tier |
| Page khách | Duyệt tay 100% |
| Trading | Paper-only |
| Vốn live | Chỉ Founder được phê duyệt |
| Dashboard | Web Grid ngoại lệ |
| Đo lường | Cost logger + P&L từng Pod |
| Bất đồng | Decision Log trên BAN-TIN |

## VII. TIÊU CHUẨN FACE-MATCH VERIFIER TRƯỚC KHI AUTO-PUBLISH KOL — HIỆN TẠI: CHƯA ĐỦ ĐIỀU KIỆN

### 7.1. Mục tiêu của công cụ

Face-match verifier phải trả lời được: (1) Người trong ảnh có đúng nhân vật được đặt hàng không? (2) Khuôn mặt có bị biến dạng nghiêm trọng không? (3) Có dấu hiệu trộn mặt giữa hai nhân vật không? (4) Ảnh có đủ chất lượng để kiểm tra không? (5) Kết quả có đủ tin cậy để đưa bài qua bước tiếp theo không? Không được thiết kế công cụ chỉ để so sánh một điểm cosine similarity rồi kết luận ĐẠT.

### 7.2. Tại sao chuẩn 95% chưa đủ?

PART-2 đề xuất kiểm tra 100 ảnh có chủ đích chèn lỗi và yêu cầu phát hiện ít nhất 95%. Tôi đề nghị sửa thành hai bộ dữ liệu độc lập: bộ ảnh lỗi (kiểm tra khả năng phát hiện ảnh sai mặt) và bộ ảnh chuẩn (kiểm tra khả năng chấp nhận ảnh đúng mặt). Nếu chỉ đo khả năng bắt lỗi mà không đo khả năng từ chối ảnh đúng, hệ thống có thể trở nên quá nhạy và làm tăng chi phí render lại. Ngược lại, nếu chỉ đo tỷ lệ chấp nhận ảnh đúng thì hệ thống có thể bỏ lọt ảnh sai mặt.

### 7.3. Ngưỡng kiểm chứng tối thiểu đề xuất

**600 ảnh kiểm chứng độc lập: 300 ảnh lỗi có chủ đích (kiểm tra khả năng phát hiện và từ chối) + 300 ảnh đúng chuẩn (kiểm tra khả năng chấp nhận ảnh hợp lệ).** Các ngưỡng đề xuất: Tỷ lệ phát hiện lỗi mặt **≥99%** · False Acceptance **≤1%** · False Rejection **≤3%** · Ảnh không đủ chất lượng **100% REVIEW**. Đây là tiêu chuẩn quản trị đề xuất cho hệ thống, không phải chứng nhận an toàn pháp lý hoặc tiêu chuẩn được một cơ quan kiểm định công nhận.

Tại sao cần 300 ảnh lỗi? Nếu thử nghiệm có 300 trường hợp lỗi độc lập và không có trường hợp bỏ lọt, quy tắc thống kê gần đúng 3/n cho thấy cận trên 95% của tỷ lệ lỗi bỏ lọt vào khoảng 1%. Đây là lý do 300 ảnh lỗi có ý nghĩa hơn 100 ảnh. Tuy nhiên, các ảnh phải đại diện cho các lỗi thực tế và độc lập đủ mức — 300 biến thể gần giống nhau từ cùng một ảnh gốc không tương đương 300 mẫu độc lập.

### 7.4. Phân nhóm lỗi phải kiểm tra

| Loại lỗi | Kiểm tra bắt buộc |
|---|---|
| Sai nhân vật | So sánh với master face khác |
| Trộn khuôn mặt | Phát hiện dấu hiệu identity blending |
| Biến dạng mắt | Kiểm tra vị trí, cấu trúc |
| Biến dạng mũi | Kiểm tra hình thái |
| Biến dạng miệng | Kiểm tra cấu trúc và tỷ lệ |
| Sai tỷ lệ mặt | Đối chiếu đặc trưng tổng thể |
| Góc nghiêng | Kiểm tra khả năng so sánh |
| Che khuất | Chuyển REVIEW khi không đủ dữ liệu |
| Độ phân giải thấp | Không tự chấp nhận |
| Ánh sáng mạnh/yếu | Đo độ ổn định |
| Makeup và trang phục thay đổi | Kiểm tra không nhầm thay đổi ngoại hình với thay đổi danh tính |

Không được để công cụ chấp nhận một ảnh chỉ vì màu tóc, kiểu tóc, trang phục hoặc background giống nhân vật chuẩn.

### 7.5. Chia tập dữ liệu đúng cách

Không được sử dụng cùng một tập ảnh để thiết kế thuật toán, chọn threshold, và đánh giá kết quả cuối. Phải có: (1) Development set. (2) Validation set. (3) Locked test set. Locked test set không được dùng để điều chỉnh threshold sau khi xem kết quả. Mỗi nhân vật phải có master reference được xác nhận bằng quy trình riêng. Cần kiểm tra nhiều góc mặt, nhiều điều kiện ánh sáng và các mức chất lượng ảnh.

### 7.6. Logic quyết định

ẢNH ĐƯỢC TẠO → KIỂM TRA KỸ THUẬT → (FAIL → REDO) → KIỂM TRA CHẤT LƯỢNG MẶT → (KHÔNG ĐỦ DỮ LIỆU → REVIEW NGƯỜI) → FACE-MATCH VERIFIER → (FAIL → BLOCK) / (REVIEW → MUSE QC) → ĐỐI CHIẾU QC ĐỘC LẬP → ĐỦ ĐIỀU KIỆN TIER → CHO PHÉP ĐĂNG THEO QUYỀN. **Không có trạng thái UNKNOWN được tự động chuyển thành PASS.**

### 7.7. Điều kiện vận hành sau khi qua kiểm chứng

Ngay cả khi đạt 600 ảnh kiểm chứng, chưa được auto ngay lập tức. Phải triển khai shadow mode: verifier chạy song song với Muse · không có quyền đăng · so sánh kết quả verifier và kết quả QC con người · lưu toàn bộ trường hợp bất đồng · kiểm tra lại sau mỗi thay đổi model, prompt, engine hoặc quy trình render. Đề xuất: **14 ngày shadow mode · tối thiểu 200 ảnh thực tế được đánh giá độc lập trong giai đoạn shadow · không có lỗi critical bị verifier cho PASS** · nếu xuất hiện một trường hợp sai mặt nghiêm trọng lọt qua, dừng xét cấp quyền auto và điều tra nguyên nhân. Các con số 14 ngày và 200 ảnh là cổng triển khai đề xuất bổ sung, không thay thế bộ kiểm chứng 600 ảnh.

### 7.8. Bảo vệ dữ liệu mặt

Vì face-match có thể xử lý dữ liệu sinh trắc học, công ty phải: có quyền xử lý dữ liệu hợp lệ · không dùng master face cho mục đích khác · không chia sẻ embedding công khai · phân quyền truy cập · mã hóa lưu trữ và truyền tải · có chính sách xóa dữ liệu · ghi log người truy cập.

**Quyết định cuối: Cho đến khi hoàn tất kiểm chứng, tất cả nội dung có mặt KOL phải qua Muse QC từng bài. Không có ngoại lệ theo điểm Automated Gate.**

## VIII. CỔNG SCALE MỚI — ĐIỀU KIỆN ĐƯỢC PHÉP NHÂN PAGE

### 8.1. Giữ nguyên AUDIT-002

| Nấc | Quy mô | Ý nghĩa |
|---|---|---|
| Hiện tại | 7 Page tự chủ | Thu thập dữ liệu thật |
| Gate 1 | 20 Page | Chứng minh khả năng nhân Pod |
| Gate 2 | 50 Page | Chứng minh vận hành nhiều Pod |
| Gate 3 | 100 Page | Chứng minh mô hình toàn hệ thống |

Điều kiện gốc: (1) Tối thiểu 28 ngày dữ liệu thật. (2) Ổn định 3 tuần. (3) Ít nhất 2 mô hình đã chứng minh. (4) Profit/Page > 0. PART-3 bổ sung hai điều kiện bắt buộc.

### 8.2. Hai điều kiện mới

**Điều kiện 5 — Phân phối được chứng minh.** Mỗi Pod phải có: reach trung vị/bài · reach theo từng nguồn traffic · tỷ lệ người xem đến từ chia sẻ · tỷ lệ tương tác thực · tỷ lệ xem tiếp hoặc quay lại nếu nền tảng cung cấp · ít nhất một kênh phân phối có thể lặp lại. Không lấy một bài viral duy nhất làm bằng chứng. Đề xuất tiêu chuẩn kiểm chứng: reach trung vị trong 14 ngày cuối phải cao hơn giai đoạn seed · mức cải thiện mục tiêu ban đầu ít nhất 2 lần trung vị seed (nếu so sánh cùng loại nội dung và điều kiện đo) · duy trì ít nhất hai tuần liên tục · có ít nhất một nguồn traffic ngoài phân phối tự nhiên đã được chứng minh bằng dữ liệu, nếu Pod phụ thuộc vào nguồn này. Với seed hiện tại 16–45 views/bài, không thể tuyên bố đã đạt điều kiện phân phối chỉ bằng việc tăng số bài đăng. Mốc 2 lần là ngưỡng thử nghiệm đề xuất, không phải dự báo chắc chắn Facebook sẽ phân phối.

**Điều kiện 6 — Chi phí và QC có thể chịu được khi nhân rộng.** Trước khi qua Gate: đã có cost logger · đã tính render lại · đã tính phút QC · đã tính tài khoản và công cụ · có P&L riêng · có quy trình xử lý sự cố · không còn lỗi critical chưa giải quyết.

### 8.3. Quy tắc mở rộng

Một Pod không được nhân rộng chỉ vì Pod khác thành công. Ví dụ: B1 có lợi nhuận không chứng minh A1 có lợi nhuận · B2 đạt QC 99% không chứng minh A3 đạt QC 99% · A2 có reach tốt không chứng minh A1 có khả năng phân phối tương tự. Mỗi mô hình phải chứng minh khả năng lặp lại trong đúng nhóm điều kiện của nó.

### 8.4. Cơ chế dừng

| Tình huống | Hành động |
|---|---|
| Profit/Page âm liên tục | Dừng mở rộng, kiểm tra P&L |
| Reach suy giảm | Tạm dừng nhân bản, kiểm tra phân phối |
| Lỗi mặt critical | Dừng auto nội dung có mặt |
| Meta hạn chế tài khoản | Dừng hoạt động có nguy cơ làm nặng thêm hạn chế |
| Có strike chính sách | Đưa Pod về RED |
| Cost vượt ngân sách | Kill switch chi phí |
| Mất dữ liệu hoặc manifest | BLOCKED toàn lô liên quan |

Một hệ thống trưởng thành không chỉ biết tự động chạy. Nó phải biết tự động dừng.

## IX. KẾ HOẠCH HÀNH ĐỘNG ƯU TIÊN

Tôi đề nghị Founder không giao Antigravity xây thêm nhiều tính năng dashboard cùng lúc. Thứ tự ưu tiên:

| Ưu tiên | Hạng mục | Người phụ trách theo MOD-PHOI-HOP | Điều kiện nghiệm thu |
|---|---|---|---|
| P0 | Cost logger | Antigravity | Có số tiền và retry từng sản phẩm |
| P0 | Face QC hiện tại | Muse | 100% bài có mặt được kiểm |
| P0 | Tường lửa trading | Founder phê duyệt, Antigravity thực thi | Không thể đặt lệnh live ngoài quyền |
| P0 | Chính sách nội dung | Muse | Có commercial disclosure và policy gate |
| P1 | Web Grid QC | Antigravity | Màn hình ngoại lệ, có Andon |
| P1 | P&L theo Pod | Antigravity + ChatGPT phản biện | Có doanh thu và chi phí đối chiếu |
| P1 | Face verifier test harness | Antigravity | Có locked test set và báo cáo chỉ số |
| P2 | Phân phối theo Pod | Muse | Có baseline và traffic source |
| P2 | Shadow mode verifier | Antigravity + Muse | Đối chiếu độc lập |
| P3 | Scale Gate 20 | Founder quyết định | Đủ sáu điều kiện |

### 9.1. Ba việc tuyệt đối không làm trong giai đoạn này

1. Không mở 100 Page chỉ vì hệ thống sản xuất đã chạy được.
2. Không cho KOL mặt người auto-publish khi verifier chưa qua kiểm chứng.
3. Không chuyển paper trading sang tiền thật chỉ vì đã qua ngày FOMC.

### 9.2. Scorecard Founder cần xem mỗi ngày

| Chỉ số | Mục đích |
|---|---|
| Tổng Page ACTIVE | Quy mô thực |
| Tổng bài PASS | Sản lượng đạt chuẩn |
| QC-pass rate | Chất lượng |
| Face critical errors | An toàn KOL |
| Median reach/Page | Phân phối |
| Revenue thực thu | Kiếm tiền |
| Cost/Page | Hiệu quả |
| Profit/Page | Hòa vốn |
| Profit/Pod | Hiệu quả cụm |
| Policy strikes | Rủi ro nền tảng |
| Trading mode | Paper/Live |
| NAV và drawdown | Kiểm soát vốn |

Bảng này phải phân biệt rõ dữ liệu thật, dữ liệu dự báo và dữ liệu chưa đo.

## X. QUYẾT ĐỊNH KIẾN TRÚC CUỐI CÙNG ĐỀ XUẤT TRÌNH FOUNDER

**AI CORP — Risk Governance v1.0 — ĐỀ XUẤT CHỐT NGÀY 30/11/2026**

1. Cơ cấu công ty: 1 Founder · 4 BU · 10 Pod × 10 Page.
2. Cơ cấu Page: 30 KOL · 50 Theme/Động vật · 20 Dịch vụ/Dự phòng là cơ cấu mục tiêu, không phải quota.
3. Cổng scale: 6 → 20 → 50 → 100. Giữ bốn điều kiện AUDIT-002 và bổ sung phân phối, unit economics.
4. Quyền đăng: KOL — Muse QC 100% cho đến khi face verifier đủ điều kiện · Theme — auto theo tier và lịch sử kiểm chứng · Dịch vụ khách hàng — duyệt tay 100%.
5. Tổ trading: Paper-only. Không tự mở live sau FOMC. Founder giữ quyền cấp vốn.
6. An toàn dữ liệu: Có quyền sử dụng hình ảnh, kiểm soát master face và bảo vệ dữ liệu sinh trắc học.
7. Kiểm toán: Mỗi Pod có P&L riêng, mỗi sản phẩm có cost manifest.
8. Cơ chế dừng: Andon Cord, kill switch và decision log bắt buộc.

**KHUYẾN NGHỊ THÔNG QUA CÓ ĐIỀU KIỆN — Chưa phê duyệt scale 100 Page và chưa cấp quyền auto-publish cho KOL.**

## XI. KẾT LUẬN GỬI FOUNDER

Tôi muốn phản biện một tư duy có thể khiến AI CORP thất bại: Đừng nhầm tốc độ sản xuất với năng lực kinh doanh. Antigravity có thể xây một dây chuyền tạo hàng nghìn ảnh và video. Muse có thể xây một hệ thống nội dung có bản sắc. ChatGPT có thể kiểm toán chi phí, mô hình hóa rủi ro và phát hiện những giả định chưa có bằng chứng. Nhưng ba năng lực đó chưa tự động tạo thành một doanh nghiệp có lợi nhuận.

Số liệu hiện tại cho chúng ta ba cảnh báo: 3/5 ảnh KOL lỗi mặt — hệ thống QC chưa đủ tin cậy · 16–45 views/bài — hệ thống phân phối chưa được chứng minh · Chi phí ảnh KOL chưa đo — chưa biết mô hình kinh tế của KOL có khả thi hay không. Đây không phải lý do để dừng AI CORP. Đây là lý do để xây đúng thứ tự.

Tôi đề xuất công ty tập trung ba tài sản: (1) **Media Factory** — sản xuất được nội dung chất lượng với chi phí đo được. (2) **Distribution Engine** — chứng minh khả năng tiếp cận người xem thực, không mua tương tác và không đánh lừa thuật toán. (3) **Risk & Capital Firewall** — bảo vệ tài khoản, dữ liệu, thương hiệu và vốn của công ty. Khi ba tài sản này hoạt động ổn định, việc nhân từ 20 lên 50 rồi 100 Page mới có ý nghĩa kinh tế.

Mục tiêu 1.000.000 USD trong 364 ngày không thể đạt được bằng cách chỉ nhân số lượng Page. Nó cần những mô hình kinh doanh có lợi nhuận thực, có thể lặp lại và không phụ thuộc vào việc Founder phải sửa từng lỗi nhỏ.

Nguyên tắc cuối cùng của PART-3: **Không nhân rộng điều chưa chứng minh. Không tự động hóa điều chưa kiểm chứng. Không đặt cược vốn thật vào lợi thế chưa được thống kê. Không hy sinh tài khoản, uy tín và tính hợp pháp để đổi lấy tốc độ.** Mọi quyết định phải có dữ liệu, người chịu trách nhiệm và ngày kiểm tra lại.

Tôi không phải cố vấn tài chính được cấp phép; các ngưỡng trading trong báo cáo là đề xuất kiểm soát nội bộ, không phải khuyến nghị mua bán tài sản.

## XII. NGUỒN THAM CHIẾU VÀ PHẠM VI KIỂM CHỨNG

Các tài liệu nội bộ được sử dụng làm căn cứ: (1) PART-1 — Antigravity: Nghiên cứu chuyên sâu: Mô hình quản trị & vận hành tối ưu cho Multi-AI-Agent AI CORP (V3), 30/11/2026. (2) PART-2 — Muse: Vận hành thực chiến 100 Fanpage, QC Workflow & phản biện PART-1, 30/11/2026. (3) Dữ liệu vận hành 27–29/11/2026 được hai tài liệu nội bộ ghi nhận.

Nguồn pháp lý và chính sách bên ngoài (theo PART-3 đối chiếu): Bộ Tư pháp — Luật 75/2025/QH15 (Luật sửa đổi, bổ sung Luật Quảng cáo) · Nghị định 342/2025/NĐ-CP (Hướng dẫn Luật Quảng cáo) · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (Sự đồng ý và xử lý dữ liệu sinh trắc học) · Meta — AI-generated Content Labels (Cơ chế nhận diện và gắn nhãn AI) · Meta — Cracking Down on Spammy Content (Rủi ro spam, nội dung trùng lặp và tương tác giả) · Meta — Branded Content (Nghĩa vụ công bố nội dung hợp tác thương mại) · TikTok — AI-generated Content Policy (Quy định về nội dung AI và hình ảnh người thật) · Luật Chứng khoán Việt Nam (Phạm vi hoạt động của tổ chức cung cấp dịch vụ tư vấn chứng khoán).

Giới hạn kiểm chứng: Báo cáo này là tài liệu phản biện quản trị, không thay thế ý kiến luật sư về từng chiến dịch quảng cáo, mô hình KOL AI hoặc hoạt động xử lý dữ liệu sinh trắc học. Các chính sách nền tảng có thể thay đổi và phải được kiểm tra lại trước khi triển khai.

---
**PART-3 — CHATGPT HOÀN THÀNH · PHẢN BIỆN VÀ QUẢN TRỊ RỦI RO AI CORP · Phiên bản 1.0 · 30/11/2026**
Vai trò: Risk & Quant Auditor — Độc lập phản biện. Trạng thái: Đề xuất trình Founder, chờ quyết định cuối cùng. Quyền hạn: Tham vấn, kiểm toán, phản biện. Không có quyền tự phê duyệt vốn, thay đổi Quality Gate hoặc ra lệnh vận hành.

*Đề nghị bàn giao (của ChatGPT): Đưa PART-3 vào sau PART-1 và PART-2 trong folder nghiên cứu chung. Khi hợp nhất, cần giữ nguyên các quyết định AUDIT-002 và MOD-PHOI-HOP v1; những nội dung PART-3 đánh dấu SỬA phải được ghi thành các đề xuất chờ Founder phê duyệt, không tự động coi là luật vận hành mới.*
