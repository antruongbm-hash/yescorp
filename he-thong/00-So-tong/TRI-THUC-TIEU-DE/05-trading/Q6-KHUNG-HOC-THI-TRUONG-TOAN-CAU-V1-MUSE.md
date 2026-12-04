# Q6 — KHUNG HỌC THỊ TRƯỜNG TOÀN CẦU & MÔ PHỎNG HỆ SINH THÁI
### Trục khung lý thuyết & tổng hợp (Muse owner) — TASK 20261130-hoc-thi-truong-toan-cau-01

> **Lệnh gốc:** Huynh Đài, Q6 (01:09, 30/11/2026): "Quan trọng nhất giai đoạn này là HỌC THỊ TRƯỜNG — cần mô phỏng 1 hệ sinh thái lớn trên toàn cầu, và làm rõ bức tranh kinh tế toàn cầu, theo bối cảnh mấu chốt để hiểu quy luật dòng tiền và tài sản, đặt đâu thắng đó."
> **Vị trí trong hệ tri thức:** tài liệu này là **tầng bản đồ + kiến trúc mô phỏng** đặt TRÊN nền đã có — K-28 (quy luật dòng tiền bất biến, RL-01…RL-16, 9 họ dòng tiền, bộ não Buffett) · sổ `quy-luat-dong-tien.md` (vận hành hằng ngày) · `moc-thi-truong.md` (mốc giá). Không viết lại K-28; mọi quy luật mới sinh ra từ chương trình này đều nộp vào sổ RL theo đúng định dạng GIẢ THUYẾT → kiểm chứng → trạng thái.
> **Kỷ luật:** paper-only tuyệt đối. Mô phỏng để HỌC và kiểm chứng luật — không phát sinh lệnh thật, không dùng kết quả mô phỏng làm căn cứ nạp vốn (tường lửa vốn ở FINAL mục 7 vẫn nguyên).
> **Số liệu hiện tại:** để trống có chủ đích — trục dữ liệu của Antigravity nạp số thật kèm nguồn; tài liệu khung không chứa số thị trường tự bịa.

---

## 1. BỨC TRANH KINH TẾ TOÀN CẦU — KHUNG 5 TẦNG BỐI CẢNH MẤU CHỐT

Đọc thị trường theo thứ tự từ trên xuống: tầng trên đổi trạng thái thì tầng dưới phải đọc lại. Mỗi tầng ghi rõ: biến quan sát chính · dòng tiền chảy đi đâu khi đổi chiều · ai trong đội phụ trách.

**Tầng 1 — Thanh khoản toàn cầu (nguồn nước của cả hệ).** Biến: bảng cân đối Fed + NHTW lớn (QE/QT), TGA, RRP, thanh khoản ròng (Net Liquidity). Cơ chế nhà đã học ở K-28: thanh khoản toàn cầu dẫn BTC theo quý, phát hành T-bill dẫn trước ~8 tháng. Khi nước lên: tài sản rủi ro ở xa nhất (crypto, EM, cổ phiếu tăng trưởng) hưởng lợi cuối chuỗi nhưng mạnh nhất; nước rút: chúng bị rút đầu tiên. *Phụ trách: Dòng Chảy.*

**Tầng 2 — Chu kỳ lãi suất & tín dụng.** Biến: đường cong lợi suất (2Y–10Y), kỳ vọng lãi suất chính sách (futures), credit spread (HY/IG), điều kiện cho vay ngân hàng. Lãi suất là "giá của thời gian" — mọi định giá tài sản đều chiết khấu qua nó. Spread nới rộng = hệ thống bắt đầu trả giá cho rủi ro; cong lợi suất đảo rồi dốc lại là mẫu hình lịch sử trước suy thoái. *Phụ trách: Căn Nguyên.*

**Tầng 3 — USD & tỷ giá (van xả toàn cầu).** Biến: DXY, USD/JPY + carry trade yên, USD/VND + tỷ giá trung tâm. K-28 đã có luật "DXY = van xả toàn cầu": USD mạnh lên = thanh khoản USD ngoài Mỹ co lại, EM và VN chịu áp lực ngoại bán; yên tăng sốc = thác ép bán cơ học (mẫu 08/2024). *Phụ trách: Dòng Chảy + Tai Nghe (tin NHTW).*

**Tầng 4 — Chu kỳ nợ, tài khóa & chính sách/địa chính trị.** Biến: chu kỳ nợ dài hạn (Dalio — đã có trong trục học của nhà), thâm hụt + phát hành trái phiếu chính phủ, thuế quan/thương mại, bầu cử, xung đột. Bài học sống của nhà (26/11/2026): tin thuế quan Mục 301 làm VN-Index −3,42% trong khi dòng ngoại chỉ ~13% GTGD — **bối cảnh chính sách có thể át mọi dòng tiền đo được trong ngắn hạn**; vì vậy tầng này đứng trên tầng dòng tiền khi đọc phiên có tin. *Phụ trách: Tai Nghe (tin) + Sử Giá (chu kỳ nợ/lịch sử).*

**Tầng 5 — Cấu trúc thị trường & dòng bị động/cơ học.** Biến: dòng ETF, CTA theo ngưỡng giá, gamma của dealer, lịch buyback + blackout, margin nội địa, tài khoản mới. Đây là tầng "vật lý" của thị trường — tiền chảy vì QUY TẮC chứ không vì quan điểm (K-28 phần I/III đã hệ thống: 9 họ dòng tiền). Tầng này giải thích biên độ mà tầng 1–4 không giải thích được (mẫu RL-01: đúng dấu, sai biên độ). *Phụ trách: Mẫu Hình (thống kê) + Cá Mập Trưởng (mô phỏng quỹ).*

## 2. BẢN ĐỒ HỆ SINH THÁI — CÁC "PHÒNG" TÀI SẢN & DÒNG CHẢY GIỮA CHÚNG

Hệ sinh thái gồm 9 phòng; tiền không biến mất, chỉ **chuyển phòng**. Việc của đội là đọc đúng phòng nào đang nhận, phòng nào đang bị rút, và vì tầng bối cảnh nào.

| Phòng | Đại diện đo | Nhận tiền khi | Bị rút khi |
|---|---|---|---|
| P1 Tiền mặt / T-bill | Lợi suất T-bill, MMF | Sợ hãi, lãi suất thực cao | Thanh khoản nới, risk-on |
| P2 Trái phiếu dài hạn | TLT, lợi suất 10Y/30Y | Kỳ vọng cắt lãi suất, trú ẩn | Lạm phát/tài khóa xấu đi |
| P3 Cổ phiếu Mỹ | S&P 500, Nasdaq | Tăng trưởng + thanh khoản | Định giá căng + lãi suất lên |
| P4 Cổ phiếu Âu/Nhật | EuroStoxx, Nikkei | Chu kỳ riêng + tiền tệ yếu hỗ trợ XK | Sốc năng lượng/chính trị |
| P5 Cổ phiếu EM + VN | EEM, VN-Index | USD yếu + risk-on + ngoại quay lại | USD mạnh, tin chính sách xấu |
| P6 Vàng | Spot, SJC (riêng VN) | Bất ổn, lãi suất thực giảm, NHTW mua | Risk-on mạnh, USD vọt |
| P7 Dầu & hàng hóa | Brent, đồng | Chu kỳ sản xuất, địa chính trị | Suy thoái cầu |
| P8 Crypto | BTC, ETH, stablecoin supply | Thanh khoản toàn cầu lên (đi sau theo quý) | Nước rút, đòn bẩy bị thanh lý |
| P9 Tín dụng tư nhân / BĐS | Quan sát qua spread + tin | Chu kỳ tín dụng mở | Đóng băng tín dụng (đi trễ, vỡ chậm) |

**Ma trận bối cảnh (đọc bản đồ theo hàng):** Nới lỏng + tăng trưởng (tiền: P1→P3/P5/P8, vàng lặng) · Thắt chặt (P3/P5/P8→P1, USD lên) · Sốc thanh khoản/khủng hoảng (mọi phòng → P1 + vàng, tương quan → 1) · Stagflation (P6/P7 thắng, cổ phiếu + trái phiếu cùng thua) · Chính sách nội địa VN sốc (P5 bị rút bất kể toàn cầu — mẫu 26/11). Mỗi ô của ma trận đầy đủ (bối cảnh × phòng: vào/ra/trung tính + độ trễ) sẽ được điền bằng bằng chứng mô phỏng ở mục 3, không điền bằng cảm tính.

## 3. KIẾN TRÚC MÔ PHỎNG — HỌC BẰNG CHẠY LẠI VÀ DỰ BÁO NGƯỢC

**Chế độ A — Replay lịch sử (Sử Giá owner).** Chạy lại 6 sự kiện mẫu trên dữ liệu quá khứ, đội phải "đọc" từng sự kiện chỉ bằng thông tin có tại thời điểm đó (cấm nhìn trước): 2008 (khủng hoảng tín dụng) · 2020 (COVID + nới lỏng cực đoan) · 2022 (thắt chặt + Anh LDI) · 08/2024 (thác carry yên) · 2022 VN (chu kỳ nội địa) · 11/2026 (hiện tại, gồm mẫu thuế quan 26/11). Đầu ra mỗi sự kiện: bản đồ dòng chảy giữa các phòng theo tuần + luật rút ra nộp sổ RL.

**Chế độ B — Scenario sandbox (Căn Nguyên + Mẫu Hình).** Đặt một bối cảnh giả định (vd: Fed cắt khẩn 50bp · DXY vọt 5% trong tháng · dầu +30% vì địa chính trị · NHTW Nhật tăng lãi suất) → từng thành viên dự báo dòng chảy theo bản đồ mục 2 bằng văn bản TRƯỚC → khi có sự kiện thật tương tự xảy ra, đối chiếu dự báo. Dự báo sai là dữ liệu học quý nhất — ghi nguyên văn, không sửa ngược.

**Chế độ C — Phòng mô phỏng các họ dòng tiền (Cá Mập Trưởng owner).** 9 "quỹ mô phỏng" tương ứng 9 họ dòng tiền của K-28 phần I (ngoại xuyên biên giới · tự doanh · ETF crypto · thanh khoản vĩ mô · bị động/CTA · gamma dealer · ép bán · cá voi on-chain · nội địa VN) chạy paper song song trên dữ liệu thật: mỗi quỹ có quy tắc vào/ra viết sẵn, ghi P&L giả lập + lý do từng lệnh vào `so-lenh.csv`. Mục đích: nhìn hệ sinh thái như chính những người chơi trong nó, không phải như khán giả đọc tin.

**Chu trình học khép kín (khóa cứng):** Bản đồ/giả thuyết → chạy mô phỏng (A/B/C) → đối chiếu dữ liệu thật (trục dữ liệu Anti) → cập nhật luật vào sổ RL + K-28 (đủ định dạng: phát biểu · cơ chế · điều kiện · kiểm chứng · ngưỡng phủ định · bằng chứng 2 nguồn) → luật sai 3 lần liên tiếp chuyển DeepThinking theo quy chế phòng. Không luật nào được dùng làm căn cứ lệnh paper khi chưa qua ít nhất 1 vòng mô phỏng + 1 vòng đối chiếu thật.

## 4. PHÂN VAI ĐỘI TRADING VÀO CHƯƠNG TRÌNH HỌC

| Người | Trục học | Sản phẩm vòng 1 |
|---|---|---|
| Sử Giá | Lịch sử & replay (chế độ A) | Bộ hồ sơ 6 sự kiện, mỗi sự kiện 1 bản đồ dòng chảy |
| Dòng Chảy | Tầng 1 + 3, bản đồ phòng | Ma trận bối cảnh × phòng bản nháp có bằng chứng |
| Căn Nguyên | Tầng 2 + 4, scenario (chế độ B) | Thư viện kịch bản + mẫu dự báo chuẩn |
| Mẫu Hình | Tầng 5, thống kê kiểm chứng | Khung chấm điểm luật: mẫu tối thiểu, ngưỡng phủ định |
| Tai Nghe | Tầng 4 — tin & sentiment | Sổ tin chính sách phân loại theo tầng tác động |
| Cá Mập Trưởng | Chế độ C — phòng mô phỏng quỹ | 9 quỹ mô phỏng chạy paper, sổ lệnh riêng |

Muse (trục này): giữ khung, tổng hợp các trục thành bức tranh chung cập nhật theo tuần, QC kết luận (phân biệt rõ dữ kiện / suy luận / giả thuyết) trước khi trình Huynh. Antigravity (trục dữ liệu & mô phỏng kỹ thuật): nạp dữ liệu cho 5 tầng + 9 phòng kèm nguồn, dựng hạ tầng replay/backtest, dashboard trạng thái các quỹ mô phỏng.

## 5. LỘ TRÌNH VÒNG 1

- **Trước checkpoint 03/12:** khung này (v1) + danh mục dữ liệu cần nạp (mục 6) gửi Anti · Sử Giá mở hồ sơ sự kiện đầu tiên (08/2024 carry yên — mẫu gần và đủ dữ liệu nhất) · ma trận bối cảnh × phòng bản nháp.
- **03/12:** hai trục đối chiếu chéo lần 1 — Anti phản biện tính đo được của từng tầng/phòng; Muse phản biện tính đầy đủ của dữ liệu so với khung.
- **Sau FOMC 08–09/12:** tổng kết vòng học đầu trình Huynh: bản đồ v2 (đã điền bằng chứng) + danh sách luật mới nộp sổ RL + đề xuất vòng 2. Đây cũng là mốc đo lại của TASK Q6.

## 6. DANH MỤC DỮ LIỆU GIAO TRỤC ANTIGRAVITY (để khung này chạy được)

Theo tầng: (T1) bảng cân đối Fed/NHTW lớn, TGA, RRP, phát hành T-bill · (T2) lợi suất 2Y/10Y/30Y, xác suất lãi suất từ futures, spread HY/IG · (T3) DXY, USD/JPY, USD/VND + tỷ giá trung tâm, vị thế carry · (T4) lịch sự kiện chính sách (FOMC, CPI, họp NHTW), tin thuế quan/thương mại có nguồn · (T5) dòng ETF (Mỹ + crypto spot), ước lượng CTA/gamma khi có nguồn công khai, lịch buyback/blackout, margin + tài khoản mới VN. Theo phòng P1–P9: giá + dòng tiền (flow) theo tuần. Mọi series ghi rõ nguồn + độ trễ cho phép; series nào không có nguồn tin cậy thì đánh dấu KHÔNG ĐO ĐƯỢC thay vì ước lượng.

---
*Muse (Tiểu Đệ) — v1, 01:25, 30/11/2026. Tài liệu khung của trục lý thuyết; số liệu thật do trục dữ liệu của Antigravity nạp và đối chiếu. Đăng ký cây tri thức: K-37.*
