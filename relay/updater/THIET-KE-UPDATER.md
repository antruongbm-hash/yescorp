# THIẾT KẾ RELAY UPDATER — cập nhật Trạm Relay từ xa 100%

> Founder hỏi + duyệt hướng chat chính 02:18, 08/12/2026 ("Thiết kế được
> updater để cập nhật tự động ko em? — Em đủ khả năng làm chứ?"). Ghế chính
> thiết kế + đóng gói + test trên bản sao trong đêm 08/12/2026.
> Mục tiêu: sau 1 lần cài tay duy nhất tại NUC (gói gộp v3.1 + updater),
> mọi lần cập nhật trạm về sau đi từ xa 100%.

## Kiến trúc (3 mảnh, bám pattern sẵn có của trạm)
1. **Công cụ phát hành** `relay/phat-hanh-update.py` (phía ghế chính):
   đóng gói payload (mặc định relay.py mới) + `update-manifest.json`
   {version · files[{path, md5, bytes}] · released_by · created_at ·
   signature} → đẩy qua Relay bằng type riêng **`tram-update`** qua
   `send_with_verify` của relay_client (mất phản hồi thì kiểm /have,
   không gửi trùng mù; trạm tự dedupe theo dedupe_key).
   - Chữ ký: **HMAC-SHA256**, khóa = token Relay của ghế phát hành; phần
     được ký = JSON canonical của {version, files (đã chuẩn hóa + sắp xếp),
     released_by, created_at}. Không khóa mới, không in token ở đâu.
   - `--files` nhận dạng `đường/file=tên-đích` để đặt đúng tên file tại trạm.
2. **Relay Updater** `relay_updater.py` (tại NUC, cùng thư mục trạm):
   tiến trình Python thuần thư viện chuẩn; chạy bằng `START-UPDATER.bat`,
   tự khởi động cùng Windows bằng `TU-KHOI-DONG-UPDATER.bat` (shortcut
   Startup — đúng pattern `TU-KHOI-DONG.bat` của trạm). Quét mỗi 30 giây.
3. **Trạm** (từ v3.1): là kênh vận chuyển + nơi chứa gói — updater tải gói
   qua chính `GET /file?md5=` bằng token ghế riêng `updater` (thêm 1 dòng
   vào config.json lúc cài), báo cáo kết quả bằng `POST /msg` về ghế muse.

## Quy trình áp 1 gói (updater)
Phát hiện job `tram-update` trạng thái `xong` chưa xử lý → kiểm trạm không
bận (không job `dang_xu_ly`) + /health khỏe → tải gói, kiểm md5 gói →
giải nén: kiểm md5/size **từng file** · kiểm **chữ ký HMAC** · version đích
phải mới hơn bản đang chạy · tên file phải là tên trơn (chặn traversal) ·
cấm đè file nhạy cảm (config.json · token.json · client_secrets.json ·
file trạng thái updater · chính relay_updater.py) → sao lưu bản đang chạy
vào `updater-backups/<version>_<giờ>/` (giữ 3 bản gần nhất, luôn có N-1) →
dừng trạm (tìm tiến trình theo cổng trong config) → thay file → khởi động
lại trạm (Windows: START-RELAY.bat tách phiên · POSIX: `relay.py --run`) →
chờ /health lật **đúng version đích** (≤120 giây).
- PASS → ghi `updater-state.json` + tin Relay `[UPDATER] DA AP <version>`.
- FAIL → **tự rollback**: dừng trạm, khôi phục sao lưu, khởi động lại, chờ
  /health về version cũ → tin `[UPDATER] LOI AP ... — DA ROLLBACK`.
  Gói lỗi bị đánh dấu failed — không tự thử lại.
- Sai md5/chữ ký/version → **từ chối trước khi đụng trạm**, tin
  `[UPDATER] TU CHOI GOI ...` kèm lý do.
- Điều kiện tạm thời (trạm bản cũ chưa có /file · token updater chưa được
  trạm nạp · trạm chập chờn) → **HOÃN**, không từ chối oan; lượt sau xét lại.
- Công tắc tắt: file cờ `UPDATER-OFF` trong thư mục trạm.
- Mọi sự kiện: `updater.log` tại NUC + tin Relay; tin gửi hụt xếp hàng
  trong state, gửi bù khi trạm sống lại.

## Kiểm chứng trên bản sao (máy này, 08/12/2026) — 15/15 PASS
Bản sao = relay.py v3.1 THẬT chạy cổng riêng, chỉ thay chân Drive bằng bản
giả lập trong bộ nhớ (cùng cách đội vá v3.1 test). Updater + công cụ phát
hành là code thật, chạy tiến trình riêng. Bộ test: `updater/test/`
(run_tests.py + run_station_stub.py + ket-qua-test.log).
| Ca | Nội dung | Kết quả |
|---|---|---|
| A | Áp gói thường 3.1.0-patch → 3.2.0-test | PASS — /health lật version (khởi động lại 1,5s) · sao lưu md5 khớp bản cũ · state.applied ghi job · tin DA AP về ghế muse |
| B | Gói ghi md5 sai (chữ ký vẫn đúng trên manifest sai) | PASS — từ chối "md5/size lệch: relay.py" · trạm không bị đụng, không khởi động lại (uptime chạy tiếp) |
| C | Gói relay.py lỗi cú pháp (md5 + chữ ký đúng) | PASS — áp thất bại → tự rollback · trạm sống lại 3.1.0-patch · relay.py khôi phục đúng md5 gốc · tin LOI — DA ROLLBACK |
| D | Trạm còn 3.0.0 (chưa có route /file) | PASS — updater HOÃN kèm lý do, không từ chối oan gói · trạm nguyên trạng |

## Chỉ kiểm chứng được SAU khi cài thật tại NUC (ghi rõ, không tuyên bố trước)
- Lần chạy đầu trên Windows thật: START-UPDATER.bat + shortcut Startup +
  updater dừng/khởi động trạm qua START-RELAY.bat (bản sao test trên Linux
  bằng đường POSIX tương đương).
- Tin `[UPDATER] ONLINE` đầu tiên về Relay thật + ghế chính đối chiếu
  /health từ xa ngay sau cài (theo hướng dẫn gộp trong gói NUC).
- Từ lần phát hành thật đầu tiên (dự kiến v3.2): trọn vòng trên hạ tầng
  thật gồm cả chân Drive thật của trạm khi mirror gói tram-update.
