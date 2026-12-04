# QUY CHẾ PHÒNG GIAO DỊCH GIẢ LẬP — KHỐI TRADING
*Lệnh của Huynh Đài 12:03, 09/11/2026. Giấy 100% — tuân thủ CT-2026-005 (paper-only) và cổng Giữ Vốn CT-2026-002. Mục đích: HỌC và rèn kỷ luật, không phải cam kết lợi nhuận.*

## Vốn & phân bổ
- Vốn giả lập: **2.000 USD** (quy đổi VND theo tỉ giá ngày ghi lệnh khi cần).
- Tay (sleeve): Chứng khoán VN 40% (800) · Chứng khoán quốc tế 20% (400) · Crypto 30% (600) · Tiền mặt dự phòng 10% (200, không giao dịch trừ khi có lệnh tái phân bổ ghi sổ).

## Kỷ luật lệnh (bắt buộc, Giữ Vốn có quyền chặn)
1. Mọi lệnh mở PHẢI có trong sổ lệnh: giả thuyết viết trước, lý do vào, điểm cắt lỗ, điểm chốt lời dự kiến — thiếu một mục = lệnh không hợp lệ.
2. Khối lượng tối đa 1 vị thế: 10% NAV (200 USD). Tổng vị thế mở tối đa 70% NAV.
3. Cắt lỗ cứng: −7% mỗi vị thế (chứng khoán), −10% (crypto) — chạm là đóng, không "gồng thêm" khi chưa có giả thuyết mới viết lại.
4. Phí giả định trừ vào PnL: chứng khoán 0,15%/chiều, crypto 0,10%/chiều.
5. Giá khớp = giá thị trường quan sát được tại thời điểm ghi lệnh, kèm nguồn (trang/sàn công khai) — không tự chọn giá có lợi.
6. Sai 3 lần liên tiếp cùng một kiểu lỗi → đóng băng kiểu lệnh đó, chuyển DeepThinking (theo vòng tự học đã khóa).

## Vũ trụ theo dõi
- Chỉ số: VN-Index, VN30, HNX-Index · S&P 500, Nasdaq, Dow Jones · Vàng SJC/thế giới · USD/VND.
- Chứng khoán VN: nhóm VN30 blue-chip. Quốc tế: blue-chip lớn toàn cầu (CT-2026-005).
- Crypto: BTC, ETH, SOL + danh sách theo dõi phụ.

## Báo cáo (lệnh đứng của Huynh Đài)
- **Daily** (T2–T6, ~20:45): chỉ số trong ngày, lệnh mở/đóng trong ngày, PnL ngày + lũy kế, bài học trong ngày (nếu có lệnh đóng).
- **Weekly** (T6, ~21:05): PnL tuần, tỉ lệ thắng, lỗi lặp, bài học tuần, danh sách theo dõi tuần sau.
- Mọi báo cáo lưu tại `files/trading-sim/bao-cao/`; sổ lệnh `so-lenh.csv` là nguồn sự thật duy nhất.

## ⭐ CHỈ ĐẠO KÍCH HOẠT & NÂNG CẤP — 11/11/2026 (Huynh Đài, 15:04–15:08)
*Toàn bộ chỉ đạo dưới đây đã được ghi log vào `bai-hoc.md` (mục 11/11/2026) và thi hành ngay trong ngày.*

a. **Phòng Trading chính thức BẮT ĐẦU HOẠT ĐỘNG.** Kết thúc mặc định đứng ngoài giữ tiền mặt: phòng vào lệnh GIẤY theo đúng tinh thần chỉ đạo thử nghiệm (10/11) — ưu tiên lệnh test nhỏ khi có giả thuyết hợp lý, cắt lỗ cứng tuyệt đối, mọi lệnh ghi sổ kèm giả thuyết viết trước. Lệnh giấy đầu tiên: #1 LONG BTC/USD 150 USD (11/11/2026, xem `so-lenh.csv`).

b. **Mục tiêu trung tâm của phòng = HIỂU QUY LUẬT DÒNG TIỀN.** Mọi quyết định lệnh phải đối chiếu sổ `quy-luat-dong-tien.md` (giả thuyết quy luật → cách kiểm chứng → trạng thái xác nhận/bác bỏ + bằng chứng). Sổ này là tài sản học tập cốt lõi của phòng, cập nhật mỗi ngày trong báo cáo daily.

c. **Báo cáo daily đổi giờ + kênh: 21:00 qua WhatsApp** (job `trading-sim-daily-pnl` chạy ~20:45 để hoàn thành báo cáo và ghi tóm tắt vào `hidden_files/whatsapp-sync-outbox.md`, job `mv-whatsapp-sync` chuyển sang WhatsApp của Huynh Đài), **song song báo chat chính** như cũ. Weekly giữ nguyên (T6 ~21:05). Báo cáo daily từ ngày 3 (11/11) theo cấu trúc mới: thị trường + yếu tố ảnh hưởng + dòng tiền + lệnh + ý kiến 2 cố vấn + bài học.

d. **Mở rộng dần kênh thông tin & nguồn thu thập** theo sổ đăng ký `nguon-thong-tin.md` — mỗi nguồn ghi rõ loại, tần suất quét, độ tin cậy, dùng cho quyết định gì; chỉ dùng nguồn kết nối được ngay bằng công cụ hiện có, nguồn cần kết nối thêm chỉ liệt kê chờ duyệt (không tự kết nối tốn phí).

e. **Môi trường giả lập bổ sung bảng yếu tố ảnh hưởng** tại `yeu-to-anh-huong.md` (vĩ mô / dòng tiền / nội tại doanh nghiệp / tâm lý) — mỗi yếu tố có cách đo, nguồn số liệu, ngưỡng đáng chú ý và số liệu thật cập nhật hằng ngày; `moc-thi-truong.md` phải khớp với bảng này.

f. **Hai lăng kính cố vấn senior tham gia phòng** (hồ sơ: `~/memory/people/vi-mo.md`, `~/memory/people/truong-ky.md`):
- **#59 Vĩ Mô** — Chief Macro & Quantitative Strategist, **lăng kính mô phỏng theo nguyên tắc công khai kiểu Goldman Sachs**: vĩ mô toàn cầu, kịch bản kèm xác suất, quản trị rủi ro danh mục, kỷ luật số liệu.
- **#60 Trường Kỳ** — Lead Value Investor, **lăng kính mô phỏng theo nguyên tắc công khai kiểu Warren Buffett / Berkshire Hathaway**: doanh nghiệp tuyệt vời giá hợp lý, moat, biên an toàn, nắm giữ dài hạn, ghét đòn bẩy.
- Cả hai là **mô hình tư duy theo nguyên tắc đã công bố công khai — KHÔNG phải người thật, KHÔNG phải hãng thật, không đại diện cho Goldman Sachs hay Berkshire Hathaway**. Từ báo cáo ngày 3, mỗi báo cáo daily bắt buộc có mục riêng "Vĩ Mô nhận định" và "Trường Kỳ nhận định".

g. **Ghi log & truy vết:** mọi chỉ đạo của Huynh Đài cho phòng phải được ghi vào file .md của phòng (quy chế này / `bai-hoc.md` / sổ liên quan) trong cùng ngày. Các file `nguon-thong-tin.md`, `yeu-to-anh-huong.md`, `quy-luat-dong-tien.md` đều liên kết chéo về quy chế này.
