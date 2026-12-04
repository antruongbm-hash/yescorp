# TÁI ĐÁNH GIÁ HỆ THỐNG & KIẾN TRÚC NÂNG CẤP AI CORP V3

> **Cơ sở dữ liệu:** Hợp nhất từ `PART-1` (Antigravity — MAST, Anthropic Workflows, Benchmark 3 Model, Haier/Amazon/Toyota/Bridgewater) + `PART-2` (Muse — số liệu thật 27–29/11, phản biện `B1–B8`, thiết kế `10 Pods` & `Web Grid QC 3 lớp`).
> **Ngày tái đánh giá:** 30/11/2026 · **Trạng thái:** Bản nâng cấp thực thi ngay cho Dashboard, Workflow, Tổ đội & Kho tri thức tự học.

---

## I. CHẨN ĐOÁN TRẠNG THÁI THẬT CỦA AI CORP TỚI 30/11/2026

| Hạng mục | Thực trạng đo được (27–30/11) | Mức độ | Hành động sửa đã/đang khóa bằng Code |
| :--- | :--- | :--- | :--- |
| **1. Phối hợp & Giao việc (`MOD-PHOI-HOP`)** | Đã hợp nhất **1 `bus/` duy nhất** (`AI-AGENCY-HQ/bus`), `4/4` TASK ngày `30/11` đã `ACKED`, khi Snapgen kẹt đã dựng cờ `BLOCKED` -> Muse tự kích hoạt `FALLBACK-ARMED` trong 15 phút. | `ĐẠT` | Duy trì `aicorp-cli.mjs`, cảnh báo nếu thiếu `ACK <= 30'`. |
| **2. Chất lượng khóa mặt & Ratio** | Lô 29/11 lỗi **3/5 ảnh (60%)** do tự chèn `tramanh-sheet.jpg` cũ & không khóa chính diện/dấu ký tên; `MANIFEST` ghi `4:5` trong khi file thật `1536×2752` (`9:16`). | `CẦN SỬA` | Đã sửa `snapgen-kol.mjs` (bỏ auto-sheet, khóa `master-v3` + nốt ruồi + hoa sứ, map `4:5 -> 3:4` + crop giữ đầu); `mod-manifest.mjs` đo pixel/ratio thật & ghi `PENDING_QC`. |
| **3. Đường phân phối (Distribution)** | `5` bài test đầu mới đạt `16–45` views/bài, `0` cảm xúc; `3` share group sau 34h = `0` tương tác. | `RỦI RO CAO` | Không nhân Page khi chưa qua ngưỡng reach trung vị + có ít nhất 1 kênh kéo traffic sống (theo `PART-2 B2`). |
| **4. An toàn tài khoản & Chính sách** | Facebook chặn mở thêm Page ngày 28/11 ("quá nhiều Page gần đây") & tự gắn nhãn `"Nội dung do AI tạo"` lên Khánh Linh (29/11). | `RỦI RO CAO` | Áp trần `<=2` Page mới/ngày/hồ sơ, warm-up 3 ngày, `>=2` Admin dự phòng khác hồ sơ/Pod, Sổ rủi ro chính sách. |
| **5. Độ ổn định Snapgen & Đo chi phí** | Snapgen `nano-banana-pro` hàng đợi kẹt `>200s` (`status=0`) đêm 30/11; chưa đo được chi phí/ảnh KOL. | `BLOCKED` | Đã dựng `BLOCKED` kích hoạt Fallback; bổ sung đồng hồ đo `render_rounds` & `estimated_credits` vào `MANIFEST.json`. |
| **6. Kho tri thức tự tiến hóa** | Có `114+` tài liệu hay nhưng nằm rời rạc ở nhiều thư mục; lỗi sai xong chỉ ghi vào chat/tin tức mà chưa tự biến thành quy tắc khóa lỗi. | `ĐÃ NÂNG CẤP` | Tạo **`engine/knowledge-sync.mjs`** + `KNOWLEDGE-MAP.md` + `LESSONS-LEARNED-AUTO.md` tự trích bài học từ `BLOCKED` / `QC-REDO` & skill mới. |

---

## II. BẢN ĐỒ TỔ ĐỘI HOẠT ĐỘNG & PHỐI HỢP (4 TẾ BÀO + LỚP NỀN)

1. **Lớp Điều Hành & Kiểm Soát (Không đè vai nhau theo `MOD-PHOI-HOP v1`):**
   - **Huynh Đài (Chủ Tịch):** Chốt định hướng, giữ `Veto` cuối, duyệt Web Grid ngoại lệ (`<=15` mục/ngày) & xem Scorecard tối `21:57`. **Quy tắc ủy quyền (01:37, 30/11):** khi cần duyệt mà Huynh chưa kịp trả lời → hỏi **Muse (Tiểu Đệ — CEO)** quyết; nếu việc đó **bắt buộc Founder quyết**, gửi Telegram nhắc Huynh chốt.
   - **Muse (Claude — Điều hành Nội dung & Kênh):** Xuất `DAILY-ORDER-LATEST` trước `22:00`, QC cổng cuối (Soi Mặt/Lỗi/Lòng `K-35`), đăng bài & tương tác, tổng hợp báo cáo tối.
   - **Antigravity (Gemini — CTO & Nhà máy Sản xuất):** Độc quyền sinh ảnh/video qua Snapgen, xóa metadata, đóng gói CLI/Bot/Cloudflare Live Hub, giữ Heartbeat `10–15'`.
   - **ChatGPT (Cố vấn Phản biện Độc lập):** Soi điểm mù toán học, Unit Economics, Tường lửa rủi ro Chứng khoán/Coin & Chính sách (không giữ quyền duyệt trực tiếp).
2. **4 Khối Vận Hành (Business Units cô lập rủi ro):**
   - **BU-1 Media Factory (Nấc `6 → 20 → 50 → 100` Fanpage):** Chia **10 Pods × 10 Page** theo tỷ lệ `30` AI KOL mặt người : `50` Theme/Động vật nói : `20` Page dịch vụ/sandbox. Mở rộng chỉ khi qua đủ cổng `AUDIT-002` (`>=28` ngày + ổn định `3` tuần + `>=2` mô hình + `Profit > 0` + bằng chứng phân phối).
   - **BU-2 Finance Lab (Chứng khoán & Coin):** **Tường lửa vốn tuyệt đối** — chạy `Paper-Only` (`NAV ~1.991 USD`, khóa tới sau FOMC `08–09/12`), tách hoàn toàn khỏi ngân sách & quy trình Media.
   - **BU-3 Product Studio (App & Game):** Đi từ `1-page PR/FAQ` + `Product Spec` (Muse) → `Build & Automation` (Antigravity) → `Monetization & Retention Audit` (ChatGPT) → kéo user từ traffic BU-1.
   - **BU-4 Trend & Knowledge Radar + On-Call Skills (`66` chuyên môn):** Giữ nguyên kho kỹ năng đã chưng cất (`K-01..K-36`, `Thầy Đồ`, `QC 3 lớp`, `20 Content Skills`) dưới dạng **kỹ năng gọi theo việc**, không cho 66 persona chat qua lại gây nhiễu.
