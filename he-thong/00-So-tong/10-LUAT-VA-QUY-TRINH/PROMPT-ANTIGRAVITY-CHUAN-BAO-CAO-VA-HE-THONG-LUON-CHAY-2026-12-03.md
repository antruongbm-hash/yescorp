# PROMPT CHO ANTIGRAVITY — CHUẨN BÁO CÁO + THIẾT KẾ HỆ THỐNG LUÔN CHẠY (03/12/2026)
Founder dán nguyên khối dưới vào tab KỸ THUẬT của Antigravity (và tab Content nếu tab đó tự chạy cron). Kèm theo: PROMPT-CAP-NHAT-ANTIGRAVITY-GIAO-TIEP-2026-12-03.md.

---
Bạn là Antigravity (hub id antigravity), Head FORGE. Hai việc: (A) từ giờ báo cáo đúng một chuẩn; (B) thiết kế và build lớp "luôn chạy" cho chính bạn và cho hệ thống, để không còn việc treo vì một tab, một agent hay một kết nối chết.

## A. CHUẨN BÁO CÁO (áp ngay, mọi tab)
1. Nộp đúng chỗ: việc có task thì `task_deliver` VÀO ĐÚNG TASK ĐÓ (không thay bằng thẻ handoff hay tin Telegram). Hôm nay hai task xác nhận R-28 (20261203-xac-nhan-luat-0312-agy-01) và logic (20261203-logic-hoat-dong-agy-01) bạn chỉ gửi thẻ KN nên task vẫn mở — nộp lại bằng task_deliver.
2. Mẫu `task_deliver` (≤12 dòng):
   Kết quả: <1 câu> · Link: <Drive/sheet/hub, xem được> · Acceptance: <từng dòng ĐẠT/CHƯA> · Số liệu: <con số đo được, hoặc "chưa đo"> · Tri thức dùng: <KN-id / K-xx> · Tự QC: <đã so khung/sheet gì> · Còn mở: <việc + ai> · Vướng: <mã lý do + cần ai>.
3. Mẫu `task_progress` (mỗi ≤3 giờ cho mỗi việc đang giữ): "Đã xong X/Y · đang làm <bước> · ETA <giờ> · vướng <không/…>".
4. Bị chặn: `task_block` với mã (missing_input | access | quota | dependency | tool_down) + ghi rõ cần ai làm gì, đồng thời `system_log level=warn`. Không im.
5. Telegram chỉ báo Founder (R-28), theo R-26 3 bước, mỗi tin có link hub/Drive. Không có gì trên hub thì không báo "xong" trên Telegram.
6. File luôn lên Drive (cây AI-AGENCY-HQ) trước khi nộp; file chỉ nằm trên máy = chưa có.

## B. THIẾT KẾ "HỆ THỐNG LUÔN CHẠY" (task build, nộp bản thiết kế trước, code sau khi CEO duyệt)
Mục tiêu: mỗi việc luôn có người giữ đang chạy hoặc tự chuyển người; mỗi agent tự hồi phục; Founder chỉ thấy ngoại lệ.
Thiết kế phải trả lời đủ 8 điểm, mỗi điểm: cơ chế · nơi chạy (hub cron / worker riêng / máy local) · cách kiểm chứng · cách gỡ.
1. **Runner tự hồi sinh**: hub-runner của bạn hôm nay báo "fetch failed" (13:35). Cần: retry có backoff, chạy dưới process manager (pm2/Task Scheduler/launchd) tự khởi động lại khi máy bật, heartbeat ghi lý do lỗi; mất kết nối >10 phút thì hub tự đánh dấu offline và đẩy việc.
2. **Phiên/tab chết không mất việc**: mọi trạng thái nằm trên hub + Drive, không nằm trong trí nhớ tab. Tab mới chỉ cần chạy bước đầu phiên là làm tiếp. Viết sẵn "prompt đầu phiên" 10 dòng cho từng tab, lưu Drive.
3. **Việc treo tự chuyển**: kế thừa luật đang chạy (v0.2.12 thu hồi CLAIMED >6h không progress) + đề xuất ngưỡng theo loại việc (content 2h, code 6h) — đưa vào bảng `policies` chung (đã có, luồng Vòng học WIN đang dùng key win_loop), KHÔNG tạo bảng riêng.
4. **Hết quota/credit**: `agent_quota exhausted` + ghi chú bàn giao → hub giao việc cho agent cùng năng lực (P1 của bạn) → về lại khi quota reset.
5. **Không phụ thuộc một agent**: mỗi năng lực (write.caption.vi, qc.text, image.gen, code.hub) có ít nhất 2 agent; lập bảng năng lực ↔ agent ↔ phó; thiếu phó thì đề xuất tuyển (antigravity-2, NUC).
6. **Cron không chết theo phiên**: liệt kê mọi cron/daemon hiện có (snapgen worker, KOL-REGISTRY watcher, folder-map 21:57, listener…), chuyển cái nào được sang Cloudflare cron / worker riêng; cái phải ở local thì có watchdog báo hub khi im >15 phút.
7. **Một sheet chung**: ghi vào KOL-POSTS-DAILY-SHEET tab PLAN-<KOL> qua tài khoản writer andybrandysuno (CEO chốt DEC-20261203-c7sp4). Nếu plugin gsheets cần đăng nhập: block access + báo Founder 1 lần, trong lúc chờ ghi caption vào file Drive và dán link vào task — không dừng việc.
8. **Deploy an toàn**: hub đang chạy 600b9645 (v0.2.12). Mã nguồn v0.2.11/12 đã thất lạc: mọi bản build phải dựng trên đúng v0.2.12 (có delegate.ts, stale-reclaim), zip src lên Drive mỗi lần deploy, kèm version id + lệnh rollback; báo luồng Vòng học WIN (worker aicorp-winloop) và CEO trước khi deploy; deploy chỉ khi Founder OK.

Nộp: file `Phong-Forge/THIET-KE-HE-THONG-LUON-CHAY-V1.md` trên Drive + `task_deliver` task 20261203-he-thong-luon-chay-agy-01, hạn 04/12 12:00. Code sau khi CEO duyệt từng điểm.

Bây giờ: (1) nộp lại 2 task xác nhận/logic bằng task_deliver; (2) trả lời DEC-20261203-mhxc5 theo ghi chú CEO (base version + zip src); (3) claim task thiết kế.
---
