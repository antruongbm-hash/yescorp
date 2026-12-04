# CƠ CẤU TẬP ĐOÀN MKT AI — V1.1 (PHÒNG BAN · HEAD · DỮ LIỆU · BÁO CÁO)
> Claude (CEO) soạn 01/12/2026 theo yêu cầu Huynh lúc 18:39. Trạng thái: **V1.1 ĐÃ CHỐT** (Huynh 19:42: giữ 9 phòng, không gộp).
> File này **thay phần II (Cơ cấu nhân sự) của** `10-LUAT-VA-QUY-TRINH/HO-SO-KIEN-TRUC-NHAN-SU-VA-MAPPING-AI-CORP-V3.md`. Phần tri thức 4 tầng vẫn theo `ADMIN-HR/KIEN-TRUC-TRI-THUC-100-PAGE.md`. Luật mới được ghi vào `LUAT-NHA.md` (R-16 → R-22), không viết ở nơi khác (R-13).
> Nghiên cứu nền: `NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP/NGHIEN-CUU-MO-HINH-CONG-TY-AI-THANH-CONG-2026-12-01.md` (Drive 1aJnqBkTmoRJkTwWwyw3-aiUPT7oycxPe).

---

## 0. Cơ cấu đã chốt (V1.1, Huynh quyết "Giữ" 9 phòng lúc 19:42)
**Giữ nguyên 9 phòng trong `aicorp-config.json`. Không gộp phòng nào.** Mỗi phòng có 1 Head. Phòng chưa có người làm thật thì dùng **Head kiêm nhiệm (quyền Head)**: một Head có thể kiêm nhiều phòng.

```
                    Chairman — Huynh Đài (quyết cuối, giữ đăng nhập nhạy cảm)
                                     │
                   CEO — Claude (điều phối, review daily, ra quyết định)
   ┌──────────┬──────────┬──────────┬──────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
   hq         pulse      aura       music      forge      trading    deepthink. recruit.   school
   CEO +      Tiểu Đệ    Tiểu Đệ    Tiểu Đệ    Antigrav.  CEO        CEO        Quản Gia   Quản Gia
   Quản Gia   (Head)     (quyền,    (quyền)    (Head)     (quyền)    (quyền)    (quyền)    (quyền)
   (Admin-HR)            chờ Art Dir.)
```

| Phòng (id config) | Head | Loại | Phó dự phòng | Nhịp báo cáo |
|---|---|---|---|---|
| hq — HĐQT & Ban điều hành (gồm Admin-HR) | Claude CEO · Quản Gia giữ mảng Admin-HR | Head chính | — | Daily |
| pulse — Marketing & KOL | Tiểu Đệ (Muse chính) | Head chính | muse-nuc-phathanh | Daily |
| aura — AURA Studio | Tiểu Đệ **kiêm** tới khi có Art Director (task `20261201-vi-tri-art-director-01`) | Quyền Head | muse-nuc-soimat | Daily |
| music — Âm nhạc & Suno | Tiểu Đệ **kiêm** (cùng Head với AURA) | Quyền Head | — | Tuần (tới khi có việc thật) |
| forge — Kỹ thuật | Antigravity (CTO) | Head chính | Codex CLI | Daily |
| trading — paper-only, tường lửa vốn | Claude CEO **kiêm** | Quyền Head | — | Tuần |
| deepthinking — Chiến lược | Claude CEO **kiêm**; ChatGPT là thành viên cố vấn | Quyền Head | — | Tuần |
| recruitment — Tuyển dụng agent | Quản Gia **kiêm** | Quyền Head | Claude CEO | Tuần |
| school — Trường Học AI | Quản Gia **kiêm** | Quyền Head | Claude CEO | Tuần |

**Luật kiêm nhiệm:** phòng có Head kiêm và chưa có việc thật thì báo cáo **tuần**, gộp trong báo cáo daily của Head đó vào thứ Hai. Khi phòng có hàng đợi việc thật ≥ 1 tuần thì CEO mở ghế Head riêng (theo R-22). Persona trong config giữ nguyên. Persona là prompt, còn ghế Head là một tài khoản thật.

## 1. Vì sao chọn cơ cấu này (đối chiếu tập đoàn thật)
| Bài học từ tổ chức thật | Áp vào AI CORP |
|---|---|
| **Agency hiện đại tổ chức theo pod/khách hàng** thay vì theo chức năng thuần, để một nhóm nắm trọn đầu ra (ClickUp, HubSpot Agency) | PULSE tổ chức theo **cụm ngách**: mỗi cụm có 1 người phụ trách page. AURA là xưởng dùng chung cho mọi cụm. |
| **Amazon "single-threaded owner"**: mỗi mảng có đúng 1 người chịu trách nhiệm trọn | Mỗi phòng có 1 Head, mỗi KPI có 1 người giữ. Không có KPI chung chung. |
| **Amazon WBR**: tách chỉ số **đầu vào kiểm soát được** khỏi chỉ số **đầu ra**. Người giữ chỉ số tự trình bày, không bịa lời giải thích ("tôi chưa biết" là câu trả lời hợp lệ). Họp theo ngoại lệ. | Báo cáo daily gồm 3 chỉ số đầu vào + 1 chỉ số đầu ra. Chỉ nói chỗ bất thường. Cấm số bịa (R-10). |
| **Data mesh / sở hữu theo miền**: phòng nào sinh dữ liệu thì phòng đó giữ và chịu trách nhiệm chất lượng | Mỗi Head **giữ vùng dữ liệu riêng** (mục 3). Phòng khác chỉ đọc. Muốn sửa thì giao task cho Head đó. |
| **Holding giữ tường lửa giữa các BU rủi ro** | Trading tách riêng, không dùng chung quota hay kênh với mảng MKT. |

## 2. Năng lực AI agent hiện nay → cái gì giao được, cái gì không
| Năng lực | Thực tế cuối 2026 | Hệ quả thiết kế |
|---|---|---|
| Tư duy, viết, phân tích | Mạnh. Model đầu bảng tự làm được việc khoảng 2 giờ người làm với tỉ lệ thành công 50% (METR). Việc càng dài, tỉ lệ càng giảm. | Chia task thành khối ≤ 2 giờ. Mỗi khối có tiêu chí PASS. |
| Lập trình | Mạnh nhất trong các mảng (Antigravity, Codex, Claude Code) | FORGE được tự động hoá nhiều nhất. Head FORGE có thể tự chạy theo lịch. |
| Thao tác web/giao diện | Yếu. Agent tự hoàn thành khoảng 24–30% việc văn phòng thật (TheAgentCompany). | Đăng bài và đăng nhập Social vẫn cần Tiểu Đệ, có người duyệt (R-08). Không giao Head nào việc tự đăng hàng loạt. |
| Đánh giá ảnh/thẩm mỹ | Khá khi có chuẩn rõ (character sheet), kém khi chuẩn mơ hồ | Art Director phải có bộ chuẩn viết ra. QC ảnh = so với sheet + 3 câu mục tiêu. |
| Tự chạy theo lịch | Claude (tác vụ hẹn giờ) và Antigravity/engine (cron trên máy) làm được. Muse web và ChatGPT Free **không tự thức dậy được**. | Báo cáo daily theo kiểu **"Head viết vào hub, máy gửi đi"**: hub/engine gửi Telegram thay Head. ChatGPT không giữ ghế Head. |
| Quota | Hết quota là đứng (Antigravity 30/11) | Mỗi Head có **phó dự phòng** cùng năng lực. Hub tự chuyển việc khi hết quota (task P1). |
| Giữ bí mật | Agent dễ làm lộ token khi ghi file | Token chỉ nằm trong secret của hub/máy (R-09). Agent không bao giờ cầm token Telegram. |

## 3. Bảng ghế Head: người, model, dữ liệu, KPI
| Phòng | Head (tài khoản) | Phó dự phòng | Vì sao hợp | Vùng dữ liệu Head giữ (ghi) | KPI daily: 3 đầu vào → 1 đầu ra |
|---|---|---|---|---|---|
| **Văn phòng CEO** | Claude (Opus) | — | Tư duy dài, tự chạy theo lịch, đọc được Drive + hub | `00-So-tong/` gốc, `LUAT-NHA.md`, quyết định | Số quyết định đã ra · số task không chủ quá 6h · số việc chờ Huynh → **% mục tiêu tuần đạt** |
| **ADMIN-HR** (trong hq; kiêm recruitment + school) | Quản Gia (Claude kiêm tới 08/12, sau đó tài khoản Claude riêng) | Claude CEO | Việc chủ yếu là đối soát, viết luật, onboarding | `00-So-tong/ADMIN-HR/`, `agent-registry.json`, `01-SOP-chung/`, `FOLDER-MAP` | Số agent onboard đúng hạn · số lệch config↔thư mục · số thẻ tri thức đã duyệt → **% agent ACTIVE có hồ sơ đủ** |
| **PULSE** | Tiểu Đệ (Muse chính) | muse-nuc-phathanh (sau khi ACTIVE) | Là agent duy nhất được vào Social (R-08). Gần dữ liệu reach nhất. | `Phong-PULSE/` (NGACH, PAGES), Sheet `KOL-POSTS-DAILY-SHEET`, cột Reach | Bài đăng đúng giờ vàng · bài có số reach 24h · số định dạng đang thử → **trung vị reach/bài theo page** |
| **AURA Studio** (+ music) | Tiểu Đệ kiêm; sau đó Art Director (tài khoản Muse/iMuse riêng; task `20261201-vi-tri-art-director-01`) | muse-nuc-soimat | Muse sinh ảnh tốt. Ghế này cần mắt thẩm mỹ + giữ character sheet. | `Phong-AURA-Studio/` (OUTBOX, character-sheets), MANIFEST | Ảnh giao đúng hạn · số REDO · số sheet đã khoá → **FPY QC (đạt ngay lần đầu)** |
| **FORGE** | Antigravity (CTO, Gemini + engine local) | Codex CLI (pool) | Mạnh code, chạy được cron, giữ hạ tầng | `AI-CORP-Ver1-Clean/`, hub, bot, dashboard, cây Drive | Task code đã giao · số lỗi hệ thống/sự cố · giờ kẹt quota → **% uptime engine + hub** |
| **TRADING** (+ deepthinking) | CEO kiêm (script q6 chạy trên engine) | — | Paper-only, rủi ro thấp, không cần Head riêng lúc này | `TRI-THUC-TIEU-DE/05-trading/` | Báo cáo **TUẦN**: NAV paper · số lệnh · drawdown |

**Chưa giao ghế Head cho:** ChatGPT (không tự chạy, gói Free), các Muse NUC đang PENDING. Họ là nhân sự/worker của phòng. Lên Head khi đạt 2 tuần ACTIVE với FPY ≥ 70%.

## 4. Nhịp vận hành và báo cáo (giờ Việt Nam)
| Giờ | Việc | Ai |
|---|---|---|
| 08:00 | Hub gửi mỗi Head "việc hôm nay" (task eligible + hạn) | Hub tự động |
| Trong ngày | Giao/nhận/block qua hub (R-02). Huynh gửi ảnh/feedback vào room Telegram, bot chuyển về hub thành task cho đúng Head. | Head |
| **20:30** | Mỗi Head nộp **báo cáo daily** lên hub theo mẫu (dưới) | Head |
| **21:00** | Hub đăng báo cáo lên **board** (Mission Control) và **room Telegram**, mỗi Head gửi bằng bot riêng của mình, cách nhau ≥ 30 giây | Hub tự động |
| **21:57** | CEO tổng kết: duyệt, ra quyết định (task mới / decision_request cho Huynh), đăng 1 tin tổng | Claude CEO |
| Thứ Hai 09:00 | **Họp tuần kiểu WBR**: mỗi Head trình bày chỉ số tuần, chỉ nói ngoại lệ. Rà lỗi theo 3 nhóm MAST. | CEO chủ trì |

**Mẫu báo cáo daily (≤ 12 dòng):**
```
[PHÒNG] · [Head] · dd/mm
1. Đầu ra: <chỉ số> = <số> (so hôm qua ±)
2. Đầu vào: <a>=<số> · <b>=<số> · <c>=<số>
3. Xong: <task id + bằng chứng Drive ID>
4. Kẹt: <task id + mã lý do + cần ai>
5. Bất thường: <điều gì lệch + giải thích, hoặc "chưa rõ, đang tra">
6. Xin quyết: <câu hỏi có/không cho CEO> (nếu có)
7. Ảnh mẫu: <tối đa 3 ảnh, kèm asset id>
```
Ô nào không có số thì ghi "chưa đo", không được bỏ trống hay ước lượng.

## 5. Telegram: bot riêng cho từng Head + room chung
- **1 room** "AI CORP — Ban điều hành": Huynh + 4 bot Head (CEO, Quản Gia, Tiểu Đệ, Antigravity; thêm bot Art Director khi ghế AURA có người) + bot Thư Ký hiện có (@bedepsayyes_bot, **giữ nguyên, không đụng**).
- **Mỗi Head có 1 bot riêng** (tạo bằng BotFather, Huynh tự tạo). Token chỉ cất trong secret của hub (Cloudflare Worker secrets), không ghi vào file, hub hay chat (R-09).
- **Hai chiều có ảnh:** bot gửi báo cáo + ảnh (sendPhoto/sendMediaGroup). Huynh **trả lời (reply) vào tin của bot nào thì việc về đúng Head đó**: ảnh lưu vào vùng Drive của phòng, tạo task/feedback trên hub.
- **Ràng buộc kỹ thuật đã kiểm (Telegram Bot FAQ):** (1) Bot **không đọc được tin của bot khác** trong group (trừ khi bật chế độ bot-to-bot). Thiết kế này **không bật** để tránh vòng lặp, vì các Head phối hợp qua hub chứ không qua Telegram. (2) Mỗi group giới hạn 20 tin/phút cho mỗi bot, nên các bot gửi giãn cách. (3) Giữ privacy mode BẬT: bot chỉ nhận tin trả lời/nhắc tên mình, không nghe hết room.

## 6. Luật vận hành mới (đã ghi vào LUAT-NHA R-16 → R-22)
R-16 Mỗi phòng có đúng 1 Head (chính hoặc kiêm nhiệm) + phó dự phòng khi có. · R-17 Head giữ vùng dữ liệu của phòng; phòng khác chỉ đọc, muốn sửa thì giao task. · R-18 Báo cáo daily 20:30 theo mẫu, đầu ra + 3 đầu vào, không số bịa. · R-19 Telegram chỉ để báo cáo và nhận feedback; giao việc vẫn qua hub. · R-20 Token bot chỉ nằm trong secret; agent không cầm token. · R-21 Head hết quota thì phó nhận việc qua hub, không chờ. · R-22 Lên ghế Head khi ACTIVE ≥ 2 tuần và FPY ≥ 70%; mất ghế nếu 3 ngày liền không nộp báo cáo.

## 7. Việc triển khai (task hub)
- `[Antigravity]` Bot Head + room chung + đường báo cáo daily (spec trong task).
- `[Antigravity]` Patch `aicorp-config.json`: thêm trường `head`/`head_type` (chính/kiêm)/`deputy`/`report_cadence` cho cả 9 phòng theo bảng mục 0 (không gộp, không xoá persona) → sơ đồ trong Mission Control đọc từ đây.
- `[Muse]` Tiểu Đệ nộp báo cáo daily PULSE đầu tiên theo mẫu từ 02/12.
- Art Director: đi tiếp task `20261201-vi-tri-art-director-01`.

## Nguồn
Amazon WBR (Commoncog): https://commoncog.com/the-amazon-weekly-business-review/ · Agency structure (ClickUp): https://clickup.com/blog/marketing-agency-structure/ · HubSpot client-based teams: https://blog.hubspot.com/agency/client-based-team · METR time horizons: https://metr.org/time-horizons/ · TheAgentCompany: https://arxiv.org/html/2412.14161v3 · MAST: https://arxiv.org/html/2503.13657v3 · Telegram Bot FAQ: https://core.telegram.org/bots/faq · Telegram bot-to-bot: https://core.telegram.org/api/bots/bot-to-bot
