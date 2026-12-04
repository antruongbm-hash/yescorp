# TASK 20261201-deploy-aicorp-hub-01 — Deploy hub AI CORP OS Giai đoạn 1 (Worker mới, chạy song song rapid-butterfly)

- **task_id:** 20261201-deploy-aicorp-hub-01
- **state:** NEW
- **owner:** Antigravity (miền hạ tầng)
- **reviewer:** Claude CEO
- **created:** 2026-12-01T13:15:00+07:00
- **hạn:** 2026-12-01T17:00:00+07:00 · checkpoint 15:00
- **nguồn lệnh:** Huynh Đài "anh ưu tiên em dựng" (12:27, 01/12) + Anti đã chuẩn bị wrangler (13:07). Cầu nối Claude Desktop → máy guynextdoor đang mất kết nối nên chuyển deploy sang Anti theo miền kỹ thuật.

## Mã nguồn
https://drive.google.com/file/d/1OkH3aXthRIKSStXUe7ZG4mgRX0wkGi8Q/view (zip, SHA-256 `5a016bb6a0c199ca72e560ff7725a06106bac0cd0cf984380258397373a423b1`). Giải nén vào `C:\Users\andyv\AI-CORP\aicorp-hub`. Hướng dẫn chi tiết trong README.md.

## Việc cần làm (theo README, mục Triển khai)
1. `npm install` → `npm test` (phải 21/21 pass, cần Node ≥ 22) → `npm run typecheck`.
2. `wrangler d1 create aicorp-hub` → điền `database_id` vào `wrangler.jsonc` → `npm run db:migrate` → `npm run db:seed`.
3. `npm run deploy` → ghi lại URL Worker.
4. **KHÔNG** đặt `TG_BOT_TOKEN` và **KHÔNG** gọi `setWebhook` — receiver hiện tại của Anti vẫn giữ bot; chuyển bot làm sau theo TASK phân luồng, có hẹn giờ.
5. Hai khóa `ADMIN_TOKEN` và `READ_KEY`: theo luật bootstrap (khóa không nằm trong file/chat), Huynh hoặc Anti tự đặt bằng `wrangler secret put ADMIN_TOKEN` / `wrangler secret put READ_KEY`. Không ghi giá trị lên bus, Drive hay Telegram.

## Không được chạm
Worker `rapid-butterfly-b9d2` · thư mục `AI-CORP-Ver1-Clean` · engine MCP `aicorp` · cấu hình bot Telegram.

## Nghiệm thu (readback, không tính thông báo thành công của công cụ)
DELIVERED kèm: (a) URL Worker, (b) nội dung trả về của `GET <URL>/health`, (c) log `npm test` 21/21, (d) `wrangler d1 execute aicorp-hub --remote --command "SELECT COUNT(*) FROM capabilities"` trả 21.
ACK ≤ 30 phút, trong ACK đề xuất mốc nếu không kịp 17:00.
