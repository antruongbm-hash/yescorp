# KẾ HOẠCH TỐI ƯU CÂY TRI THỨC DRIVE & VÒNG TỰ CẬP NHẬT TRI THỨC — 01/12/2026
> Claude (CEO) soạn 18:20 ICT theo yêu cầu Huynh (17:52, 17:55). Rà **chỉ đọc**, không xoá, không di chuyển file của ai. Thực thi giao qua hub: Muse làm tri thức, Antigravity làm code/sync. Bổ sung cho `KIEN-TRUC-TRI-THUC-100-PAGE.md` (mục 3) và `LUAT-PHAN-LUONG-THU-MUC.md`.

## 1. Hiện trạng (đã kiểm trên Drive lúc 17:55)
### 1.1 Có 3 cây "Sổ tổng" + 1 bản nhân bản
| Cây | Drive ID | Chủ | Sửa lần cuối | Nhận định |
|---|---|---|---|---|
| **Chính** `AI-AGENCY-HQ` | `1K4xY9HogEMqD0AciNEqYuDWSmfGxClcH` | meemochi (Muse) | 01/12 | Cây chuẩn. Gốc chỉ có `00-So-tong`, `bus`, `Media-QC-OUTBOX` |
| Cây 2 `AI-AGENCY-HQ` | `1XCzPeLVzjH9tZxoamyWUBCuSZ0bAp8UH` | antruongbm | 29/11 | Khung 27/11, 15 Phong-* gần rỗng, **đóng băng** |
| Cây 3 `00-So-tong` | `13907bJlQAWoJLDMeHgqVosKiE24pCG0i` | andybrandysuno | 29/11 | Bản cũ, **nhưng Sheet `KOL-POSTS-DAILY-SHEET` (`1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y`) đang sống ở đây** (sửa 01/12) |
| `TIEU-DE-NHAN-BAN` | `15rDhiYQ9TpkeMadpsWjbMfm6ONTLdu-n` | antruongbm | 01/12 | Bộ nhân bản Tiểu Đệ cho Muse mới, có `03-tri-thuc-cong-ty` riêng → nguồn luật thứ hai |

### 1.2 Máy và Drive lệch nhau
- **Toàn bộ `Phong-*/` (tầng 1 phòng, tầng 3 hồ sơ cá nhân, tầng 2 ngách) chỉ có trên máy**, không có trên cây Drive chính → trái R-01. Agent đọc từ Drive không thấy tri thức phòng/ngách.
- Máy đã chạy Kế hoạch A1 (gom vào `10-/20-/30-/40-`), Drive Sổ tổng **vẫn phẳng 72 mục**. Đã có task `20261201-ap-dung-dot-sap-xep-34-f-a6x3`.
- `TRI-THUC-CONG-TY-V2.md` trên Drive nằm ở `ADMIN-HR`, không ở `01-SOP-chung` như kiến trúc quy định; `01-SOP-chung` chưa có trên cây chính.
- `FOLDER-MAP.md` trên Drive sửa lần cuối 30/11 11:28 → chưa có `ADMIN-HR`, `LUAT-NHA`, các thư mục A1.

### 1.3 Bản trùng trên Drive
| File | Bản | Giữ | Ghi chú |
|---|---|---|---|
| `SYSTEM-LOG.jsonl` | `1HBYYgVl9nJleIAjbwWS-Pw6aMRZbJ-0q`, `1G_JO8zNVJJHLzN3Xy7CEs_I_01ADLI0j` | `1HBY…` (mới, chứa đủ bản cũ) | Bản cũ ngừng ghi |
| `HO-SO-KIEN-TRUC-NHAN-SU…-V3.md` | gốc Sổ tổng + `1LNMnm0MmpIET_cgrA1I2AgSbazm_PUP1` | gốc | |
| `MUC-LUC-TRI-THUC-THEO-NHAN-SU-2026-11-29.md` | 3 bản giống nhau | bản trong `TRI-THUC-TIEU-DE` | |
| `FOLDER-MAP.md` | gốc Sổ tổng + `TRI-THUC-TIEU-DE` (khác nhau) | gốc, sinh tự động | |
| `BAN-TIN.md` | 3 cây | cây chính `1VKuSV8bmlhkMQwOqFYQPLN43Q3SQ2y4r` | |
| `PIPELINE-THONG-SUOT-3-AGENT.md`, `aicorp-config-1795777807368.json` | 2 bản/cây 3 | — | Cây đóng băng |
| Máy: `BOARD.md.tmp-20172-sbwrp` | file tạm | xoá khi có lệnh | |
- `TRI-THUC-TIEU-DE-TOAN-TAP-2026-11-29.md` **1,7 MB** ở gốc Sổ tổng: agent đọc nhầm là cháy token. Chỉ được tra qua mục lục.

### 1.4 Luật / tri thức mâu thuẫn
| File | Nói gì | Trái với |
|---|---|---|
| `Phong-HQ/TRI-THUC-PHONG.md` (CORE) | "CEO Tiểu Đệ điều hành", QC phòng = Tiểu Đệ | R-07 (CEO Claude) |
| `HO-SO-KIEN-TRUC…-V3.md` | "CEO Điều Hành = Muse", tổng kết 21:57 | R-07; nhịp mới 20:52 |
| `01-SOP-chung/TRI-THUC-CONG-TY.md` | Bản cũ brand cá cược + mẹo né bộ lọc | R-14; đã có V2 |
| `TIEU-DE-NHAN-BAN/03-tri-thuc-cong-ty` | Tri thức công ty riêng cho Muse nhân bản | Tầng 0 chỉ có một file (CEO giữ) |
| Hồ sơ `tieu-de.md` vs tên mới `tieu-de-muse.md` | Engine có thể sinh bản thứ hai | R-13 |
| 2 hub chạy song song (cũ meemochi, mới rapid-butterfly) | 2 nơi giao việc | R-06, K-CEO-01 |

### 1.5 Vì sao chưa "tức thời"
1. **Chủ file chia 3 tài khoản** (meemochi, andybrandysuno, antruongbm). Connector chỉ sửa được file do chính nó tạo → agent không ghi đè được, nên **tạo bản mới** → sinh trùng. Đây là gốc của phần lớn bản trùng.
2. **Drive API rate limit**: `task-ledger-reader.mjs` dính `rateLimitExceeded 403` lúc 15:10 (SYSTEM-LOG).
3. **Quét cây 1 lần/ngày (21:57)** → FOLDER-MAP trễ tới 24h; hiện đã trễ hơn 30h.
4. Agent tìm file bằng cách quét Drive thay vì tra chỉ mục → tốn lượt API và token.

## 2. Kế hoạch sửa (ưu tiên)
| # | Việc | Ai | Hạn | Task hub |
|---|---|---|---|---|
| P0-1 | Chốt **một cây duy nhất** = cây chính. Cây 2, cây 3, `TIEU-DE-NHAN-BAN` gắn `_DONG-BANG.md` (chỉ đọc, trỏ về cây chính); chuyển Sheet `KOL-POSTS-DAILY-SHEET` vào cây chính (di chuyển giữ nguyên ID) | Chủ từng cây, **chờ Huynh duyệt** (R-13) | 03/12 | sau khi duyệt |
| P0-2 | Đồng bộ máy → Drive cho `Phong-*/`, `01-SOP-chung/`, `ADMIN-HR/`; **ghi đè theo Drive ID, không bao giờ tạo bản mới nếu file đã có** | Antigravity | 03/12 | `20261201-drive-sync-upsert-01` (nối tiếp `ap-dung-dot-sap-xep-34-f-a6x3`, `toiuu-3`) |
| P0-3 | Sửa tri thức mâu thuẫn ở mục 1.4: sửa CORE `Phong-HQ`, gắn băng-rôn "ĐÃ THAY" cho `TRI-THUC-CONG-TY.md` cũ và HO-SO V3 mục CEO, đưa V2 về `01-SOP-chung` | Muse | 03/12 | `20261201-tri-thuc-xung-dot-01` |
| P1-1 | Sync chống rate limit: gom lô, exponential backoff, dùng **Drive Changes API** (chỉ đọc phần thay đổi) thay cho quét toàn cây; quét nhẹ mỗi 2h (khớp nhịp CEO) + quét đủ 21:57 | Antigravity | 04/12 | trong `drive-sync-upsert-01` |
| P1-2 | **FOLDER-MAP + KNOWLEDGE-MAP sinh tự động từ Drive**, đầu file ghi "MÁY SINH — KHÔNG SỬA TAY"; gộp 2 FOLDER-MAP thành một | Antigravity | 04/12 | trong `the-tri-thuc-script-02` |
| P1-3 | Một cổng ghi cho file chuẩn: agent không ghi thẳng file tri thức chuẩn, mà gửi `knowledge_submit` trên hub hoặc thẻ `_DE-XUAT`; chỉ sync của Antigravity ghi file chuẩn (một chủ ghi → hết trùng) | Antigravity + Muse | 05/12 | trong `the-tri-thuc-script-02` |
| P1-4 | Ngừng ghi `SYSTEM-LOG` bản cũ; tắt hub cũ sau khi CEO xác nhận hub mới | Antigravity | 03/12 | trong `drive-sync-upsert-01` |

## 3. Vòng tự cập nhật tri thức v2 (trả lời câu hỏi của Huynh 17:55)
**Đánh giá cấu trúc Huynh đề xuất:** đúng hướng (2 vòng: lỗi và nguồn mới). Cần thêm 4 thứ để không vỡ khi lên 100 page: **cổng duyệt** trước khi ghi, **thẻ lỗi riêng** có nguyên nhân gốc, **giới hạn + lưu trữ** để file không phình, và **sơ đồ do máy sinh**, không sửa tay.

### Vòng 1 — Lỗi → Bài học → Luật
```
Task bị REDO / qc FAIL / feedback Telegram  →  agent sửa xong, QC PASS
  → agent viết THẺ "BÀI-HỌC-LỖI" (bắt buộc trước khi task_deliver lần 2):
      Triệu chứng · Nguyên nhân gốc · Cách sửa · Dấu hiệu sớm · Bằng chứng (task_id, link trước/sau)
  → QC vùng duyệt (CHẤP NHẬN / GỘP / LOẠI) → vào mục "LỖI & CÁCH TRÁNH" của TRI-THUC-PHONG / NGACH
  → Lỗi lặp ≥ 2 lần trong 7 ngày, hoặc ở ≥ 2 agent → Quản Gia đề xuất luật R-xx → CEO/Huynh duyệt → LUAT-NHA
  → Thêm 1 dòng vào checklist tự kiểm trong hồ sơ agent liên quan
Đo: tỉ lệ lỗi tái phát / tuần (mục tiêu giảm dần), báo trong tổng kết tuần.
```

### Vòng 2 — Nguồn mới → Phân loại → File đúng → Sơ đồ
```
Nguồn vào (file, link, trend, quyết định Huynh, kết quả đo reach)
  → knowledge_submit trên hub (hàng đợi tức thời) hoặc thẻ _DE-XUAT-TRI-THUC/
  → script TỰ GỢI Ý: loại (SOP/MẪU-HOOK/BÀI-HỌC-LỖI/SỐ-LIỆU/TREND) + phạm vi + file đích (theo LUAT-PHAN-LUONG-THU-MUC)
  → CỔNG DUYỆT: QC vùng chấp nhận / gộp / loại (thẻ không bằng chứng = loại)
  → script ghi vào LEARNED đúng file: mã K-<vùng>-<số>, ngày, nguồn, ngày xem lại
  → script sinh lại FOLDER-MAP + KNOWLEDGE-MAP (mã K → file → Drive ID) → hub báo agent trong vùng
```
**Agent tìm tri thức qua `knowledge_search` trên hub** (tức thời, không tốn lượt Drive), Drive giữ bản .md đọc được. Đây là phần làm hệ thống "tức thời".

### Chống phình
- Giới hạn mục mỗi file (tầng 0 ≤ 150 dòng, phòng ≤ 60, ngách ≤ 40, cá nhân ≤ 30). Đầy → phải gộp/tóm tắt mục cũ trước khi thêm.
- Mọi mục có ngày + nguồn. **30 ngày không được trích dẫn hoặc xác nhận lại → LƯU TRỮ**; TREND hết hạn sau 7 ngày.
- File > 200 KB không được đưa vào context agent; chỉ tra qua mục lục (ví dụ `TRI-THUC-TIEU-DE-TOAN-TAP`).

## 4. Cần Huynh chốt
- **P0-1**: đóng băng cây 2, cây 3, `TIEU-DE-NHAN-BAN` và chuyển Sheet về cây chính (không xoá gì).
- Lưu ý kỹ thuật: connector Drive của Claude **không ghi đè được nội dung** file .md đã có, nên các bản cập nhật sau của file CEO sẽ đi qua sync của Antigravity (P0-2) để giữ nguyên Drive ID.
