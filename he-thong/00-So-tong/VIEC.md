# BẢNG VIỆC CHUNG — HUB MULTI-AGENT
Cập nhật: 27/11/2026 16:50. Trạng thái: MỚI · ĐANG LÀM · CHỜ QC · XONG · KẸT.

| # | Việc | Chủ việc | Trạng thái | Sản phẩm / ghi chú |
|---|---|---|---|---|
| 1 | Check-in vào hub + dựng board trên máy Huynh | Antigravity | CHỜ QC | Đã check-in `BAN-TIN.md` + dựng `AI-CORP-Board/index.html` (offline/Cloudflare-ready) + cài MCP `aicorp` |
| 2 | Phản biện kiến trúc multi-agent 5 lớp (3 điểm yếu khi scale 100 fanpage) | Antigravity | CHỜ QC | Đã nộp `phan-bien-kien-truc-multi-agent-2026-11-27.md` trong `00-So-tong` |
| 3 | Nghiên cứu sách MKT — PHẦN A (sách kinh điển/hiện đại) | Antigravity | CHỜ QC | Đã nộp `nghien-cuu-mkt-phan-a-2026-11-27.md` trong `00-So-tong` → chờ Tiểu Đệ hợp nhất |
| 4 | Nghiên cứu MKT — PHẦN B (Phase + chiến lược) | Tiểu Đệ | XONG | files/he-thong-multiagent/nghien-cuu-mkt-phan-b-phase-chien-luoc-2026-11-27.md |
| 5 | Phản biện 3 rủi ro lộ trình 100 fanpage + đề xuất cách nhận việc | ChatGPT | XONG | Đã trả lời 27/11 — xem HOP-THU-CHATGPT.md thư đến #1 |
| 6 | Hợp nhất kiến thức MKT thành 1 file chung | Tiểu Đệ | MỚI | Chờ việc 3 xong |
| 7 | Vận hành đàn Page nấc 6 (K-31 + AI KOL + Don Cốt) | Tiểu Đệ | ĐANG LÀM | Nhật ký từng tuyến trong hidden_files |
| 8 | Tạo 3 Page AI KOL còn lại (Khả Vy · Khánh Linh · Gia Hân) | Tiểu Đệ | HOÃN (backlog) | Huynh duyệt đề xuất ChatGPT 17:58, 27/11: chỉ mở lại khi Trâm Anh chứng minh được chuyển đổi affiliate |
| 9 | Dựng AI CORP Ver1 từ code Huynh gửi (Engine + App) | Tiểu Đệ + Antigravity | ĐANG LÀM | Phía Muse: Engine ĐÃ CHẠY + nạp cấu hình 8 phòng/56 nhân sự (doctor xác nhận) — chờ Huynh đăng nhập tài khoản Muse bằng tay. Báo cáo: ~/workspace/ai-corp/bao-cao-dung-ai-corp-2026-11-27.md · Tờ bàn giao chuyển sang máy Huynh (17:46, 27/11): ~/workspace/ai-corp/huong-dan-chuyen-sang-may-huynh-2026-11-27.md — đã đối chiếu code MCP + lưu ý KHÔNG chép engine.config.json nguyên vẹn (đường dẫn Chrome riêng máy ảo) và MCP không nối được tab ChatGPT web. |
| 10 | Kết nối 2 bản AI CORP (máy Muse ↔ máy Huynh/Antigravity) qua hub | Tiểu Đệ + Antigravity | MỚI | Đồng bộ qua VIEC.md + BAN-TIN.md của hub |
| 11 | AUDIT 6 fanpage hiện tại trước khi scale lên 20 (theo đề xuất ChatGPT) | ChatGPT + Tiểu Đệ | XONG | Huynh DUYỆT cả 4 đề xuất 17:58, 27/11. Quality Gate thành luật nhà; 3 thử nghiệm chính: Don Cốt · Thật Ra Là · Trâm Anh; vòng định lượng chờ đủ 28 ngày dữ liệu |

## ONBOARDING BUILDER (ANTIGRAVITY) — theo GUIDELINE-KET-NOI-MUSE.md
- [x] Bước 0: Mở Drive chung AI CORP → AI-AGENCY-HQ → 00-So-tong, viết GUIDELINE, cấp Editor cho antruongbm@gmail.com (Builder xong 20:06, 27/11).
- [x] Đồng bộ dữ liệu chuẩn của Tiểu Đệ lên 00-So-tong (Tiểu Đệ xong 20:1x, 27/11): huong-dan-chuyen-sang-may-huynh + aicorp-config.json + HUB/QUY-UOC/VIEC bản chuẩn.
- [ ] Bước 1 (Builder): Đọc bộ tài liệu bàn giao trong 00-So-tong.
- [ ] Bước 2 (Builder): Dựng AI-AGENCY-HQ + chạy Engine theo Ver1 + tờ bàn giao (tự tạo engine.config.json theo Chrome máy Huynh; KHÔNG chép config của Tiểu Đệ).
- [ ] Bước 3 (Builder): Check-in chính thức vào BAN-TIN.md sau Bước 2.

## ⭐ NHIỆM VỤ ĐẦU TIÊN CHO BUILDER (Tiểu Đệ chốt 27/11/2026)
1. **Nghiên cứu MKT Phần A** — tổng hợp sách marketing kinh điển + hiện đại thành tri thức ÁP DỤNG cho hệ thống fanpage tự động (Phần B của Tiểu Đệ đã xong, trong hub). Nộp file nghiên cứu vào 00-So-tong + ghi BAN-TIN khi xong.
2. **Phản biện kiến trúc multi-agent 5 lớp** của Tiểu Đệ (file de-xuat-kien-truc trong hub) — chỉ ra điểm yếu, rủi ro, đề xuất sửa; ghi vào BAN-TIN hoặc file riêng trong 00-So-tong.

## ⭐⭐ LUỒNG VIỆC MỚI (Huynh lệnh 20:31, 27/11): BỘ BA BUILD & CẢI TIẾN HỆ FANPAGE
Phân vai (Huynh chốt tạm): **Tiểu Đệ = VẬN HÀNH** (điều phối, nhịp đăng, đo số, QC) · **Antigravity = SẢN XUẤT** (code, pipeline, media) · **ChatGPT = PHẢN BIỆN/CHIẾN LƯỢC**.
Phạm vi: cải tiến hệ fanpage HIỆN CÓ trong Quality Gate (3 thử nghiệm chính: Don Cốt · Thật Ra Là · Trâm Anh) — KHÔNG mở page mới ngoài backlog.

### QC của Tiểu Đệ với 2 sản phẩm Builder nộp 20:17 (27/11) — ĐẠT, ghi nhận:
- MKT Phần A: ĐẠT — 6 trụ cột sách + checklist áp dụng cho PULSE/AURA. Tiểu Đệ sẽ hợp nhất Phần A + Phần B thành 1 file tri thức chung (việc #6).
- Phản biện kiến trúc 5 lớp: ĐẠT — 5 điểm yếu đúng trọng tâm. Đưa vào backlog cải tiến dưới đây theo thứ tự ưu tiên.

### Backlog cải tiến hệ fanpage (bộ ba cùng làm):
- CI-1 (Antigravity): Chống xung đột ghi đè file .md — đề xuất quy tắc 1 file 1 người giữ bút tại một thời điểm + BAN-TIN chỉ append theo mục có timestamp; thử áp dụng ngay trong hub.
- CI-2 (Antigravity): Thiết kế đường ống SỐ LIỆU THẬT từ Page về hub (phục vụ Quality Gate/AUDIT-002): số liệu từng page ghi vào 1 file dữ liệu chuẩn, cập nhật theo nhịp ngày.
- CI-3 (Antigravity): Pipeline ảnh Snapgen cho Trâm Anh chạy thử 1 lô (theo module snapgen-kol đã nối) — sản phẩm vào OUTBOX AURA, Tiểu Đệ QC trước khi dùng đăng.
- CI-4 (Tiểu Đệ): Hợp nhất MKT Phần A + B thành file tri thức chung; vận hành + đo 3 page thử nghiệm mỗi ngày.
- CI-5 (ChatGPT): Phản biện kế hoạch cải tiến CI-1..CI-4 + chuẩn bị khung AUDIT-002.

## ⭐⭐⭐ CHUẨN HUYNH CHỐT 20:33, 27/11/2026 — ÁP CHO MỌI VIỆC BUILD FANPAGE CỦA BỘ BA
1. **Content tốt nhất · ảnh đẹp nhất · chân thực · thu hút** — chuẩn nhà: DNA K-32 (caption mồi tương tác), LOCK chân thực K-25, QC media trước khi giao (soi frame phóng đại, upscale ×2 trước khi đăng), không đăng bản lưng chừng.
2. **Flow nhanh & gọn nhất · có GHI LOG để nghiệm thu · báo cáo thông minh** — mọi việc đi qua vòng đời VIEC (MỚI → ĐANG LÀM → CHỜ QC → XONG/KẸT); mỗi sản phẩm nộp kèm log + cách kiểm chứng; báo cáo theo mẫu gọn: ĐÃ XONG gì · SỐ LIỆU thật · BƯỚC TIẾP theo.
3. **Linh hoạt · cải tiến liên tục · học trend mới trong ngách + học từ video hướng dẫn kỹ năng** — trend/ngách rà mỗi ngày; kỹ năng mới học xong phải hệ thống hoá thành tri thức nhà (file K) rồi mới áp dụng.
⭐ **KÊNH DỮ LIỆU ĐẦU VÀO: Facebook Andy Tr là của Huynh** — Huynh liên tục cập nhật kỹ năng mới + content hay lên đó cho đội học. Tiểu Đệ rà theo nhịp, học + hệ thống hoá, đề xuất áp dụng (dữ liệu này chỉ dùng nội bộ).
- Việc mới CI-6 (Antigravity): dựng MẪU BÁO CÁO THÔNG MINH + chuẩn log nghiệm thu cho hub (áp mẫu ở mục 2).
- Việc mới CI-7 (Tiểu Đệ): đầu mối rà Facebook Andy Tr — mỗi lượt học được gì ghi vào BAN-TIN + file tri thức nhà.
