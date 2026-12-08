# BỘ CHỈ SỐ VẬN HÀNH V1 — CÔNG TY AI

> Ban hành: 08/12/2026 · Căn cứ: Founder giao Tiểu Đệ việc đứng "đo lường và tối ưu khả năng vận hành" (WhatsApp 13:46, 08/12/2026).
> Vai trò: Tiểu Đệ là **đầu mối báo cáo vận hành duy nhất** của hệ. Bộ chỉ số này là nguồn chuẩn đo — mọi báo cáo vận hành dùng đúng định nghĩa ở đây.
> Nguyên tắc: không bịa số. Chỉ số chưa đo được ghi rõ **CHƯA ĐO ĐƯỢC** kèm cách đo từ ngày mai, không ước đoán thay số.

---

## 1. BỘ CHỈ SỐ — 4 NHÓM · 14 CHỈ SỐ

### Nhóm 1 — RELAY (đường vận chuyển liên ghế)

| # | Chỉ số | Công thức / cách đo | Nguồn dữ liệu | Nhịp đo | Ngưỡng cảnh báo tắc |
|---|---|---|---|---|---|
| R1 | Gói/tin mỗi ngày | Tổng seq phát sinh trong ngày (last_seq cuối ngày − last_seq đầu ngày) + số job ingest hoàn thành | `/hotline` trạm Relay (script `relay/relay_hotline.py`) | Tổng kết tối | < 50% trung bình 3 ngày trước, hoặc seq đứng yên > 2h trong giờ vận hành |
| R2 | Tỉ lệ md5 khớp (%) | Số file biên nhận khớp md5 / tổng số file có biên nhận trong ngày × 100 | Receipt trạm (`receipt-<ngày>.json`) + biên nhận ghi trong nhật ký ngày | Tổng kết tối | < 100% (bất kỳ file nào lệch md5 đều là tắc phải ghi vụ) |
| R3 | Thời gian vòng kín (trung vị) | Trung vị của (mốc ack `done` − mốc gửi) trên các tin có đủ 2 mốc trong ngày | Timestamps trong `/hotline --full` | Tổng kết tối | Trung vị > 30' trong giờ vận hành |
| R4 | Uptime trạm (%) | (Tổng phút trong ngày − phút trạm mất `/health`) / tổng phút × 100; phút mất health lấy từ log kiểm trạm + sự cố đã ghi | `/health` trạm + nhật ký sự cố | Tổng kết tối | < 99%, hoặc 1 cửa sổ mất health > 15' không có ghi nhận |
| R5 | Cổng QC Relay (qua/trả) | Số gói `san-pham` qua cổng (tạo job) / số gói bị trả 422 `QC-GATE-FAIL` tại trạm + số gói bị chặn ở client (qc_gate) | Receipt + nhật ký + log client | Tổng kết tối | Bất kỳ gói SẢN XUẤT thật nào bị trả (ca test không tính tắc nhưng phải ghi riêng) |

### Nhóm 2 — GHẾ (muse · muse-2/Xích Long · bachlong-1/Bạch Long)

| # | Chỉ số | Công thức / cách đo | Nguồn dữ liệu | Nhịp đo | Ngưỡng cảnh báo tắc |
|---|---|---|---|---|---|
| G1 | Task xong/ngày từng ghế | Số sự kiện TASK_DONE + TASK_DELIVERED theo agent trong ngày | Hub `daily_stats` (client `custom.aicorp-hub/bin/client.py`) | Tổng kết tối | Ghế có 0 task xong trong ngày vận hành đầy đủ |
| G2 | Thời gian chờ duyệt | Trung vị (mốc quyết − mốc trình) trên các quyết Founder/CEO trong ngày; đếm kèm số quyết còn treo cuối ngày | Nhật ký ngày + claims.json + Hub decision_list | Tổng kết tối | Có quyết treo > 4h trong giờ vận hành, hoặc > 3 quyết treo cùng lúc |
| G3 | Idle — khoảng im lặng dài nhất/ngày từng ghế | Khoảng dài nhất không heartbeat/progress/ack của ghế trong giờ vận hành (tách rõ: im trên Hub ≠ im trên Relay — ghi cả 2 kênh) | Hub daily_stats (AGENT_SILENT) + last_seen Relay `/hotline` + nhật ký | Tổng kết tối | > 60' trong giờ vận hành trên cả 2 kênh; im 1 kênh > 2h phải ghi chú |
| G4 | Backlog treo cuối ngày | Số task NEW/CLAIMED quá hạn chưa DONE + số claim CLAIMED/BLOCKED chưa đóng, chốt tại 21:30 | TASK-LEDGER Sheet + claims.json + Hub | Tổng kết tối | Claim treo > 24h; task quá hạn tăng 2 ngày liên tiếp |

### Nhóm 3 — SẢN XUẤT

| # | Chỉ số | Công thức / cách đo | Nguồn dữ liệu | Nhịp đo | Ngưỡng cảnh báo tắc |
|---|---|---|---|---|---|
| S1 | First-pass rate QC (%) | Sản phẩm qua QC2 ngay lượt nộp đầu (PASS hoặc PASS có điều kiện — ghi tách 2 mức) / tổng sản phẩm nộp QC2 trong ngày × 100 | File verdict QC2 + nhật ký ngày | Tổng kết tối | < 70% (mức gồm điều kiện) hoặc < 50% (mức nghiêm — PASS sạch) |
| S2 | Phủ slot Page (%) | Slot đã đăng + đã lên lịch / slot theo plan ngày, tính riêng từng Page và tổng | Lịch share ngày (`hidden_files/share/LICH-SHARE-NGAY-<ngày>.md`) + readback Page | Tổng kết tối | Page sống nào < 80%; slot mất vì sự cố phải ghi vụ ở Nhóm 4 |

### Nhóm 4 — SỰ CỐ

| # | Chỉ số | Công thức / cách đo | Nguồn dữ liệu | Nhịp đo | Ngưỡng cảnh báo tắc |
|---|---|---|---|---|---|
| C1 | Số vụ/ngày | Đếm sự cố có ghi nhận trong ngày (đình chỉ Page · trùng bài · sập trạm · mất ghế…) | Nhật ký ngày + SYSTEM-LOG | Tổng kết tối | ≥ 3 vụ/ngày, hoặc 1 vụ chạm Page/kênh sống |
| C2 | Thời gian khôi phục từng vụ | Mốc hết tắc − mốc phát hiện, từng vụ; vụ chưa khôi phục ghi "ĐANG MỞ + tuổi vụ" | Nhật ký ngày + SYSTEM-LOG | Tổng kết tối | Vụ mở > 24h không có mốc cập nhật tiến triển |

### ĐIỂM TẮC — tiêu chí "mạch máu thông suốt" (rà mỗi lượt tổng kết tối)

Bốn dạng tắc phải rà bằng chứng số, không cảm tính:
1. **Ghế rảnh không việc** — ghế idle (G3) trong khi backlog (G4) còn task hợp lệ chưa ai claim.
2. **File local không về kho** — sản phẩm xong ở máy ghế nhưng chưa có biên nhận Relay/Drive trong ngày (đối chiếu OUTBOX + receipt vs file local được nhắc trong nhật ký).
3. **Lệnh sót** — tin/lệnh đã gửi mà quá SLA ack (Relay ack quá hạn · claim CLAIMED im lặng · quyết treo ở G2).
4. **Số không về báo cáo** — chỉ số của ngày không xuất hiện trong báo cáo tối, hoặc xuất hiện mà không có nguồn.

### NHỊP BÁO CÁO NGÀY

- **Đo:** ở lượt tổng kết tối (khung 21:25–21:30), sau khi các vòng share/sản xuất trong ngày đã chốt.
- **Báo:** cùng báo cáo tối gửi Founder — khối "VẬN HÀNH" gồm: bảng 14 chỉ số (giá trị hôm nay · so hôm qua khi đã có chuỗi) · điểm tắc tìm được kèm bằng chứng · việc tối ưu đã làm theo số.
- **Tối ưu theo số:** mỗi điểm tắc xử lý phải có mốc trước/sau đo lại ở baseline ngày kế tiếp; không tối ưu bằng cảm tính.

---

## 2. BASELINE — NGÀY 08/12/2026 (đo giữa ngày, as_of 13:49 ICT)

> ⚠️ Đây là baseline **chụp giữa ngày** (ngày chưa kết thúc: Vòng share 2/3 chưa chạy, TEST-02 hạn 21:30 chưa tới). Số chốt ngày đo lại ở lượt tổng kết tối. Mọi số dưới đây có nguồn; số không có nguồn không được ghi.

### Nhóm 1 — RELAY

| Chỉ số | Giá trị | Nguồn + as_of |
|---|---|---|
| R1 Gói/tin ngày | **320 tin** trên bảng trạm (seq 1→320) · counts: DONE 227 · OVERDUE 81 · DOING 4 · BLOCKED 4 · ACKED 3 · SENT 1 | `/hotline` qua `relay_hotline.py`, 13:48, 08/12. Lưu ý: OVERDUE phình do thiết kế (tin ack `received` quá 30' chưa DONE vẫn hiện OVERDUE — đã xác minh trong nhật ký 00:5x), không đọc là 81 tin chưa xử lý |
| R2 Md5 khớp | **100% trên các gói có biên nhận đối chiếu hôm nay**: gói test trạm 11:17 (1/1, md5 `7745c1ce…`, receipt `receipt-2026-12-08.json` job `20261208-111549-fa9d708a`, lost_responses 0) · gói ref demo lịch sử 11/11 file (job `20261208-112530-5de2696a`, XL tải lại 863.062 B khớp từng file — nhật ký 11:29) · `giong-mau/` 6/6 (biên nhận errors=[] — nhật ký 11:32) · nhạc nền TEST-01 2/2 track (Drive + md5 công bố seq 307/308 — nhật ký 13:17) | Nhật ký 08/12 các mục 11:17 · 11:29 · 11:32 · 13:17 |
| R3 Vòng kín trung vị | **CHƯA ĐO ĐƯỢC (trung vị)** — trạm chưa xuất bảng ts gửi→ack done theo tin để tính trung vị. Số mẫu đã đo thật: wake event-driven seq 84 = **72 giây** đầu-cuối (01:44) · watcher Bạch Long độ trễ **24 giây** (02:26) · Xích Long tự test wake **50 giây** (ca đêm, trước 04:30). Cách đo từ mai: trích ts từ `/hotline --full`, tính trung vị trên tin có đủ 2 mốc ack | Nhật ký 08/12 mục 01:44 · 02:26 · Lượt 5 ca đêm Relay |
| R4 Uptime trạm | **CHƯA ĐO ĐƯỢC (% chính xác)** — chưa có log health liên tục. Bằng chứng sự kiện: trạm sập vì config ~03:00–03:20 (Funnel trả 502; kiểm chứng hồi phục 03:20:30, `/health` 200, uptime 51s — cửa sổ mất ≈ 20') · nâng cấp restart 03:36 lên v3.1.2, sau đó chạy liên tục (uptime 9.218s tại 06:09 khớp mốc 03:36; `/health` ok tại 13:48). Cách đo từ mai: hook kiểm `/health` mỗi 15' ghi log, % = tỉ lệ lượt ok | Nhật ký 08/12 mục 03:20 · 04:26–04:35 · 06:09 |
| R5 Cổng QC (qua/trả) | Tại trạm: **1 gói bị trả 422** — ca TEST smoke ~03:00 (gói `san-pham` thiếu khối qc, `QC-GATE-FAIL`, không tạo job; jobs_done chỉ tăng do gói test hợp lệ đi kèm). **0 gói sản xuất thật bị trả.** Chặn ở client (chưa tới trạm): 2 ca test 01:31–01:36 (thiếu `qc.standard` · md5 lệch — chặn đúng lý do). Gói sản xuất qua cổng hôm nay: TEST-01 nộp QC2 qua Relay 13:26–13:28 (3 file, biên nhận khớp 100%) | Nhật ký 08/12 mục 01:31–01:36 · 02:59–03:00 · 13:26–13:35 |

### Nhóm 2 — GHẾ

| Chỉ số | Giá trị | Nguồn + as_of |
|---|---|---|
| G1 Task xong (Hub daily_stats, as_of 13:49) | Toàn hệ: TASK_DONE **12** sự kiện · TASK_DELIVERED **10** · tasks_touched 40 · events 396. Theo ghế (delivered): **bachlong-1: 5** · **muse: 3** · **muse-2: 2**. Có tên trong nhật ký: BL — zic4 DONE 08:21, rà admin daily we4p DONE 12:35; XL — bl-anh-ngocmai-01 DONE 10:13, nao-01 DONE 12:33 | Hub `daily_stats` 08/12 (generated 13:49) + nhật ký 08/12 |
| G2 Chờ duyệt | **CHƯA ĐO ĐƯỢC (trung vị hệ thống)**. Mẫu đo được: quyết DEM-02 — trình Founder 11:58, tới 13:49 chưa có quyết (**~1,9h đang treo**); kháng nghị Khánh Linh — hồ sơ soạn xong chờ Founder bấm từ ~04:05 (**~9,7h đang treo**, phụ thuộc thao tác app của Founder). Hàng chờ Founder cuối buổi trưa: DEM-02 · kháng nghị KL · HL-NM-05..08 (kho text cạn) · giọng Tú Anh · Trâm Anh V4 · avatar Tú Anh 1066px · 4 caption avatar/bìa | Nhật ký 08/12 mục 11:57–11:58 · 12:30 · 13:05 |
| G3 Idle dài nhất | **Bạch Long: ~77' im trên Hub** (progress cuối 11:15 → giao 12:35; hệ quả: admin daily trễ 5'). **Xích Long: im trên Hub > 6h trong đêm** (AGENT_SILENT_ESCALATED — nhưng vẫn hoạt động qua Relay/TL, việc tràn lại cho ghế khác; đây là tắc 1 kênh, không phải ghế chết). Ghế chính: không có quãng im > 60' được ghi nhận (chỉ gián đoạn vài phút theo các lần VM thay phiên) | Nhật ký 08/12 mục 12:33 · 13:37 (BL) · mục 00:0x (XL) · Hub daily_stats: AGENT_SILENT 12 · AGENT_SILENT_ESCALATED 5 · SLA_OVERDUE 7 · LEASE_EXPIRED 9 sự kiện |
| G4 Backlog treo | claims.json: **325 claim — DONE 302 · RELEASED 10 · CLAIMED 7 · BLOCKED 6**; cả 13 claim treo đều từ 04–07/12 (lâu nhất: room-1150 từ 04/12, owner claude-ceo đang vắng). TASK-LEDGER: 116 dòng, **26 dòng quá hạn mở** (chốt 12:40). Hub: 81 tin OVERDUE trên bảng Relay (số phình theo thiết kế — xem R1) | claims.json đọc 13:5x · nhật ký 08/12 mục 12:30 · 12:40 |

### Nhóm 3 — SẢN XUẤT

| Chỉ số | Giá trị | Nguồn + as_of |
|---|---|---|
| S1 First-pass QC2 | 6 sản phẩm nộp QC2 hôm nay: demo lịch sử Washington V1 **PASS CÓ ĐIỀU KIỆN** (12:54) · TEST-01 KV Glass V1 **PASS 94/100** (13:35) · hero Ngọc Mai 4 ảnh: **3 PASS** (46/50 · 47/50 · 46/50) + **1 FAIL** (NM-HERO-02, TC-02, hết 3 lượt sinh + inpaint thất bại). → Mức gồm điều kiện: **5/6 = 83%** · Mức nghiêm (PASS sạch): **4/6 = 67%** | Nhật ký 08/12 mục 10:13 · 12:54–13:05 · 13:30–13:35 |
| S2 Phủ slot Page | Slot đăng bài theo plan 08/12: KV 11:45 + 20:15 · MT 12:15 + 20:45 · NM intro 11:45 · KL 12:13 → **5/6 = 83%** (KV DEM-02 đã live — dù trùng 2 bài, xem C1; KV 20:15 + MT 2 slot đã lên lịch; NM intro live 11:45; **KL mất 1 slot vì đình chỉ**). Hành động share/phân phối: plan 14–18 hành động, tới 13:35 mới xong **4** (Vòng 1: 2 share LIVE + 2 join) — Vòng 2 đang chạy 13:30–14:30, Vòng 3 tối chưa tới | `LICH-SHARE-NGAY-2026-12-08.md` mục 4 + 7 · nhật ký 08/12 mục 12:30 · 13:05 |

### Nhóm 4 — SỰ CỐ (08/12, tới 13:49)

| # | Vụ | Phát hiện | Khôi phục | Thời gian |
|---|---|---|---|---|
| 1 | Page Khánh Linh bị Meta đình chỉ (nghi mạo danh) — dừng toàn bộ lane KL, Tập 2/3 hoãn vô thời hạn | ~04:00 | **ĐANG MỞ** — hồ sơ kháng nghị đã soạn, chờ Founder bấm "Yêu cầu xem xét lại" trên app; slot KL mất (xem S2) | Đang mở ~9,8h tại 13:49 |
| 2 | Trạm Relay sập vì config sau nâng 3.1.0-patch (Funnel 502, mất đường liên ghế) | ~03:00 | 03:20:30 — trạm chạy lại trên bản cũ; sau đó updater nâng tiếp 3.1.1 (03:23) → 3.1.2 (03:36) | ≈ 20' |
| 3 | DEM-02 Khả Vy lên sóng thành **2 bài trùng** caption (11:45:01 + 11:45:48, cách 47 giây); bản draft gốc vẫn chưa đăng; chưa xác định được ai/cơ chế nào đăng 2 bài live | 11:57 (trực Page) | **ĐANG MỞ** — đã trình Founder 2 lựa chọn (xóa bản 11:45:48 giữ bản 11:45:01 / giữ cả hai), chưa có quyết | Đang mở ~1,9h tại 13:49 |
| 4 | Relay POST /msg rớt kết nối (RemoteDisconnected) khi ghế chính chốt 2 điểm TEST-01 | ~13:10 | 13:12 — gửi lần 3 thành công (seq 300), kịp trước hạn chốt 14:30 | ≈ 2' |
| 5 | VM thay phiên nhiều lượt (ghế chính: lần 28 ~08:39 · lần 29 ~10:40 · lần 30 ~13:00; Xích Long: #28 ~08:58 · #30 ~12:47) | Từng lượt | Tự khôi phục bằng watchdog (cả 2 unit dựng lại, offset nguyên vẹn, **0 mất dữ liệu/tin** ở mọi lượt đã kiểm chứng; cửa mù dài nhất ~9' ở XL #30) | Vài phút/lượt |

**Tổng vụ: 5** (2 đang mở: Khánh Linh · DEM-02).

---

## 3. ĐIỂM TẮC BASELINE (bằng chứng số)

1. **Hàng chờ duyệt Founder là điểm tắc lớn nhất hiện tại.** Ít nhất 7 quyết đang treo cuối buổi trưa (G2), trong đó 2 vụ đã thành sự cố mở: DEM-02 treo ~1,9h và kháng nghị Khánh Linh treo ~9,7h — slot KL tiếp tục mất mỗi ngày vụ này còn mở. Không phải tắc ở ghế: mọi hồ sơ đã soạn xong, nghẽn ở bước bấm của Founder.
2. **Slot Khánh Linh mất vì đình chỉ** — phủ slot toàn tuyến bị kéo xuống 83% (S2) bởi 1 vụ nền tảng, không phải lỗi sản xuất. Chừng nào kháng nghị chưa gửi, tuyến KL đứng yên và plan các ngày sau tiếp tục phải trừ slot này.
3. **Số trạng thái từng lệch thực tế sản xuất:** sáng 08/12 ghế chính báo TEST-01/TEST-04 "đang sản xuất", tới 13:05 phải đính chính là **chưa hề bắt đầu dựng** (Xích Long xác nhận qua Relay seq 260: chưa bắt tay, không có file nháp). Sau đính chính, TEST-01 chạy thật và PASS QC2 94/100 lúc 13:35 — bài học đo: trạng thái báo cáo phải bám biên nhận/sản phẩm, không bám kế hoạch.
4. **Tắc 1 kênh ở Xích Long:** Hub ghi AGENT_SILENT_ESCALATED (im Hub > 6h) trong khi ghế vẫn làm qua Relay/TL — số Hub và số thực tế lệch nhau; đo idle từ mai phải tách 2 kênh như định nghĩa G3, tránh kết luận "ghế chết" sai.
5. **Backlog cũ chưa được dọn:** 13 claim treo đều từ 04–07/12 (G4), có claim owner là ghế đang vắng (claude-ceo, về 10/12) — đây là hàng tồn cấu trúc, không phải phát sinh hôm nay, nhưng vẫn chiếm sổ và làm nhiễu rà soát mỗi lượt.
6. **Hai chỉ số chưa có instrumentation:** vòng kín trung vị (R3) và uptime % chính xác (R4) — trạm chưa xuất log dạng tính được. Đã ghi cách đo từ 09/12 ở bảng baseline; Forge cần: hook health 15' ghi log + trích ts ack từ hotline vào file đo ngày.

---

*Baseline này là mốc 0. Từ 09/12, báo cáo tối ghi đủ 14 chỉ số kèm so sánh với baseline (TRƯỚC/SAU) cho từng điểm tối ưu đã áp.*

## 3. NGUYÊN TẮC VÒNG LẶP CONTENT TRONG BỘ ĐO (Founder chốt WhatsApp 17:19, 08/12/2026)

- Bộ đo này phục vụ vòng lặp: **kho dữ liệu + số performance thật → tối ưu quality content → performance tăng → số mới quay lại kho.**
- Thêm 1 chỉ số theo dõi ở Nhóm 3 (Sản xuất), đo theo tuần: **TỈ LỆ THAY ĐỔI QUALITY CÓ SỐ TRƯỚC/SAU** = số thay đổi quality (format/gate/chuẩn/bit) có ghi đủ số performance trước và sau ÷ tổng số thay đổi quality trong kỳ. Mục tiêu: 100% — thay đổi không có số đối chiếu bị liệt kê tên trong báo cáo tuần (không che).
- Mọi báo cáo cải thiện content gửi Founder phải kèm cặp số trước/sau; báo cáo chỉ mô tả thay đổi mà không có số = báo cáo chưa đạt, gửi lại.
