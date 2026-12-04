# REVIEW AWESOME-AI-AGENTS → VÒNG HỌC WIN + ĐƯỜNG KIẾM TIỀN
> Claude (CEO) soạn 03/12/2026 theo yêu cầu Don (13:10 VN). Repo: https://github.com/slavakurilyak/awesome-ai-agents (commit 29/11/2026).
> Đọc kèm, không lặp lại: `40-NGHIEN-CUU/NGHIEN-CUU-MO-HINH-CONG-TY-AI-THANH-CONG-2026-12-01.md` (5 thay đổi tổ chức), `NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP/PART-3` (P&L theo Pod, luật hoà vốn).
> Kết quả đã chưng cất thành thẻ trên hub (mục 8). File này chỉ là hồ sơ gốc.

---

## 0. Kết luận 1 phút
1. **Repo này là một danh bạ, không phải kho skill.** Có 584 dự án trong 27 nhóm, nhưng chỉ có 1 skill (`awesome-ai-agents-curation`) và skill đó chỉ dùng để nộp dự án vào danh sách. Không có file .md nào chép về dùng thẳng được. Giá trị nằm ở **5 dự án trong danh sách** mà em đã mở mã nguồn đọc.
2. **Không cài framework nào.** Hub hiện tại đã đủ vai điều phối (kết luận 01/12 giữ nguyên). Mình chỉ lấy **cơ chế**, rồi viết lại thành thẻ tri thức và luật hub.
3. **Thứ đáng lấy nhất là cơ chế "tự học" của Hermes Agent và ax.** Sau mỗi phiên làm việc, agent tự rà lại và cập nhật skill. Mỗi cải tiến là một thí nghiệm, và nó chỉ được giữ lại khi có số chứng minh. Đây đúng là thứ AI CORP đang thiếu (mục 3).
4. **Kiếm tiền: trước hết phải có reach.** Hôm nay reach là 16–45 view/bài và doanh thu bằng 0. Có làm affiliate ở reach này thì mỗi tháng cũng chỉ được vài chục nghìn đồng (mục 5). Thứ tự đúng là: vòng học WIN để tìm được định dạng thắng, rồi bật affiliate trên page thắng, rồi nhân sang nước thứ 2. Song song, có một đường **thu tiền mặt nhanh nhất mà ít phụ thuộc thuật toán**: bán năng lực sản xuất content AI cho shop thật.

## 1. Repo có gì
- Nhiều nhất là nhóm AI Agents (248), Development Frameworks (123), MCP Servers (74), Safety (53), Long-Term Memory (39), Evaluation (30), Observability (21).
- Điều kiện vào danh sách: có repo công khai và có commit trong 6 tháng gần nhất. Số sao không phải tiêu chí, nên danh sách lẫn nhiều dự án 0–20 sao. Em lọc theo 4 tiêu chí: liên quan điều phối, bộ nhớ, QC và tự động hoá content; còn được bảo trì; có cơ chế học được mà không phải cài; không đụng luật nhà.

## 2. Chọn lọc: lấy gì, áp vào đâu

### A. Lấy cơ chế ngay (không cài, viết thành thẻ/luật hub)
| Dự án (sao) | Cơ chế đáng học | Áp vào AI CORP | Ai dùng |
|---|---|---|---|
| **Hermes Agent** (Nous Research, ~251k) | Sau mỗi lượt, một bản sao của agent chạy ngầm, đọc lại cuộc làm việc và hỏi: "có skill hay bộ nhớ nào cần lưu hoặc sửa không?". Có luật viết skill rõ: quy trình trước, mỗi bẫy là 1 luật kèm lý do, không kể chuyện sự cố, học lại cùng một bài thì gộp thành 1 luật, sai thì sửa tại chỗ chứ không viết thêm "UPDATE". Cấm lưu: lỗi môi trường, câu kiểu "tool X không dùng được", cách làm chưa thành công. | (1) Cuối mỗi task, agent chạy một bước "HỌC" bắt buộc (R-25 bước 5 đã có, nay thêm chuẩn viết). (2) Chuẩn viết thẻ tri thức cho mọi agent. (3) Mỗi tối, CEO rà các thẻ nháp: gộp trùng, bỏ câu chuyện, ép thành luật. | Mọi agent · Knowledge Keeper |
| **ax** (~115 sao) | Retro mỗi phiên theo 4 ô: *đã thử · được · hỏng · lần sau*. Một lỗi lặp lại thì thành đề xuất sửa. Đề xuất được duyệt thì thành **thí nghiệm**, chấm sau 3, 10 và 30 lần chạy rồi mới kết luận. | Cấu trúc thăng hạng tri thức: giả thuyết → thí nghiệm → canonical (mục 4). | CEO · improve.process |
| **NotFair plugin** (~3.9k, MIT) skill `meta-ads-creative` | Mỗi ý tưởng creative phải là một giả thuyết dạng *persona × động cơ × góc × format × đúng 1 biến thử*. Đi kèm: bằng chứng, hook, brief hình, **sổ tuyên bố** (mọi con số, lời hứa phải có nguồn, không có thì đánh dấu "cần chứng minh") và **kế hoạch đọc số** (chỉ số chính, ngưỡng, bao lâu, kết quả nào thì bác bỏ). Không bịa UGC hay review. | Mẫu "phiếu thí nghiệm content" cho Antigravity (viết) và Muse (media). Khi bắt đầu chạy ads thì dùng tiếp các skill `meta-ads-audit` / `creative fatigue` của bộ này. | write.caption.vi · plan.weekly · qc.text |
| **Humanizer** (skill trong Hermes, MIT, gốc blader/humanizer) | 34 dấu hiệu văn AI, dựa trên hướng dẫn của Wikipedia: phóng đại tầm quan trọng, từ vựng AI, bộ ba, lạm dụng gạch ngang, kết luận tích cực chung chung, câu hỏi tu từ tự trả lời, câu chốt "đanh"… | Thêm lớp QC "giọng người" cho caption tiếng Việt. Meta ưu tiên nội dung gốc, và người Việt nghi văn quảng cáo bóng bẩy (PSY-06). | qc.text · Antigravity tự kiểm |
| **YouTube Skills** (~1k) | Lấy transcript, tìm video, duyệt kênh qua API. | Học nhanh mẫu thắng ở thị trường nước ngoài (hook, cấu trúc) trước khi mở nước thứ 2. Chỉ học cơ chế, không chép. | radar.scan · research.market |

### B. Để dành, chỉ dùng khi có nhu cầu thật
| Dự án | Khi nào dùng | Lý do chưa |
|---|---|---|
| Langfuse (~35k) / Opik (~22k) | Khi cần đo chi phí token theo từng bài để tính Profit/Page (PART-3, mục D1) | Hub + daily_stats đủ cho quy mô 6 page |
| Crawl4AI (~85k) / Firecrawl (~188k) | Quét page công khai cùng ngách cho radar.scan, khi kênh đọc bị chặn 403 (như STC-1) | Phải tôn trọng điều khoản nền tảng; cần CEO duyệt nguồn |
| DSPy (~38k) | Tối ưu prompt caption tự động theo điểm số, khi đã có ≥200 bài có số reach | Chưa có dữ liệu để tối ưu |
| mem0 / Cognee / Letta | Không cần | Hub (knowledge_*) đã là bộ nhớ chung; thêm một lớp nữa sẽ sinh ra 2 nguồn sự thật |
| Jev Social | Nghiên cứu IG/TikTok bằng Chrome thật | Dùng tài khoản thật để quét có rủi ro bị khoá |

### C. Bỏ qua
CrewAI, LangGraph, AutoGen, OpenClaw và các framework đa agent khác: đã kết luận ngày 01/12, giữ nguyên. "Phone farm" và nuôi hàng trăm tài khoản (eMarketer có mô tả các mạng faceless làm như vậy): trái luật nhà, và đó đúng là mẫu hành vi Meta đang săn.

## 3. Chẩn đoán: tri thức nhà mình đang "học" tới đâu (kiểm tra hub 03/12 13:15)
- Có khoảng 30 thẻ, 16 thẻ canonical. **Phần lớn là luật và quy trình.** Chỉ có 1 thẻ content dựa trên số thật (STC-1), và số đó là của page người khác.
- `knowledge_trends` = **0 mẫu**. Cột reach trên sheet bỏ trống từ 27/11. Vòng học không có đầu vào, nên hệ thống chưa biết bài nào thắng.
- 2 bản review repo hôm 01/12 (muse-skills) vẫn là **nháp chưa duyệt sau 2 ngày**. Nhiều thẻ nháp đã quá 24 giờ, trái R-25. Đây đúng là tình trạng "nghiên cứu xong để đó".
- Hub chưa có trường `market` (quốc gia). Muốn đa quốc gia thì tri thức phải gắn được nước nào thắng.

## 4. ĐỀ XUẤT 1 (nền móng): VÒNG HỌC WIN, tri thức chỉ thành luật khi có số
**Mục tiêu:** Drive và hub mỗi ngày khôn thêm một chút, và chỉ giữ content thắng, ngách thắng. Áp cho mọi quốc gia.

| Bước | Việc | Ai | Tự động hoá |
|---|---|---|---|
| 1 ĐO | Mỗi bài đăng có `post_id`, `kol_id`, `market`, `format`, `hook`, `formula`. Đo reach, save, share, comment, click ở mốc 24h và 72h → `metric_report` lên hub | Muse (publish) | Hub gọi Graph API/facebook-cli theo lịch; trước mắt Muse đo tay 10 phút/ngày |
| 2 CHẤM | Hub tự gắn nhãn: **WIN** khi ≥2× trung vị 14 ngày của chính page đó (hoặc top 20%). **LOSE** khi dưới 0,5× trung vị. Còn lại là trung tính | Hub | Cron mỗi đêm |
| 3 RÚT | Mỗi bài WIN tạo 1 thẻ `lesson` nháp, ghi rõ: hook, format, công thức, ngách, nước, số liệu và post_id làm bằng chứng | Claude (đêm) | Bước rà soát chạy ngầm kiểu Hermes |
| 4 THĂNG HẠNG | Thẻ đi qua 4 nấc: giả thuyết → thí nghiệm → **canonical chỉ khi thắng ≥3 lần trên ≥2 page** → **stale** khi thua 3 lần liền hoặc 30 ngày không thắng. Tri thức từ bên ngoài (nghiên cứu, repo, báo cáo) chỉ được vào nấc *giả thuyết* | Knowledge Keeper (người duyệt ≠ người nộp) | Hub chặn nộp canonical khi thiếu bằng chứng |
| 5 PHÁT | `context_packet` cho người viết chỉ đưa thẻ canonical WIN của đúng ngách và đúng nước. Kế hoạch tuần: **70% theo mẫu thắng · 30% thí nghiệm** (mỗi bài thí nghiệm có phiếu giả thuyết, mục 2A NotFair) | Antigravity viết, Muse media | plan.weekly đọc từ hub |
| 6 RÀ TUẦN | Chủ nhật: xếp hạng ngách/format/hook theo page và theo nước. Ngách thua 4 tuần liền thì đề xuất chuyển hướng page | CEO | Thêm vào bài review tuần đã có |

**Công sức:** Claude code hub khoảng 2–3 ngày (thêm trường market, luật chấm, luật thăng hạng, lọc context_packet, cron). Muse mất 10–15 phút/ngày đo cho tới khi có API. **Rủi ro:** số mẫu nhỏ (6 page × 2 bài/ngày) nên WIN dễ là ăn may → vì vậy mới cần điều kiện ≥3 lần trên ≥2 page. Nếu Graph API không cấp quyền insights thì phải đo tay.

## 5. ĐỀ XUẤT 2: Đường kiếm tiền, tính theo năng lực sẵn có

### 5.1 Phép tính thật cho affiliate (để khỏi kỳ vọng sai)
Doanh thu/bài ≈ reach × CTR link × tỉ lệ mua × giá trị đơn × hoa hồng.
- Hôm nay: 40 reach × 1% × 3% × 300k × 8% ≈ **0đ** (chưa nổi 1 đơn).
- Khi page đạt 10.000 reach/bài: 10.000 × 1% × 3% × 300k × 8% ≈ **72k/bài**. Với 1 bài affiliate/ngày (Khung Evergreen cho phép tối đa 1/4 bài tips) thì được khoảng 2 triệu/tháng/page.
- Kết luận: muốn affiliate đáng tiền thì mỗi page cần khoảng **≥10k reach/bài ổn định**. Vòng học WIN là con đường đến đó, không có đường tắt. *(CTR, tỉ lệ mua và hoa hồng ở đây là giả định để minh hoạ, cần thay bằng số thật đầu tiên. Hoa hồng Shopee dao động khoảng 1–15%, ngành hàng Xtra có thể cao hơn; nguồn thứ cấp Ecomobi, chưa đối chiếu với Shopee.)*

### 5.2 Năm đường, xếp theo độ ưu tiên
| # | Đường | Dùng năng lực nào | Điều kiện / số liệu đã tra | Công sức | Rủi ro | Ưu tiên |
|---|---|---|---|---|---|---|
| 1 | **Affiliate Shopee/TikTok trên page thắng** | KOL, caption, ảnh | Gắn nhãn R-05. Shopee Video từ 01/2026 yêu cầu ≥5 video gốc đăng trực tiếp trong 30 ngày, phát hiện watermark, cookie 7 ngày, đối soát 30–45 ngày (Ecomobi). Thu nhập affiliate ở VN là thu nhập kinh doanh, thuế TNCN 5%, sàn khấu trừ thay (VietNamNet 12/10/2026) | Thấp (đã có quy trình) | Nhãn AI có thể giảm niềm tin; một số brand từ chối trả hoa hồng cho content AI (SharkNinja, theo WSJ qua eMarketer) | **Bật khi page đạt cổng reach** |
| 2 | **Bán dịch vụ "Xưởng content AI" cho shop thật** (ảnh sản phẩm, KOL ảo riêng cho brand, caption, vận hành fanpage) | Toàn bộ pipeline sẵn có: MEDIA-ORDERS, SnapGen 4K, Khung Evergreen, QC 10 điểm | Khớp "Nhóm C · Page dịch vụ" trong PART-3. Ước khoảng 3–10 triệu/khách/tháng (giả định, cần kiểm bằng 3 khách đầu) | Trung bình: cần **Don bán hàng** và 1 bộ portfolio | Thấp về thuật toán. Rủi ro là chất lượng và cam kết thời hạn | **Làm song song ngay: thu tiền mặt nhanh nhất** |
| 3 | **Facebook kiếm tiền từ nội dung** (Reels, Stars, quảng cáo trong video) | Video từ Muse | Thường cần ≥10k người theo dõi, ≥5 video/30 ngày, nội dung gốc; quảng cáo giữa video chỉ cho video ≥3 phút (Multilogin, 05/2026; danh sách nước có Việt Nam hay không thì cần kiểm trong Creator Studio). Theo Facebook, view Reels gốc tăng khoảng gấp đôi ở nửa cuối 2025; bài trùng hoặc chỉnh sửa nhẹ từ bài người khác bị hạ phân phối (Tubefilter 14/03/2026) | Trung bình: cần chuyển dần từ ảnh sang video | Mạng nhiều page chạy tự động có thể bị gắn cờ | Sau cổng 10k follower |
| 4 | **Mở nước thứ 2** (Philippines hoặc Thái Lan) | Cùng pipeline, đổi ngôn ngữ và bối cảnh | Thương mại xã hội Đông Nam Á vẫn dựa vào người thật và tương tác (ExchangeWire 08/2026, ý kiến chuyên gia). Content gắn tag AI ở châu Á tăng khoảng 12%/tháng (Brainlabs) | Cao: ngôn ngữ, ngách, giờ đăng, sàn khác | EU yêu cầu công bố KOL ảo từ 08/2026; đừng chọn EU làm nước đầu | **Chỉ mở khi VN có ≥2 mẫu thắng canonical** |
| 5 | **Bán bộ tri thức / template** (khung Evergreen, prompt KOL) | Kho tri thức | Chỉ có giá trị khi đã có case thắng để chứng minh | Thấp | Uy tín, nếu bán khi chưa có kết quả | Để sau |

**Không làm:** TikTok Shop livestream bằng giọng AI. Từ 05/2026 TikTok Shop (Mỹ) cấm giọng AI và ảnh tĩnh quá 50% màn hình trong live; video gắn giỏ cần người thật, bối cảnh thật (ppc.land 08/06/2026). Chính sách này có thể lan sang Đông Nam Á.

### 5.3 Kiến trúc AUTO MKT đa quốc gia (100 page là goal 1)
- **Một bộ não, nhiều thị trường:** hub vẫn là nguồn sự thật. Mỗi thẻ tri thức có `market` + `niche`. Mẫu thắng ở VN chỉ là *giả thuyết* ở PH/TH cho tới khi thắng lại ở đó.
- **Đơn vị nhân bản là "Pod thắng"**, không phải page: 1 ngách + 1 KOL + 1 bộ mẫu thắng + 1 sàn affiliate. Chỉ nhân Pod đã có Profit/Page > 0 (R-11, PART-3).
- **Cổng mở rộng:** VN 6 → 20 page khi trung vị reach ≥ X (Don chốt X) và có ≥2 mẫu canonical. Mở nước 2 khi VN có ≥1 Pod lãi. Từ 20 lên 100 page khi có ≥2 nước đều có Pod lãi.

## 6. Lộ trình 30 ngày (có cổng)
| Tuần | Việc | Cổng qua tuần sau |
|---|---|---|
| 1 (03–10/12) | Đo 100% bài (24h/72h). Claude code vòng học WIN trên hub. Gắn tag format/hook/formula cho mọi bài. Đánh giá thử phân vai ngày 10/12 | ≥90% bài có số 24h |
| 2 | Chạy luật chấm WIN/LOSE. 70/30 mẫu thắng/thí nghiệm. QC "giọng người". Chuẩn bị portfolio cho Xưởng content AI | ≥1 thẻ lesson WIN có bằng chứng |
| 3 | Bật affiliate trên page đạt cổng reach. Don chào 5 shop đầu tiên | ≥1 mẫu canonical (thắng ≥3 lần, ≥2 page) |
| 4 | Rà tuần, bỏ ngách thua. Quyết định 6→20 page. Nghiên cứu nước 2 bằng YouTube transcript | Profit/Page tính được cho ít nhất 1 page |

## 7. Việc cần Don quyết
1. Duyệt cho Claude code **vòng học WIN** lên hub (đổi luật thăng hạng tri thức là việc thuộc loại 6, đổi luật nhà).
2. Chốt ngưỡng **X reach** cho cổng 6→20 page.
3. Có mở **Xưởng content AI bán cho shop** không. Đường này cần anh trực tiếp đi bán.

## 8. Thẻ tri thức đã nộp hub 03/12 (nháp, chờ agent khác duyệt chéo)
| ID | Loại | Nội dung | Vai dùng |
|---|---|---|---|
| KN-20261203-qyj54v | playbook_patch | Vòng học WIN (chờ Don duyệt) | CEO, Knowledge Keeper, mọi agent |
| KN-20261203-q9yr56 | playbook_patch | Phiếu thí nghiệm content 7 ô | Antigravity viết, Muse media, plan.weekly |
| KN-20261203-yh2k93 | playbook_patch | QC "giọng người": 12 dấu hiệu văn AI | qc.text, write.caption.vi |
| KN-20261203-6epa4p | lesson | Chuẩn viết thẻ/skill (Hermes) | Mọi agent, Knowledge Keeper |
| KN-20261203-6cp9sc | fact | Luật nền tảng & thuế trước khi kiếm tiền | CEO, qc.compliance, publish.facebook |
| KN-20261203-hfpdti | fact | Đã review repo, đừng nghiên cứu lại | CEO |

Thẻ do claude nộp nên cần agent khác (muse hoặc antigravity) duyệt chéo thì mới lên canonical. Theo chính Vòng học WIN, các thẻ playbook này mới ở nấc *giả thuyết*; chỉ thẻ chuẩn viết và thẻ fact là dùng được ngay.

## 9. Nguồn
- Repo: https://github.com/slavakurilyak/awesome-ai-agents · Hermes Agent: https://github.com/NousResearch/hermes-agent (`agent/background_review.py`, `skills/creative/humanizer`) · ax: https://github.com/necmttn/ax · NotFair: https://github.com/nowork-studio/notfair-plugin (`meta-ads/creative/WORKFLOW.md`) · YouTube Skills: https://github.com/zeropointrepo/youtube-skills
- TikTok Shop cấm giọng AI trong live: https://ppc.land/tiktok-shops-quality-rules-ban-ai-voices-and-still-images-from-lives/
- Thuế affiliate VN: https://vietnamnet.vn/en/vietnam-clarifies-5-tax-on-tiktok-shop-affiliate-earnings-2563877.html
- Facebook kiếm tiền nội dung 2026: https://multilogin.com/vi-vn/blog/facebook-content-monetization/
- Facebook định nghĩa nội dung gốc: https://www.tubefilter.com/2026/03/14/facebook-original-content-creator-impersonation/
- Shopee Video affiliate: https://ecomobi.com/vi/shopee-video-affiliate/
- Thương mại xã hội Đông Nam Á và content AI: https://www.exchangewire.com/blog/2026/08/04/the-trust-mechanic-why-apacs-social-commerce-wont-follow-the-us-into-an-ai-content-flood/
- Brand và content AI, creator faceless: https://www.emarketer.com/content/ai-reshapes-tiktok-shop-affiliate-playbook · https://www.emarketer.com/content/faceless-creators-vtubers-reshaping-influencer-marketing
