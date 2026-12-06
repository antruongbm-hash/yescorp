# Neural — Kiến trúc neuron của hệ con Muse

> Tóm tắt từ Mục 2 của `../thiet-ke/THIET-KE-HE-CON-MUSE-GITHUB-V1-2026-12-04.md`.
> Kế thừa thiết kế mạng neuron workflow media V1 (03/12/2026) + GĐ1 neural đang chạy thật ở local; mở rộng từ "chọn tổ hợp ảnh" lên điều tiết toàn bộ việc của khối Muse.
> Yêu cầu gốc của Founder: hệ phải đạt 3 tính chất — **(1) Nhớ việc · (2) Phân việc hợp lý · (3) Các ghế thông báo cho nhau**.

## 1. Ánh xạ khái niệm

| Khái niệm neuron | Trong hệ Muse |
|---|---|
| Node nguyên tử | Một lựa chọn/việc rời rạc có ID: `task:<mã>` · `asset:<mã>` · `combo:<char\|style\|pose\|emotion\|blockset\|outfit>` · `page:<id>` · `lane:cloud-muse / lane:snapgen / lane:builtin-anti` |
| Node xử lý (nút) | Ghế/lane giữ việc: ghế Muse (sản xuất + QC) · Anti (built-in + FORGE) · CEO (duyệt thay/điều phối) · Founder (verdict lớp 3) · job tự động (poller, watchdog, trạm) |
| Cạnh / synapse | Kênh truyền sự kiện giữa 2 nút: hub task · claims.json · system_log hub · commit/PR repo · tin room Telegram (chỉ báo cáo/duyệt) |
| Trọng số synapse | Mức tin cậy + ưu tiên đã HỌC của kênh/cặp nút cho từng loại việc (tỉ lệ xong đúng hạn, tỉ lệ QC khớp verdict…) |
| Gate (cổng kích hoạt) | Điều kiện cứng chặn kích hoạt: cổng 4 ref · cổng input 3 link Drive · cổng phân loại theo đích (xem `../tri-thuc/PHAN-LOAI-VA-CONG-LUA-CHON.md`) · cổng Đoan Môn/DON · 6 loại việc đặc biệt · pattern `blocked` · trần retry 5 |
| Tín hiệu học | Verdict Founder ✅/🗑 · điểm QC · trạng thái task/claim đổi · trượt hạn · metrics bài đăng |

## 2. Tính chất 1 — Nhớ việc

- Việc không bao giờ chỉ sống trong chat/trí nhớ phiên. 3 lớp bộ nhớ: **repo = bền chính** · hub + Sheet = điều phối sống · local = cache.
- Mỗi task/asset có 1 file trạng thái riêng (`state/tasks/<id>.json`, `state/assets/<id>.json` ở GĐ2): ghi trạng thái + `state_at` NGAY khi chuyển trạng thái, TRƯỚC bước tiếp theo (ghi trước — làm sau). Đã có uuid mở → từ chối submit trùng.
- Sổ sự kiện append-only (`events.jsonl`): mỗi chuyển trạng thái = 1 dòng; cấm sửa dòng cũ, sai thì nối dòng đính chính. Weights chỉ là bản tính lại từ events.
- Lease/heartbeat: nút giữ việc có `{holder, claimed_at, lease_until, heartbeat_at}`; lease hết hạn + heartbeat quá 15′ → việc quay về hàng đợi, watchdog phát `lease_expired`.
- Cổng đối chiếu cuối đợt: claim CLAIMED chưa xác nhận + task lệch hub + ledger quá hạn chưa ghi nguyên nhân → việc CHƯA xong.

## 3. Tính chất 2 — Phân việc hợp lý

- Điểm ưu tiên: `P(task) = w_loại-việc × hệ số hạn chót (≤24h ×1.30 · ≤72h ×1.15) × hệ số cổng (chặn Page/kho khác ×1.20) + bonus UCB (chỉ chọn combo ảnh, c=0.35) − penalty pattern (−0.20 lần 1 · −0.40 lần 2 · blocked lần 3)`.
- Mọi trọng số nằm trong MỘT file `neural-weights.json` (schema: `neural-weights.schema.json`); thay đổi trọng số phải truy được về sự kiện trong sổ events; sửa tay bắt buộc kèm sự kiện `manual_adjust` + lý do.
- Chọn combo ảnh: khai thác 80% / khám phá 20% mỗi lô; EMA α combo 0.25 / cạnh 0.12 / nguyên tử 0.06; hard-fail trừ ngay 0.40 không qua EMA; decay 0.98/ngày cho node quá 14 ngày không chạy.
- Điều tiết tải: ghế Muse tối đa 2 task hub claim cùng lúc + 1 lô/lane; vượt trần → QUEUED xếp theo P(task); nhảy hàng đợi phải ghi `priority_override` + lý do. Uy tín nút (`trust`) cập nhật EMA α=0.15. **Lỗi hạ tầng (INFRA) không tính là lỗi nút** — backoff riêng, không trừ trust, không tính trần QC.
- Học từ verdict: ✅ `r_verdict=+1.0` · 🗑 `r_verdict=−1.0` · reward `r = (0.45·r_verdict + 0.35·r_qc)/0.80` (r_metric đang TẮT) → EMA vào combo/cạnh/nguyên tử. Góp ý reply → sự kiện `founder_feedback` + sửa prompt đúng lớp lỗi. Hard-fail (sai ký tên · sai lane · lỗi giải phẫu · trôi mặt) → trừ 0.40 ngay + cộng dồn negative pattern.

## 4. Tính chất 3 — Các ghế thông báo cho nhau

- Mọi đổi trạng thái PHÁT SỰ KIỆN vào kho chung/hub; ghế nào nghe sự kiện nào là cấu hình đứng (bảng 10 sự kiện: `events-format.md`).
- FLOW CLAIM là synapse đầu vào duy nhất của verdict Founder: room → poller 2 phút (đầu nhận duy nhất) → claims.json (khử trùng tại nguồn) → 1 claim = 1 chủ → DONE / RELEASED+lý do / BLOCKED+nguyên nhân ngay trong lượt → cổng đối chiếu cuối đợt → watchdog 15′ là lưới an toàn cuối.
- Độ trễ lan truyền là số đo được (KPI N4): sự kiện quá ngưỡng chưa xử lý = watchdog báo, tối đa 3 lần/mục/ngày, leo thang sau 2 giờ.

## 5. Trạng thái GĐ1

- Thư mục này ở GĐ1 chỉ chứa: bản tóm tắt kiến trúc (file này) · **schema** trọng số (`neural-weights.schema.json` — cấu trúc trường, KHÔNG chứa dữ liệu thật) · định dạng sự kiện (`events-format.md`).
- Weights thật + events thật lên repo ở **GĐ2**, kèm sự kiện đính chính nợ pattern đã biết (theo Mục 6.2 của thiết kế) trước commit đầu tiên.
