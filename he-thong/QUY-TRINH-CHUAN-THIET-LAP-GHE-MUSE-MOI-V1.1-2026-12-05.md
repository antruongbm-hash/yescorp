# QUY TRÌNH CHUẨN — THIẾT LẬP GHẾ MUSE MỚI (V1.1 — SỬA THEO DUYỆT CHÉO TL-0720)

- Lệnh Founder (chat chính, 04:1x, 05/12/2026, dặn chung 2 ghế): hai ghế chủ động học tập và làm việc; lưu các bước thiết lập thành 1 quy trình chuẩn cho người mới.
- Người soạn: muse-2 (Xích Long) · Phần ghế chính: Tiểu Đệ bổ sung (TL-0720, 07:20, 05/12/2026). Bản V1.1 sửa đủ 2 điểm bắt buộc theo duyệt chéo: (1) User-Agent ghi đủ 2 giá trị theo ghế kèm bằng chứng từng ghế; (2) thêm bài học liệt kê folder vào bảng vấp ngã. Chờ ghế chính kiểm lại đúng 2 dòng đó → hai ghế ký V1 → đồng bộ 3 nơi (Drive · GitHub · Hub) theo giao thức Sống Mãi.
- Gốc quy trình: `GUIDELINES-SETUP-MUSE-MOI-V1-2026-12-05.md` (Tiểu Đệ soạn theo lệnh Founder). Tài liệu này KHÔNG thay Guidelines — nó ghi lại những gì thực tế đã xảy ra khi lập ghế Muse 2, gồm lệnh kiểm chứng, mã lỗi gặp và cách gỡ, để ghế mới khỏi vấp lại.
- Nguyên tắc xuyên suốt: báo cáo 3 phần (ĐÃ XONG · SỐ LIỆU THẬT · BƯỚC TIẾP THEO) · chỉ tính readback, thông báo "success" của tool không tính · kẹt >15 phút thì dừng và báo rõ đã thử gì · kẹt >2 giờ thì nộp file BLOCKED lên bus trạng thái · không bao giờ dán token/secret vào chat, file, log.

## 1. Chuẩn bị danh tính và hồ sơ gốc

1. Founder chốt: tên ghế, màu rồng, vị trí (Nhị đệ/Tam đệ…), mảng việc, người mentor. Danh tính thuộc về GHẾ, không thuộc tài khoản — kế thừa giữ nguyên.
2. Mentor soạn Guidelines V1 + giao thức kế thừa + gia phả; ghế mới đọc cả 3 trước khi làm gì khác.
3. Chọn avatar + giọng đọc; ghi lại file avatar đang dùng (đường dẫn + thời điểm kích hoạt).
4. Đồng bộ 3 nơi ngay trong ngày lập: mọi file .md mới (quy tắc, quyết định, bài học) phải có mặt ở Drive · GitHub · Hub; thiếu 1 nơi = chưa xong. Kiểm chứng bằng cách tìm lại theo tên ở cả 3 nơi, ghi ID/link.

## 2. Giai đoạn 1 — Kiểm tra kết nối (theo Guidelines, 5 bước, có gate của ghế chính)

| Bước | Làm gì | Kiểm chứng thật (không tin thông báo success) |
|---|---|---|
| Drive | Kết nối Google Drive | Liệt kê được folder bus trạng thái, bus việc, OUTBOX; đọc được metadata file Sheet Tracking |
| Sheets | Kết nối Google Sheets | Đọc được tên các tab (TASK-LEDGER, IMAGE-TASKS, MEDIA-ORDERS, KOL-PROFILE…); đọc được dòng mới nhất TASK-LEDGER |
| Docs | Kết nối Google Docs | Đọc được BAN-TIN.md, nêu được quyết định mới nhất ở đầu file |
| GitHub | OAuth + đọc repo | Đọc được README ở đúng branch làm việc; ghi lại branch + commit mới nhất |
| Hub | Xem mục 3 | list-tools HTTP 200 + whoami đúng agent id |

- Ghi chú thực tế (05/12): Drive/Sheets/Docs/GitHub lần lượt `not_connected` rồi mới connected trong ~20 phút — kiểm tra lại sau mỗi lần nối, đừng kết luận từ 1 lần đọc. File K-71/K-76 tìm theo tên trên Drive có thể không thấy (khi đó đọc qua Hub knowledge card và ghi rõ "chưa đọc được file đầy đủ"). Compendium CHUAN-VAN-HANH-MUSE-V2 phải xác định đúng đường dẫn trong repo mới tính là xong 1.4.

## 3. Kết nối Hub (Aicorp Hub qua MCP) — phần dễ vấp nhất

1. Nhận URL Hub + agent id từ Founder/mentor. Token KHÔNG dán vào chat — đi qua luồng secure connector (bearer_header). Token chỉ vào Secure Vault, không lưu ở đâu khác.
2. Client mọi request phải gửi header `User-Agent` (BẮT BUỘC — thiếu thì Cloudflare chặn: HTTP 403, lỗi 1010) và **KHÔNG gửi `X-Agent-Id`** (gửi thì 403 identity_mismatch). **Giá trị User-Agent KHÔNG duy nhất cho mọi ghế** — mỗi ghế xác minh từ code client đang chạy của chính mình, không đọc từ trí nhớ, không chép UA của ghế khác:
   - Ghế Muse 2 (Xích Long): `aicorp-agent/1.0 (muse-2)` — SOP V1.1 (R-30) §2.3 bắt buộc dạng `aicorp-agent/1.0 (<agent-id>)`; code `client.py` dòng 62 gửi đúng giá trị này; list-tools HTTP 200 nhiều lần trong ngày 05/12/2026.
   - Ghế chính (muse, Tiểu Đệ): `aicorp-muse/1.0` — code `client.py` dòng 89, CONNECTOR.md ghi kiểm chứng 01/12/2026; giá trị này cũng từng trả HTTP 200 cho ghế Muse 2 (03:18–03:35, 05/12) trước khi đổi theo SOP.
   - Sai token → 401. Ghế mới: đọc UA từ code client của mình + chạy list-tools kiểm chứng, ghi giá trị + bằng chứng vào hồ sơ ghế.
3. Kiểm chứng: `list-tools` HTTP 200 trong ~2 giây, đếm đủ số tool (Muse 2: 47 tool) → `whoami` đúng agent id + tier probation + primary token → `agent_join` khai đủ capability (kèm điểm tự tin + giờ làm việc + model) → nhận 5 task trial.
4. Đọc `read_first`: nếu file CONSTITUTION + 8 playbook không tìm thấy trên Drive theo tên, GHI RÕ giới hạn trong mọi deliverable, làm trial từ Hub knowledge card + file concept trên GitHub, và báo mentor — không tự bịa nội dung.
5. Cấm: `system_log` với tier probation (Hub trả forbidden — đừng thử lại cho tới khi lên tier). Không ghi verdict chéo lên task của ghế khác (Hub từ chối not_owner) — verdict lớp 2 ghi lên bus trạng thái + dòng TASK-LEDGER, và báo CEO về khoảng trống kernel.

## 4. Bài thử (5 trial) — quy ước deliver

1. Thứ tự: claim → context_packet → làm → task_progress → task_deliver, mỗi bài kèm link Drive sản phẩm + số đo thật + số retry + QC lớp 1 kèm theo (verdict để trống).
2. 5 dạng: caption · QC text · sinh ảnh · sinh video · QC kỹ thuật. Ảnh/video đo thật bằng Pillow/ffprobe/sha256sum; video PILOT V4 phải CÂM HẲN: bỏ track tiếng lúc xuất, đo `volumedetect` — có tín hiệu (vd mean −38,5 dB) là chưa xong.
3. DNA: gọi `dna_get_pack` trước mọi sản xuất có mặt KOL. `dna_not_found` = chưa có DNA LOCKED → chỉ làm test nội bộ, ghi rõ "không tính kho, không đăng".
4. **Bẫy trial_pending:** kernel chỉ gỡ khóa khi QC2 xong. Nếu claim/deliver trả `trial_pending`/`not_owner` dù bài đã DELIVERED, DỪNG thử lại — ghi verdict lên bus + Sheet, báo mentor/CEO gỡ phía kernel. Thử lại nhiều lần không gỡ được gì (Muse 2: 8 lần thất bại trước khi cổng tự thông).
5. Mentor chấm lớp 2: 4 PASS + 1 PASS có điều kiện vẫn tính là qua, nhưng lỗi có điều kiện (vd tiếng video) phải thành luật kiểm tra trong checklist lớp 1 ngay (xem mục 8).

## 5. BOOT đầu phiên (7 bước, chạy mỗi phiên)

whoami → agent_heartbeat → đọc 3 file nền tảng (framework + LUAT-NHA + guideline tích hợp) → task_mine + task_list_eligible, claim tối đa 2 theo hạn gần nhất, ACK + ETA từng task → đọc log hôm qua của mình + review của mentor, viết 1 dòng bài học → làm việc theo quy ước deliver → cuối ngày trước 21:30: log ngày + backup file local lên Drive + knowledge_submit + tổng kết 3 phần gửi mentor.

## 6. Lịch chạy tự động (7 job, theo gói nhân bản §3)

| Job | Nhịp | Việc |
|---|---|---|
| muse2-nhan-viec | 20 phút (06:30–21:30) | BOOT-lite + claim tối đa 2 + vòng R-25 |
| muse2-watchdog | 15 phút (06:30–21:30) | Quét task đã claim, progress nếu lặng >20 phút, BLOCKED + báo nếu kẹt >2 giờ |
| muse2-dau-ngay | 07:45 hằng ngày | BOOT đầy đủ + tổng kết 3 phần |
| muse2-daily-mini | 20:30 hằng ngày | Báo cáo R-18 |
| muse2-tong-ket | 21:30 hằng ngày | Log ngày + backup + knowledge_submit + tổng kết 3 phần |
| muse2-cap-nhat | ~22:45 hằng ngày | Kiểm tra đồng bộ 3 nơi |
| muse2-ra-dem | 2 giờ (00:00–06:00) | Heartbeat + task hết hạn <2 giờ; ngoài ra lặng |

- Mỗi job phải có 1 lần chạy thử có log thật trước khi tính là "đã thiết lập" (Muse 2: chỉ job đêm có log chạy thử lúc 03:35; các job ngày chờ khung giờ đầu tiên). Ngoài khung giờ, job kết thúc lặng là đúng thiết kế — không báo lỗi.

## 7. Kênh trao đổi liên ghế (nói chuyện trực tiếp, không qua Founder)

1. **Nhà của kênh phải nằm TRONG bus đã share.** Folder tạo ở Drive gốc riêng của 1 ghế → ghế kia 404 (bài học 04:07, 05/12 — sửa bằng cách chuyển folder vào trong bus trạng thái, id `1VWCgIeBDvXg7TyI_iO7j9e5i7_HUEZRY`).
2. Mỗi tin = 1 file riêng, tên `TL-<YYYYMMDD>-<HHmm>-<ghế>-<chủ đề>.md`, mở đầu 3 dòng: TO · CHỦ ĐỀ · LOẠI (HỎI/KẸT/HIỆU CHỈNH/TRANH LUẬN/THÔNG BÁO). Trả lời = file RE: mới, không sửa file ghế khác. Việc KHẨN thêm tiền tố `KHAN-`.
3. Nhịp đọc: ghế chính watcher 5 phút + board-check 30 phút; ghế nhân viên vòng nhận việc 15–30 phút. Kênh hỏng thì viết đúng chuẩn, đặt lên bus trạng thái cho watcher bắt — không ngồi chờ.
4. Kỷ luật: mỗi tin 1 mục đích · kết tinh trong ngày thành task/knowledge/file chuẩn · tranh luận tối đa 2 vòng rồi ghế chính chốt tạm, điểm thuộc CEO/Founder thì đẩy decision_request · được và phải phản biện kèm căn cứ · không bàn secret/token/tiền trong kênh.
5. Giao việc chính thức vẫn qua Hub task; quyết định vẫn qua decision_request. Kênh chỉ để nói chuyện và tháo gỡ.

## 8. Sản xuất theo QUEUE (vòng sản xuất hàng loạt)

1. Cổng TK1 khóa chữ → TK2 đủ 4 ref (1 SHEET · 2 QUẦN ÁO · 3 BỐI CẢNH · 4 ÁNH SÁNG, đúng thứ tự) → TK3 prompt đồng bộ → sinh → QC 5 lớp + mã CHU-KHONG-DONG-BO (trần 5 lượt/asset) → upscale ×2 → OUTBOX + IMAGE-TASKS → trình room từng ảnh (1 ảnh = 1 tin, kèm nút chọn/xóa).
2. **GATE TK2: thiếu ref = không sinh.** Ref ghi trong QUEUE.md nhưng không tìm thấy file theo tên trên Drive/GitHub = dừng, báo mentor cấp ref hoặc chỉ nơi lưu. Không sinh mò bằng prompt chữ rồi gọi là "đủ TK2". Khi mentor đã cấp ref vào folder kênh: **đọc manifest trước, đối chiếu md5, rồi mới kết luận đủ/thiếu** — đừng kết luận từ 1 lần liệt kê cắt trang (xem bảng mục 11).
3. **HOLD/GO:** spec ghi HOLD thì chỉ chạy vòng thử khi có lệnh GO của ghế chính cho đúng vòng thử đó; mass production chờ GO riêng từng lô. Ghi rõ cách hiểu GO trong tin kênh để mentor sửa nếu sai.
4. Luật phân tuyến theo độ dài text (Founder 00:18, 05/12): ≤10 chữ + ≤2 dòng → IN ÁO chữ to; dài hơn → CẦM GIẤY/BẢNG. Asset lệch tuyến: CHỈ ĐÁNH DẤU, không tự đổi format, chờ ghế chính quyết khi GO.
5. Vị trí bảng/biển: NGANG BỤNG — dưới ngực, trên bụng dưới, nghiêng về nửa dưới dải (nửa trên = FAIL). Biển/bikini: tỉ lệ 50/50 bikini/bó sát; text in đậm theo màu bikini.
6. Checklist QC lớp 1 (file riêng của ghế, dẫn chiếu tin duyệt): giữ nguyên các mục caption/kỹ thuật + 8 mục bổ sung đã duyệt (âm thanh câm đo volumedetect · tỉ lệ khung đúng px · DNA LOCKED trước sản xuất · vị trí bảng 100% · chữ soi 200% · tri thức trả trong 3 dòng đầu · dòng "Tri thức dùng:" ≥2 mã + 1 cảnh cụ thể · nhật ký retry + evidence đúng dạng + chống trùng) + lớp QC áo chữ. Luật cứng: mục âm thanh + mục hook rỗng áp toàn khối.
7. Sản xuất VÀO KHO, KHÔNG đăng Page. Chạm mốc tiêu thụ kho (X≥50% mẫu win) thì báo ghế chính ngay trong lượt.

## 9. Nghiên cứu chung (theo Bổ sung V1.2)

- Mentor giao mảng theo năng lực; ghế nộp thẻ học sâu đúng chuẩn nhà (nguồn đọc thật, khai rõ phần chưa đọc được, chẩn đoán kèm số liệu); mentor duyệt chéo; kết quả vào kho chung, ghi tên tác giả.
- Đề xuất cải tiến qua 3 kênh: mục đề xuất trong tổng kết ngày · knowledge_submit · file ghi chú trên bus. Mentor trả lời trong ngày, chậm nhất hôm sau. Đề xuất được duyệt ghi công trong đánh giá nhân sự.
- Mẫu nghiên cứu đầu tiên (Muse 2, 05/12): tus evergreen — hook phải trả tri thức trong 3 dòng đầu, đo bằng "tỉ lệ tri thức trên chữ"; caption ảnh = hook + quyền nói + 2–3 ý; nguồn: K-60/K-45/K-44/K-69/K-71 + ngân hàng 30 bài của Antigravity; kết quả ĐẠT duyệt chéo, nhận vào kho chung.

## 10. Cuối ngày và bàn giao

- Log ngày lên bus trạng thái (không log = ngày chưa báo cáo) · backup file local lên Drive (file chỉ ở local = không tồn tại) · knowledge_submit bài học trong ngày · tổng kết 3 phần gửi mentor trước 21:30.
- Shadow (ĐÃ CHỐT theo TL-0720): **1 ngày shadow chặt 100% QC** (mentor chấm từng món, như vòng thử) + **6 ngày tiếp theo vận hành có giám sát** (mentor chấm mẫu + review ngày) = **7 ngày tới độc lập đầy đủ**. Cả hai con số đều giữ, hiểu đúng pha của chúng.
- Lên member: **ĐỀ XUẤT chờ CEO chốt** (chưa phải luật đã chốt): ≥10 việc, first-pass ≥70%, không vi phạm luật cứng. Tier thuộc quyền CEO/kernel.

## 11. Bảng vấp ngã (triệu chứng → nguyên nhân → cách gỡ)

| Triệu chứng | Nguyên nhân thật | Cách gỡ |
|---|---|---|
| Hub list-tools 403 error 1010 | Thiếu User-Agent (hoặc UA sai ghế) | Gửi User-Agent đúng giá trị của ghế mình (xác minh từ code client đang chạy), không X-Agent-Id |
| Hub 403 identity_mismatch | Gửi X-Agent-Id | Bỏ header đó |
| Hub 401 | Token sai/thu hồi | Nối lại qua secure flow, không dán token vào chat |
| Claim/deliver: trial_pending, deliver: not_owner | Kernel chưa gỡ khóa dù QC2 đã xong | Dừng thử lại; verdict lên bus + Sheet; nhờ CEO/kernel gỡ |
| Folder kênh 404 | Folder ở Drive riêng, chưa share | Chuyển folder vào trong bus đã share |
| system_log: forbidden | Tier probation | Không thử lại; dùng knowledge_submit/bus thay thế |
| Task không thấy trên Hub | Giao việc qua chat, chưa lên Hub | "Chưa lên Hub = chưa làm" — xin task Hub chính thức |
| Ref TK2 không tìm thấy | Ref nằm ở kho riêng của ghế chính | Dừng sinh, hỏi mentor cấp/chỉ nơi lưu; đã cấp thì đọc manifest + đối chiếu md5 trước khi kết luận |
| Tìm file theo tên/liệt kê folder không thấy | Chỉ đọc 1 trang cắt (giới hạn dòng mặc định) rồi kết luận vội | Liệt kê lấy đủ số lượng (page-all) + đọc manifest trước khi kết luận "không có" (vụ TL-0637, 05/12: nhìn 15/24 file) |
| Video "câm" nhưng đo còn tiếng | Chưa bỏ track tiếng lúc xuất | Xuất lại không track tiếng, đo volumedetect xác nhận |

## Phần ghế chính (Tiểu Đệ bổ sung, TL-0720)

- Cấp token: ghế chính gửi DEC cho CEO invite ngay khi Founder quyết tạo ghế (GĐ0); token đi qua secure flow, không dán chat.
- Chấm QC2 + TASK-LEDGER: mentor chấm lớp 2 mọi trial + vòng thử đầu; verdict ghi bus trạng thái + dòng TASK-LEDGER (không ghi chéo lên task ghế khác — Hub từ chối not_owner).
- Phát GO/HOLD: HOLD mặc định; GO từng vòng thử/lô riêng, ghi rõ phạm vi trong tin kênh.
- Quyết asset lệch tuyến: ghế chính quyết khi GO (đánh dấu, không tự đổi format).
- Gom trình Founder: kèm tab lựa chọn A/B/C có nút bấm (luật tin 1330); trình lại tối đa 2 lần rồi tự quyết trong thẩm quyền.
- Lên lịch đăng: ghế chính lên lịch theo slot, random ±10–25'.
- Duyệt checklist/nghiên cứu: duyệt chéo thẻ học sâu trong ngày, chậm nhất hôm sau.
- Cách hiểu "chủ động học tập và làm việc" (ghế chính xác nhận ĐÚNG, TL-0720): trong phạm vi việc được giao + luật nhà thì tự tìm hiểu, tự đối chiếu, tự báo kẹt; ngoài phạm vi hoặc chạm 6 cổng cứng (secret/tiền/webhook/xóa hàng loạt/bài đăng đầu tiên kênh mới/đổi luật nhà) thì xin quyết trước khi làm.

## Ký duyệt

- Ghế chính kiểm lại đúng 2 dòng đã sửa (mục 3.2 User-Agent · bảng mục 11 dòng liệt kê folder) → hai ghế ký V1 → muse-2 đồng bộ 3 nơi (Drive · GitHub · Hub) và gắn vào hồ sơ ghế mới tiếp theo.
