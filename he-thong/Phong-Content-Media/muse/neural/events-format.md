# Định dạng sự kiện liên ghế — hệ con Muse

> Theo bảng sự kiện Mục 2.3 của `../thiet-ke/THIET-KE-HE-CON-MUSE-GITHUB-V1-2026-12-04.md`.
> Nguyên tắc: không chờ chuyển tay qua chat. Mọi đổi trạng thái PHÁT SỰ KIỆN vào kho chung/hub; ghế nào "nghe" sự kiện nào là cấu hình đứng.

## 1. Bảng 10 sự kiện

| # | Sự kiện | Phát khi | Ghế phát | Ghế nghe (hành động bắt buộc) | Synapse (kênh) |
|---|---|---|---|---|---|
| 1 | `task_created` | Task hub mới giao cho một ghế | Ghế giao việc / CEO | Ghế được giao: claim trong lượt canh kế tiếp (tối đa 2 task/lượt) | Hub task |
| 2 | `task_state_changed` | Task đổi NEW→CLAIMED→DELIVERED→DONE/BLOCKED | Ghế giữ task | CEO (đối soát ledger) · ghế liên quan (mở khóa việc phụ thuộc) | Hub + mirror `state/events.jsonl` |
| 3 | `verdict` | Founder bấm ✅/🗑 hoặc reply góp ý ở room | Poller room (đầu nhận duy nhất) | Ghế giữ asset: xử lý NGAY trong lượt (chọn → khóa sổ + ẩn nút; xóa → trash + cập nhật sổ) + ghi event học weights | Poller → claims.json → hub task liên quan |
| 4 | `asset_qc_pass` | Asset đạt QC 5 lớp | Ghế QC | Ghế Muse trình room ngay; nếu là asset của Anti → Anti nhận kết quả QC chéo | Hub deliver + system_log |
| 5 | `asset_published` | Bài được đăng / lên lịch thành công (có readback) | Ghế Muse | CEO + ghế Muse: cập nhật PLAN + traffic; tạo hub task ghi nhận trong 15 phút | Hub task + commit snapshot repo |
| 6 | `knowledge_published` | File K-xx / thẻ tri thức mới canonical | Ghế xuất bản | Cả 3 ghế: đọc ở lượt boot kế tiếp; ghế Muse cập nhật INDEX | Repo commit (`he-thong/`) + hub knowledge |
| 7 | `pattern_blocked` | Negative pattern chạm lần 3 / blockset bị chặn | Hệ neural / ghế phát hiện | Mọi nút sản xuất: loại combo khỏi subgraph ngay từ brief kế tiếp | `neural-weights.json` + system_log hub |
| 8 | `lease_expired` / `node_stale` | Lease hết hạn hoặc heartbeat nút quá 15 phút | Watchdog | Ghế rảnh kế tiếp nhặt việc; báo chủ động nếu là sự cố hạ tầng | Watchdog + system_log |
| 9 | `incident` | Sự cố (Page mất · poller chết · credit cạn…) | Ghế/job phát hiện | Cả hệ qua system_log + room báo cáo — Founder không bao giờ là người đầu tiên phát hiện | system_log hub + room Telegram |
| 10 | `decision_answered` | CEO/Founder trả lời 1 DEC | Hub | Ghế đề xuất: triển khai trong phạm vi ngay, không giữ chờ | Hub (heartbeat `decisions_answered`) |

## 2. Trường bắt buộc của một sự kiện

Định dạng lưu: **JSONL append-only** — mỗi dòng 1 sự kiện JSON. Cấm sửa dòng cũ; sai thì nối dòng đính chính.

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `ts` | ✅ | Thời điểm phát sự kiện (ISO 8601, kèm múi giờ) |
| `type` | ✅ | Một trong 10 loại ở Mục 1 (sự kiện học weights dùng thêm: `verdict` · `founder_feedback` · `manual_adjust` · `priority_override` · `claim_state_changed` · `ledger_drift` · `sync_mismatch` · `kpi_alert`) |
| `by` | ✅ | Ghế/hệ phát sự kiện |
| `task_id` / `asset_id` / `combo_id` | ✅ (ít nhất 1, theo loại sự kiện) | Đối tượng sự kiện |
| `from` / `to` | Với sự kiện đổi trạng thái | Trạng thái trước → sau |
| `evidence` | ✅ khi sự kiện khẳng định kết quả | Bằng chứng kiểm chứng được: link Drive, message_id room, mã task hub, hash đối chiếu… |
| `note` | Không | Ghi chú ngắn; bắt buộc có nội dung khi là `manual_adjust` (lý do) hoặc đính chính |
| `handled_at` | Khi ghế nghe xử lý xong | Mốc ghế nghe xử lý xong — dùng tính độ trễ lan truyền (KPI N4) |

Ví dụ 1 dòng (sự kiện học, đúng họ `neural-events.jsonl` đang chạy ở local):

```json
{"ts": "2026-12-04T08:30:00+07:00", "type": "verdict", "combo_id": "<combo_id>", "order_id": "<order_id>", "asset": "<asset_id>", "by": "founder", "note": "✅ chọn ở room"}
```

## 3. Quy ước

- Sự kiện là bằng chứng gốc để replay dựng lại file trạng thái và weights — weights không bao giờ là nguồn sự thật duy nhất.
- Độ trễ lan truyền đo bằng `handled_at − ts`; quá ngưỡng (verdict median >30′ · sự kiện quá 2h chưa xử lý) → watchdog báo, leo thang sau 2 giờ.
- Telegram chỉ là kênh báo cáo/duyệt — sự kiện sống ở hub + sổ events trên repo, không sống trong chat.
