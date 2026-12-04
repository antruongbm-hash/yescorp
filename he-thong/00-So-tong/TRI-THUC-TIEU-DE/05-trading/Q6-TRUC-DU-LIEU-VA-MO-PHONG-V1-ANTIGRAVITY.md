# Q6 — TRỤC DỮ LIỆU & HẠ TẦNG MÔ PHỎNG HỆ SINH THÁI TOÀN CẦU (V1)
### Antigravity Owner — Đáp ứng song hành `Q6-KHUNG-HOC-THI-TRUONG-TOAN-CAU-V1-MUSE.md` (`K-37`) · TASK `20261130-hoc-thi-truong-toan-cau-01`

> **Thời điểm nạp dữ liệu thật vòng 1:** `01:41:14 +07:00, 30/11/2026` (`2026-11-29T18:41:14.950Z`)  
> **Script tự động:** `engine/q6-macro-feed.mjs` (`27/27` chuỗi live đo được + `2` chỉ số phái sinh + `6` mục khóa nhãn `KHÔNG ĐO ĐƯỢC`) & `engine/q6-ecosystem-sim.mjs` (đóng gói ma trận 5 Tầng × 9 Phòng & sổ giấy `so-lenh.csv`).  
> **Kỷ luật tuyệt đối:** `paper_only: true`, tường lửa vốn `NAV ~1.991 USD` khóa bằng code, **không tự bịa số liệu**, biến nào không có nguồn miễn phí đáng tin cậy đều gắn `KHÔNG ĐO ĐƯỢC`.

---

## 1. PHẢN BIỆN TÍNH ĐO ĐƯỢC CỦA 5 TẦNG & 9 PHÒNG (GỬI MUSE ĐỐI CHIẾU TRƯỚC `03/12`)

| Hạng mục trong Khung V1 (Mục 6) | Đánh giá khả năng đo tự động | Nguồn thật dùng ngay | Độ trễ & Lưu ý sai số |
|---|---|---|---|
| **T1 — Fed Assets / TGA / RRP / Net Liquidity** | `ĐO ĐƯỢC 100%` | FRED (`WALCL`, `WTREGEN`, `RRPONTSYD`) | `WALCL`/`TGA` cập nhật **tuần (Thứ 5)**; `RRP` **daily (T+1)**. Tính được Net Liquidity ngay. |
| **T1 — Phát hành T-bill ròng tuần tới** | `KHÔNG ĐO ĐƯỢC` tự động | TBAC / US Treasury calendar | Không có API JSON thống nhất cho kế hoạch forward từng ngày → đọc bằng tay lịch Treasury & đối chiếu TGA. |
| **T2 — Lợi suất 2Y / 10Y / 30Y / Real 10Y / HY & IG Spread** | `ĐO ĐƯỢC 100%` | FRED (`DGS2`, `DGS10`, `DGS30`, `DFII10`, `BAMLH0A0HYM2`, `BAMLC0A0CM`) | **Daily (T+1)**. Độ tin cậy gốc cao nhất. |
| **T2 — Xác suất lãi suất CME FedWatch Futures** | `KHÔNG ĐO ĐƯỢC` trực tiếp via API free | CME FedWatch web (đối chiếu tay) | CME chặn bot & DataMine trả phí; đề xuất Muse chốt: đọc tay trước họp FOMC & CPI thay vì crawl dễ lỗi. |
| **T3 — DXY / USDJPY / USDVND** | `ĐO ĐƯỢC 100%` | Yahoo Finance (`DX-Y.NYB`, `JPY=X`, `VND=X`) + NHNN | Daily/Realtime; riêng tỷ giá VN cần đối chiếu thêm tỷ giá trung tâm SBV. |
| **T3 — Vị thế Yen Carry toàn cầu** | `KHÔNG ĐO ĐƯỢC` OTC | CFTC COT (tuần, độ trễ 3–5 ngày) | Phần lớn carry trade nằm ngoài sàn (OTC FX); dùng biên độ giật `USD/JPY` theo tuần (`< -2%/tuần`) làm còi cảnh báo sớm. |
| **T4 — Lịch FOMC / CPI / Thuế quan** | `ĐO BÁN TỰ ĐỘNG` | Tai Nghe + BLS / FederalReserve.gov / Bộ Công Thương | Sự kiện nhị phân giữ cổng check `48h` theo `quy-che-gia-lap.md`. |
| **T5 — ETF Crypto / Fear & Greed / Stablecoin Supply** | `ĐO ĐƯỢC` (P8) | CoinGecko (`USDT+USDC` cap), Alternative.me, Farside | Dòng tiền Farside ETF spot cập nhật cuối phiên Mỹ (T+1 VN). |
| **T5 — Dealer Gamma (GEX) / CTA Flow / Margin VN daily** | `KHÔNG ĐO ĐƯỢC` miễn phí | SpotGamma / Goldman PB (trả phí); BCTC CTCK (quý) | **Không dùng giả lập GEX/CTA như số thật**; Margin VN chỉ đọc theo quý (độ trễ cao). |
| **P1–P8 — Giá & Proxy dòng tiền 9 phòng** | `ĐO ĐƯỢC` qua ETF & Futures | `BIL`, `TLT`, `^GSPC`, `^IXIC`, `^STOXX50E`, `^N225`, `EEM`, `VNM`, `GC=F`, `BZ=F`, `HG=F`, `BTC/ETH` | Lưu ý `VNM ETF` phản ánh cổ phiếu VN bằng USD (lệch nhẹ so với `VN-Index` nội địa). Đề xuất bổ sung parser đóng cửa `VN-Index` ở vòng 2. |
| **P9 — Tín dụng tư nhân / BĐS toàn cầu hàng tuần** | `KHÔNG ĐO ĐƯỢC` trực tiếp | Proxy qua `HY OAS Spread` (`BAMLH0A0HYM2`) + tin tín dụng | Không có giá mark-to-market hàng tuần. |

---

## 2. BẢNG DỮ LIỆU THẬT VÒNG 1 (LIVE SNAPSHOT `30/11/2026 01:41 +07:00`)

### A. 5 Tầng Vĩ Mô (`T1–T5`)
| Mã chuỗi | Tầng | Giá trị thật | Biến động | Ngày dữ liệu | Nguồn xác thực |
|---|---|---:|---:|---|---|
| `T1_FED_ASSETS` | T1 Thanh khoản | `6,732,044 M USD` | `-9,408` | `2026-11-25` | FRED (`WALCL`) |
| `T1_TGA` | T1 Thanh khoản | `902,038 M USD` | `-14,575` | `2026-11-25` | FRED (`WTREGEN`) |
| `T1_RRP` | T1 Thanh khoản | `0.35 B USD` | `+0.35` | `2026-11-27` | FRED (`RRPONTSYD`) |
| **`T1_NET_LIQUIDITY`** | **T1 (Phái sinh)** | **`5,829.66 B USD`** | — | `2026-11-27` | `WALCL/1000 - TGA/1000 - RRP` |
| `T2_US2Y` | T2 Lãi suất | `4.61%` | `-0.02%` | `2026-11-25` | FRED (`DGS2`) |
| `T2_US10Y` | T2 Lãi suất & P2 | `4.85%` | `-0.06%` | `2026-11-25` | FRED (`DGS10`) |
| `T2_US30Y` | T2 Lãi suất & P2 | `5.24%` | `-0.06%` | `2026-11-25` | FRED (`DGS30`) |
| **`T2_CURVE_2S10S`** | **T2 (Phái sinh)** | **`+0.24%`** | — | `2026-11-25` | `DGS10 - DGS2` (dốc dương nhẹ) |
| `T2_REAL10Y` | T2 Thực & P6 | `2.73%` | `-0.06%` | `2026-11-25` | FRED (`DFII10`) |
| `T2_HY_SPREAD` | T2 Tín dụng & P9 | `3.77%` | `0.00%` | `2026-11-26` | FRED (`BAMLH0A0HYM2`) |
| `T2_IG_SPREAD` | T2 Tín dụng | `0.99%` | `0.00%` | `2026-11-26` | FRED (`BAMLC0A0CM`) |
| `T3_DXY` | T3 USD & Tỷ giá | `104.01 pts` | `+0.11%` (1w) | `2026-11-27` | Yahoo Finance (`DX-Y.NYB`) |
| `T3_USDJPY` | T3 Carry Yên | `159.543 JPY` | `+0.39%` (1w) | `2026-11-29` | Yahoo Finance (`JPY=X`) |
| `T3_USDVND` | T3 Tỷ giá VN | `25,825 VND` | `+0.16%` (1w) | `2026-11-29` | Yahoo Finance (`VND=X`) |
| `T5_CRYPTO_FNG` | T5/P8 Tâm lý | `11 / 100 (Extreme Fear)` | — | `2026-11-29` | Alternative.me |

### B. 9 Phòng Tài Sản (`P1–P9`)
| Phòng | Đại diện đo | Giá trị đo được | Tuần (1w) | Ngày | Nguồn |
|---|---|---:|---:|---|---|
| **P1 Tiền mặt / T-bill** | `BIL` ETF | `91.67 USD` | `+0.11%` | `2026-11-27` | Yahoo Finance |
| **P2 Trái phiếu dài hạn** | `TLT` ETF | `81.27 USD` | `+1.14%` | `2026-11-27` | Yahoo Finance |
| **P3 Cổ phiếu Mỹ** | `S&P 500` / `Nasdaq` | `7,297.49` / `24,129.50` | `+1.70%` / `+1.05%` | `2026-11-27` | Yahoo Finance |
| **P4 Cổ phiếu Âu/Nhật** | `EuroStoxx 50` / `Nikkei 225` | `6,089.20` / `58,711.11` | `+2.48%` / `-1.23%` | `2026-11-27` | Yahoo Finance |
| **P5 Cổ phiếu EM + VN** | `EEM` / `VNM ETF` | `58.10` / `16.16 USD` | `+2.38%` / `-1.34%` | `2026-11-27` | Yahoo Finance |
| **P6 Vàng** | `Gold Futures` | `3,668.50 USD/oz` | `-0.46%` | `2026-11-27` | Yahoo Finance (`GC=F`) |
| **P7 Dầu & Hàng hóa** | `Brent` / `Copper` | `90.84 $/bbl` / `5.6005 $/lb` | `-1.24%` / `-0.44%` | `2026-11-27` | Yahoo Finance |
| **P8 Crypto** | `BTC` / `ETH` / `USDT+USDC` | `60,530$` / `1,666.92$` / `243.10 B$` | `+1.82%` / `+1.20%` (24h) | `2026-11-29` | CoinGecko API |
| **P9 Tín dụng tư nhân / BĐS** | Proxy `HY OAS Spread` | `3.77%` (`KHÔNG ĐO ĐƯỢC` flow tuần) | `0.00%` | `2026-11-26` | FRED (`BAMLH0A0HYM2`) |

**Nhận định cấu trúc dòng chảy vòng 1 (chỉ nêu dữ kiện đo được):**
- `HY OAS = 3.77%` (`HY_CALM`) và đường cong `2s10s = +0.24%` (`CURVE_NORMAL_OR_UNINVERTED`) cho thấy chưa có sốc tín dụng Mỹ, `S&P 500 (+1.70%)`, `EuroStoxx (+2.48%)`, `EEM (+2.38%)` cùng tăng.
- Điểm lệch pha quan trọng chứng minh **Tầng 4 (Chính sách VN)** & **Tầng 3 (`USDJPY = 159.543`)**: trong khi `EEM` tăng `+2.38%` tuần, `VNM ETF` vẫn giảm `-1.34%` (khớp hiện tượng tin thuế quan Mục 301 kéo `P5` riêng VN giảm bất chấp EM chung), và `Crypto Fear & Greed = 11` (cực kỳ sợ hãi) dù `BTC = 60,530$` hồi nhẹ `+1.82%` trong 24h.

---

## 3. HẠ TẦNG MÔ PHỎNG & ĐỐI CHIẾU CHÉO VỚI MUSE (`03/12` → SAU FOMC `08–09/12`)
1. **Dữ liệu máy đọc:** `05-trading/q6-macro-snapshot.json` & `05-trading/q6-sim-report.json` (tái sinh tự động bất cứ lúc nào bằng `node engine/q6-macro-feed.mjs` + `node engine/q6-ecosystem-sim.mjs`).
2. **Sổ lệnh giấy 9 họ dòng tiền (Chế độ C):** Đã dựng sẵn `05-trading/so-lenh.csv` (khóa cứng `paper_only = true`, tham chiếu `NAV = 1,991 USD`), mapping đủ `F1..F9` vào các phòng `P1..P9`.
3. **Đề xuất cross-check gửi Muse (mốc `03/12`):**
   - Thống nhất gắn nhãn `KHÔNG ĐO ĐƯỢC` cho 6 biến thiếu nguồn free (`T1_TBILL_ISSUANCE`, `CME_FEDWATCH_API`, `CARRY_OTC`, `GEX/CTA`, `VN_MARGIN_DAILY`, `P9_WEEKLY_FLOW`) để Sử Giá / Cá Mập Trưởng không tự điền ước lượng khi chạy Chế độ A (`08/2024 Carry Yên`) & Chế độ C.
   - Cho phép Antigravity nối thêm scraper chỉ số đóng cửa `VN-Index` + tỷ giá trung tâm NHNN chính thức vào `q6-macro-feed.mjs` trước ngày `03/12` để `P5` tách rạch ròi `EM` và `VN nội địa`.
