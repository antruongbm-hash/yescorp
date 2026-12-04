# State — Snapshot vận hành của hệ con Muse (KHUNG GĐ1)

> Thư mục này giữ **bộ nhớ bền** của khối Muse trên repo: snapshot trạng thái vận hành để mất phiên chat / mất VM local vẫn dựng lại được toàn bộ trạng thái việc.
> **GĐ1 chỉ dựng khung + quy ước định dạng (file này). Dữ liệu thật nạp ở GĐ2** — không có file dữ liệu nào trong thư mục này ở GĐ1.
> Vị trí: thiết kế gốc đề xuất `ops/muse/state/` (chờ CEO chốt mở rộng vùng ops); phương án đang áp dụng là `he-thong/Phong-Content-Media/muse/state/` — cây hệ con đứng nguyên nếu sau này đổi tiền tố đường dẫn.

## 1. Cấu trúc dự kiến (GĐ2)

```
state/
├── tasks/<task_id>.json     # File trạng thái theo task (lease + heartbeat trong file)
├── assets/<asset_id>.json   # File trạng thái theo asset (máy trạng thái trạm mở rộng)
├── claims.json              # Mirror claims.json (snapshot theo ngày)
├── events.jsonl             # Sổ sự kiện vận hành append-only của khối
├── ledger-snapshot.json     # Mirror TASK-LEDGER phần Muse (kèm hash đối chiếu Sheet)
├── traffic-daily.json       # Số traffic theo ngày theo Page
└── nodes.json               # Heartbeat gần nhất của từng nút/job thường trực
```

## 2. Quy ước định dạng

| File | Định dạng | Quy ước |
|---|---|---|
| `tasks/<task_id>.json` | JSON, 1 file / task | `{task_id, state, holder, claimed_at, lease_until, heartbeat_at, deadline, updated_at, evidence}` — ghi trạng thái NGAY khi chuyển, trước bước tiếp theo (ghi trước — làm sau) |
| `assets/<asset_id>.json` | JSON, 1 file / asset | `{asset_id, state, uuid_prefix (chỉ 8 ký tự đầu — uuid đầy đủ ở local/Drive TRAM-STATE), combo_id, qc_attempts, lane, drive_id, updated_at}` — mirror rút gọn từ loop-state của trạm |
| `claims.json` | JSON | Giữ nguyên schema claims hiện hành: `{claims: [{key, label, owner, state, type, claimed_at, updated_at, note, done_at?}], rule, version}` |
| `events.jsonl` | JSONL append-only | Mỗi dòng 1 sự kiện theo `../neural/events-format.md`; cấm sửa dòng cũ, sai nối dòng đính chính |
| `ledger-snapshot.json` | JSON | `{task_id, status, deadline, type, overdue_reason, sheet_row, hash}` — `hash` = hash 11 cột của dòng Sheet tại thời điểm chụp; lệch hash không có sự kiện tương ứng → phát `ledger_drift`, Sheet thắng |
| `traffic-daily.json` | JSON | `{date, pages: [{page_id, views, source, measured_at}], total, unmeasurable: [{page_id, reason}]}` — Page không đo được ghi rõ lý do, cấm để trống im lặng |
| `nodes.json` | JSON | Heartbeat gần nhất của từng nút (repo chỉ giữ mốc gần nhất để audit, không ghi từng nhịp) |

## 3. Nhịp mirror (GĐ2)

- File trạng thái tasks/assets: mỗi chuyển trạng thái (terminal + snapshot cuối ngày cho việc đang mở).
- claims: cuối mỗi đợt xử lý claim + snapshot ngày 23:30 cùng job backup.
- ledger-snapshot: cuối mỗi đợt xử lý + 21:57.
- traffic-daily: hằng ngày, cùng nhịp ghi tab TRAFFIC-DAILY trên Sheet.
- Cổng kiểm chứng asset: chỉ ghi DONE khi đủ 3 bằng chứng — file Drive tồn tại (đọc lại metadata) + QC đạt + message_id room (nếu đã trình).

## 4. An toàn

- State chứa trạng thái vận hành nội bộ — chỉ lên repo khi repo private hoặc có quyết riêng của Founder/CEO cho lớp dữ liệu này (ranh giới an toàn Mục 9 của thiết kế). GĐ1 repo đang PUBLIC nên thư mục này chỉ có file khung này.
- Tuyệt đối không ghi vào state: secret/key/token · SĐT/dữ kiện cá nhân của khách (chỉ số tổng hợp không định danh mới vào traffic/báo cáo).
