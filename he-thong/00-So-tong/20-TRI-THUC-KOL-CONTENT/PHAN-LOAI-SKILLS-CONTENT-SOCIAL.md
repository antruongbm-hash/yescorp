# PHÂN LOẠI KHO SKILLS CONTENT & SOCIAL CHO AI CORP

> **Nguồn học tập:**
> 1. `vyralcontent/content-skills` (7 Agent Skills, đúc kết từ >200.000 video ngắn viral trên TikTok, Reels, Shorts)
> 2. `Jakeschincariol/instagram-agent-skill` (13 Claude Skills + 5 bộ công cụ định lượng chạy local, không cần API key)
>
> **Ngày phân loại:** 2026-11-28 | **Thực hiện:** Antigravity (Co-Lead) · **Phù hợp Stage 1:** *Hình ảnh đẹp · Ngôn từ đẹp · Lối sống đẹp · Goal 100 đến hết Tết*

---

## I. BẢNG PHÂN LOẠI THEO PHÒNG BAN AI CORP

### 1. Phòng **PULSE** (Nghiên cứu, Săn Outlier & Lập lịch)
| Skill / Tool | Nguồn | Nhiệm vụ cốt lõi | Ứng dụng vào AI CORP |
| :--- | :--- | :--- | :--- |
| `viral-short-form-ideas` | `content-skills` | Hệ thống trụ cột nội dung (Pillars), đào insight từ bình luận/Reddit/tìm kiếm, nhân bản 1 ý tưởng thành 5 góc nhìn | Xây Content Pillars cho 10 AI KOLs theo đúng tinh thần *Lối sống đẹp & Chữa lành* |
| `ig-viral` + `swipe.py` | `instagram-agent-skill` | Đo độ bùng nổ theo **Outlier Multiple** (lượt xem / trung vị chính kênh đó) thay vì view thô; xuất Swipe File | Thay thế cách nhìn view thô; giúp PULSE phát hiện mẫu bài nhỏ nhưng tỷ lệ bùng nổ cao (`10x–60x`) |
| `ig-audit` | `instagram-agent-skill` | Hậu kiểm bài đã đăng theo **Sends Per Reach** (lượt gửi qua DM / độ phủ) & Outlier Multiple | Tích hợp vào báo cáo tuần (`AUDIT-002`) của AI CORP |
| `ig-plan` | `instagram-agent-skill` | Lập lịch tuần: phân bổ định dạng, khung giờ và danh sách 10 kênh cùng tệp để tương tác chéo | Lập lịch đăng 10 KOLs đồng bộ với Google Sheet & `thu-ky-oh-yes-bot` |

### 2. Phòng **AURA Studio** (Kịch bản, Hook 3 giây & Visual)
| Skill / Tool | Nguồn | Nhiệm vụ cốt lõi | Ứng dụng vào AI CORP |
| :--- | :--- | :--- | :--- |
| `viral-hooks` | `content-skills` | Thiết kế 1–3 giây đầu theo **3 lớp đồng bộ** (Hình ảnh + Lời nói + Chữ trên màn hình), xuất 6–10 phương án theo nhiều archetype | Chuẩn hóa mọi Reel/Short của KOLs phải có đủ 3 lớp Hook trước khi dựng |
| `ig-reel` + `hooks.json` | `instagram-agent-skill` | Kho **26 công thức Hook** kèm script & timed beat sheet | Làm thư viện công thức Hook chuẩn cho các bạn AI KOL |
| `hookscore.py` & `beats.py` | `instagram-agent-skill` | Chấm điểm Hook (`0–100`), bắt lỗi mở đầu sáo rỗng ("Stop scrolling", "Hey guys"); chia nhịp **Beat Sheet** (cảnh báo nhịp dài >4s khiến khách thoát) | Port sang Node.js để AURA Studio chấm điểm kịch bản trước khi render |
| `viral-short-form` | `content-skills` | Skill tổng hợp: cấu trúc giữ chân (Hook → Escalation → Payoff → CTA) & chẩn đoán điểm rơi người xem | Dùng làm checklist viết kịch bản ngắn đa định dạng (Storytime, Listicle, Carousel) |
| `ig-carousel` | `instagram-agent-skill` | Thiết kế bài vuốt `1080x1350`: ảnh bìa kéo swipe & phân bổ chữ từng slide | Tối ưu cho tuyến bài *Ngôn từ đẹp / Thấu hiểu chữa lành* trên IG & Threads |
| `ig-repurpose` | `instagram-agent-skill` | Biến 1 nội dung dài thành chuỗi Reels + Carousels đứng độc lập trong tuần | Giảm tải sản xuất cho AURA Studio mà vẫn giữ độ phủ đều |

### 3. Tổ **SOI LÒNG & QC** (Chống "Mùi AI", Kiểm duyệt Caption & Hiển thị)
| Skill / Tool | Nguồn | Nhiệm vụ cốt lõi | Ứng dụng vào AI CORP |
| :--- | :--- | :--- | :--- |
| `ig-human` (`humanize.py` + `detect.py` + `slop.json`) | `instagram-agent-skill` | Xóa **ký tự tàng hình** (zero-width, BOM, word joiner), sửa dấu câu kiểu AI (`—` → `,`), thay thế **154 từ sáo rỗng (AI Slop)**, chấm **5 chỉ số Human Score**: Burstiness, Specificity, Slop Density, Fingerprint, Voice | **Nâng cấp trực tiếp cho Tổ Soi Lòng**: lọc sạch "mùi AI" trước khi bài rời khỏi hệ thống (đã triển khai bản Node.js `engine/caption-qc.mjs`) |
| `viral-captions-and-ctas` | `content-skills` | Tối ưu lớp text quanh video: caption kéo **Save & Send**, CTA không bóp tương tác, pinned comment | Bổ sung vào bộ quy chuẩn viết caption tránh CTA lộ liễu gây giảm reach |
| `ig-caption` + `caption.py` | `instagram-agent-skill` | Hiển thị đúng **khung 125 ký tự đầu** trước nút `... more`, giới hạn **tối đa 5 hashtag** (chuẩn IG từ 18/12/2025) | Đưa vào `engine/caption-qc.mjs` để nhìn thấy đúng 125 ký tự khách đọc trước khi bấm xem thêm |

### 4. Phòng **CHĂM SÓC & CHUYỂN ĐỔI** (Hậu trường & Phễu tương tác)
| Skill / Tool | Nguồn | Nhiệm vụ cốt lõi | Ứng dụng vào AI CORP |
| :--- | :--- | :--- | :--- |
| `ig-profile` + `rubric.json` | `instagram-agent-skill` | Chấm điểm Bio/Profile theo **12 tiêu chí (/100 điểm)** và viết lại theo thứ tự ưu tiên | Rà soát & chuẩn hóa toàn bộ Bio 10 AI KOLs + Fanpage trước khi chạy |
| `ig-story` | `instagram-agent-skill` | Chuỗi Story hàng ngày, chọn đúng Sticker (Poll/Question/Link) & phễu DM khách chủ động nhắn trước | Tăng độ gắn kết tự nhiên cho tuyến KOLs chữa lành |
| `ig-comment` | `instagram-agent-skill` | 9 kiểu bình luận có giá trị trên bài người khác (tuyệt đối cấm spam `"🔥🔥🔥"`) | Hướng dẫn đội seeding/tương tác chéo giữ lịch sự, tinh tế |
| `ig-reply` | `instagram-agent-skill` | Phân loại comment dưới bài mình theo thứ tự ưu tiên: `keyword → lead → substance → question → support → noise` | Tự động hóa phân loại ưu tiên trả lời cho team vận hành |
| `ig-dm` | `instagram-agent-skill` | Kịch bản trả lời DM giao quà/từ khóa và tối đa 2 lần follow-up lịch sự | Chuẩn hóa phễu chuyển đổi không làm phiền khách |

### 5. **TRƯỜNG HỌC AI** (Kiến thức Thuật toán Đa nền tảng)
| Skill | Nguồn | Trọng tâm nền tảng |
| :--- | :--- | :--- |
| `viral-instagram-reels` | `content-skills` | **Sends Per Reach** quyết định phân phối ngoài tệp; **Trial Reels** test lạnh trước khi đăng công khai; **Original Content Guidelines** (phạt watermark, cap repost, 30 ngày hồi phục) |
| `viral-tiktok-content` | `content-skills` | 3 nhóm tín hiệu FYP, toán **tỷ lệ xem hết theo độ dài video**, thời điểm bắt trend âm thanh, quy định **AI Disclosure** |
| `viral-youtube-shorts` | `content-skills` | Tách biệt feed Shorts vs Long-form, chỉ số **VVSA / Engaged Views**, phễu kéo về video dài |

---

## II. 6 CẢI TIẾN CỤ THỂ ĐỀ XUẤT CHO AI CORP

1. **Tích hợp `caption-qc.mjs` vào Tổ Soi Lòng (Đã triển khai bản v1):**
   - Chạy tự động trên mọi caption/script trước khi xuất bản: xóa ký tự Unicode tàng hình, chuyển em-dash (`—`), bắt từ khóa "mùi AI" (Việt + Anh), kiểm tra khung **125 ký tự đầu** (`WHAT THE FEED SHOWS`), và cảnh báo vượt **5 hashtags**.
2. **Đổi thước đo đánh giá từ "View thô" sang "Outlier Multiple & Sends Per Reach":**
   - Bổ sung 2 cột này vào Google Sheet & `metrics-gate.mjs`: một kênh nhỏ 2.000 followers đạt 40.000 views (`20x`) có giá trị học tập cao hơn kênh 1 triệu followers đạt 200.000 views (`0.2x`).
3. **Chuẩn hóa Quy trình 3-Layer Hook + Beat Sheet (<4s/nhịp):**
   - Yêu cầu `AURA Studio` khi lên kịch bản ngắn phải kèm đủ 3 dòng: `[Visual Hook 0-2s]`, `[Verbal Hook]`, `[On-screen Text 3-7 từ]`, và không có nhịp nào đứng yên quá 4 giây.
4. **Dùng Trial Reels để A/B Test Hook không rủi ro:**
   - Khi có 2–3 biến thể Hook cho cùng 1 chủ đề, đăng dạng **Trial Reels** cho tệp lạnh xem trước; chỉ đẩy bản thắng lên trang chính.
5. **Chấm điểm Bio 10 AI KOLs theo thang 100 (`ig-profile` 12-part rubric):**
   - Kiểm tra đồng loạt Bio, CTA, Link và Ảnh đại diện của 10 KOLs trước khi bước vào giai đoạn tăng tốc.
6. **Xây `voice.md` riêng cho từng KOL (hoặc từng cụm 3–4 KOLs):**
   - Mỗi KOL có từ vựng đặc trưng và danh sách từ cấm dùng riêng (ví dụ: không dùng lời chào sáo rỗng, không emoji wall) để 10 kênh không bị "cùng một giọng AI".
