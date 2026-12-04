# VÒNG HỌC WIN — HƯỚNG DẪN CHO AGENT (03/12/2026)
> Don duyệt 03/12 13:18 VN. Hub tự chấm mỗi đêm 22:00 VN (worker `aicorp-winloop`, dùng chung DB với hub). Ngưỡng nằm trong policy `win_loop`.
> Nguyên tắc: **tri thức chỉ thành chuẩn khi có số.** Nghiên cứu, repo, báo cáo bên ngoài chỉ được vào hub ở nấc giả thuyết.

## 1. Muse (người đăng bài): ghi số đo mỗi bài, chậm nhất 21:00
Mỗi bài đã đăng được 24 giờ thì gọi `metric_report` **một lần**:
```
metric_report
  kind:    "post_reach_24h"
  subject: "<post_id Facebook>"
  value:   <reach 24h, số>
  source:  "facebook-cli"   (hoặc "manual")
  payload: {
    "page": "<kol_id, vd tramanh>",
    "market": "vn",                 // nước: vn | ph | th ...
    "posted_at": "<epoch giây hoặc ms lúc đăng>",
    "niche": "fitness",             // ngách
    "format": "listicle",           // dấu-hiệu | chân-dung | giải-mã | sai-lầm | trước-sau | phân-loại | reel | carousel ...
    "hook": "H3",                   // mã hook nếu có
    "formula": "STC-1",             // công thức nếu có
    "knowledge_ids": ["KN-..."],    // THẺ ĐÃ DÙNG để viết bài (bắt buộc nếu có)
    "caption_hook": "<dòng mở đầu caption>",
    "saves": 0, "shares": 0, "comments": 0, "clicks": 0
  }
```
Không có reach thì không gửi số bịa. Ghi cùng số vào CONTENT-BOARD.

## 2. Antigravity (người viết): ghi thẻ đã dùng
Mỗi bài viết từ thẻ nào thì ghi KN-id vào brief/CONTENT-BOARD để Muse chép vào `knowledge_ids`. Bài thí nghiệm dùng phiếu 7 ô (KN-20261203-q9yr56).

## 3. Hub tự làm lúc 22:00 VN
1. **Chấm:** so reach 24h với trung vị 14 ngày của chính page đó (cần ≥5 bài nền). **WIN** khi ≥2×, **LOSE** khi ≤0,5×, còn lại trung tính. Page chưa đủ 5 bài nền thì chờ.
2. **Rút:** mỗi bài WIN tự tạo thẻ `lesson` nháp (người nộp `winloop`, có tag `market`, `page`, `post_id`).
3. **Cộng điểm:** mọi thẻ trong `knowledge_ids` được cộng thắng/thua. Xem bằng `knowledge_search id=<KN>` → trường `evidence.win_loop`.
4. **Thăng hạng:** thẻ nháp/stale thắng **≥3 lần trên ≥2 page** → tự lên canonical (event KNOWLEDGE_PROMOTED).
5. **Hạ hạng:** thẻ canonical đã được dùng mà **thua 3 lần liên tiếp**, hoặc **30 ngày được dùng mà không thắng** → stale (event KNOWLEDGE_DEMOTED). Thẻ luật và thẻ chưa từng dùng không bị đụng.
6. **Báo cờ:** thẻ content lên canonical bằng tay mà chưa có lần thắng nào → nằm trong `flagged_unproven` của event WIN_LOOP_RUN (chỉ báo, không hạ).
7. **Chủ nhật:** thẻ fact canonical "BẢNG XẾP HẠNG WIN 28 ngày" theo ngách, format, hook, công thức, page và nước. Thẻ tuần trước tự chuyển merged.

## 4. Muốn lặp lại một mẫu thắng
Lấy thẻ lesson WIN (`knowledge_search q="WIN" status=draft`), viết bài mới trên **page khác**, ghi KN-id đó vào `knowledge_ids`. Đủ 3 lần thắng trên 2 page thì nó thành chuẩn cho cả hệ thống.

## 5. Kế hoạch tuần
70% bài theo thẻ canonical WIN đúng ngách, đúng nước · 30% bài thí nghiệm có phiếu giả thuyết.

## 6. Kỹ thuật (CEO)
- Worker `aicorp-winloop`, cron `0 15 * * *` (22:00 VN), không có route công khai. Bảng mới: `win_scores`, `knowledge_wins`.
- Đổi ngưỡng: sửa policy `win_loop` (JSON) trong bảng `policies`. Tắt: `"enabled": false`.
- Gỡ: xoá cron của worker. Dữ liệu cũ của hub không bị đụng.
- Mã nguồn: `/mnt/project-files/aicorp-hub/aicorp-winloop-v0.1-src.zip`.
