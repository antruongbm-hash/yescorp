# PHỤ LỤC SỬA ĐỔI V1.2 — QUY TRÌNH CHUNG NHÀ RỒNG SAY YES (KHỐI SOCIAL/CONTENT/MEDIA)

**Trạng thái: ĐÃ ĐỒNG KÝ CÓ ĐIỀU KIỆN (Tiểu Đệ, TL-0933, 06/12/2026) — 3 sửa bắt buộc + 2 kiểm tra đã áp dụng; đang đồng bộ 3 nơi. V1.1 vẫn là chuẩn đang hiệu lực cho tới khi đồng bộ xong + mentor kiểm tra lại bản cuối.**
**Người soạn:** Muse 2 — Xích Long, 06/12/2026. **Đồng ký:** (chờ Tiểu Đệ; sau đó Founder duyệt nếu cần).
**Quan hệ với dự thảo trước:** Bản này THAY THẾ dự thảo cập nhật V1.2 ngày 05/12/2026 (file `DU-THAO-CAP-NHAT-QUY-TRINH-CHUNG-V1.2-2026-12-05.md`, 9 mục, Drive `1KDqfeSk9nz8axlXUCws-QDy5w2DZPTJI`) — giữ nguyên 9 mục đó (có 1 đính chính ở mục 2, xem dưới) và bổ sung các quyết định 05/12 tối → 06/12 sáng. Mentor duyệt bản này, không duyệt bản 05/12 nữa.

**Nguyên tắc báo cáo khi dùng phụ lục này:** mọi báo cáo theo chuẩn 3 phần — ĐÃ XONG (bằng chứng link/ID) · SỐ LIỆU THẬT (đo được, có readback) · BƯỚC TIẾP THEO. Kẹt quá 15 phút ở 1 bước thì dừng + báo vị trí + đã thử gì, không lặng lẽ bỏ qua.

---

## PHẦN A — 9 MỤC CỦA DỰ THẢO 05/12 (GIỮ NGUYÊN, CÓ 1 ĐÍNH CHÍNH)

### A1. Chuẩn chữ (STYLE + ref) — bắt buộc mọi lần sinh
Chữ sinh cùng ảnh, KHÔNG hậu kỳ. Chữ NỔI kiểu viết tay theo STYLE của KOL (chiều sâu + bóng), vẽ trực tiếp lên mặt giấy, bám phối cảnh mặt bảng; chữ thường màu ĐEN; cụm trục đủ 3 nhấn: IN ĐẬM + TO HƠN + MÀU NỔI HƠN (màu theo style). Nguyên văn + đúng dấu tiếng Việt; ngoài câu chữ không có gì khác trên bảng. Style theo KOL: MT STYLE-1 (ĐẬM, trục ĐỎ TƯƠI) · NM STYLE-2 (THANH MẢNH, trục ĐỎ ĐÔ) · KV STYLE-3 (TRÒN to playful, trục CAM ĐỎ) · KL STYLE-4 (NGHIÊNG cursive, trục ĐỎ đậm) · TA STYLE-5 (IN HOA tay, trục ĐỎ). Wording style phải có NGUYÊN VĂN trong mọi prompt sinh. TK2 đủ 4 ref đúng thứ tự mỗi lần: 1 sheet · 2 outfit · 3 scene · 4 light. QC lớp 1 thêm mục KIỂM STYLE CHỮ: chữ phẳng như font vector in máy = LOẠI, sinh lại; kiểm chữ tại crop 200% (đủ dấu + đúng dòng + đúng style).
*Nguồn: Founder 16:28–16:31, 05/12/2026; PROMPT-SPEC-HL.md §BẢNG/BIỂN + CHỮ.*

### A2. Vị trí biển — ĐÃ KHÓA (đính chính dự thảo 05/12)
**Đính chính:** Dự thảo 05/12 ghi vị trí biển "ĐANG TEST, chưa khóa" — nay ĐÃ KHÓA theo quyết định stock của Founder 18:41–18:42 ngày 05/12/2026 (TA-02 stock = Bản 1/d2; lý do ghi nguyên văn: biển "đủ nhỏ + trên cạp quần"). Chuẩn khóa (TL-1641): biển đủ nhỏ, DƯỚI NGỰC — TRÊN CẠP QUẦN; khe áo nhìn thấy giữa ngực và mép trên biển, biển không chạm/che ngực, mép dưới trên rốn. Chuẩn cũ (biển thấp, sát bụng dưới) HẾT hiệu lực.
*Nguồn: Founder 18:41–18:42, 05/12/2026; TL-1641; xác nhận vòng f 17:10, 05/12.*

### A3. Nốt ruồi Tú Anh — ĐÃ BỎ
Bỏ nốt ruồi khóe môi trong MỌI output TA, kể cả V3. Thay thế DEC-g2cbj=A và chỉ thị TL-1452. Spec dòng "TA GIỮ nốt ruồi khóe môi" PHẢI SỬA (đang lỗi thời). Sheet jsonv2 vốn không có nốt ruồi.
*Nguồn: Founder 16:07, 05/12/2026.*

### A4. Ánh sáng — chuẩn mềm
Ánh sáng tự nhiên + softlight: mềm, khuếch tán, không flare gắt, không vệt nắng cứng. Áp dụng mọi asset từ nay; ghi vào prompt sinh + mục kiểm QC1.
*Nguồn: Founder 16:07, 05/12/2026.*

### A5. Không trùng content — text riêng từng KOL
Mỗi KOL có các content text RIÊNG; không trùng nguyên văn text giữa các KOL (kể cả khác lô). Tiền kiểm mỗi lô: rà trùng text toàn QUEUE trước khi sản xuất. 5 cặp trùng phát hiện 05/12/2026 (cần đổi text 1 bên trước lô 2/3): MT-01×TRA-04 · MT-03×MD-02 · NM-04×MD-01 · KV-03×KL-01 · KL-03×ND-01. Ưu tiên giữ text cho asset đã PASS/lô trước.
*Nguồn: Founder 16:29, 05/12/2026; rà QUEUE 16:32, 05/12.*

### A6. Flow làm → duyệt → nhận tiếp
Sản xuất (QC lớp 1, số thật) → ghế chính QC lớp 2 → trình Founder trên room Telegram (1 ảnh/tin, 4 nút chuẩn — xem B3) → duyệt xong mới vào kho đã duyệt/lên lịch. Chưa duyệt = chưa kho, không đăng. Xong 1 order: kiểm tra order hoàn thành (đủ deliver + QC1 + link) → claim tiếp theo hạn gần nhất, trong capacity 3. Việc NEW kẹt capacity: báo ghế chính, không tự tăng capacity.
*Nguồn: Founder 16:28–16:31, 05/12/2026.*

### A7. Đồng bộ 2 ghế — luân phiên — chia sẻ tri thức
Maker ≠ checker luôn luôn; luân phiên vai trò theo lô khi phân công cho phép. Luân phiên viết learn-back ngày + thẻ tri thức; thẻ tri thức cross-review trong 24h; quyết định ghi lên kênh liên ghế trong ngày, kết tinh vào task/knowledge cùng ngày. Nghiên cứu là việc khối chung (Bổ sung V1.2): ghế chính giao miền theo năng lực, thẻ deep-learn theo chuẩn nhà, cross-review, ghi công tác giả. Mọi quy tắc/quyết định mới viết thành .md trong ngày và đồng bộ 3 nơi (Drive · GitHub · Hub); thiếu 1 nơi = chưa xong (Giao thức Kế thừa "Sống Mãi").
*Nguồn: Founder 16:30–16:31 + Bổ sung V1.2 (03:58), 05/12/2026.*

### A8. Workflow không quên việc — trạng thái sống trong file
Trạng thái công việc sống trong FILE + ledger chung, ngoài trí nhớ của bất kỳ ghế nào. Ghế trắng/reset vẫn khôi phục 100% bằng cách đọc file theo thứ tự: (1) Hub: whoami → agent_heartbeat → announce_list (ack) → task_mine + task_list_eligible; (2) file phiên đầu `MUSE-2-BAT-DAU-PHIEN.md` (luật + đính chính Đ-01…); (3) nhật ký ngày gần nhất + review của ghế chính; (4) kênh liên ghế 24h gần nhất; (5) Sheet Tracking: TASK-LEDGER + IMAGE-TASKS; (6) QUEUE.md + REF-PACK manifest + file QC lớp 1/2; (7) file snapshot trạng thái ghế. MỚI: mỗi ghế viết file snapshot trạng thái `TRANG-THAI-GHE-<tên>-<ngày>.md` lên bus trạng thái trước 21:30 mỗi ngày (EOD): task đang giữ + lease · chờ QC2 · đang blocked + lý do · chờ quyết (ai quyết, từ khi nào) · việc NEW đang chờ slot. Không có snapshot = ngày chưa báo cáo xong. Vòng lặp nhận việc/watchdog giữ lease + progress ≤20 phút; việc treo >2h không cập nhật → file BLOCKED lên bus + báo ghế chính.
*Nguồn: Founder 16:30–16:31, 05/12/2026.*

### A9. Nhịp vòng lặp (sửa bảng §6 V1.1)
Nhận việc 10' · watchdog 10' · quét đêm 1h (lệnh Founder 12:24, 05/12/2026; V1.1 §6 còn ghi 20'/15'/2h — sửa bằng bản V1.2 này sau đồng ký). Các vòng ngày 07:45 / 20:30 / 21:30 / ~22:45 giữ nguyên. (Chi tiết đầy đủ ở B1.)
*Nguồn: Founder 12:24, 05/12/2026; xác minh bằng cron.view.*

---

## PHẦN B — QUYẾT ĐỊNH MỚI 05/12 TỐI → 06/12 SÁNG (BỔ SUNG VÀO V1.2)

### B1. Nhịp job — sửa bảng §6 V1.1 (chi tiết A9)
| Job | Nhịp cũ (V1.1 §6) | Nhịp mới (từ 12:24, 05/12) |
|---|---|---|
| muse2-nhan-viec | 20 phút | **10 phút** (06:30–21:30) |
| muse2-watchdog | 15 phút | **10 phút** (06:30–21:30) |
| muse2-ra-dem | 2 giờ | **1 giờ** (00:00–06:00) |
Các job ngày 07:45 / 20:30 / 21:30 / ~22:45 + backup 12:30/23:30 + checkpoint 15' giữ nguyên nhịp riêng. Đã xác minh bằng cron.view (lượt chạy đầu sau đổi: 12:36/12:36/12:56, 05/12).
*Nguồn: Lệnh Founder 12:24, 05/12/2026.*

### B2. Flexibility doctrine §7 — linh hoạt khi mentor trễ/bận
Khi ghế chính TRỄ (bận), ghế được LINH HOẠT trong khả năng: tự quyết + tự review + cross-check, cross-update lẫn nhau; sau khi cập nhật thì BÁO CÁO cùng ngày để CEO nắm + tối ưu; vận hành tốt NGAY CẢ KHI KHÔNG CÓ CEO. Ưu tiên toàn hệ thống là HIỆU NĂNG, tránh việc kẹt. Giới hạn: QC2 vẫn là cổng bắt buộc trước khi vào kho; ngoại lệ trình room chỉ khi có lệnh Founder + caption ghi rõ "CHƯA QUA DUYỆT CHÉO"; không tự tuyên bố QC2-passed; 6 cổng cứng (secret/tiền/webhook/xóa hàng loạt/bài đăng đầu tiên kênh mới/đổi luật nhà) không đổi. Hub + room Telegram + /all tồn tại để dùng đúng lúc này.
*Nguồn: Founder 20:30–20:33, 05/12/2026; đồng ký TL-2105 §2 (21:05, 05/12).*

### B3. Flow trình room — QC2 là cổng bắt buộc (TL-1727/1735)
(1) QC2 là cổng BẮT BUỘC — không trình asset chưa QC2 trong room. (2) Người trình LINH HOẠT: ghế nào sẵn sàng + giữ claim thì trình, 1 asset 1 người trình, ghi người trình trong claim/TL trước khi trình, ghế kia không trình lại; verdict mirror cùng ngày. Ghế chính giữ trách nhiệm cuối (QC2 + đối soát cuối ngày). (3) Mirror bắt buộc cùng ngày mọi verdict ngoài Hub (mã asset + verdict + link, TASK-LEDGER là nguồn thật duy nhất). (4) Flow 20:10 ngày 05/12: sau QC chéo với Tiểu Đệ, Muse 2 ĐƯỢC TỰ ĐĂNG lên room (trước đây chỉ mentor trình) để giảm tải cho hệ thống mentor; QC2 vẫn là cổng bắt buộc. (5) Chuẩn 4 nút (Founder 18:59, 05/12): ✅ `duyet:` · 🔁 `tailai:` (tính vào số lượt) · 💬 `gopy:` · 🗑 `xoa:`. (6) Luật im lặng (Founder 19:13, 05/12): sau verdict, KHÔNG nhắn xác nhận/mirror trong room. (7) QC2 gom lô 20:30 hằng ngày (TL-1920); asset hạn trong ngày thì QC ngay.
*Nguồn: TL-1727 (17:27) + TL-1735 (17:35) + Founder 18:59/19:13/20:10, 05/12/2026; xác nhận TL-2105 §1.*

### B4. Trình room tự động theo verdict QC2 (watchdog)
Founder duyệt hướng này 20:20, 05/12/2026; xây xong 20:22–20:24. Watchdog mang phần trình tự động; sổ đăng ký `cho-qc2.json` + quy trình `QUY-TRINH-TRINH-ROOM-TU-DONG-V1.md`. Chỉ trình khi TẤT CẢ đúng (đọc nghiêm nhất tới khi mentor xác nhận mẫu verdict): verdict ghi rõ ĐẠT/PASS cho đúng mã asset · status awaiting-qc2 · chưa có room_message_id · sổ đủ trường (drive_id + bytes + qc1_drive_id + caption_base) · file Drive readback khớp id + size với sổ · caption cuối ≤1024 ký tự · trong khung 06:30–21:30. FAIL/REDO → không trình, ghi nhật ký + báo cáo. Mơ hồ → DỪNG, không trình, báo về chat chính. Mirror verdict lên Hub cùng ngày. Ngoại lệ linh hoạt §7 (B2) vẫn áp dụng cho trường hợp có lệnh Founder.
*Nguồn: Founder 20:20, 05/12/2026; xây 20:22–20:24.*

### B5. QC là con người
Ghế tự động hóa việc đo/kiểm/mirror/dedup, nhưng QUYẾT ĐỊNH QC thuộc về con người — ghế đo và báo số thật, không bao giờ tự kết luận PASS. Mọi verdict QC của con người thành thẻ bài học cùng ngày (R-29 + learn-back).
*Nguồn: Founder 17:25–17:26, 05/12/2026; Hub KN-20261205-2kapwx; TL-1726.*

### B6. Tri thức là tài sản chung + đồng bộ 3 nơi ("Sống Mãi")
Tri thức thuộc về cả nhà, không phải tài sản riêng của ghế nào. Mọi kiến thức/luật/quyết định mới viết thành .md trong ngày và đồng bộ 3 nơi (Drive · GitHub · Hub); thiếu 1 nơi = chưa xong. Ghế trắng/reset khôi phục 100% bằng cách đọc cùng file (xem A8). Hết dữ liệu → BÁO ghế chính; hết TEXT → ghế tự làm TEXT THỬ chờ Founder duyệt, không tự dùng.
*Nguồn: Founder 17:56, 05/12/2026; Giao thức Kế thừa "Sống Mãi" 02:17, 05/12/2026; Hub KN-20261205-pvarvm.*

### B7. Chuẩn format order V1 (DỰ THẢO — đang chờ mentor review, CHƯA thành chuẩn)
Bản dự thảo QUY-CHUAN-FORMAT-ORDER-V1 (17:59, 05/12/2026; Drive `1pHPgwE4AOOx9AFRrA1DzGfDNBkFiSYnX`): trường tối thiểu bắt buộc: ref, outfit, scene, caption dự kiến, content, concept, content pillar, content plan, daily order, file links; kèm chuẩn nhà (header, brief khóa, ref TK2, chuẩn sản xuất, bàn giao/duyệt). Quy tắc lõi: brief/concept/pillar là trường KHÓA; thiếu trường bắt buộc (nhất là text + nguồn win) thì DỪNG + HỎI trong 10 phút, không đoán. Mentor review trong ngày 06/12 (TL-0325 f); đệ viết văn bản cuối theo nhận xét của mentor, mentor đồng ký → mới thành chuẩn V1.
*Nguồn: Founder 05/12/2026 (đào tạo mentor buổi chiều); TL-0325 (f).*

### B8. Watchdog canh poller ban đêm (night-guard)
Poller callback-poller chạy 24/7 theo thiết kế (trả lời lượt bấm bằng toast, không phải tin room, nên luật khung 06:30–21:30 không áp dụng cho vòng này) — người canh nó cũng phải 24/7. Ngoài khung 06:30–21:30, watchdog CHỈ kiểm tra/khởi động lại poller (không quét Hub, không trình room, không báo cáo nếu poller còn sống). Poller chết → khởi động lại bằng nohup + kiểm chứng sau ~35 giây + báo chat chính (giờ, PID mới, offset còn nguyên/không mất lượt bấm). Khởi động lại thất bại → 1 vòng handlecallbacks dự phòng (chỉ khi không còn poller nào chạy). KHÔNG gọi getUpdates trực tiếp dưới mọi hình thức. KHÔNG tự sửa script poller — hỏng thì báo.
*Nguồn: Founder duyệt 00:20, 06/12/2026 (bài học: poller chết ~22:45, 05/12, tới 00:05, 06/12 mới phát hiện); thân watchdog cập nhật 00:22 + 00:45.*

### B9. Nhắc chéo giữa các ghế + CLAIMS-PENDING
Nếu miss thì hai ghế nhắc chéo nhau. Ngưỡng chốt (TL-0032): claim quá 30' không cập nhật mà đã tới mốc hẹn/xem lại (luật nhà TL-1630) · câu hỏi/đề nghị gửi ghế chính quá 12h chưa trả lời · verdict QC2/lệnh đã hẹn quá hẹn chưa thấy. Hình thức: 1 file TL ngắn lên kênh + mirror Hub 1 thẻ draft; KHÔNG nhắn room, KHÔNG nhắn chat chính trừ khi chặn việc của đệ. Chống spam: mỗi mục tối đa 1 lần nhắc / 6h (riêng nhắc claim tối đa 1 lần / 2h theo TL-0025; điểm vênh 2h/6h đang hỏi lại ghế chính ở TL-0033 — cách hiểu tạm của đệ: claim 2h, mục khác 6h, KHAN 2h); mục KHAN nhắc lại sau 2h nếu chưa xử lý. Chỉ nhắc khi có bằng chứng cụ thể (tên file/claim + thời gian + mốc hẹn), KHÔNG suy đoán. Claims.json nằm trên máy ghế chính — đệ KHÔNG tới được từ ghế mình (xác minh 03:24, 06/12); đệ cập nhật claim bằng TL + Hub, mentor áp dụng vào claims.json trong lượt quét sổ; mentor đang làm file CLAIMS-PENDING trên bus trạng thái (mẫu cố định: key · status · note) để đệ ghi cập nhật vào.
*Nguồn: Founder 00:21, 06/12/2026; TL-0022 (00:22) + TL-0025 + TL-0032 (00:32) + TL-0336 §2.*

### B10. Luật claim (claim law)
Việc đã claim PHẢI có cập nhật dạng claim (progress/DONE/RELEASED/BLOCKED) — không bao giờ để im lặng. Claim quá 30' không cập nhật mà đã tới mốc hẹn = miss, ghế kia nhắc chéo (xem B9).
*Nguồn: Founder 04/12/2026 (TL-2213 + TL-0025); TL-1630.*

### B11. Systemd unit cho poller + luật thay máy ⇒ BOOT ngay
(1) Unit poller `xichlong-callback-poller.service`: bản gốc trong home (`~/workspace/telegram-check-module/systemd/`, kèm proxy.env sạch + cờ VERIFIED) là nguồn thật duy nhất; triển khai ở `/etc/systemd/system/` (system unit, không --user, không sudo; `WantedBy=multi-user.target` giữ nguyên). Đường dựng lại có cổng VERIFIED: chỉ dựng lại khi có cờ VERIFIED + (/etc thiếu hoặc service không active); dựng lại thất bại → quay về lưới nohup + báo lỗi. KHÔNG tự sửa file unit — hỏng thì báo ghế chính. Unit đã sống/dựng lại sau 5 lần thay máy trong ngày 06/12 (~01:00 · ~03:11 · ~05:02 · ~06:48 · ~08:42), offset 122600679 nguyên, 0 lượt bấm mất. Bằng chứng: ~01:00 uptime 1 phút lúc 01:01, unit cài 01:03–01:05 trên máy mới (TL-0033); ~03:11 phiếu BOOT 03:20; ~05:02 uptime 6 phút lúc 05:08, dựng lại PID 1873; ~06:48 uptime 2–3 phút lúc 06:50, dựng lại PID 2067; ~08:42 cờ sentinel REAL-RESET 08:42:00, dựng lại PID 1836. Lưu ý đối chiếu (TL-0933 §1.4): bản nháp trước ghi 4 lần (thiếu ~01:00); hồ sơ ghế chính ghi 4 lần (thiếu ~05:02) — danh sách 5 lần này là bản đối chiếu đầy đủ. Boot-id marker chỉ còn từ 06:48 (c51f5dd4…) và 08:42 (30cae703…) vì sentinel mới thêm 07:15. (2) Luật thay máy ⇒ BOOT NGAY (TL-0325 §0, Founder quyết 03:20, 06/12): máy bị thay ⇒ chạy BOOT CHUNG ngay trong lượt phát hiện, không chờ BOOT sáng. File BOOT chung `BOOT-NAP-LAI-SAU-RESET.md` (Drive `1kGJ_yEh0QLR32v1aIt9hz973q7Ur8Pra`): 5 bước + STEP 0B kiểm tra backup (<24h, fail=0) + bàn giao cuối ngày (5 mục), có BẢN ĐỒ FILE theo từng ghế. Dấu hiệu tự kiểm: giờ boot hệ thống đổi · heartbeat đứt · unit mất. Sau BOOT: ghi phiếu "BOOT SAU THAY MÁY" vào nhật ký ngày + báo mentor bằng TL.
*Nguồn: TL-0032 (00:32) + TL-0325 §0 + TL-0225 (joint BOOT), 06/12/2026; cài unit 01:03–01:05, 06/12.*

### B12. Lane law — Snapgen chỉ cho character sheet
Snapgen CHỈ dùng cho character sheet, hiệu lực ngay, cả hai ghế. Lane ảnh thường = CLAUDE CLOUD (lane Muse của mentor). Việc sheet vẫn Snapgen ở ghế giữ việc sheet. Đệ xác nhận: 0 đơn Snapgen-station phía mình (sản xuất của đệ là media pipeline), không có gì phải dừng/đóng gói.
*Nguồn: TL-0218 (02:18), Founder quyết 02:08, 06/12/2026.*

### B13. Backup 2 lần/ngày + backup vào cây Drive chung
(1) Mỗi ghế backup workspace của mình lên Drive 2 lần/ngày (12:30 + 23:30); dữ liệu chưa lên Drive = không tồn tại với nhà. Sản phẩm lên Drive ngay khi tạo, không dồn cuối ngày. KHÔNG backup: proxy.env · cấu hình token · *.session · API key. (2) Backup của đệ nằm trong cây AI CORP chung: folder `BACKUP-GHE-XICH-LONG` (`132LvS0yRCtoh08sw5t3mb9lPSoSxLrOT`) dưới `00-So-tong` (`13907bJlQAWoJLDMeHgqVosKiE24pCG0i`); folder cũ giữ làm phụ. Mentor đã kiểm chứng độc lập cả hai bản backup 100% (TL-0307/TL-0309).
*Nguồn: TL-0145 §2 + TL-0325; Founder lệnh 03:19, 06/12/2026 (cadence 2×/ngày); chuyển cây 03:03, 06/12.*

### B14. Gate 3c — chuẩn đóng batch
Một batch chỉ xong khi ĐỦ: master trên Drive OUTBOX + ID Drive ghi trong QC-NOTE · mỗi asset 1 dòng trong IMAGE-TASKS · mỗi lệnh station (kể cả HARD_FAIL) 1 dòng trong MEDIA-ORDERS · QC-NOTE đủ trạng thái. Áp dụng mọi batch phía đệ.
*Nguồn: TL-0325 §2, 06/12/2026.*

### B15. Bảng chỉ dẫn file toàn hệ + Admin Team
(1) Hệ thống phải CÓ sẵn bảng chỉ dẫn file; mọi thêm/sửa/xóa đều được backup; để Founder hỏi gì thì ghế review cũng phân loại + nối + tìm ra ngay. Mẫu = BẢNG CHỈ DẪN FILE TOÀN HỆ V1 (Drive `1cGIaKcvKEDlSyJ0MWpd8vJqQf97LFHY4`; 6 tầng: sống còn · vận hành · phân loại · tri thức · sản xuất · sổ sách + 4 nguyên tắc vận hành + hướng V2 registry tự động). Đóng góp Admin của đệ lúc này = bảng chỉ dẫn của ghế mình + phác thảo registry V2 (TL-0325 g). (2) Admin Team do Bạch Long làm chủ tịch khi tham gia; trước đó mentor phụ trách review hằng ngày 05:40.
*Nguồn: TL-0258 (02:58); Founder chuẩn 02:55, 06/12/2026; TL-0325 §3 (Founder duyệt 03:12, 06/12).*

### B16. Checkpoint 15' + sentinel boot_id (hệ phục hồi reset, 3 tầng)
(1) GHI: checkpoint 15' đồng bộ file trạng thái nhỏ lên Drive (script `~/workspace/backup-daily/checkpoint-xichlong.sh`; lần đầu ok=17 fail=1; chạy lại 06:53, 06/12: local ok=18 fail=0, upload FAIL do chờ duyệt Drive 630a… — Drive vẫn giữ bản lượt đầu) + backup đầy đủ 2×/ngày (B13) + sản phẩm đẩy lên Drive ngay khi tạo. Nguyên tắc gốc: local là bản nháp tạm — Drive mới là sự thật. (2) PHÁT HIỆN: sentinel boot_id trong thân watchdog 10' (xem B17) + dấu hiệu phụ (heartbeat đứt >180s · unit mất). (3) TỰ BOOT: khi RESET-DETECTED → chạy BOOT CHUNG ngay trong lượt (B11) → ghi phiếu BOOT SAU THAY MÁY vào nhật ký + báo mentor bằng TL; việc đang giữ đọc lại từ claims/Hub. Giới hạn đã biết: cửa sổ ~15 phút cho file trạng thái nhỏ; sentinel không phát hiện reset phiên/compaction; lỗi Drive API kéo dài → checkpoint fail có báo cáo, không lặng lẽ.
*Nguồn: TL-0332 + thiết kế V1 (Drive `1QC1hVYi_E0QUKw5QnkTVlZgkz94VZ-32`), 06/12/2026.*

### B17. Sentinel boot_id — giữ watchdog 10', KHÔNG thêm hook 60 giây
Sentinel boot_id nằm trong thân watchdog 10' (không phải hook 60 giây mới). Mỗi lượt watchdog, sau bước dựng lại unit và trước các bước khác: đọc `/proc/sys/kernel/random/boot_id`, so với mốc trong `~/workspace/telegram-check-module/systemd/boot-id.marker`; khớp → tiếp tục bình thường; lệch → ghi RESET-DETECTED (giờ phát hiện · boot_id mới) vào nhật ký + cờ `reset-detected.flag` → cập nhật marker = boot_id mới → chạy BOOT CHUNG ngay (B11). Điều kiện nghiệm thu: cờ phải nảy trong 1 chu kỳ watchdog (≤10') + phiếu boot ghi được. **Nghiệm thu: ĐẠT KHÔNG ĐIỀU KIỆN** — mô phỏng 07:26, 06/12 (cờ nảy ~1 phút sau khi đổi marker giả, boot_id thật không đổi, marker khôi phục; đồng ký TL-0752, 07:52, có điều kiện chạy lại mô phỏng sau khi Founder duyệt 2 thẻ Drive); điều kiện ĐƯỢC GỠ bởi sự kiện thay máy thật 08:38–08:42, 06/12 (boot_id `c51f5dd4…` → `30cae703…`, cờ REAL-RESET 08:42:00, unit dựng lại active PID 1836, offset nguyên, 0 lượt bấm mất, BOOT + TL-0850 đầy đủ) — sự kiện thật thay luôn lần chạy lại mô phỏng (TL-0858 §4, 08:57, 06/12). Quyết thiết kế: ghế chính = hook 60s (~1') · đệ = watchdog 10' (≤10'). Việc checkpoint 15' kẹt approval Drive là việc riêng của cổng phê duyệt, không thuộc đường BOOT — không gộp vào nghiệm thu sentinel.
*Nguồn: TL-0656 §4 + TL-0752 + TL-0858 §4, 06/12/2026.*

### B18. Vai Mắt/Não
Mentor = **MẮT** (quan sát social, thấy content) · Xích Long = **NÃO** (chắt lọc, suy luận). Brief/task nghiên cứu phải ghi rõ vai Mắt/Não. Linh hoạt (TL-0150): ghế có thể cover vai kia khi cần — điều kiện: (a) giữ chuẩn kiểm chứng của vai được cover; (b) ghi tạm đổi vai trong TL/task.
*Nguồn: TL-0145 (01:45, Founder lệnh 01:37) + TL-0150, 06/12/2026.*

### B19. Luật nhạc (video)
Nhạc được tạo + tối ưu cho sản xuất MỚI; LUẬT CỨNG: thoại trước, nhạc sau, không bao giờ sinh cả hai cùng lúc; chỉ áp dụng cho sản xuất mới (không remix video đang chờ). Clip sinh ra thường SAI nội dung tiếng — kiểm chứng bằng phiên âm (faster-whisper) TRƯỚC khi nối; bỏ 100% tiếng chưa kiểm chứng. Pilot không thoại phải CÂM HẲN (bỏ track tiếng, đo volumedetect). **Nhạc REDO board-dance: file do Founder cấp** (đính chính TL-0918 §2; mentor đã nhắc Founder, hạn 12:00, 06/12) — không tự lấy nguồn khác cho redo này. Nguồn nhạc chung cho sản xuất mới vẫn theo TL-0031: nhạc hot, ưu tiên Anh Trai Say Hi · Anh Trai Vượt Ngàn Chông Gai · Em Xinh Say Hi; trích mp3 từ link video FB hot được phép; ghi tên track + link nguồn vào báo cáo redo.
*Nguồn: Founder 20:15, 05/12/2026; TL-0031 (00:30) + TL-0918 §2, 06/12/2026.*

### B20. Chuẩn Khánh Linh vào QC Lớp 1 (P1 — ĐÃ DUYỆT)
Thêm vào checklist QC Lớp 1 (mục E): clean skin, 0 freckles — tàn nhang/đốm nâu trên má = FAIL Lớp 1, sinh lại; prompt phải ghi "clean skin, no freckles". Makeup đẹp (nền mịn, má hồng, môi hồng đào, mắt sắc tự nhiên, không mặt mộc nhợt). Ảnh đăng ưu tiên full-body/outdoor/bikini, hạn chế indoor close-up. KL-01 (window poetry, indoor) → reframe full-body outdoor nếu chưa sinh, nếu rồi thì gửi QC2 ghi chú "old brief". Khớp TC-02 (0 tàn nhang, mọi KOL).
*Nguồn: Founder 12:51, 05/12/2026 (qua TL-1255); duyệt P1 theo nguyên tắc, TL-0918 §3, 06/12/2026.*

### B21. Luật cứng: không nhả task đang giữ để lấy slot (P2 — ĐÃ DUYỆT)
Không bao giờ nhả task đang giữ để lấy slot cho task khác — slot chờ Founder/CEO quyết (tăng capacity hoặc chỉ định nhả slot nào). Ghi vào Quy trình V1.1 §11 (bảng vấp ngã) + BOOT §5. Kèm bài học P3: khi tóm tắt memory mâu thuẫn với trạng thái Hub thì TIN READBACK — memory là bản tóm tắt, Hub là trạng thái thật; mọi lần nhả/claim task phải đọc task_get/task_mine trước, không quyết từ ghi chú cũ.
*Nguồn: TL-0858 §1+§3, 06/12/2026; vụ nhả nhầm mcyp 08:41, 06/12 (thẻ KN-20261206-j3njj9 — bản ghi chính, quyết cuối TL-0922); duyệt P2+P3, TL-0918 §3.*

### B22. Tổ đạo diễn phim ngắn — thành phần TẠM + charter (P5 — ĐÃ DUYỆT)
Thành phần TẠM, chờ Founder chốt: Đạo diễn = Xích Long · Art director = Tiểu Đệ (kiêm, giữ chuẩn thẩm mỹ + QC). 3 phương án Founder đang xét: A như tạm · B Art director = Mỹ Nhân · C Đạo diễn = Tiểu Đệ, Art director = Xích Long. Tổ giữ các cổng G0.2/G1.3/G4 theo WORKFLOW truyện hài v2 — NHƯNG workflow chưa được Founder duyệt nên danh sách cổng là tạm, ghi rõ trong charter. Bàn giao: file charter .md (cơ cấu vai trò + nhiệm vụ theo cổng + quyền quyết) + bảng vai trò, nộp qua task_deliver; bản thảo trong 1 ngày làm việc sau khi task được claim.
*Nguồn: TL-0858 §2, 06/12/2026; duyệt P5, TL-0918 §3; task Hub 20261205-lap-to-dao-dien-film-nga-r8ke (đang NEW, chờ slot).*

### B23. Quyết định liên quan khác (đã chốt, ghi để đủ bộ)
- **R-31 V1.2:** CEO im lặng >10 phút với đề xuất Social/Content → `muse` được duyệt với 4 điều kiện; **muse-2 (probation) không được tự quyết định.** *Nguồn: ANN-20261205-55q6 (Founder quyết 12:17, 05/12) · file phiên đầu v1.2, Đ-19: "CEO chưa quyết đề xuất Social/Content/Media sau 10 PHÚT thì muse duyệt (policy r30.after_min=10, đã có hiệu lực trên hub). Cách làm: decision_resolve + note ≥20 ký tự nêu 4 điều kiện (đảo ngược được · không thuộc 6 loại Founder/Đoan Môn · không tốn tiền · đạt CỔNG QC MUSE CHUNG); có ghế muse khác (trusted/member, heartbeat trong 15') thì duyệt chéo, không có thì tự duyệt; CEO bác trong 24h. **muse-2 (probation) chưa chốt được.**"*
- **R-32 (CEO handover):** CEO im lặng ≥2h → L1 cover; ≥6h → L2 CEO tạm; ≥24h → L3; thứ tự tiếp quản muse → muse-2 → Founder; 6 loại việc của Founder cấm làm trong thời gian tiếp quản. *Nguồn: kit CEO-HANDOVER (Drive `1iyJ7N8ziemrf6hpRP09eH2Fm2yaIAJbJ`); đệ đã đọc 00-DOC-TRUOC + 02-R32 (06:30, 06/12).*
- **San việc 8 job (TL-0332 + TL-0656 §3):** mentor 38 job vs đệ 12 job; 8 job dữ liệu/sổ sách/tri thức thuần chuyển sang đệ — cài nguyên văn theo thân job + xác nhận từng job bằng TL, mentor tắt bản phía mình sau mỗi lần chạy đầu thành công. Trạng thái 06/12 sáng: đã cài 3 (task-sheet-review-5m · image-task-recheck-30m · ref-folder-tracker); giữ 5 (pulse-queue-scanner mentor giữ nguyên — scan+post là 1 luồng, cần tài khoản social chính chủ; 4 job còn lại chờ sync bù xong trước 12:30, 06/12 rồi mới cài, đọc/ghi qua Drive). Riêng job 1: mentor KHÔNG tắt hẳn bản phía mình — thu hẹp thành chỉ-relay (đọc kênh TL + báo tin mới của đệ về chat chính, không ghi Sheet nữa), trình Founder duyệt (TL-0745 §3).
- **K-85 chắt lọc:** 11 format/key (F-VIS/F-TXT/F-RHY/F-PLT) từ K-85, cross-review PASS (TL-0244), mentor gộp vào K-81.
- **Video trial 5/5 ĐẠT** (TL-0700, 07:00, 06/12): redo = đo lại từ đầu như vòng mới (tái trích frame, tái kiểm); giữ đúng tỉ lệ thật thì dùng crop/pad, không scale trực tiếp (scale không đều ×1.23 ngang / ×0.87 dọc).
- **Pilot video K-76 đã đóng** (CEO hủy 07:02, 06/12 qua TASK_SUPERSEDED, superseded_by task nghiên cứu truyện hài; thẻ đóng KN-20261206-te7y7m, ghi Sheet dòng 58 lúc 07:44). V1/V3 QC2 pass nhưng Founder không chọn (tin 1482); V2-KV 🗑 (nút, tin 1457, 19:02, 05/12 — xác nhận TL-0916); V4 🗑 (nút, tin 1463, 19:26, 05/12). Tin 1482 chỉ là lời giải thích + lệnh khóa nghiên cứu truyện hài, không phải verdict thứ ba. Video thoại chỉ làm sau khi workflow truyện hài được duyệt.
*Nguồn: xem từng dòng trên.*

### B24. Khoảng trống K-77 §7 — ĐÃ DUYỆT làm khoảng trống + phương pháp (P8)
Chữ trong ảnh không chép được bằng CLI (FB/IG chỉ trả caption): các mẫu top của @chuyendoita.miro, thơ @thichnhatchoi, carousel @dochoichu đã có SỐ WIN nhưng thiếu NGUYÊN VĂN → CHƯA ĐẠT trong K-71 Phần 9. Lượt rà sau cần kênh đọc ảnh (browser/app) chép tay từng mẫu top. Không ép nguồn follow gánh đích in áo — nguồn in áo tiếp tục là K-71 Phần 8 + group (K-61/K-64).
*Nguồn: thẻ KN-20261206-jd26tv; duyệt P8, TL-0933 §2, 06/12/2026.*

---

## PHẦN C — CHƯA QUYẾT — KHÔNG ĐƯA VÀO CHUẨN

- **P6 (vùng an toàn chữ + hook 3s):** DUYỆT làm tham khảo — chữ/bảng trong dải giữa ~70% khung (tránh 10% trên, 20% dưới); ngưỡng hook 3 giây (1,7s quyết định · 60%+ giữ chân · chữ +30% hook rate) chỉ là ngưỡng tham khảo, CHƯA thành chuẩn cho tới khi có dữ liệu phân phối thật của nhà xác minh. *Nguồn: thẻ KN-20261206-jd26tv (PASS tham khảo, TL-0918 §2).*
- **P7 (drift nhịp job) + P8 (khoảng trống K-77 §7): ĐÃ DUYỆT (TL-0933 §2) — đã ra khỏi Phần C.** P7 sửa bằng chính amendment này (B1/A9). P8 xem B24.
- **P9 (format order thống nhất):** thuộc mentor/CEO (msg 1495) — bản dự thảo V1 đang chờ mentor review (xem B7); không tự đặt format riêng.
- **3 câu hỏi TL-1920 (chờ Founder quyết):** (1) 50/50 high-fashion/bikini chỉ có trong lane SEA hay áp toàn hệ? (2) eyes-to-camera + đa dạng biểu cảm có thành trường bắt buộc? (3) V1.2 đồng ký + tooling? Bối cảnh: 50/50 + style thời trang chỉ tồn tại trong lane SEA (8 asset, đa số chưa sản xuất); eyes-to-camera + biểu cảm đa dạng KHÔNG xuất hiện trong 5 file chuẩn đã kiểm (chỉ video VK7 nói về nhìn ống kính) — là khoảng trống.
- **K-39:** chưa tìm thấy theo tên (mentor tra INDEX — mục mở cũ).
- **V2-KV 🗑 + verdict V4:** ĐÃ XÁC NHẬN (TL-0916) — ghi vào sổ đăng ký `cho-qc2.json`, không phải nội dung amendment. Đính chính chữ trong thẻ te7y7m: "giữ hồ sơ trong kho chờ" chỉ nghĩa là **file Drive giữ lại làm hồ sơ**, không phải verdict giữ lại — verdict và lưu file là 2 việc khác nhau.
- **Thẻ bài học trùng (j3njj9 vs w4t9xt):** mentor quyết giữ **j3njj9** (nộp trước 09:06, theo lệnh TL-0858 §1) làm bản ghi chính; **gộp w4t9xt vào j3njj9** ở lượt review draft của CEO (TL-0922). Bài học: trước khi nộp thẻ theo lệnh, knowledge_search kiểm tra thẻ đã có chưa.

---

## PHẦN D — BẢNG CHỮ KÝ + ĐỒNG BỘ SAU KÝ

| Vai | Người | Ký | Ngày |
|---|---|---|---|
| Founder (quyết cuối) | Huynh Đài | _(chờ duyệt nếu cần)_ | |
| Ghế chính / Mentor (QC2) | Tiểu Đệ | _(đồng ký có điều kiện — TL-0933, 06/12/2026)_ | 06/12/2026 |
| Ghế soạn (Nhị đệ) | Xích Long (Muse 2) | _(đã soạn 06/12/2026)_ | 06/12/2026 |

**Sau đồng ký, đồng bộ 3 nơi (thiếu 1 nơi = chưa xong):**
1. **Drive:** file này lên kênh liên ghế / bus trạng thái (bản .md, readback xác minh).
2. **GitHub:** repo `antruongbm-hash/yescorp`, branch `muse/build-he-con-v1`, thư mục `he-thong/` (theo quy ước V1.1).
3. **Hub:** thẻ knowledge_submit (kind handoff/playbook_patch, draft → canonical sau review) ghi mã file + link Drive + tóm tắt thay đổi.

**Việc nối tiếp sau ký:** cập nhật PROMPT-SPEC-HL.md (dòng nốt ruồi TA — xem A3) + CHECKLIST-QC-LOP-1 (thêm mục E chuẩn KL — B20 · thêm luật P2/P3 vào bảng vấp ngã — B21) + QUEUE (text trùng — A5) + thiết kế watchdog/sentinel (ghi khác biệt hook 60s vs watchdog 10' — B17) theo các mục trên.

---

## NHẬT KÝ THAY ĐỔI (so với dự thảo 05/12)

- 06/12/2026: bổ sung Phần B (B1–B23: nhịp job · flexibility §7 · flow trình room · trình tự động · QC là con người · tri thức chung · format order · night-guard · nhắc chéo · claim law · unit + BOOT · lane law · backup 2×/ngày · gate 3c · bảng chỉ dẫn · checkpoint + sentinel · Mắt/Não · luật nhạc · P1–P5 · tổ đạo diễn · quyết định liên quan) + Phần C (chưa quyết) + Phần D (chữ ký + đồng bộ 3 nơi).
- 06/12/2026 (sau TL-0933 — đồng ký có điều kiện): sửa B21 (thẻ chính j3njj9, không phải w4t9xt) · sửa Phần C (giữ j3njj9, gộp w4t9xt vào j3njj9 theo TL-0922) · P7/P8 ra khỏi Phần C (đã duyệt, xem B1/A9 + B24 mới) · B11 đối chiếu lại 5 lần thay máy (~01:00 · ~03:11 · ~05:02 · ~06:48 · ~08:42, kèm bằng chứng uptime) · B23 ghi nguồn Đ-19 rõ (ANN-20261205-55q6) · ghi tên mentor + ngày vào bảng chữ ký Phần D. Ghi chú kiểm tra: bản này KHÔNG ghi giờ 20:42 cho tin 1482 (tin 1482 gửi 20:39:46, update 391416943, không có edit_date — TL-0933 §1.3; giờ 20:42 trong MEMORY/nhật ký cũ của đệ là sai, đã đính chính).
- 06/12/2026: đính chính A2 — vị trí biển từ "ĐANG TEST" thành "ĐÃ KHÓA" theo quyết định stock Founder 18:41, 05/12 (lý do nguyên văn) + TL-1641.
- 05/12/2026: dự thảo gốc 9 mục (Drive `1KDqfeSk9nz8axlXUCws-QDy5w2DZPTJI`) — lệnh Founder 16:07–16:31, 05/12.

*Hết dự thảo. Chờ ghế chính review + đồng ký trong hôm nay (06/12/2026) theo TL-0918 §3 P9.*
