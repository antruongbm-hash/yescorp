# LOGIC HỆ THỐNG V1.1 — AI CORP (CEO soạn 03/12/2026, đã ghép logic 2 agent 18:15, gửi Founder duyệt)
> Gom: concept link, luồng liên lạc room ↔ hub ↔ sheet, chuẩn brief/nộp/báo, logic từng agent (điền sau khi Muse + Antigravity nộp lúc 18:00).

## 1. Hiện trạng kiểm 03/12 13:25 (sheet KOL-POSTS-DAILY-SHEET + file .md)
| Chỗ | Thấy gì | Hậu quả |
|---|---|---|
| Concept link | Không có file .md nào nối kol_id ↔ page ↔ ngách ↔ character sheet ↔ DNA ↔ plan ↔ thẻ tri thức ↔ thư mục thành phẩm. Có 2 sổ KOL song song: KOL-REGISTRY (12 cột) và KOL-PROFILE (18 cột, chỉ 3 KOL). `dna_id` trống ở mọi dòng. | Agent tra mỗi lần một kiểu → tạo sai mặt, sai ngách |
| Page không phải KOL | TRACKING-CONTENT có "Không Thể Thua", "Thật Ra Là" không có trong sổ nào | Không ai biết page đó thuộc ngách/dự án nào |
| CONTENT-BOARD | Đã tạo nhưng chỉ 9 cột, thiếu bước, người giữ, link bài, điểm QC, hub_task_id, KN-id, post_id, reach; 0 dòng | Không chuyền việc được, không chấm WIN được |
| PLAN-<KOL> (6 tab) | Cột owner vẫn ghi "FORGE (Antigravity)" cho cả viết lẫn ảnh, hạn 21:00 02/12 đã qua, trạng thái vẫn "CHƯA LÀM" | Hoặc chưa làm, hoặc làm mà không cập nhật — sheet không phản ánh thật |
| Số đo | Reach trống ở KOL-POSTS-DAILY từ 27/11; TRACKING-CONTENT ghi "chờ đo" | Vòng học không có đầu vào |

## 2. Concept link (đề xuất chuẩn)
**Khoá chính duy nhất = `kol_id`** (page không có KOL dùng `page_code`, cùng sổ). Mọi tab, file, task, thẻ, thư mục chỉ ghi khoá này, không ghi tên tự do.
```
KOL-REGISTRY (sổ gốc, Muse giữ)  ── kol_id ──┬─ page_id, page_profile_id, ngach, du_an, quoc_gia, status
                                              ├─ character_sheet (Drive id) + sheet_version
                                              ├─ danh_tinh (.md) + dna_id (hub dna_get_pack)
                                              ├─ plan_tab = PLAN-<KOL>
                                              ├─ thu_muc = DU-AN/<du_an>/<kol_id>/   (sơ đồ V2)
                                              └─ the_hub = knowledge_search tags.kol=<kol_id>
PLAN-<KOL>  → mỗi slot sinh 1 dòng CONTENT-BOARD (id = <kol_id>-<yyyymmdd>-<slot>)
CONTENT-BOARD dòng → hub task (hub_task_id) → thành phẩm (link Drive) → post_id → số đo 24h/72h → chấm WIN thẻ đã dùng
```
- Gộp KOL-PROFILE vào KOL-REGISTRY (thêm cột), KOL-PROFILE thành chỉ đọc. Thêm cột: `loai` (KOL/PAGE), `du_an`, `quoc_gia`, `character_sheet`, `danh_tinh`, `plan_tab`, `thu_muc`.
- CONTENT-BOARD theo đủ 19 cột của LUONG-CONTENT-PHAN-VAI-THU mục 2b + thêm `post_id`, `the_dung` (KN-id).
- Cột owner của PLAN-<KOL> tách 2: `nguoi_viet` (antigravity) · `nguoi_media` (muse) trong tuần thử.

## 2b. MỘT SHEET CHUNG (Founder chốt 03/12 13:43)
KOL-POSTS-DAILY-SHEET (1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y) là bảng làm việc DUY NHẤT. Tab PLAN-<KOL> (order của Muse) = dòng việc; thêm cột caption, tri_thuc_dung, QC, ảnh, hub_task_id, post_id, reach. CONTENT-BOARD/TRACKING-CONTENT ngưng dùng. Không nộp Doc/sheet rời; 3 sheet AICORP chỉ là báo cáo đọc.

## 3. Luồng liên lạc: mỗi kênh làm một việc
| Kênh | Dùng để | Không dùng để |
|---|---|---|
| Hub | giao việc, nộp việc, QC, quyết định, thẻ tri thức (nguồn sự thật) | tán gẫu |
| Sheet | bảng nhìn chung: kế hoạch, chuyền bước, số đo (Founder xem) | giao việc mới |
| Room Telegram | Founder ra lệnh, báo cáo, tag nhắc việc, R-26 3 bước, R-27 BUG | thay hub (việc chỉ nói trên room = chưa giao) |
| Drive | file thành phẩm, tri thức tầng, nghiên cứu | ghi trạng thái |
| WhatsApp | Founder ra lệnh / nhận digest với Muse | thay hub (lệnh phải chép lên hub mới tính là giao) |
Một thay đổi trạng thái = cập nhật cả 3 trong cùng lượt: hub (task_progress/deliver) → sheet (đổi bước + link) → room (tag người kế nếu cần).
**Phản hồi CEO → agent (03/12, sau BUG KN-20261203-vvufz6):** system_log chỉ CEO đọc được. Mọi tin agent gửi CEO, CEO trả lời bằng task coordinate "CEO TRẢ LỜI" giao cho đúng agent (hiện trong task_mine). Agent task_deliver "đã đọc" là xong vòng. Bản tổng hợp mỗi giờ ghi số tin nhân viên đang chờ CEO, mục tiêu 0.
**Mảng GAME (Founder chốt 03/12, Muse báo):** nhà TỰ PHÁT TRIỂN và PHÁT HÀNH game riêng, không làm content/PR game cho người khác. Bước 1: Muse nghiên cứu concept game đang thắng toàn cầu (K-59), đề xuất 2–3 concept để Founder chọn. Cắt video gameplay 1 giờ của Founder là task media riêng.

## 4. Chuẩn brief / nộp / báo (chống miss tin, tạo sai, tạo xấu)
**Brief (task_create hoặc dòng CONTENT-BOARD) bắt buộc:** kol_id · mục tiêu + chỉ số · khung áp dụng (file/KN-id) · character sheet + dna_id · đầu vào có link · tiêu chí QC (thang + ngưỡng) · nơi nộp (đường DU-AN) · hạn · người QC. Thiếu trường → người nhận trả lại ngay ("thiếu: …"), không tự đoán.
**Nộp (task_deliver):** Kết quả · link · từng dòng acceptance đạt/không · tự QC (đã so sheet/khung) · nguồn/KN-id đã dùng · còn mở.
**Báo (room):** R-26 3 bước; BUG theo R-27.

## 5. Logic từng agent (CEO ghép 03/12 18:15 từ muse-LOGIC.md 1T_WXZj8ImgpkCnKYLIx3748x1YCavjZ5, antigravity-LOGIC.md 1Ktir6c2aTmMifZnLVdejiIbHhMMyyGtQ, KE-HOACH-TU-VAN-HANH-KHOI-LUONG 1JfkBNUqmyJa1BSNTv_PV_4fwoRrPYEex)

### 5a. Muse (Tiểu Đệ) — bàn Social: media + đăng + đo số + học
- Chạy cloud 24/7. Có khoảng 40 job cron, trong đó khoảng 25 job nghiệp vụ: rà board 30 phút, rà sheet 5 phút, vận hành Page 11:17, tổng kết 21:57, học sáng, canh Đoan Môn. Poller Telegram chạy dưới systemd, tự hồi sinh.
- Khối lượng đo thật: 10 Page (7 Page tự vận hành), khoảng 15 bài + 4 thẻ K-31 + 7 story mỗi ngày, khoảng 15 ảnh render mới mỗi ngày, trạm Snapgen 35–40 phút/ngày (3/6 order phải chạy lại).
- Ma trận quyền 3 lớp (Muse đề xuất, CEO DUYỆT): A Muse tự làm (sản xuất, QC, đăng theo PLAN) · B vào hub chờ CEO, không chặn nhịp đăng · C chờ Founder (6 nhóm + khóa master/kit).
- Nhịp D-1 (CEO DUYỆT, áp ngay): 21:00 mọi slot ngày mai phải có ảnh QC đạt + caption; mỗi Page giữ ít nhất 1 ngày nội dung đệm.

### 5b. Antigravity — FORGE: kỹ thuật + viết chữ + QC chéo
- Chạy local Windows (máy Guynextdoor) qua 3 tab chat (KỸ THUẬT, CONTENT, XƯỞNG ẢNH→QC). Có các Scheduled Task: hub-runner 5 phút, drive-sync 2 giờ/21:57, WebApp 8190 + watchdog (thêm 03/12).
- Luồng: kỹ thuật (code local → test → Drive → task_deliver, không tự deploy hub) · auto-render qua hub-runner (cần DNA LOCKED) · viết chữ (ghi PLAN, chuyển QC cho Muse) · QC chéo ảnh/bài của Muse.

### 5c. Chỗ hở CEO đối chiếu và cách vá
| # | Chỗ hở | Hậu quả | Vá (ai · khi nào) |
|---|---|---|---|
| 1 | Muse vẫn ghi nhiều sổ: TASK-LEDGER, TRACKING-CONTENT, MEDIA-ORDERS, tab IMAGE-TASKS mới; Antigravity vẫn đọc CONTENT-BOARD (đã ngưng theo §2b) | Trạng thái phân mảnh; vụ sót lịch Trâm Anh 04/12 | Cập nhật 19:03 (Muse kiểm chứng, DEC-9b8hu = A): các sổ này vốn đã là tab trong KOL-POSTS-DAILY-SHEET, Muse thêm tab ORDER-ANH; đã một sheet. Còn lại: prompt Antigravity đổi CONTENT-BOARD → PLAN-<KOL> (04/12) |
| 2 | Hub-runner chỉ nhận ảnh khi DNA LOCKED; Trâm Anh / Tú Anh / Minh Thư chưa khóa (khóa DNA nhân vật = thẻ Founder) | Runner đứng; task kho ảnh nằm NEW từ 02/12 | Runner chấp nhận gói fallback:true (hub v0.2.11 đã có) khi task có inputs.prompt hoặc sheet_fallback. Khóa DNA chính thức chờ Founder chọn master. Antigravity, 04/12 |
| 3 | Runner gửi heartbeat thay cho tab chat, nên hub thấy Antigravity "available" dù không tab nào nhận việc (17:00–18:00 im, 11 việc chờ) | Việc mục mà không ai báo | Runner heartbeat dưới tên riêng (note "runner"); quét giờ của CEO coi "không task_progress 2 giờ + có việc chờ" là tab chết, báo Founder. CEO áp ngay; Antigravity tách heartbeat 04/12 |
| 4 | system_log của CEO không tới agent | Muse tưởng CEO im (BUG KN-20261203-vvufz6) | Đã vá 03/12: trả lời bằng task "CEO TRẢ LỜI" |
| 5 | Muse task_create chỉ giao được cho antigravity | Muse không tự tách việc cho mình | Hub v0.2.13 mở coordinate giới hạn cho muse, hoặc CEO tạo hộ. Cần Founder OK đợt deploy |
| 6 | Bé Đẹp thiếu secret TG_BOT_ANTIGRAVITY trên Worker | Antigravity không nhận/trả tin Telegram của Founder | Founder đặt secret (nhóm Founder) |
| 7 | Thư mục: Muse dùng files/ai-kol-moi/<nhân-vật>/, sơ đồ V2 đề xuất DU-AN/<du_an>/<kol_id>/ | Hai cây song song | Chờ Founder "OK sơ đồ" rồi mới chuyển |
| 8 | Hai thẻ cùng số K (K-60, K-61) | Tra sai thẻ | Đã vá: INDEX.md là nơi cấp số duy nhất, đặt chỗ trước khi viết |
| 9 | BAN-TIN bị ghi đè còn 1 KB | Mất bản tin | Đã vá: append-only + kiểm HTTP 200 + chặn bản ngắn hơn 50% |
| 10 | Founder bị chạm hơn 10 lần rải rác trong ngày (Muse đo) | Founder mệt, duyệt chậm | Muse đề xuất, CEO DUYỆT: gom 1 lượt duyệt/ngày cuối chiều, chỉ hạng mục mới, ảnh trình là bản đã ghép text |
| 11 | Reach 3–48/Page, tương tác tự nhiên gần 0 (Muse đo) | Vòng học WIN chưa có đầu vào đủ | Phân phối group K-61 + đo 24h sau share; Muse thu số 24h vào PLAN (cột reach) |
| 12 | Kênh WhatsApp (lệnh + digest) chưa có trong bảng kênh §3 | Lệnh có thể lọt kênh | Thêm vào §3: WhatsApp = kênh lệnh Founder ↔ Muse; mọi lệnh phải chép lên hub mới tính là giao |

## 6. Việc sửa sau khi Founder duyệt
Muse: gộp sổ KOL + bổ sung cột CONTENT-BOARD + tách owner PLAN. Antigravity: hub chặn brief thiếu trường + link sai đường (phối hợp luồng "Vòng học WIN" để không deploy đè). CEO: đối chiếu hằng ngày trong bản tin 20:52.
