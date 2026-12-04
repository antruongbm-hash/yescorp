# Bàn giao lịch quét CEO (từ thread "Đặt bản tin CEO sáng và tối")

Lý do: phiên cũ giữ địa chỉ AI_CORP_HUB cũ (404). Don chọn chuyển 3 lịch sang thread mới (2/12).

Thread mới cần tạo lại 3 lịch (bind vào chính phiên mới), giờ Asia/Saigon:
1. "Bản tin CEO buổi sáng" — CRON_TZ=Asia/Saigon 52 7 * * *
2. "Báo cáo hoạt động hệ thống hằng ngày" — CRON_TZ=Asia/Saigon 52 20 * * *
3. "Kiểm tra hub mỗi giờ" — CRON_TZ=Asia/Saigon 2 7-23 * * *  (tối thiểu nền tảng là 1 giờ; không ghép nhiều lịch để lách)

Prompt: giống phiên cũ — ceo_digest trước, changes=0 thì dừng im lặng; fallback task_list_eligible + dòng mới SYSTEM-LOG.jsonl (Drive id 1HBYYgVl9nJleIAjbwWS-Pw6aMRZbJ-0q). Báo cáo tối lưu vào Drive folder 30-BAO-CAO id 1CYpmFV9x5FWwCZncSp64FE66obk97On1 tên BAO-CAO-NGAY-YYYYMMDD.md.
Trạng thái: /mnt/project-files/ceo-brief/state.json (last_log_line=7, task_ids, report_folder_id).
Hub task liên quan: 20261201-hub-daily-stats-01, 20261201-hub-ceo-digest-01, 20261201-hub-luat-tu-quyet-01 (không tạo trùng).
Việc đầu tiên khi nối được hub: xác nhận với Antigravity connector mới chạy để tắt hub cũ (aicorp-hub.kol-so9-meemochi-deploy.workers.dev).
Lịch cũ cần tắt sau khi lịch mới chạy: trig_01WHUu6FYDia3Y9GoFVKGXDW, trig_01SHxUE2uyFxixVAKWj9rwSh, trig_01HHc8Kt1xXgB8a4XPHPWDQG.

## Đã chuyển xong (2/12 06:57Z)
Thread mới "Chạy bản tin CEO trên hub mới" giữ 3 lịch: trig_01Ssc9SoAsYgHXantLreiRFX (sáng), trig_012hUstrSqohyv2VSkm2ScbF (tối), trig_01Lzj8qFkh7qWY9byVqBiqpF (mỗi giờ). whoami=claude trusted, ceo_digest chạy.
