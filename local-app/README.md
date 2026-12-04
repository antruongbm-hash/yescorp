# A.I CORP

Văn phòng AI sản xuất video: **Engine** (bộ não chạy nền) + **App** (bảng điều khiển). Giao việc → phòng ban dựng video bằng Muse → QC → duyệt → bàn giao.

> Phiên bản này: **Ver 1**. Build gốc trên macOS, đã thêm bản chạy Windows.

## Cần gì
- **Node.js >= 22** — Windows: tải ở https://nodejs.org · macOS: `brew install node`
- **Google Chrome**
- (Tuỳ chọn) **rclone** để sao lưu lên Google Drive/OneDrive: https://rclone.org/downloads/

Engine **không dùng thư viện ngoài** — chỉ cần Node.

## Chạy
### Windows
Nhấp đúp **`start-windows.bat`** (hoặc mở CMD trong thư mục rồi gõ `node engine\engine.mjs`).

### macOS / Linux
Nhấp đúp **`start-mac.command`** (hoặc `node engine/engine.mjs`).

Lần đầu Engine sẽ tạo thư mục cấu hình ở `~/.aicorp-engine` và chờ cấu hình từ App.

## App (bảng điều khiển)
File `app/index.html`. Mở bằng trình duyệt, hoặc dùng bản trên claude.ai. App ghi cấu hình (phòng ban, tài khoản Muse, pool) để Engine đọc; thành phẩm nằm trong thư mục văn phòng.

## Dữ liệu & bí mật (QUAN TRỌNG)
Repo **không** chứa dữ liệu đăng nhập. Các thứ sau nằm ngoài repo (xem `.gitignore`) và **không bao giờ** được commit:
- `~/.aicorp-engine/accounts.json` — cookie tài khoản Muse (quyền 600)
- `~/.aicorp-engine/telegram.json`, `pool-key.json`, cấu hình rclone
- thư mục văn phòng `AI-CORP/` (thành phẩm, dự án)

Mỗi người tự đăng nhập tài khoản Muse của mình **bằng tay** trong cửa sổ Chrome mà Engine mở.

## Khác nhau giữa Windows và macOS
- **Tự khởi động nền**: macOS dùng launchd; trên Windows chạy bằng `start-windows.bat` (hoặc tự tạo Task Scheduler).
- **Giọng đọc mặc định** (`say`) chỉ có trên macOS. Trên Windows cần cấu hình TTS khác (ví dụ ElevenLabs) trong cấu hình Engine.
- **Link public** (cloudflared) chỉ bật trên macOS trong bản này.
Các phần còn lại (mở Chrome, dựng video, QC, Telegram, lưu trữ) chạy chung.

## Cấu trúc
```
engine/engine.mjs      Engine (Node, không phụ thuộc thư viện)
engine/templates/      Khung mẫu video (HTML)
app/index.html         Bảng điều khiển
app/assets/            Tài nguyên cho App (khung 3D, engine bản nhúng)
start-windows.bat      Chạy trên Windows
start-mac.command      Chạy trên macOS/Linux
```

---
Nội bộ — SAYYES. Ver 1.
