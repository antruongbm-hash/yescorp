# aicorp-hub v0.2.0 — bàn giao deploy (01/12/2026)

## 1. Có gì mới
| Task hub | Thay đổi |
| --- | --- |
| 20261201-antigravity-sua-5-loi-lo-5e76 (L1, L2, L3, L5) | Token phụ có nhãn cho từng agent (`/api/admin/agents/<id>/tokens`), tool `whoami`, chặn token dùng chung khi client khai `X-Agent-Id` khác (ghi `IDENTITY_MISMATCH`). Head tạo task con cho task mình giữ hoặc được giao. Lỗi caps/domain trả kèm danh mục hợp lệ, thêm tool `catalog`. Lease hết khi task có decision mở → `BLOCKED` + báo khẩn (không rơi về NEW). L4 (sync LUAT-NHA lên Drive) để Antigravity làm trong task fsgb. |
| 20261201-quyen-muse-order-01 | Năng lực mới `order.content` (cấp cho muse trong migration 0002). Muse tạo được task gốc type `content.* / produce.* / order.* / visual.* / video.* / media.*` khi assignee là `antigravity`. Không cấp `coordinate` (nên Muse không mời agent, không ghi doanh thu). Đổi được bằng policy `order_type_prefixes`, `order_assignees`. |
| assignee thật | `task_create` có trường `assignee` (kiểm agent tồn tại). Task có assignee chỉ hiện trong `task_list_eligible` của đúng agent đó; agent khác claim bị `not_eligible: assigned_to:<id>`. Task cũ ghi `inputs.assignee` cũng được áp dụng; assignee không phải agent (ghi tên người) thì bỏ qua để task không kẹt. Tool `task_assign` (coordinate) để đổi người nhận. |
| 20261201-hub-ceo-digest-01 | Tool `ceo_digest(since?)` chỉ cho `claude`: hub tự nhớ con trỏ; trả số task mở theo trạng thái + dòng ngắn cho DELIVERED/BLOCKED/OVERDUE/DECISION/ESCALATED/agent im/deploy lỗi/SYSTEM-LOG mới; decision lên đầu; cắt dưới 1.500 ký tự (`more: n`). Không có gì mới → `{changes: 0}`. Tool `system_log` (chặn dòng có token). |
| 20261201-bot-bao-gap-01 | Cron 5 phút dùng chính bot sự kiện (`TG_BOT_TOKEN`), gộp 1 tin/lượt: decision mới, BLOCKED, quá hạn, agent im > 30 phút (1 lần/đợt im), deploy lỗi (`deploy_report` hoặc `/api/admin/deploy_report`), ESCALATED. Cuối tin có dòng `Chuyển CEO: ...` để dán vào chat Claude. Không gọi model AI, không đụng webhook bot Thư Ký. Muốn nhận riêng: đặt var `TG_ALERT_CHAT_ID` (mặc định vẫn là `TG_CHAT_ID`). |
| 20261201-hub-daily-stats-01 | `daily_stats(date)` của Antigravity giữ nguyên, deploy cùng đợt; thêm mục `cloudflare_usage` (request Worker, dòng D1 đọc/ghi trong ngày UTC so với free tier). |
| Luật quota (Huynh 01/12 20:24) | `agent_quota` nhận `remaining_pct`. Antigravity báo dưới 50% (hoặc đang hết quota) → mọi việc build/code (cần `engineering`, type `engineering*/build*/code*/dev*/deploy*/hub.*`, hoặc `inputs.kind='build'`) giao Antigravity hoặc chưa giao ai sẽ chỉ hiện cho Claude; Antigravity bị chặn nhận build (`quota_reserved_for_media`), việc media vẫn của Antigravity. Báo Telegram một lần khi vừa xuống dưới ngưỡng. Báo lại ≥50% hoặc `restored` → về luật thường. Migration 0003 thêm bảng `agent_quota_state` và cấp `engineering` cho claude. Chỉnh ngưỡng qua policy `build_routing`. |
| Thẻ quyết định A/B/C (Huynh 01/12 20:36) | `decision_request` bắt buộc ≥ 2 phương án, mỗi phương án 1 dòng hệ quả (`{label, consequence}` hoặc `"Nhãn — hệ quả"`), `recommended` = chữ cái. Thẻ Telegram in `A. … — …`, đánh ⭐ khuyến nghị, mỗi phương án một nút chữ cái + nút "✏️ Ý khác / sửa" (mở ô góp ý ForceReply). ❤️ = chọn phương án khuyến nghị. Thẻ hệ thống (cấp quyền, khóa DNA, duyệt T3) cũng có A/B(/C). Báo khẩn và nhắc 30 phút in đủ A/B/C. Lựa chọn ghi vào `decisions.note` + sự kiện `DECISION.choice`. |
| Duyệt ảnh | Tool `asset_review_request(asset_id, preview_url?)` gửi ảnh + 3 nút ✅ Duyệt / 🗑 Bỏ / ✏️ Sửa lại. Duyệt → asset `qc_pass`; Bỏ → `retired`; Sửa lại → ô góp ý, Founder gõ → asset `qc_fail` + task `produce.revise` giao đúng agent làm ảnh, kèm góp ý. Migration 0004 thêm bảng `tg_pending`. **Nút chỉ chạy khi webhook của bot gửi thẻ (TG_BOT_TOKEN) trỏ về `/telegram/webhook` của hub.** |
| Chi phí | Hub tự đếm request và dòng D1 (bảng `usage_daily`). Chạm 70% và 90% giới hạn free/ngày (100k request, 5M dòng đọc, 100k dòng ghi) → báo khẩn `USAGE` một lần mỗi mốc. |

Test: 44/44 pass (24 cũ + 20 mới trong `test/v2.test.ts`), typecheck sạch.

## 2. Deploy (một lệnh, trên máy anh)
Giải nén zip vào `C:\Users\andyv\AI-CORP\aicorp-hub-v0.2`, rồi trong thư mục đó:

```
powershell -ExecutionPolicy Bypass -File deploy-v0.2.ps1
```

Script tự: kiểm đăng nhập → đối chiếu ID D1 `aicorp-hub` thật với `wrangler.jsonc` (zip đang ghi `8cf096a1…`, bàn giao ghi `9b9039fc…`; script lấy ID thật theo tên) → `npm ci` + test + typecheck → sao lưu D1 vào `backup/` → chạy migration 0002 → 0004 (idempotent; 0002 đã chạy trên D1 thật lúc 20:21, chạy lại không sao) → `wrangler deploy` → kiểm `/health` = 0.2.0. Lỗi bước nào thì dừng, không deploy dở.

## 3. Sau deploy (một lần) — tách danh tính Antigravity
```
curl -X POST https://aicorp-hub.andybrandysuno.workers.dev/api/admin/agents/antigravity/tokens -H "Authorization: Bearer <ADMIN_TOKEN>" -H "content-type: application/json" -d "{\"label\":\"antigravity-ide\"}"
```
Dán token trả về vào cấu hình MCP của Antigravity (thay token của Claude đang dùng chung), thêm header `X-Agent-Id: antigravity`. Antigravity gọi `whoami` phải thấy `antigravity`. Token cũ của Claude không bị thu hồi. Làm tương tự cho Muse nếu Muse đang dùng chung.

## 4. Bật webhook cho bot sự kiện (v0.2.2, chỉ làm khi Huynh đồng ý)
Điều kiện: đã đặt secret `TG_BOT_TOKEN` (token mới sau khi đổi ở BotFather) và `TG_WEBHOOK_SECRET` (chuỗi ngẫu nhiên ≥16 ký tự, chỉ A-Z a-z 0-9 _ -). Lưu ý: bot đang không có webhook nghĩa là có app nào đó đang đọc tin bằng getUpdates (polling). Bật webhook xong thì app đó sẽ không nhận được tin nữa, nên phải tắt app đó trước.
```
curl -X GET  https://aicorp-hub.andybrandysuno.workers.dev/api/admin/tg/webhook-info   -H "Authorization: Bearer <ADMIN_TOKEN>"
curl -X POST https://aicorp-hub.andybrandysuno.workers.dev/api/admin/tg/set-webhook    -H "Authorization: Bearer <ADMIN_TOKEN>"
curl -X POST https://aicorp-hub.andybrandysuno.workers.dev/api/admin/tg/delete-webhook -H "Authorization: Bearer <ADMIN_TOKEN>"   # quay lại polling
```
`set-webhook` trỏ về `/telegram/webhook` của chính hub, đặt `secret_token` = `TG_WEBHOOK_SECRET`, `allowed_updates` = message, callback_query, message_reaction, rồi trả kết quả getWebhookInfo. Mọi chuỗi giống token đều bị che.
Sửa thêm: route admin gọi sai token trước đây trả lỗi 500, giờ trả đúng 401.

## 5. v0.2.3 — gỡ tắc dòng việc (01/12/2026, Claude build, ĐÃ deploy 22:55 VN, version a769e7fa)
Gồm toàn bộ v0.2.2 (route admin webhook) cộng:
| Tắc | Sửa |
| --- | --- |
| Task ghi "[Antigravity] …" / "[Muse] …" nhưng không gán ai → không ai thấy là việc của mình | `task_create` tự gán theo tiền tố tiêu đề (policy `assignee_aliases`; `[CEO → FORGE]` → antigravity, `tieude` → muse). Ghi rõ `assignee` luôn thắng. |
| Lease 30 phút, chỉ `task_progress` gia hạn → 12 lần mất việc/ngày, nộp xong bị từ chối | Lease 90 phút (migration 0005), `agent_heartbeat` gia hạn mọi việc đang giữ. Lease vừa hết mà chưa ai nhận lại → chủ cũ vẫn nộp được (`TASK_RECLAIMED_ON_DELIVER`). |
| Agent không biết có việc mới | `agent_heartbeat`/`task_mine` trả `assigned_new` + `next_action`; `task_list_eligible` đưa việc giao đích danh lên đầu. |
| Tạo 61 việc / xong 12, nhiều việc trùng, không có cách huỷ | Chống trùng (cùng người nhận + cùng nội dung tiêu đề → trả task cũ), trần 12 việc NEW chờ mỗi agent (`backlog_cap_per_agent`, `force=true` để ép), tool `task_cancel` (kèm `superseded_by`), `task_requeue` (BLOCKED/ESCALATED → NEW). |
| CEO không thấy dòng việc | `ceo_digest` luôn có `flow`: 24h tạo/xong/huỷ/mất lease, NEW chưa gán, mỗi agent giữ/chờ/chờ lâu nhất. Thêm LEASE_LOST, TG_ERR vào digest. |
| Nút Telegram chết dù đã có webhook | Báo rõ khi `FOUNDER_TG_USER_ID` trống; thẻ có nút luôn đi bằng `TG_BOT_TOKEN`; trả lời mọi nút (kể cả thẻ cũ); lỗi trong không trả 500; ô góp ý và kết luận ảnh xử lý đúng 1 lần; ForceReply `selective:false`; trần 5 vòng "Sửa lại" rồi chuyển thẻ quyết định; `set-webhook` luôn trỏ `HUB_PUBLIC_URL`, `drop_pending_updates` mặc định true, `max_connections` 1, kiểm định dạng secret. |
| CEO phải nhờ Founder kiểm webhook | Tool `tg_selfcheck`: secret nào có (có/không), Founder id, webhook trỏ đúng chưa, lỗi gần nhất, ô góp ý đang chờ. Không bao giờ trả giá trị secret. |

Test: 55/55 pass (44 cũ + 11 mới `test/v3.test.ts`), typecheck sạch, `wrangler deploy --dry-run` OK.
Deploy: migration `0005_flow_unblock.sql` (lease 90 phút + đổi assignee `tieude` → `muse`) rồi upload version như công thức cũ (keep_bindings secret). Var mới `HUB_PUBLIC_URL`. `FOUNDER_TG_USER_ID` cần Founder cho số id (không phải secret).
Rollback: deployment về 976f12cc-b02b-466e-a425-9f9c40994cc3 (v0.2.1). Migration 0005 vô hại khi rollback (chỉ đổi số phút lease).

## 6. v0.2.4 — bảng CSV cho Google Sheets (01/12/2026, Claude build, CHƯA deploy)

Gồm toàn bộ v0.2.3 + file mới `src/sheets.ts` và một route chỉ-đọc. Không có migration mới, không đổi bảng, không đổi tool MCP.

- `GET /api/sheet/<view>.csv?key=<READ_KEY>` (cùng key chỉ-đọc với `/api/ledger.csv`). View: `tasks`, `handoff`, `decisions`, `daily`, `agents`, `agent_daily`, `qc`, `log_summary`, `log_key`, `knowledge`, `knowledge_pending`, `taxonomy`.
- Tiêu đề cột tiếng Việt, giờ Việt Nam, đã sắp xếp; chữ dài được cắt gọn. Log thô không ra Sheet: `log_summary` gộp theo ngày × agent × loại sự kiện, `log_key` lấy 300 sự kiện quan trọng gần nhất.
- Điểm agent (tab Performance, 7 ngày): 40% đúng hạn + 40% QC đạt + 20% giữ việc ổn định (1 − số lần hết hạn giữ việc / số việc nhận). Hàm `agentScore` trong `src/sheets.ts`.
- Google Sheet đọc bằng `=IMPORTDATA(url, ",", "en_US")`; Google tự làm mới khoảng mỗi giờ.
- Test: `test/sheets.test.ts` (3 test). Toàn bộ: 58/58 pass, typecheck sạch.
- Deploy như v0.2.3 (migration 0005 nếu chưa chạy). Nếu v0.2.3 đã lên, v0.2.4 chỉ thay code.

## 7. v0.2.5 — CEO duyệt thay Founder + sửa tra tri thức (01/12/2026, Claude build, CHƯA deploy)

Gồm toàn bộ v0.2.4 (route CSV cho Sheets) cộng:
| Vấn đề | Sửa |
| --- | --- |
| Agent hỏi gì cũng lên Telegram Founder | `decision_request` có `category`. Chỉ `secret`, `money`, `webhook`, `delete`, `first_publish`, `rule` mới gửi Founder. Còn lại về CEO (`ceo_decider` = claude), không gửi Telegram. Tool mới `decision_list`, `decision_resolve` (chốt theo chữ cái, hoặc `escalate=true` để đẩy lên Founder). CEO không chốt được quyết định thuộc Founder, kể cả quyết định cũ. |
| `knowledge_search` trả 0 âm thầm (status sai chữ, mặc định chỉ canonical trong khi gần hết thẻ là nháp) | Nhận `all`, `pending` (= draft), danh sách cách dấu phẩy. Sai chữ thì báo lỗi `bad_input`. Lọc thêm theo `id`, `submitted_by` (`me`). Kết quả rỗng thì có `hint` cho biết còn bao nhiêu thẻ nháp. |
| Luật nhà mới không tới được agent (thẻ luật nằm nháp, context_packet lọc theo domain) | Policy `house_rules` trả trong `whoami` và `context_packet`. Thẻ canonical có `tags.luat_nha` luôn được kèm trong `context_packet`, bất kể domain. |
| Agent làm xong nhưng báo riêng Founder, CEO không thấy | `ceo_digest.flow` ghi "Xh chưa lên hub" cho agent có việc mà lâu không ghi gì lên hub. |

Test: 65/65 pass (58 cũ + 7 mới `test/v5.test.ts`; test cũ cần Telegram nay ghi rõ `category`), typecheck sạch, dry-run OK.
Không có migration mới. Deploy chỉ thay code. Rollback: a769e7fa (v0.2.3).
Chưa làm: LIKE của SQLite không bỏ qua hoa/thường với chữ có dấu.

## §11 · v0.2.9 — tự phục hồi (CEO, 02/12/2026)
Mới: src/selfheal.ts + test/v9.test.ts (78/78 test).
1. Failover: việc giao đích danh chờ người được giao tối đa `failover_after_min` (120). Quá 2 giờ mà người đó im (không heartbeat) hoặc đang hết quota → agent khác đủ năng lực thấy và nhận được. CEO + Founder luôn coi là "đang giữ".
2. Việc mồ côi (NEW, không assignee, quá `orphan_after_min`=60) → cron tự gán agent hợp nhất (TASK_AUTO_ROUTED); không ai đủ năng lực → `orphan_owner`=claude.
3. Agent im quá `silent_escalate_min`=120 mà còn việc chờ → Telegram báo khẩn 1 lần/đợt im, kèm cách khởi động lại (`restart_hints`). CEO không bị báo (chạy theo lịch).
4. Founder bấm Duyệt ảnh → nếu mọi ảnh của việc đã có kết luận: đóng qc.review + việc + việc nguồn của việc sửa.
5. Kho fanpage: policy `pages` = [{kol_id, name, posts_per_day, min_days, projects?}]. 06:00 và 13:00: ảnh qc_pass chưa đăng < nhu cầu → PAGE_STOCK_LOW; `page_auto_order`=true thì tự tạo order.content cho Muse. daily_stats có `page_stock`.
Không cần migration (chỉ thêm khoá policy, có mặc định).

## §12 · v0.2.10 — link file thành phẩm (Claude, 02/12/2026, CHƯA deploy)
Don báo Sheet thiếu link file. Mới: src/links.ts, sửa sheets.ts + tools.ts, test thêm trong test/sheets.test.ts (80/80, typecheck sạch).
1. Sheet Task: cột K đổi từ "Bằng chứng mới nhất" (chữ) sang "Link thành phẩm" (URL bấm được). Thêm cuối: "Ghi chú link" (THIẾU LINK / Chỉ có đường dẫn máy local / N file / Không có file) và "Link khác". Không đổi vị trí cột cũ, công thức Tổng quan giữ nguyên.
2. Sheet Bàn giao và QC: thêm cột "Link thành phẩm" ở cuối.
3. Link lấy tự động từ: asset_register có task_id (assets.uri) + task_evidence.ref (URL, drive:<id>, id Drive trần, AST-xxxxxxxx tra assets.uri). Bỏ qua đường dẫn máy local, UUID, mã KN-/task. Dữ liệu cũ tự có link, không cần điền tay.
4. Cổng nộp: task_deliver việc produce./order./design./content. phải có ≥1 link xem được (hoặc asset của task đã đăng ký kèm uri). Thiếu → lỗi missing_file_link kèm mẫu. Policy deliver_link_types (mảng tiền tố) ghi đè; inputs.require_link=true/false ghi đè từng việc.
5. asset_register trả `link`; cảnh báo nếu uri không mở được, nhắc nếu thiếu task_id.
Không migration. Deploy chỉ thay code. Rollback: version v0.2.9 đang live.
