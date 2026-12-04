# NGHIÊN CỨU iMuse 1.3.1 — tính năng và cách điều khiển tự động

- **Người làm:** Claude · **Ngày:** 01/12/2026 · **Yêu cầu:** Founder (Don)
- **Nguồn phân tích:** bộ cài công khai trên github.com/dienmoc86/iMuse-releases (bản 1.3.1, 30/11/2026). Không cần máy Guynextdoor, không đụng dữ liệu người dùng, cookie hay key.
  - Windows `iMuse-Setup.exe` (Inno Setup 6.7), SHA-256 `0c7350da54865dd245701b1fa7e0344ccae6abd6ceb1c8132309ee6d5612cb7b`. Bộ giải nén hiện có chưa đọc được Inno 6.7, nên phần mã được phân tích trên bản Mac Intel cùng phiên bản (cùng backend, khác nền tảng).
  - Phân tích tĩnh: đọc file khởi động Python, chuỗi trong backend đã biên dịch (Nuitka), và gói giao diện web. **Không chạy app.**

---

## 1. Kết luận nhanh

**iMuse có sẵn cổng điều khiển chính thức cho AI Agent** (từ bản 1.3.0): một máy chủ MCP và REST API chạy trên chính máy cài iMuse, ở `http://127.0.0.1:8095`. Claude Code, Claude Desktop hay Antigravity gọi thẳng được 10 lệnh tạo ảnh/video. **Không cần dịch ngược, không cần tự động hoá giao diện.**

Giới hạn quan trọng: cổng này **chỉ nhận kết nối từ chính máy đó** (127.0.0.1, có kiểm tra `local_only` và Origin). Muốn hub hay máy NUC điều khiển thì agent phải chạy trên cùng máy với iMuse.

## 2. iMuse được làm thế nào

| Phần | Thực tế |
|---|---|
| Kiến trúc | Không phải Electron. Python 3.13 đóng gói sẵn + FastAPI/uvicorn ở cổng 8095 (`IMUSE_PORT` đổi được). Giao diện là web Next.js phục vụ từ cùng máy chủ, mở bằng cửa sổ Chrome `--app`. |
| Mã nguồn | Backend biên dịch Nuitka thành 1 file nhị phân (~12 MB). Không chỉnh sửa được. |
| Điều khiển Muse | Muse là sản phẩm của Meta (`meta.ai`). iMuse mở mỗi tài khoản trong một cửa sổ Chromium riêng và điều khiển qua CDP (module `muse_web.driver/cdp/browser/proxy`). Tối đa 12 tài khoản song song, tự chuyển tài khoản khi hết lượt hay bị đăng xuất. |
| Dữ liệu | Windows: `%LOCALAPPDATA%` / thư mục dữ liệu iMuse; Mac: `~/Library/Application Support/iMuse` (storage, logs, license, hồ sơ cửa sổ). Cookie tài khoản nằm trong CSDL ở đây. |
| Bản quyền | Key Ed25519 kiểm tra offline, gắn mã máy, 365 ngày, cấp qua bot Telegram. |
| Kết nối ra ngoài (theo chuỗi trong mã) | `meta.ai`/`muse.ai` (Muse), `generativelanguage.googleapis.com` (Gemini của người dùng), `ipinfo.io` và `api.country.is` (nút Kiểm tra IP), GitHub/OpenCV Zoo (tải mô hình tách giọng, nhận diện mặt), Chrome for Testing (tải Chromium). **Không thấy máy chủ lạ** nhận dữ liệu. Đây là quét chuỗi tĩnh, không phải bằng chứng tuyệt đối; bộ cài không có chữ ký số. |

## 3. Bản đồ tính năng (theo API nội bộ)

| Nhóm | Endpoint chính | Ghi chú cho AI CORP |
|---|---|---|
| Tài khoản Muse | `/api/accounts/items` (import, bulk, from-icast), `/session`, `/rotation`, `/proxy`, `/proxies/assign`, `/proxy/check`, `/browsers/*`, `/costs/*` | Dán cookie hàng loạt, xoay vòng, proxy riêng từng tài khoản. **Vùng rủi ro Meta.** |
| Tạo ảnh/video | `/api/muse/run`, `/queue`, `/estimate`, `/retry`, `/stop`, `/clips`, `/videos`, `/to-video`, `/edit`, `/stitch`, `/zip`, `/longform`, `/stories`, `/overview` | Lõi sản xuất. Có ước lượng lượt trước khi chạy. |
| QC tự động | `/api/muse/qc/face` + QC thời lượng, âm lượng, khung đen, đứng hình | Dùng được làm lớp QC 1 trước QC 3 lớp của công ty. |
| Nhân vật | `/api/characters` (upload, describe, outfits, from-clip) | Khớp với DNA nhân vật/KOL; khoá trang phục theo dự án. |
| Workflow node | `/api/workflows` (templates, ai) | Chuỗi cảnh nối khung cuối. |
| Kịch bản | `/api/muse/script`, `/skills`, `/api/prompts` (kho 2.590 prompt) | Dùng khoá Gemini của người dùng. |
| Shopee AFF | `/api/aff/fetch`, `/identify`, `/script`, `/catalog` | Kịch bản 3 cảnh chốt đơn. |
| Clone video | `/api/clone/fetch`, `/analyze`, `/restyle`, `/plans` | Tải video người khác qua yt-dlp rồi dựng lại. **CẤM dùng** (luật nhà: không clone/re-cut nội dung người khác). |
| Lồng tiếng lại | `/api/dub/*`, `/api/tts/*` | Chỉ dùng cho video của chính công ty. |
| Thư viện riêng | `/api/mylib/*` (prompts, styles, cameras, templates, pack) | Xuất/nhập `.imuse-pack.json`. |
| Hệ thống | `/api/health`, `/api/system/info`, `/logs`, `/gemini/*`, `/api/license/*` | |

## 4. Cổng AI Agent — chi tiết kỹ thuật

- **MCP qua HTTP:** `http://127.0.0.1:8095/mcp/`, xác thực OAuth với mã ghép 6 số hiện trong iMuse (Claude Code, Cursor, VS Code).
- **MCP qua stdio:** `python imuse_server.py mcp` trong thư mục backend của iMuse, đọc `IMUSE_URL` và `IMUSE_API_KEY` (Claude Desktop, Codex). Lệnh chính xác cho từng máy: trang *Cài đặt → Kết nối AI Agent* chép sẵn.
- **REST:** `POST http://127.0.0.1:8095/api/agent/v1/tools/<lệnh>` với header `Authorization: Bearer imk_…`; tải file kết quả `GET /api/agent/v1/jobs/{id}/file`.
- **An toàn có sẵn:** mỗi ứng dụng một khoá, hạn mức mặc định 30 video / 100 ảnh mỗi ngày, tạm khoá/xoá từng khoá, nhật ký *Agent vừa làm gì*.
- **10 lệnh:**

| Lệnh | Việc | Tốn lượt |
|---|---|---|
| `get_status` | Tài khoản sẵn sàng, lượt còn lại hôm nay, hàng đợi, giá trị hợp lệ (tỉ lệ, thời lượng, style, camera, giọng), nhân vật, dự án | Không |
| `create_images` | Text-to-Image, có ảnh tham chiếu `@image1…` hoặc nhân vật đã lưu | 1/ảnh |
| `create_videos` | Text-to-Video (mặc định 8 giây, 9:16) | 1/video |
| `image_to_video` | Mỗi ảnh thành khung mở đầu của một video | 1/video |
| `extend_video` | Nối tiếp từ khung cuối video đã xong | 1/video |
| `edit_video` | Sửa video bằng câu lệnh, trả về video mới | 1/video |
| `get_jobs` | Trạng thái, đường dẫn file, `save_to` chép thẳng vào thư mục, `wait_seconds` ≤ 50 | Không |
| `list_jobs` | Danh sách việc gần nhất | Không |
| `stitch_videos` | Ghép phim, cắt thẳng hoặc chuyển mềm | Không |
| `stop_jobs` | Dừng việc | Không |

Cổng agent **không có lệnh clone**: clone chỉ có trong giao diện. Tốt cho tuân thủ.

## 5. Xếp hạng cách điều khiển

1. **API chính thức của iMuse (MCP/REST) — CHỌN.** Ổn định, có hạn mức, có nhật ký, không đụng cookie. Agent chạy **trên cùng máy với iMuse**:
   - Phương án A (đề xuất): cài iMuse lên **một máy riêng cho cụm Muse nguồn ngoài**, chạy Claude Code hoặc Antigravity trên chính máy đó; agent nhận việc từ hub (`task_claim`), gọi iMuse, đẩy file vào Media-QC-OUTBOX.
   - Phương án B: giữ trên Guynextdoor, agent chạy tại Guynextdoor. Phụ thuộc máy bật và kết nối Remote Control (đang chập chờn).
   - Không mở cổng 8095 ra mạng (app chặn ngoài 127.0.0.1, và mở ra là lộ quyền dùng lượt Muse). Nếu buộc phải điều khiển từ xa thì qua SSH tunnel, không đổi `IMUSE_HOST`.
2. **Local HTTP nội bộ `/api/*`** (cái giao diện dùng): làm được nhiều hơn (workflow, nhân vật, QC) nhưng không có tài liệu, có thể đổi theo bản. Chỉ dùng khi cổng agent thiếu tính năng.
3. **Backend API của Muse/Meta bằng tài khoản riêng:** không làm. Không có API công khai, gọi trực tiếp = tự động hoá trái điều khoản Meta.
4. **Tự động hoá giao diện qua Antigravity:** không cần, vì đã có (1).

## 6. Rủi ro và luật nhà

- **Meta ban:** Muse thuộc Meta. Xoay nhiều tài khoản + proxy trên iMuse là đúng kiểu hành vi Meta quét. Theo quyết định 13:35 ngày 01/12: tài khoản Muse nguồn ngoài **không** chạy trên máy/hồ sơ của ghế công ty (Muse chính, `muse-nuc2`, Antigravity) và **không** đụng tài khoản quản trị Page. Không mở rộng quy mô multi-account/proxy cho Meta.
- **Cookie:** chỉ Founder tự dán tài khoản vào iMuse. Claude không đọc, không xuất, không ghi cookie/khoá `imk_` vào Drive, bus, Telegram. Khoá API để trong biến môi trường hoặc cấu hình MCP trên máy đó.
- **Clone/Lồng tiếng:** tắt Clone Video. Lồng tiếng chỉ cho video của công ty.
- **Đầu ra:** mọi ảnh/video vào Media-QC-OUTBOX → kiểm DNA, kiểm trùng, QC 3 lớp → Muse chính đăng.
- **Chi tiêu lượt:** giữ hạn mức mặc định 30 video/100 ảnh mỗi ngày cho khoá agent; agent luôn gọi `get_status` trước khi tạo.
- **Mâu thuẫn cần Founder chốt:** file quyết định 01/12 ghi "không cài iMuse" và "CEO không vận hành cụm xoay vòng". Nay iMuse đã cài trên Guynextdoor; nối nó vào hub là thay đổi quyết định đó.

## 7. Việc Founder làm để bật (5 phút, trên máy chạy iMuse)

1. Mở iMuse → **Cài đặt → Kết nối AI Agent** → bật công tắc.
2. Chọn **Claude Code** → bấm **Chép** đoạn cấu hình. Trên máy đó chạy đoạn lệnh vừa chép trong terminal; khi trình duyệt mở trang *"… muốn kết nối với iMuse"*, gõ mã 6 số đang hiện trong iMuse → **Cho phép kết nối**.
3. Giữ giới hạn ngày mặc định (30 video / 100 ảnh).
4. Thử: bảo agent "Dùng iMuse get_status".

## 8. Founder chốt 13:45 01/12 (giờ UTC) — giữ iMuse trên Guynextdoor

- iMuse và agent điều khiển nó cùng chạy trên Guynextdoor. Chỉ làm việc được khi máy bật.
- Trên Guynextdoor: không đăng nhập tài khoản Muse của ghế công ty (Muse chính, `muse-nuc2`) và tài khoản quản trị Page vào iMuse.
- Agent trên Guynextdoor nhận việc từ hub, gọi iMuse qua cổng chính thức, đẩy file vào Media-QC-OUTBOX chờ QC.
