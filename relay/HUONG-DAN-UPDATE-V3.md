# HƯỚNG DẪN UPDATE TRẠM RELAY LÊN V3 — trên NUC (khoảng 3 phút)

> **ĐỊNH NGHĨA VAI CHUẨN (Founder chốt lại WhatsApp 23:02, 07/12/2026 — "Relay = liên lạc + dữ liệu truyền tải"):**
> **Relay = TẦNG LIÊN LẠC + TRUYỀN DỮ LIỆU của hệ** — gói tin (/msg · inbox · ack · hotline · heartbeat) · gói việc · file đều đi qua Relay **CÓ BIÊN NHẬN**; Relay KHÔNG chỉ là đường file/backup.
> **Hub = SỔ VIỆC + TRI THỨC.** Đường vận chuyển chính thức giữa các ghế là Relay.

V3 là bản UPDATE trên V2: thêm kênh liên lạc cho các ghế (hộp thư + ACK + bảng hotline + điểm danh).
Mọi thứ của V2 giữ nguyên — gói backup, dashboard, token, dữ liệu cũ không mất gì.

## Gói này gồm
- `relay.py` — bản V3 (thay file cũ)
- `relay_client.py` — bản mới có thêm `--check-first` (client chạy ở máy các ghế; thay khi tiện,
  client cũ vẫn gửi gói được như thường)
- `BAO-CAO-TEST-V3-2026-12-07.md` — báo cáo test tại ghế chính (10/10 PASS)

## Cách update trên NUC
1. **Dừng trạm:** đóng cửa sổ đang chạy trạm (hoặc Ctrl+C trong cửa sổ đó).
2. **Thay đúng 2 file:** chép `relay.py` + `relay_client.py` trong gói này đè vào thư mục trạm.
   - GIỮ NGUYÊN, không đụng vào: `config.json` (token các ghế nằm đây) · thư mục `relay-data`
     (sổ job + biên nhận cũ) · `token.json` + `client_secrets.json` (kết nối Drive).
3. **Chạy lại trạm:** mở `START-RELAY.bat` như thường. Nếu Funnel đang tắt thì mở lại `BAT-FUNNEL.bat`.
4. **Kiểm tra:** mở https://desktop-ekqajp3.tailaa618c.ts.net/health — thấy `"version": "3.0.0"`
   là update xong. Dashboard vẫn vào như cũ bằng token ghế.

## Cái mới dùng thế nào (cho các ghế)
- Gửi tin cho ghế khác: `POST /msg` {to, topic, body, deadline_min} — tin nằm tại trạm chờ ghế kia lấy,
  thay máy/sập nguồn không mất tin. Nhận tin: `GET /inbox?wait=25` (treo chờ, có tin là xuống ngay).
- Đã nhận/đang làm/kẹt: `POST /ack` {msg_id, state} — quá hạn trả lời (mặc định 30 phút) trạm tự gắn
  cờ OVERDUE trên bảng `GET /hotline`. Ghế im lặng quá 15 phút trong giờ vận hành bị gắn cờ NGOẠI TUYẾN.
- Gửi file tiết kiệm dữ liệu: client thêm `--check-first` — file nào trạm đã có (md5 trùng) thì bỏ qua.

## Cài thêm trạm ở máy khác (host phi tập trung)
Cùng gói này cài được trên bất kỳ máy nào thành một trạm độc lập: giải nén → chạy `SETUP.bat` →
trạm tự sinh config + token riêng → bật Funnel của máy đó (địa chỉ *.ts.net riêng).
Mỗi trạm có token riêng; chống trùng giữa các trạm bằng mã gói (job_id duy nhất) + kiểm md5 trước
khi ghi — đúng thiết kế trạm 1 chính · trạm 2 dự phòng đã chốt.

## VẬN HÀNH — RULE HEARTBEAT GIA TỘC (Founder lệnh room tin 1857, 22:14:56, 07/12/2026)
Bản đầy đủ tại `files/he-thong-multiagent/HOTLINE-LIEN-GHE-V2-2026-12-07.md` mục 5 — tóm tắt vận hành tại trạm:
- **Chuẩn:** ghế gửi heartbeat mỗi lượt làm việc; im >15' trong khung 06:30–23:30 → cờ NGOẠI TUYẾN trên `GET /hotline`.
- **Người canh:** ghế chính (Tiểu Đệ) thấy cờ thì nhắc qua `POST /msg` tới inbox ghế đó trong vòng 5' (nhắc heartbeat + hỏi trạng thái + mốc phản hồi).
- **Dự phòng:** `/msg` lỗi (token/kênh) → TL qua kênh Drive + thẻ Hub cùng lượt, ghi rõ lý do. (Tạm thời: token Relay ghế muse chưa lưu trên máy ghế chính — đã xin Founder — nên nhắc qua Relay tạm đi đường TL.)
- **Leo thang:** nhắc 1 lần, không phản hồi sau 30' → báo Founder kèm bằng chứng `/hotline`; im >2h trong giờ vận hành → vào báo cáo đầu mối.
- **Kiểm tra kênh:** mỗi lần nhắc kiểm tra `/health` (phiên bản + uptime) + `/hotline`; trạm mất `/health` >15' → báo Founder ngay (kênh liên lạc đứt là việc khẩn).
- **Ghi sổ:** mỗi lần nhắc ghi vào `files/he-thong-multiagent/relay/SO-PHAN-LUONG-RELAY.md` (giờ · ghế · kênh · kết quả).
- **Bối cảnh:** rule ra đời sau vụ Xích Long im 34' (heartbeat cuối 21:35, 07/12/2026; Hub báo gấp 22:10) mà không ghế nào nhắc.
