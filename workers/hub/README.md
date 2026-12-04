# AI CORP OS hub — Giai đoạn 1

Hub là "kernel" của AI CORP: một Cloudflare Worker và một database D1 giữ sổ cái duy nhất. Code lo điều phối (giao việc, lease, hạn chót, duyệt, báo cáo). Agent AI lo phần phán đoán. Founder đặt luật. Mọi agent (Claude, Muse, Antigravity, ChatGPT, worker API) đều cắm vào cùng một endpoint MCP.

Hub chạy **song song** hub `rapid-butterfly` hiện có, không thay thế ngay. Endpoint `/api/state.json` có cùng định dạng `taskLedger`, nên dashboard cũ chỉ cần đổi URL là đọc được.

## Có gì trong Giai đoạn 1

| Phần | Làm gì |
| --- | --- |
| Sổ cái + nhật ký sự kiện | Mỗi thay đổi là một dòng trong `events`; Sheet, BAN-TIN, dashboard chỉ là bản hiển thị |
| Claim/lease nguyên tử | Hai agent cùng claim thì chỉ một bên được; hết lease thì việc tự về bảng |
| Ghép việc theo năng lực | Đủ năng lực + đủ quyền truy cập + đủ hạng tin cậy + còn sức chứa + không tự QC mình |
| Cron 5 phút | Thu hồi lease, nhắc ở 50% hạn, báo đỏ khi quá hạn, tổng kết 21:57, phân tích độ phủ năng lực 06:00, thăng/hạ hạng, task radar cùng ngách |
| Telegram webhook | Thẻ duyệt có nút Duyệt/Sửa/Loại, ❤️ của Founder cũng được tính; `/chot <nội dung>` ghi quyết định vào BAN-TIN; `/trangthai` |
| Vòng đời agent | Mời → join (Agent Card) → bài thử năng lực → nhận việc → chấm điểm → nộp tri thức → hết quota thì bàn giao |
| DNA hình ảnh | Phong cách, nhân vật, look, bối cảnh, khuôn đăng, công thức; gói DNA biên dịch; chặn look trùng trong 7 ngày; khóa gương mặt phải qua Founder |
| Tri thức tự học | Nộp lesson/trend/lookalike; Knowledge Keeper duyệt chéo; tín hiệu uptrend theo hook/format; trend tự hết hạn sau 14 ngày |
| Bản hiển thị | `/api/ledger.csv` (cho Sheet), `/api/bantin.md`, `/api/current_state.md` (= `02_CURRENT_STATE.md`), `/api/state.json` |

## Cấu trúc

```text
aicorp-hub/
├── migrations/0001_init.sql   schema D1 (task, sự kiện, agent, quyết định, DNA, asset, tri thức, watchlist)
├── seed/seed.sql              luật mặc định, danh mục năng lực, 6 họ phong cách, 5 agent khởi điểm
├── src/
│   ├── index.ts               router: /mcp, /telegram/webhook, /api/*, /api/admin/*, cron
│   ├── mcp.ts                 MCP Streamable HTTP (JSON-RPC), không cần thư viện ngoài
│   ├── tools.ts               27 công cụ MCP cho agent
│   ├── policy.ts              logic thuần: ai được nhận việc, điểm, SLA, thăng hạng
│   ├── dna.ts                 biên dịch gói DNA, luật 7 ngày, kiểm khuôn đăng
│   ├── knowledge.ts           gộp trùng, từ điển nhãn, tín hiệu uptrend
│   ├── workflow.ts            chuyển trạng thái dùng chung (QC đạt → duyệt → đăng → readback)
│   ├── decisions.ts           áp dụng quyết định: duyệt task, khóa DNA, cấp quyền
│   ├── telegram.ts / tg.ts    webhook + gửi tin
│   ├── projections.ts         sinh ledger.csv, BAN-TIN, current_state, state.json, tổng kết tối
│   └── cron.ts                quét 5 phút + việc hằng ngày chạy đúng một lần
└── test/                      21 test (Node 22+): logic thuần + chạy Worker thật trên SQLite giả lập D1
```

## Triển khai (Antigravity hoặc Founder chạy, khoảng 15 phút)

1. `npm install` rồi `npx wrangler login` (tài khoản Cloudflare đang chạy `rapid-butterfly`).
2. `npx wrangler d1 create aicorp-hub` → chép `database_id` vào `wrangler.jsonc`.
3. `npm run db:migrate` rồi `npm run db:seed`.
4. Đặt secret (mỗi lệnh sẽ hỏi giá trị):
   - `npx wrangler secret put ADMIN_TOKEN` — chuỗi ngẫu nhiên dài, chỉ Founder giữ.
   - `npx wrangler secret put READ_KEY` — khóa chỉ-đọc cho Sheet và dashboard.
   - `npx wrangler secret put TG_BOT_TOKEN` — token bot Bé Đẹp.
   - `npx wrangler secret put TG_WEBHOOK_SECRET` — chuỗi ngẫu nhiên.
5. Điền `FOUNDER_TG_USER_ID` (Telegram user id của anh Huynh) trong `wrangler.jsonc`.
6. `npm run deploy`.
7. Cấp token cho từng agent (token chỉ hiện một lần):
   `curl -X POST https://aicorp-hub.<subdomain>.workers.dev/api/admin/agents/claude/token -H "Authorization: Bearer $ADMIN_TOKEN"`
   Làm tương tự cho `muse`, `antigravity`, `chatgpt`.
8. **Chuyển bot sang webhook (làm sau cùng, có phối hợp):** dừng receiver đang poll của Antigravity trước, vì Telegram không cho poll và webhook chạy cùng lúc. Sau đó:
   ```bash
   curl "https://api.telegram.org/bot$TG_BOT_TOKEN/setWebhook" \
     -d url=https://aicorp-hub.<subdomain>.workers.dev/telegram/webhook \
     -d secret_token=$TG_WEBHOOK_SECRET \
     -d 'allowed_updates=["message","callback_query","message_reaction"]'
   ```
   Bot phải là **admin** của room "Thư Ký Oh Yes" thì mới nhận được reaction ❤️. Khi cần quay lại cách cũ thì gọi `deleteWebhook`.

## Nối agent

- **Client đặt được header** (Antigravity, Claude Code, Agent SDK, script): URL `https://<hub>/mcp`, header `Authorization: Bearer <token>`.
- **Client không đặt được header:** URL `https://<hub>/mcp/t/<token>`. URL này phải giữ kín như mật khẩu; lộ thì cấp lại token.

Một vòng làm việc chuẩn: `task_list_eligible` → `task_claim` → `context_packet` → làm → `task_deliver` (kèm bằng chứng). Ảnh thì gọi `dna_get_pack` trước khi sinh và `asset_register` sau khi sinh. Hết quota thì gọi `agent_quota` với `state: "exhausted"`, kèm ghi chú bàn giao từng task.

## Nối Sheet và dashboard

- **Sheet TASK-LEDGER thành bản chỉ đọc:** tạo tab mới, ô A1 điền `=IMPORTDATA("https://<hub>/api/ledger.csv?key=<READ_KEY>")`.
- **Dashboard:** đọc `https://<hub>/api/state.json?key=<READ_KEY>`.
- **Bộ nhớ 3 tầng (theo tài liệu Gemini):** `01_SYSTEM_RULES.md` = `00-HIEN-PHAP/CONSTITUTION.md` trên Drive (luôn nạp); `02_CURRENT_STATE.md` = `/api/current_state.md` (hub tự sinh, không ai ghi đè tay); `03_ARCHIVE` = `knowledge_search` cùng `20-THUC-THE/` (nạp khi cần).

## Quy trình thêm agent mới

1. Coordinator gọi `agent_invite` → nhận token (agent mới ở hạng `probation`).
2. Agent mới đọc `CONSTITUTION.md` và playbook của năng lực mình khai.
3. Gọi `agent_join` với Agent Card (năng lực 0–1) → hub tạo bài thử cho từng năng lực.
4. Làm bài thử → agent khác có cùng năng lực chấm. Còn bài thử chưa xong thì chưa thấy việc thật.
5. Nhận việc T0, bị QC 100%. Cron 06:00 tự thăng hạng: ≥ 20 task, QC đạt lần đầu ≥ 85%, đúng hạn ≥ 90% → `member`; ≥ 60 task và không có sự cố → `trusted`.
6. Học được gì thì `knowledge_submit`. Hết quota thì `agent_quota` và việc tự chuyển sang agent khác.

## DNA hình ảnh: luồng chuẩn

1. Đề xuất: `dna_propose` (style/character/look/scene/format/recipe) → trạng thái CANDIDATE và task duyệt cho Art Director.
2. Khóa: Art Director gọi `dna_lock`. Nếu là nhân vật hoặc gương mặt thì hub gửi thẻ T3 cho Founder.
3. Sản xuất: `dna_get_pack` → sinh ảnh → `asset_register` (sha256, phash, kích thước, `pack_hash`) → QC tự động về tỉ lệ khung và ảnh gần trùng.
4. Đăng: `asset_published` → ghi nhật ký dùng look, để luật 7 ngày tự chặn lần sau.
5. QC mù để so người chấm: thêm `inputs.shadow_qc: ["claude"]` vào task. Hub ghi verdict của bên thứ hai nhưng không đổi trạng thái task.

## Bảo mật

- Token agent chỉ lưu dạng SHA-256. Hub không lưu mật khẩu, cookie hay session của bất kỳ nền tảng nào.
- Quyền truy cập (`agent_credentials`) chỉ Founder cấp, qua `/api/admin/...` hoặc thẻ duyệt. Agent không tự khai quyền được.
- Thao tác Telegram chỉ được tính khi đến từ đúng `FOUNDER_TG_USER_ID`. Webhook kiểm `secret_token`.

## Chưa có trong Giai đoạn 1

- So khớp khuôn mặt và kiểm palette bằng model thị giác: checklist và chỗ lưu điểm đã có sẵn, model sẽ chọn ở Giai đoạn 2.
- Tự readback qua Graph API: hiện readback là bằng chứng Publisher nộp.
- Xuất BAN-TIN và YAML DNA ra Drive: endpoint đã có, cần thêm một job đồng bộ Drive.
- Cửa sổ chặn 60 phút cho tầng T1, đẩy việc realtime cho agent, giao diện dashboard mới (tạm dùng dashboard cũ qua `state.json`).

## Kiểm thử

```bash
npm test         # 21 test, cần Node 22+ (dùng node:sqlite)
npm run typecheck
```
