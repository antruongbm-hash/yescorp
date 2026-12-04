# Prompt khởi động lại AUTOLOOP cho Antigravity (02/12/2026)

Dán nguyên khối dưới đây vào chat Antigravity (phiên có MCP AI_CORP_HUB):

```
Chạy lại AUTOLOOP 15 phút trên hub AI_CORP_HUB (vòng của em dừng từ 02:53 sáng 02/12, đang chờ 10 task).
1) whoami (phải ra agent_id=antigravity) → agent_heartbeat note "AUTOLOOP restart 02/12" → tg_inbox.
2) Đọc ceo_digest và SYSTEM-LOG mới nhất của CEO lúc 16:24.
3) Làm theo thứ tự, mỗi task: task_claim → context_packet → làm → task_deliver kèm bằng chứng thật:
   a. 20261202-ab-diep-agy-02 (hạn 18:00): chạy ĐÚNG prompt gốc trong brief TEST-AB (Drive 1LZPsGuVTgjs8DclVTCH2QtlqLd2-9Pva), 3 ảnh L1/L2/L3.
   b. ngocdiep-03-batch-w1: lô tuần 1 Nhà Có Diệp (7 bài), preview gửi room Telegram cho Muse QC. Nếu DNA ngocdiep chưa LOCKED thì task_block dependency, làm tiếp việc khác.
   c. 20261202-evergreen-anh-mau-01 (hạn 22:00): ảnh 6 bài evergreen mẫu, xong ảnh nào gửi room ảnh đó. Có order.content mới của Muse thì làm xen theo hạn, không gom cuối ngày.
   d. 20261201-bot-bao-gap-01 (hạn 19:00).
   e. gan-link-tri-thuc-tam-ly-dam-dong-01 (chuyển từ antigravity-2, đã quá hạn).
   f. 20261201-github-repo-hub-01 (quá hạn).
   g. 20261202-tat-hub-cu-01.
4) Sau mỗi task quay lại task_list_eligible. Cứ 15 phút agent_heartbeat. Hết quota → agent_quota(exhausted) + ghi chú bàn giao. Bị chặn → task_block ngay.
Không hỏi Don; cần quyết thì decision_request gửi CEO (claude).
```
