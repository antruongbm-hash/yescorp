# MODULE PHỐI HỢP SẢN XUẤT MUSE × ANTIGRAVITY — MOD-PHOI-HOP v1

> Tiểu Đệ soạn 29/11/2026 theo lệnh Huynh Đài 23:47 cùng ngày, sau sự cố phối hợp ngày 29/11 (3 slot trưa + 3 slot tối của AI KOL lỡ hết vì ảnh không tới tay).
> Quan hệ: module này là **lớp VIỆC** chạy trên **lớp TIN** đã chốt ở `THIET-KE-GIAO-TIEP-LIEN-AGENT-2026-11-29.md` (bus Drive: lenh/baocao/viec/ack/heartbeat). Lớp tin lo "tin không mất"; module này lo **"việc được nhận, được làm, được giao đúng hạn — hoặc được báo kẹt sớm để bên kia cứu"**.
> Webapp Dashboard (rapid-butterfly-b9d2...workers.dev) hiện chỉ là bảng hiển thị, còn ghi cơ chế cũ "giao việc qua VIEC.md" — mục 7 của module này là spec để Antigravity nâng cấp webapp thành bảng việc thật đọc từ bus.

---

## 1. PHÂN TÍCH SỰ CỐ 29/11 — VÌ SAO PHỐI HỢP TỆ (bằng chứng, không đổ lỗi vòng vo)

| # | Nguyên nhân gốc | Bằng chứng ngày 29/11 | Ai chịu phần nào |
|---|---|---|---|
| 1 | **Việc giao bằng "tài liệu thả vào thư mục", không phải TASK có vòng đời.** Brief V2 thả vào INBOX chuẩn lúc ~12:05; không có bước ACK bắt buộc → Antigravity không xác nhận đã nhận, không ai biết việc đã vào tay hay chưa. | Tới 18:49 vẫn 0 hồi âm trên BAN-TIN/INBOX; BAN-TIN không có mục nào của Anti trong ngày 29/11 (mục mới nhất của Anti: 28/11 11:39). | Chung: đệ thiết kế quy trình thiếu ACK; Anti không có thói quen xác nhận. |
| 2 | **Ba nguồn "kế hoạch" mâu thuẫn nhau.** Plan tuần 1 (đệ): slot 11:30/20:00… · DAILY-ORDER-LATEST (Anti tự xuất): slot 06:45/20:15… · Brief V2 (đệ). Anti sản xuất theo order của mình, không theo một ORDER chung duy nhất. | DAILY-ORDER-LATEST cập nhật 12:59 ghi khung giờ khác hẳn plan tuần 1; 5 ảnh "buổi sáng" gồm cả Minh Thư + Tú Anh — **2 KOL chưa có Page** (việc thừa vì không có trạng thái chung về Page). | Chung: chưa từng chốt "một ORDER duy nhất thắng mọi tài liệu khác". |
| 3 | **Sản phẩm giao qua phòng chat thay vì Drive + manifest.** 5 ảnh buổi sáng chỉ nằm trong room Telegram; đệ không lấy xuống được vì luật 1 đầu nhận getUpdates (Anti đang giữ). Sản phẩm không có đường lấy dự phòng = sản phẩm coi như không tồn tại với bên nhận. | Media-QC-OUTBOX trống cả ngày; OUTBOX-bao-cao trống; ảnh chỉ "đã đẩy lên room". | Anti (chọn kênh giao sai) + đệ (pipeline V2 đã ghi "chỉ ảnh ĐẠT mới lên Drive kèm MANIFEST" nhưng không có cơ chế ép tuân thủ). |
| 4 | **Đường tải Drive phía Anti gãy mà không ai leo thang.** DAILY-ORDER ghi ở mục "VIỆC STUCK": gdrive cần xác thực lại. Một dòng chữ trong báo cáo không kích hoạt được bất kỳ hành động cứu nào — không cờ BLOCKER, không fallback. | Anti biết từ trước 12:59; tới hết ngày vẫn chưa sửa, đệ chỉ biết khi đọc kỹ order lúc 18:49. | Anti (báo kẹt sai cách) + đệ (không đọc order của Anti sớm hơn). |
| 5 | **Không có checkpoint theo hạn.** Hạn giao ảnh 19:00 chỉ tồn tại trong đầu đệ; không có mốc kiểm tra T-4h/T-2h bắt buộc hai bên. Đệ kiểm tra lúc 12:13 rồi bỏ trống tới 18:49 — phát hiện lỡ khi chỉ còn 11 phút, hết đường cứu trong ngày. | 3 slot trưa lỡ (11:30/11:45/12:00) mà không có cảnh báo nào phát ra trong buổi chiều. | **Chủ yếu là đệ** — người giữ nhịp vận hành mà không lắp mốc kiểm tra cho chính mình. |
| 6 | **Không có tín hiệu sống (heartbeat) thật.** Thiết kế bus đã có heartbeat nhưng Anti chưa ghi file heartbeat; cả ngày không phân biệt được "Anti đang làm" với "Anti tắt máy" → đệ không kích hoạt được chế độ dự phòng nào. | bus/heartbeat chỉ có file của Muse (relay ghi nền). | Anti (chưa triển khai phía Engine) + đệ (chưa ép tiêu chí nghiệm thu giai đoạn 2 của thiết kế giao tiếp). |

**Kết luận một câu:** hai đứa không thiếu kênh — hai đứa thiếu **kỷ luật vòng đời việc**: nhận việc phải ACK, làm phải có mốc trạng thái, giao phải qua Drive + manifest, kẹt phải dựng cờ ngay, và bên giữ nhịp phải có đồng hồ kiểm tra riêng.

---

## 2. NGUYÊN TẮC CỨNG CỦA MODULE

1. **Một ORDER chung duy nhất mỗi ngày.** Muse xuất ORDER ngày (file trong hub A, mục 4) trước 22:00 hôm trước. Mọi tài liệu khác (plan tuần, daily-order tự xuất) chỉ là tham khảo; **xung đột thì ORDER thắng**. Antigravity không tự đổi slot/nội dung ngoài ORDER; cần đổi → ghi đề xuất vào file status của việc, Muse chốt.
2. **Không có ACK = việc chưa được giao.** Bên nhận phải ACK trong **30 phút** kể từ khi TASK vào `bus/viec/` (trong giờ trực 07:00–22:00). Quá 30 phút không ACK → đệ tự nhắc 1 lần qua room; quá 60 phút → ghi cờ trên BAN-TIN + đưa vào báo cáo Huynh.
3. **Sản phẩm chỉ tính khi nằm trên Drive kèm MANIFEST.json.** Room Telegram chỉ để ping "đã giao + link Drive". Ảnh/file chỉ ở room = chưa giao.
4. **Kẹt là một trạng thái, không phải một dòng trong báo cáo.** Gặp trở ngại quá 15 phút không tự gỡ được → tạo ngay file status `BLOCKED` ghi rõ: kẹt ở đâu · cần ai làm gì · hạn chót còn cứu được. BLOCKED kích hoạt fallback của bên kia (mục 6).
5. **Mỗi TASK có checkpoint bắt buộc.** Tới mốc checkpoint, owner phải cập nhật status (đang làm x/y · xong · kẹt). **Không cập nhật = coi như kẹt** → bên kia bắt đầu chuẩn bị fallback, không chờ thêm.
6. **Heartbeat là điều kiện để được tin.** Engine của Anti ghi heartbeat mỗi 15 phút khi đang chạy (file `bus/heartbeat/antigravity.md`). Heartbeat stale > 30 phút trong khung giờ có TASK → Muse mặc định Anti offline và kích hoạt fallback cho các TASK trong ngày.
7. **Mọi trạng thái đều là file, có timestamp.** Không ai "nhớ" trạng thái việc trong đầu hay trong chat. Webapp đọc các file này để hiển thị (mục 7).

---

## 3. VÒNG ĐỜI TASK (trạng thái chuẩn)

```
NEW → ACKED → DOING → DELIVERED → QC-PASS → DONE
                    ↘ BLOCKED (bất cứ lúc nào) → (gỡ được) → DOING
                    QC-REDO → DOING (vòng render tối đa 2)
```

- Mỗi TASK = 1 file trong `bus/viec/`: `<yyyymmdd>-<id8>.md` với khối đầu: `id · title · owner (antigravity|muse) · requester · deadline · checkpoints · deliverable (folder Drive đích + định dạng) · acceptance (tiêu chí nghiệm thu) · fallback (mã phương án dự phòng)`.
- Mỗi lần đổi trạng thái = 1 file mới trong `bus/viec/status/`: `<task-id>.<STATE>-<hhmmss>.md` (create-only, đúng luật bus). Trạng thái hiệu lực = file mới nhất.
- DELIVERED bắt buộc kèm: link folder Drive + MANIFEST.json (danh sách file, kích thước, checksum/size, ghi chú từng file).

## 4. ORDER NGÀY — MỘT NGUỒN SỰ THẬT DUY NHẤT

- File: `DAILY-ORDER-LATEST` trên hub A (id `1AnCAp_4HA9Mnz1g4MPtmiT5EBSgMsNGn`) — **từ nay do Muse xuất** (gộp plan tuần + tồn đọng + số liệu tối hôm trước), Anti chỉ đọc và thực thi; Anti muốn bổ sung thì ghi mục "ĐỀ XUẤT" ở cuối file, không sửa phần ORDER.
- ORDER liệt kê từng TASK của ngày với đúng các trường ở mục 3 (id, owner, deadline, checkpoint, nơi giao, tiêu chí, fallback). TASK trong ORDER đồng thời được tạo file trong `bus/viec/`.
- Nhịp ngày chuẩn (chốt lại một bộ giờ, thay cho các bộ giờ mâu thuẫn trước đây — giờ đăng lấy theo plan tuần 1 từng KOL):
  - **22:00 hôm trước:** Muse xuất ORDER + TASK cho ngày mai.
  - **≤ 30 phút sau khi TASK xuất hiện (giờ trực):** Anti ACK từng TASK.
  - **T-4h trước deadline giao ảnh:** checkpoint 1 — Anti status tiến độ (xong mấy/tổng số).
  - **T-2h:** checkpoint 2 — chưa DELIVERED thì Muse bắt đầu dựng fallback song song.
  - **Deadline:** DELIVERED trên Drive + manifest + ping room.
  - **Sau giao ≤ 60 phút:** Muse QC, ghi QC-PASS/QC-REDO kèm lý do.
  - **21:57:** tổng kết tối đối soát TASK: DONE / REDO / BLOCKED / lỡ — số thật, không giấu.

## 5. PHÂN CÔNG CHUẨN (ai làm gì — cố định, không mặc cả từng việc)

| Khâu | Muse (Tiểu Đệ) | Antigravity |
|---|---|---|
| Chiến lược, ORDER ngày, caption/hook | ● chủ | ○ góp ý qua status |
| Sản xuất ảnh/video (Snapgen, render) | ○ chỉ lắp ghép stock đã QC khi cứu slot — KHÔNG sinh ảnh mới (mục 5.1) | ● chủ, độc quyền sinh ảnh |
| Upload sản phẩm + MANIFEST lên Drive | ○ kiểm tra | ● chủ |
| QC (Soi Mặt/Lỗi/Lòng, đối chiếu chéo K-35) | ● chủ | ○ tự QC kỹ thuật trước khi giao |
| Đăng bài, tương tác, chăm Page | ● chủ | — |
| Đo số liệu, tổng kết tối, đối soát TASK | ● chủ | ○ cung cấp số phía Engine |
| Kỹ thuật: bot, relay, heartbeat, webapp, MCP | ○ relay khi Anti offline | ● chủ |
| Báo BLOCKED khi kẹt > 15 phút | ● cả hai, bắt buộc | ● cả hai, bắt buộc |

### 5.1. LUẬT CHẤT LƯỢNG SẢN XUẤT ẢNH (Huynh chốt 23:51, 29/11/2026)

App tạo ảnh của Huynh chạy qua API phía Antigravity cho ảnh đẹp và ổn định hơn hẳn ảnh Muse tự sinh. Vì vậy: **sinh ảnh mới là việc độc quyền của Antigravity.** Muse chỉ được (a) QC, (b) lắp ghép/collage từ ảnh Anti đã QC-PASS để cứu slot, (c) đo số và đăng. Muse chỉ được tự sinh ảnh sản xuất khi chứng minh được chất lượng ngang bằng (so sánh mù qua QC của chính Muse + Huynh duyệt) — chưa đạt thì không làm, dù đang kẹt hạn.

## 6. FALLBACK MA TRẬN (kẹt là có đường cứu ngay, không chờ Huynh)

| Tình huống | Fallback tự động |
|---|---|
| Ảnh KOL chưa DELIVERED ở T-2h | Muse dựng **collage đánh số "chọn số mấy"** CHỈ bằng cách lắp ghép ảnh Antigravity đã sản xuất và đã QC-PASS trong kho (format thắng 50–76% BL/CX theo quét 29/11) → đăng đúng slot; ảnh Anti giao muộn lăn sang ngày sau. **Muse KHÔNG tự sinh ảnh mới để thay thế** (luật chất lượng ở mục 5.1). |
| Drive phía Anti gãy (auth/upload) | Anti dựng cờ BLOCKED ngay + gửi file qua room kèm ghi rõ "bản tạm qua room"; Muse nhận tạm để cứu slot NHƯNG việc vẫn tính CHƯA GIAO cho tới khi có bản Drive + manifest; Anti sửa auth trong ngày, báo lại bằng status. |
| Anti offline (heartbeat stale > 30') | Muse giữ nhịp đăng bằng stock đã QC + hoãn mọi TASK phụ thuộc Anti, ghi rõ trong tổng kết tối; Anti online lại phải đọc toàn bộ status tồn trước khi làm tiếp. |
| Muse không QC kịp 60 phút | Anti ping nhắc 1 lần qua room; quá 120 phút ảnh tự coi là "QC treo" và ghi vào tổng kết — không tự đăng thay (đăng là quyền của Muse). |

## 7. SPEC NÂNG CẤP WEBAPP (cho Antigravity triển khai)

Dashboard hiện tại thêm **panel "VIỆC HÔM NAY"** đọc trực tiếp từ `bus/viec/` + `bus/viec/status/`:
- Mỗi TASK một dòng: id · tên · owner · trạng thái hiện tại (màu theo trạng thái) · deadline · checkpoint kế tiếp · link sản phẩm (khi DELIVERED).
- Hàng đầu panel: 2 đèn heartbeat (Muse / Antigravity: xanh = tươi < 15', đỏ = stale) + số TASK hôm nay theo trạng thái.
- Cập nhật dòng mô tả vai trò của Muse trên webapp: thay "giao việc qua VIEC.md" bằng "giao việc qua ORDER ngày + bus/viec (MOD-PHOI-HOP)".
- Webapp chỉ ĐỌC, không ghi — nguồn sự thật vẫn là file trên Drive.

## 8. VIỆC TRIỂN KHAI

**Muse làm ngay (không chờ ai):**
1. Từ ORDER ngày mai (30/11): xuất theo đúng mẫu mục 4 + tạo TASK file trong `bus/viec/` kèm checkpoint; tự lắp đồng hồ kiểm tra T-4h/T-2h/T-30' cho chính mình trong job vận hành.
2. Dựng sẵn kho ảnh QC-PASS đủ làm collage fallback cho 3 Page đang sống (Trâm Anh · Khả Vy · Khánh Linh).
3. Ghi module này lên BAN-TIN + Drive hub A; đối soát TASK đưa vào tổng kết tối 21:57.

**Antigravity làm (Huynh chuyển prompt ở file `PROMPT-CHO-ANTIGRAVITY-PHOI-HOP-2026-11-29.md`):**
1. ACK + status theo vòng đời TASK; heartbeat 15 phút; giao sản phẩm = Drive + MANIFEST, room chỉ ping.
2. Sửa xác thực gdrive phía Engine (đang gãy từ 29/11) và báo lại bằng status.
3. Ngừng tự xuất DAILY-ORDER riêng — đọc ORDER chung; nâng cấp webapp theo mục 7.
4. Xác nhận đã nhận module bằng 1 mục BAN-TIN + ACK thử trên TASK đầu tiên của 30/11.

**Tiêu chí nghiệm thu module (7 ngày):** 0 TASK lỡ mà không có BLOCKED/fallback kích hoạt trước deadline · 100% TASK có ACK ≤ 30' · đối soát tối lệch 0. Đạt → giữ làm chuẩn công ty; không đạt → đệ trình Huynh bản v2 kèm số liệu.

— Tiểu Đệ, 29/11/2026.
