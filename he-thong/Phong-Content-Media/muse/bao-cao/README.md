# Báo cáo — Khung số đo của hệ con Muse

> Khung tên số đo + cách tính + nhịp, trỏ về Mục 5 (KPI) của `../thiet-ke/THIET-KE-HE-CON-MUSE-GITHUB-V1-2026-12-04.md`.
> GĐ1 chỉ dựng khung. Số thật chạy từ vận hành hiện hành (Sheet/hub/local); từ GĐ2 số được tính từ `state/` + `neural/` trên repo.
> Ngưỡng cảnh báo chạm là PHÁT SỰ KIỆN `incident`/`kpi_alert` — không chờ digest mới nói.

## 1. Bảy KPI của khối

| # | Số đo | Cách tính | Nguồn số | Nhịp | Ngưỡng cảnh báo |
|---|---|---|---|---|---|
| K1 | Tồn kho đã duyệt theo Page (ngày phủ) | Số ảnh QC đạt + đã duyệt chưa đăng ÷ nhịp đăng/ngày của Page | `state/assets/` + PLAN-<KOL> | Hằng ngày (digest) | <3 ngày = cảnh báo · <1 ngày = khẩn |
| K2 | Tỉ lệ QC đạt lượt đầu theo lane | Asset PASS QC ở qc_attempts=1 ÷ tổng asset có ảnh về, tách lane cloud / Snapgen / built-in | Loop-state trạm + events | Theo lô + tuần | Lane tụt >10 điểm % so với trung bình 7 ngày |
| K3 | Số asset chạm trần retry 5 | Đếm asset vào trạng thái CEILING trong kỳ (chỉ lượt có ảnh về mới tính; INFRA không tính) | `state/assets/` | Hằng ngày | ≥2 asset/ngày cùng 1 lớp lỗi → rà prompt rules |
| K4 | Thời gian verdict room → xử lý xong | `done_at − claimed_at` của claim verdict (median + p90 theo ngày) | claims.json / `state/claims.json` | Hằng ngày | p90 >60 phút trong giờ 06:30–21:30 |
| K5 | Tỉ lệ task khối Muse trượt hạn | Dòng ledger owner Muse quá hạn chưa DONE ÷ tổng dòng đến hạn trong kỳ | Ledger-snapshot | Đầu ngày + cuối ngày | >0 dòng trượt mà cột K trống nguyên nhân = lỗi cứng |
| K6 | Độ tươi kho ref win | +X ref mới / −Y ref gỡ mỗi ngày; tuổi của ref mặt đang khóa của từng KOL | MANIFEST + quarantine | Hằng ngày (dòng riêng trong digest) | Ngày có sản xuất mà +0 và không ghi lý do |
| K7 | Traffic toàn hệ | Tổng views ngày toàn Page + views/Page; Page không đo được phải có lý do | traffic-daily + tab TRAFFIC-DAILY | Hằng ngày | Thiếu ≥1 Page không lý do = digest chưa đạt |

## 2. Bốn số đo neuron

| # | Số đo | Thuộc tính chất | Cách tính | Nhịp | Ngưỡng cảnh báo |
|---|---|---|---|---|---|
| N1 | Tỉ lệ sót việc | Nhớ việc | Việc có bằng chứng tồn tại (tin Founder / hub task / dòng ledger) nhưng KHÔNG có file trạng thái tương ứng trên repo sau 24h ÷ tổng việc trong kỳ | Hằng ngày | >0% — bất kỳ việc sót nào cũng là sự cố, báo ngay |
| N2 | Độ tươi trạng thái | Nhớ việc | % file trạng thái có `updated_at` trong 24h gần nhất trên tổng file đang mở | Hằng ngày | <95% |
| N3 | Độ lệch phân việc / quá tải | Phân việc hợp lý | (i) Số lần nút vượt trần đồng thời · (ii) % việc nhảy hàng đợi bằng `priority_override` · (iii) chênh tỉ lệ PASS khai thác − khám phá | Tuần | (i) >0 lần/tuần · (ii) >15% · (iii) <10 điểm % |
| N4 | Độ trễ lan truyền sự kiện liên ghế | Thông báo cho nhau | Thời gian từ `ts` phát sự kiện tới `ts` ghế nghe xử lý xong — median theo loại sự kiện | Hằng ngày | Verdict median >30 phút · sự kiện quá 2h chưa xử lý = leo thang watchdog |

## 3. Cách digest tối lấy số (từ GĐ2)

Thứ tự ưu tiên nguồn: (1) traffic-daily (traffic) · (2) ledger-snapshot + hub (trượt hạn) · (3) `state/assets/` + MANIFEST (tiến độ media, tồn kho) · (4) neural-weights (pattern đang chặn, top/bottom combo) · (5) refs-win MANIFEST (dòng +X/−Y). Bản digest ghi bền vào `bao-cao/YYYY-MM-DD-digest.md`; số trong tin gửi room/WhatsApp phải khớp file bền — lệch là lỗi QC báo cáo.
