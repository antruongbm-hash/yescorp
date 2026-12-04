# SỔ ĐĂNG KÝ NGUỒN THÔNG TIN — PHÒNG TRADING GIẢ LẬP
*Lập ngày 11/11/2026 theo chỉ đạo kích hoạt của Huynh Đài (15:04). Quy chế gốc: `quy-che-gia-lap.md` — mục "Chỉ đạo kích hoạt & nâng cấp — 11/11/2026" điểm (d). Tổ chức theo 3 trụ cột Huynh Đài chốt 07/11/2026: (1) chart logic · (2) yếu tố tác động giá · (3) sentiment. Mở rộng DẦN: chỉ dùng nguồn chạy được ngay bằng công cụ hiện có (browser.search + vertical finance/news, connector hiện hữu); nguồn cần kết nối thêm/trả phí chỉ liệt kê chờ Huynh Đài duyệt.*

## Trụ cột 2A — Nguồn chính thức (vĩ mô & doanh nghiệp)
| Nguồn | Loại | Tần suất quét | Độ tin cậy | Dùng cho quyết định gì | Trạng thái |
|---|---|---|---|---|---|
| BLS (Mỹ) — CPI/PPI/NFP | Chính thức | Theo lịch công bố (CPI ~20:30 ICT ngày công bố) | Rất cao (gốc) | Kịch bản Fed → tay quốc tế + crypto; cổng "tin nhị phân" trước khi vào lệnh | Dùng ngay (qua CNBC/Binance tường thuật + số liệu BLS) |
| Federal Reserve / CME FedWatch | Chính thức / thị trường | Mỗi daily + trước FOMC | Rất cao | Xác suất tăng/giữ lãi suất theo kỳ họp → định vị rủi ro vĩ mô (Vĩ Mô phụ trách đọc) | Dùng ngay |
| NHNN (sbv.gov.vn + báo chí uy tín tường thuật) | Chính thức | Mỗi daily | Cao | Tỉ giá trung tâm, mua/bán ngoại tệ giao ngay, bơm/hút thanh khoản VND → VN-Index | Dùng ngay |
| Tổng cục Thống kê (GSO) | Chính thức | Tháng (CPI VN, IIP, bán lẻ ~ngày 6) | Cao | Vĩ mô VN trung hạn → trọng số tay VN | Dùng ngay |
| HOSE / HNX (cổng công bố) | Chính thức | Khi có sự kiện doanh nghiệp | Rất cao | BCTC, cổ tức, giao dịch cổ đông lớn của mã đang giữ/theo dõi | Dùng ngay (qua Vietstock/cophieu68 tra cứu) |
| Lịch sự kiện kinh tế (CPI, FOMC, PPI, NFP, đáo hạn phái sinh VN) | Tổng hợp | Rà mỗi daily cho 48h tới | Cao | Cổng kiểm tra "sự kiện nhị phân" trước mọi lệnh mới | Dùng ngay |

## Trụ cột 1 + 2B — Dữ liệu thị trường & dòng tiền (chart logic + price drivers)
| Nguồn | Loại | Tần suất quét | Độ tin cậy | Dùng cho quyết định gì | Trạng thái |
|---|---|---|---|---|---|
| Finnhub/Binance (qua browser finance) | Giá crypto + chỉ số quốc tế | Mỗi daily, giá kèm timestamp UTC | Cao | Giá khớp lệnh giấy crypto, MA20/MA200, biên độ ngày | Dùng ngay |
| Vietstock / Fili / Simplize / cophieu68 | Giá & lịch sử giá VN | Mỗi daily (đóng cửa) | Cao (đối chiếu ≥2 nguồn cho số chốt) | Giá khớp lệnh giấy VN (giá đóng cửa), dòng NN mua/bán từng mã | Dùng ngay |
| VietstockFinance / CTCK (TVSI, ACBS, Yuanta…) | Dòng tiền ngoại / tự doanh / tổ chức | Mỗi daily | Trung bình–Cao (số giữa các nguồn lệch nhau ~3–10%, ghi khoảng) | Sổ `quy-luat-dong-tien.md`: kiểm chứng quy luật dòng tiền ngoại/tự doanh | Dùng ngay |
| Thanh khoản HOSE + margin toàn thị trường | Dữ liệu thị trường | Daily (margin: tuần) | Trung bình | Độ nóng đòn bẩy nội → ngưỡng rủi ro VN (bảng `yeu-to-anh-huong.md`) | Một phần (margin cần nguồn tổng hợp đáng tin hơn) |
| Dữ liệu phái sinh VN (VN30F) + basis | Dữ liệu thị trường | Daily khi cần | Trung bình | Tâm lý ngắn hạn tổ chức nội | Chưa — liệt kê chờ mở rộng |

## Trụ cột 2C — Crypto chuyên sâu
| Nguồn | Loại | Tần suất quét | Độ tin cậy | Dùng cho quyết định gì | Trạng thái |
|---|---|---|---|---|---|
| Crypto Fear & Greed Index (alternative.me qua báo cáo KuCoin/CoinDesk) | Tâm lý | Mỗi daily | Trung bình | Ngưỡng sợ hãi/tham lam cực đoan → cỡ vị thế test ngược chiều | Dùng ngay |
| Farside Investors (dòng tiền ETF spot BTC/ETH Mỹ) | Dòng tiền | Mỗi daily | Cao | Quy luật RL-04 (ETF vs giá BTC); tín hiệu tổ chức Mỹ | Dùng ngay (qua KuCoin/CoinDesk tường thuật) |
| Funding rate + Open Interest (sàn lớn) | Dữ liệu phái sinh crypto | Khi xét lệnh crypto | Trung bình | Phát hiện long/short chen chúc trước khi vào lệnh ngược | Chưa có nguồn ổn định — chờ mở rộng |
| Dòng tiền ra/vào sàn (exchange netflow) | On-chain tổng hợp | Tuần | Trung bình | Áp lực bán tiềm ẩn của cá voi | Chưa — chờ mở rộng |

## Trụ cột 3 — Sentiment (Tai Nghe phụ trách; phân biệt tin đồn vs sự thật)
| Nguồn | Loại | Tần suất quét | Độ tin cậy | Dùng cho quyết định gì | Trạng thái |
|---|---|---|---|---|---|
| Báo chí tài chính VN (Vietstock, CafeF, Dân trí, Thời báo Ngân hàng…) | Tin tức | Mỗi daily | Trung bình–Cao | Sự kiện doanh nghiệp/chính sách đã xác nhận | Dùng ngay |
| Báo chí quốc tế (CNBC, AP, Reuters qua tường thuật) | Tin tức | Mỗi daily + khi có sự kiện Mỹ | Cao | Diễn giải CPI/Fed, phiên Mỹ | Dùng ngay |
| Mạng xã hội / nhóm đầu tư VN + crypto (X, Facebook groups, Telegram) | Sentiment thô | Quét mẫu mỗi daily | THẤP — bắt buộc gắn nhãn "tin đồn" trong sổ Tai Nghe cho đến khi có ≥2 nguồn độc lập xác nhận | Đo độ nóng đám đông (chỉ dùng làm tín hiệu tâm lý, KHÔNG dùng làm căn cứ sự thật cho lệnh) | Một phần (quét mẫu thủ công) |
| Phòng cá voi giả lập (Cá Mập Trưởng) | Mô phỏng nội bộ | Theo phiên | Nội bộ (paper-only, CT-2026-005) | Kiểm chứng giả thuyết dòng tiền lớn trong môi trường giả lập, không phải dữ liệu thật | Dùng ngay |

## Bổ sung 13/11/2026 — nguồn phục vụ danh mục mở rộng (`danh-muc-mo-rong-2026-11-13.md`)
| Nguồn | Loại | Tần suất quét | Độ tin cậy | Dùng cho quyết định gì | Trạng thái |
|---|---|---|---|---|---|
| Finhay (bản tin chứng khoán cuối phiên) | Tin tức + dữ liệu thị trường VN tổng hợp | Mỗi daily | Trung bình–Cao (đối chiếu với Vietstock/cophieu68 cho số chốt) | Tổng hợp phiên VN: dòng ngoại/tự doanh theo mã, độ rộng HOSE, giá đóng cửa VN30 | Dùng ngay (đăng ký 13/11/2026) |
| Yahoo Finance / MarketBeat (giá cổ phiếu Mỹ qua tường thuật + đối chiếu Finnhub) | Giá & lịch sử giá quốc tế | Mỗi daily khi cần mã Mỹ cụ thể | Cao (đối chiếu ≥2 nguồn cho số chốt) | Giá đóng cửa mega-cap Mỹ (NVDA/AMD/AVGO) cho danh mục Nhóm 2 | Dùng ngay (đăng ký 13/11/2026) |
| Báo cáo thị trường khu vực (Saxo Asia Quick Take, Informist, The Edge market wrap, JIJI/CNBC) | Tin tức + số đóng cửa chỉ số châu Á/châu Âu | Mỗi daily khi rà Tầng 1 | Trung bình–Cao (chỉ số lấy số đóng cửa chính thức từ tường thuật hãng tin) | Số đóng cửa Nikkei/TOPIX, Euro Stoxx 50/DAX, CSI 300, Hang Seng, KOSPI, Nifty 50 cho danh mục Nhóm 3 | Dùng ngay (đăng ký 13/11/2026) |
| MineralPulse / alysly (bảng giá kim loại COMEX) | Giá hàng hoá tham chiếu | Khi rà Nhóm 4 | Trung bình (nguồn tổng hợp — đối chiếu với Finnhub XAU/XAG khi là số chốt) | Giá bạc (settlement COMEX), đồng HG và kim loại cơ bản cho danh mục Nhóm 4 | Dùng ngay (đăng ký 13/11/2026) |

## Nguyên tắc dùng nguồn
1. Số chốt cho lệnh/báo cáo phải có nguồn + thời điểm lấy; số dòng tiền ghi khoảng khi các nguồn lệch nhau.
2. Không nguồn nào tự nó mở được lệnh: lệnh chỉ mở khi giả thuyết viết trước + đối chiếu `quy-luat-dong-tien.md` + qua cổng sự kiện nhị phân (lịch kinh tế 48h).
3. Nguồn mới chỉ được thêm vào sổ này khi ghi rõ 5 trường (tên/loại/tần suất/độ tin cậy/dùng cho quyết định gì) — mở rộng dần theo chỉ đạo 11/11/2026.
