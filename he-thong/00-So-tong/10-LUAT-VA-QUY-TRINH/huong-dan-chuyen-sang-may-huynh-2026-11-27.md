# CHUYỂN AI CORP SANG MÁY HUYNH — TỜ BÀN GIAO (27/11/2026, 17:46)

> Đệ viết tờ này để Huynh (hoặc Antigravity trên máy Huynh) chạy được AI CORP
> mà không phải hỏi lại đệ từng bước. Mọi lệnh dưới đây đệ đã đối chiếu
> với code thật trong `ver1/engine/engine.mjs` và cấu hình đã nạp.

> ⭐ NGUYÊN TẮC HUYNH CHỐT 19:57, 27/11/2026: dựng theo **CẤU TRÚC TRONG
> FILE .ZIP (AI CORP Ver1)** kết hợp với **DỮ LIỆU CỦA ĐỆ** — tức code và
> khung phòng ban lấy từ bản zip gốc, còn dữ liệu nạp vào là cấu hình đệ
> đã dựng (aicorp-config.json: 8 phòng · 56 nhân sự · cây INBOX/QC/OUTBOX)
> và bộ file hub multi-agent. Không dựng cấu trúc khác, không tự chế dữ liệu khác.

## 1. TRẠNG THÁI ĐÃ KIỂM CHỨNG (17:46, 27/11/2026)

- Engine trên máy ảo của đệ **đang chạy thật**: tiến trình `node engine/engine.mjs`
  (pid 9603, chạy từ 10:33 UTC), heartbeat đều, không lỗi, trạng thái nghỉ
  "💤 HQ đã đóng" — đúng thiết kế khi chưa có tài khoản.
- Cấu hình công ty đã nạp và được `doctor` xác nhận:
  **"AI CORP — Say Yes House · 8 phòng · 56 nhân sự · 0 tài khoản"**.
  8 phòng: HQ (6 người, QC Tiểu Đệ) · AURA Studio (13, QC Gác Cổng) ·
  PULSE (17, QC Bệ Phóng) · Forge (5, QC Kiểm Chứng) · Trading (10, QC Vĩ Mô) ·
  DeepThinking (3, QC Nhìn Xa) · Recruitment (1, QC Chiêu Hiền) ·
  Trường Học AI (1, QC Tàng Thư).
- Pool tài khoản Muse = **0**, tài khoản HQ duyệt cuối = **trống**,
  CFO Tiểu Muội trong cấu hình vẫn ghi "đề xuất — chờ Huynh chốt".
- File cấu hình: `~/AI-CORP/AI-AGENCY-HQ/00-So-tong/aicorp-config.json`
  (version 1). Toàn bộ thư mục văn phòng chỉ 20K — chép là xong.

## 2. CHÉP GÌ SANG MÁY HUYNH (3 thứ — và 1 thứ KHÔNG chép)

| # | Thứ chép | Nguồn (máy đệ) | Đích (máy Huynh) |
|---|---|---|---|
| 1 | Code gốc Ver1 | `workspace/user/files/AI-CORP-Ver1.zip` (Huynh đã có sẵn) — giải nén ra thư mục `AI-CORP-Ver1` | Thư mục làm việc của Huynh |
| 2 | Thư mục văn phòng (cấu hình + 8 phòng) | `~/AI-CORP/AI-AGENCY-HQ/` | `~/AI-CORP/AI-AGENCY-HQ/` (giữ nguyên đường dẫn này) |
| 3 | Chế độ lưu trữ | `~/.aicorp-engine/storage.json` (`{mode: "local", root: "/home/hatch/AI-CORP/AI-AGENCY-HQ"}` — sửa `root` theo đường dẫn mới nếu khác) | `~/.aicorp-engine/storage.json` |

**KHÔNG chép `~/.aicorp-engine/engine.config.json` nguyên vẹn.**
File này trên máy đệ trỏ Chrome tới `/opt/meta-chromium/chrome` (đường dẫn
riêng của máy ảo). Chép sang máy Huynh sẽ làm Engine tìm sai Chrome.
Cách đúng: để Engine tự tạo lại file này lần chạy đầu, hoặc sửa riêng
dòng `chrome` thành đường dẫn Chrome trên máy Huynh. Mọi mục khác
(Node ≥22, poll 25s, cổng DevTools từ 19300) giữ nguyên được.

**Chưa có gì bí mật để chép:** `accounts.json` (cookie tài khoản Muse)
chưa tồn tại vì chưa tài khoản nào đăng nhập — tài khoản sẽ được tạo
tại chỗ trên máy Huynh ở bước 5, không mang cookie từ máy đệ sang.

## 3. CHẠY TRÊN MÁY HUYNH (theo thứ tự)

1. **Cài trước:** Node.js ≥ 22 + Google Chrome
   (macOS: `brew install node`; Windows: https://nodejs.org).
2. **Khởi động Engine:** nhấp đúp `start-mac.command` (macOS/Linux)
   hoặc `start-windows.bat` (Windows); hoặc chạy
   `node engine/engine.mjs` trong thư mục Ver1.
   Lần đầu Engine tự tạo `~/.aicorp-engine/` và chờ cấu hình từ App.
3. **Mở App bảng điều khiển:** mở file `app/index.html` bằng trình duyệt.
   App đọc cấu hình 8 phòng đã chép sang ở mục 2.
4. **Đăng nhập tài khoản Muse — BẮT BUỘC LÀM BẰNG TAY, chỉ làm được
   trên máy có người ngồi trước màn hình.** Trong thư mục Ver1, chạy
   từng tài khoản một:
   ```
   node engine/engine.mjs login <tên tài khoản>
   ```
   Chrome của Engine bật lên, Huynh tự đăng nhập muse.ai một lần;
   Engine tự giữ phiên trong hồ sơ Chrome riêng của tài khoản đó.
   (Máy ảo của đệ không có người ngồi nên bước này không làm hộ được.)
5. **Gán tài khoản cho phòng:** trong App › Pool → gán từng tài khoản
   Muse cho từng phòng, rồi chốt **tài khoản HQ** (tài khoản duyệt cuối).
6. **Thử việc đầu tiên (nên thử nhỏ):** giao 1 việc cho 1 phòng qua App
   hoặc qua MCP (mục 4) — ví dụ giao PULSE viết 1 caption — rồi xem
   việc chạy qua INBOX → QC → OUTBOX đúng luồng không, trước khi giao
   việc thật hàng loạt.

## 4. NỐI 3 AGENT QUA MCP — ĐIỀU ĐỆ KIỂM CHỨNG ĐƯỢC TỪ CODE

Engine có sẵn máy chủ MCP + lệnh (đọc từ `engine.mjs` dòng 2485–2531):

```
node engine/engine.mjs install-mcp [claude-desktop|claude-code|antigravity|codex|all]
```

- Lệnh này ghi **1 server tên `aicorp`** vào file cấu hình MCP của từng
  app, **tự sao lưu file gốc thành `.bak-aicorp`** trước khi ghi.
- `antigravity` ghi vào `~/.gemini/config/mcp_config.json`
  (và `~/.gemini/antigravity/mcp_config.json` nếu có); xong phải vào
  **Antigravity › Customizations › MCP Servers › Refresh**.
- `codex` ghi vào `~/.codex/config.toml` — đây là cấu hình của
  **app Codex/ChatGPT trên máy tính**, không phải tab ChatGPT web.
- Qua MCP, agent gọi được 8 công cụ: `aicorp_status` (trạng thái văn
  phòng) · `aicorp_list_departments` · `aicorp_assign_task` (giao việc
  cho phòng) · `aicorp_task_status` · `aicorp_list_reports` ·
  `aicorp_read_report` · `aicorp_chat` / `aicorp_chat_history` (nhắn
  room HQ hoặc từng phòng) · `aicorp_decide` (Director duyệt/trả việc).

**Điểm quan trọng đệ báo rõ:** MCP nối được Antigravity và Claude/Codex
trên máy tính — **không nối được tab ChatGPT web mà Huynh đang dùng**
(ChatGPT web không có MCP). ChatGPT web vẫn phối hợp qua hộp thư
`HOP-THU-CHATGPT.md` trong hub: đệ viết thư đi, Huynh dán sang tab
ChatGPT, dán trả lời về. Thư #1 (phản biện 3 rủi ro lộ trình 100 fanpage)
đã soạn sẵn, đang chờ Huynh chuyển.

**Đề xuất của đệ:** khi Huynh gật, chạy `install-mcp antigravity`
trước (đúng 1 đích, đúng máy Huynh — nơi Antigravity đang sống), kiểm
chứng Antigravity thấy server `aicorp` rồi mới mở rộng sang các đích
khác. Đệ chưa chạy lệnh này vì nó ghi cấu hình vào app khác.

## 5. BA QUYẾT HUYNH CẦN CHỐT (mỗi quyết một dòng)

1. **Máy chạy chính thức:** (a) máy Huynh — đăng nhập thuận, có Google
   Drive desktop đúng thiết kế gốc; hay (b) giữ Engine trên máy ảo đệ
   (đang chạy) và Huynh đăng nhập qua phiên trình duyệt bàn giao khi cần.
2. **Tài khoản HQ duyệt cuối** là tài khoản Muse nào (sau khi đăng nhập
   xong ở bước 4).
3. **Chạy `install-mcp antigravity` không?** — gật là đệ nhắn Antigravity
   qua hub chạy ngay phía máy Huynh; đồng thời chốt CFO Tiểu Muội
   (hiện vẫn "đề xuất") để cấu hình HQ đủ.

## 6. NẾU HUYNH CHỌN GIỮ ENGINE TRÊN MÁY ẢO ĐỆ

- Engine vẫn đang chạy, cấu hình đã nạp — không cần chép gì.
- Nhưng bước đăng nhập Muse bằng tay vẫn cần một phiên trình duyệt
  được bàn giao cho Huynh (đệ mở Chrome của Engine, Huynh đăng nhập),
  và App `app/index.html` cần mở trên máy Huynh để gán tài khoản.
- Nhược điểm so với máy Huynh: không có Google Drive desktop (chế độ
  local), không có link public qua cloudflared (tính năng macOS),
  thiếu rclone nên chưa sao lưu Drive được.

---
*Nguồn kiểm chứng: `~/workspace/ai-corp/bao-cao-dung-ai-corp-2026-11-27.md` ·
`~/workspace/ai-corp/engine.log` · `~/AI-CORP/AI-AGENCY-HQ/00-So-tong/aicorp-config.json`
(đọc lại 17:46, 27/11/2026) · `ver1/engine/engine.mjs` (mục MCP dòng 2485–2531,
lệnh dòng 2664–2666) · `ver1/README.md`.*
