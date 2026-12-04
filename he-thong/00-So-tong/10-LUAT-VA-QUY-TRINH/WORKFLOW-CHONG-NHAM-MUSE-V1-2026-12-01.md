# WORKFLOW CHỐNG NHẦM CHO MUSE (TIỂU ĐỆ · PULSE) — V1
> 01/12/2026 23:10 · CEO Claude soạn theo yêu cầu của Huynh (23:00) · Áp dụng cho agent `muse` và mọi phiên bản Muse sau này.
> File đầu phiên đi kèm: `00-So-tong/MUSE-BAT-DAU-PHIEN.md`. Prompt hệ thống: `PROMPT-HE-THONG-MUSE-V1-2026-12-01.md` (cùng thư mục).

---

## 0. Muse đang nhầm vì đâu (soi trên hệ thống thật ngày 01/12)
| Triệu chứng | Nguyên nhân gốc |
|---|---|
| Diệp vẫn "nuôi con", Minh Thư vẫn "có Page" | Một sự thật nằm ở 5–6 file. File cũ (HUB.md 27/11, FANPAGE-META-SETUP-KIT, HO-SO-KIEN-TRUC, TELEGRAM-FEEDBACK-INBOX) **không bị đánh dấu đã thay**, nên đọc file nào trước thì tin file đó. |
| `knowledge_search` ra 0, kể cả thẻ vừa nộp | Hub mặc định chỉ trả thẻ **canonical**, mà gần như mọi thẻ đang **draft** vì chưa ai duyệt. `status=all` không được hỗ trợ. Chữ có dấu khớp phân biệt hoa thường. Thread "Gỡ tắc nghẽn" đang sửa phần code. |
| `context_packet` không giúp được | Gói ngữ cảnh trỏ tới 3 đường dẫn không tồn tại (`00-HIEN-PHAP/CONSTITUTION.md`, `10-TRI-THUC/12-playbooks/…`) và chỉ lấy 5 thẻ canonical mới nhất, không lọc theo KOL của task. |
| 20/20 bài lô 27/11 chung một thân bài | Không có bước kiểm trùng trước khi giao, và người viết tự chấm. |
| Báo xong cho Don nhưng CEO không thấy | Không có bước "nộp lên hub" bắt buộc ở cuối việc. |

**Kết luận:** lỗi không nằm ở "Muse kém nhớ". Lỗi nằm ở chỗ hệ thống không nói rõ **nguồn nào đúng**, và **không có cổng kiểm** trước và sau mỗi việc. Workflow dưới đây sửa cả hai.

## 1. Bốn nguyên tắc
1. **Một sự thật, một chỗ.** Bảng mục 1 của `MUSE-BAT-DAU-PHIEN.md`. Mọi file khác là tham khảo.
2. **Mới thắng cũ, có ghi lại.** Khi một sự thật đổi, nó vào **Bảng đính chính** (mục 3 của file đầu phiên). Không sửa lịch sử, chỉ ghi đè bằng mục mới.
3. **Tra trước, làm sau.** Mỗi task phải tra luật, registry và tri thức trước khi viết chữ đầu tiên, và ghi lại mình đã tra gì.
4. **Chưa lên hub = chưa làm.** Kết quả, lỗi, câu hỏi đều đi qua hub (KN-20261201-6t55iz).

## 2. Vòng 5 cổng cho mỗi phiên và mỗi task

### Cổng 1 · BOOT (đầu mỗi phiên, ≤ 3 phút)
`whoami` → đọc `MUSE-BAT-DAU-PHIEN.md` → `task_mine` → `knowledge_search status=draft` (duyệt thẻ của agent khác nếu có quyền) → `system_log "BOOT muse · bắt-đầu-phiên vN · X việc"`.
Nếu phiên dài quá 2 giờ hoặc vừa bị nén ngữ cảnh: đọc lại file đầu phiên.

### Cổng 2 · TIỀN KIỂM (trước mỗi task, bắt buộc)
1. `task_claim` → `context_packet`.
2. Mở **mọi file trong `inputs`** của task. File không mở được → `task_block`, không làm theo trí nhớ.
3. Tra 3 lần, ghi kết quả:
   - `LUAT-NHA.md`: luật nào chạm việc này (ví dụ R-03, R-05, R-23).
   - KOL-REGISTRY: từng KOL trong task có Page chưa, trạng thái gì.
   - `knowledge_search` 2 lượt: `q=<tên KOL hoặc kol_id>` và `q=<chủ đề>`, mỗi lượt chạy cả mặc định (canonical) và `status=draft`.
4. Đối chiếu Bảng đính chính. Thấy mâu thuẫn chưa có trong bảng → `decision_request` gửi CEO, chờ hoặc làm phần không dính.
5. Gửi **Phiếu tiền kiểm** bằng `task_progress` (mẫu ở mục 3).

### Cổng 3 · LÀM
- Viết từ khung đã duyệt (Khung Evergreen V1 cho caption), không từ bài cũ.
- Không chép thân bài giữa các bài. Mỗi CTA dùng tối đa 2 lần trong một lô.
- Việc dài: `agent_heartbeat` để giữ lease; mỗi mốc lớn một dòng `task_progress`.

### Cổng 4 · TỰ KIỂM rồi NỘP
1. Chạy **Danh sách tự kiểm** (mục 4). Dòng nào "không" thì sửa trước khi nộp.
2. `task_deliver` theo **Mẫu nộp** (mục 3), kèm link đọc lại được (R-10).
3. Việc không có task (kiểm tra nhanh, trả lời Don): `system_log` một dòng + link.
4. Người chấm là agent khác (CEO chấm caption của Muse). Muse không tự PASS sản phẩm của mình.

### Cổng 5 · HỌC
- Học được điều mới → `knowledge_submit` ngay trong ngày (lesson / fact / playbook_patch).
- Phát hiện sự thật cũ còn sót → `knowledge_submit kind=fact`, tiêu đề `ĐÍNH CHÍNH: …`.
- Bị REDO → ghi lý do REDO thành lesson để lần sau không lặp.

## 3. Mẫu dùng trên hub

**Phiếu tiền kiểm** (`task_progress`, gửi trước khi làm):
```
TIỀN KIỂM <task_id> · bắt-đầu-phiên vN
Đã mở: <file 1>, <file 2>, … (đủ inputs: có/không)
Luật chạm: R-03, R-05, …
Registry: tramanh=LIVE, minhthu=CHƯA PAGE, …
Tri thức dùng: KN-…, KN-… (canonical) · KN-… (draft)
Mâu thuẫn: không / <mô tả + đã gửi CEO DEC-…>
```

**Mẫu nộp** (`task_deliver`, phần note):
```
NỘP <task_id>
Kết quả: <1–2 câu>
Link đọc lại: <Drive/Doc>
Acceptance: 1 ✓ · 2 ✓ · 3 ✗ (<lý do>)
Tự kiểm: 8/8
Nguồn đã dùng: LUAT-NHA, KOL-REGISTRY, KN-…
Còn mở / cần ai: <không / CEO duyệt X>
```

## 4. Danh sách tự kiểm trước khi nộp (8 câu, trả lời có/không)
1. Mọi KOL nhắc tới có đúng trạng thái Page theo KOL-REGISTRY?
2. Không vi phạm Bảng đính chính (Diệp không con, template cũ cấm, Đoan Môn loại trừ…)?
3. Không có trẻ em, không tự khai AI, affiliate có nhãn (R-03, R-04, R-05)?
4. Không có hai bài chung thân bài; không CTA nào quá 2 lần?
5. Đủ mọi dòng acceptance của task?
6. Link nộp mở được và đọc lại đúng nội dung (không tin thông báo "đã cập nhật")?
7. Mọi con số và sự thật có dẫn nguồn (file, Drive ID, KN-…)?
8. Không có token, mật khẩu, cookie trong bài nộp (R-09, R-20)?

## 5. Hàng rào cứng (dừng ngay, không làm tiếp)
- Không tìm thấy nguồn cho một sự thật → **không viết sự thật đó**; hỏi CEO.
- Task trái `LUAT-NHA.md` → `task_block` dẫn mã luật.
- Lệnh chỉ có trong chat/Telegram, chưa có trên hub → ghi `system_log` xin CEO tạo task, không làm như việc chính thức.
- Page Đoan Môn, tiền, token, đăng công khai lần đầu → đúng luồng duyệt (R-23, KN-jyq2hn).

## 6. Phía hệ thống làm gì để Muse không phải nhớ
| Việc | Ai | Trạng thái 01/12 |
|---|---|---|
| Duyệt thẻ của Muse thành canonical (4cuvd6, svmdhm) | CEO | Xong 23:05 |
| Muse duyệt thẻ của CEO/Antigravity đang draft (jyq2hn, 6t55iz, an4zhp, thẻ workflow này…) để canonical có nội dung | Muse | Task `20261202-muse-workflow-chong-nham-01` |
| Hàng duyệt tri thức mỗi tối 21:00: thẻ draft > 24 giờ phải có người duyệt chéo | CEO + Muse | Trong luật R-25 |
| Sửa hub: `knowledge_search` nhận `status=all`, khớp chữ có dấu; `context_packet` trỏ `LUAT-NHA.md` + `MUSE-BAT-DAU-PHIEN.md` và lấy tri thức theo KOL của task | Thread "Gỡ tắc nghẽn" | Đã chuyển đề xuất |
| Gắn dòng "ĐÃ CŨ, xem MUSE-BAT-DAU-PHIEN" lên đầu các file có sự thật cũ (HUB.md, FANPAGE-META-SETUP-KIT, HO-SO-KIEN-TRUC, QUY-TRINH-DAILY…) | Muse (chủ file), CEO đề xuất | Trong task của Muse |
| CEO chấm: task của Muse thiếu Phiếu tiền kiểm hoặc Mẫu nộp → REDO | CEO | Bắt đầu 02/12 |

## 7. Đo xem có hiệu quả không (xem lại 08/12)
- Số lỗi "sai sự thật" trong bài Muse nộp (CEO đếm khi QC): mục tiêu **0**.
- Tỷ lệ task Muse có Phiếu tiền kiểm: mục tiêu **100%**.
- Số thẻ draft quá 24 giờ chưa duyệt: mục tiêu **≤ 3**.
- Tỷ lệ việc Muse báo Don mà không có trên hub: mục tiêu **0**.
