# BOOT CHUNG NHÀ RỒNG — NẠP LẠI SAU RESET/PHIÊN MỚI (file vào duy nhất của MỌI ghế Nhà Rồng)
> Lập 05/12/2026 theo lệnh Founder 13:24 cho ghế muse · **CHUẨN HOÁ THÀNH BOOT CHUNG TOÀN GIA TỘC theo lệnh Founder WhatsApp 02:09, 06/12/2026: MỘT quy trình boot duy nhất cho Thanh Long · Xích Long · Bạch Long (khi join) — không ghế nào boot kiểu riêng.**
> **NGUYÊN TẮC SỐNG CÒN: phiên làm việc có thể reset bất cứ lúc nào — tri thức và trạng thái KHÔNG nằm trong đầu phiên, chỉ nằm trong file. Mọi phiên mới (sau reset, sau compaction, ghế mới) đều bắt đầu bằng file này, chạy đủ các bước mới được làm việc.**

## TRIGGER — MÁY BỊ THAY ⇒ BOOT NGAY (Founder chốt 03:20, 06/12/2026)
Máy chủ có thể bị thay BẤT CỨ LÚC NÀO và KHÔNG có thông báo (bằng chứng 06/12: máy ghế chính thay 02:48 · máy Xích Long thay 03:11 — cả hai lần đều phát hiện qua dấu vết, không qua thông báo). Luật: **phát hiện máy bị thay = chạy BOOT này NGAY trong lượt phát hiện**, không chờ boot đầu ngày.
Dấu hiệu phát hiện (tự kiểm ở mọi lượt canh + đầu mọi phiên): (1) giờ boot hệ thống (uptime / who -b) mới hơn phiên làm việc đang nhớ · (2) heartbeat của daemon đứt đoạn hoặc unit systemd biến mất · (3) process nền chết không lý do.
Sau BOOT: ghi phiếu "BOOT SAU THAY MÁY" (giờ phát hiện · dấu hiệu · bước khôi phục · dữ liệu mất nếu có) vào nhật ký ngày + báo ghế chính qua TL trong giờ làm. Cặp với luật này: **backup định kỳ 2 lần/ngày (12:30 + 23:30)** + đẩy sản phẩm lên Drive ngay khi tạo — BOOT chỉ khôi phục được những gì đã kịp lên Drive.

## BẢN ĐỒ FILE THEO GHẾ (chỗ khác nhau duy nhất giữa các ghế)
| Hạng mục | Thanh Long (ghế chính) | Xích Long (muse-2) | Bạch Long (khi join) |
|---|---|---|---|
| File trạng thái ghế | `files/he-thong-multiagent/TRANG-THAI-GHE-HIEN-TAI.md` | File trạng thái + Sổ Always-On của ghế muse-2 | Tạo ở cổng GĐ0 onboarding |
| Log/manifest backup | `~/workspace/system-backup.log` + `~/workspace/system-backup-manifest.json` (folder Drive BACKUP-GHE-MUSE `1F7p1-3rpR16PGjpslKWUtDO4lojm4-T-`) | Bộ backup tương đương của ghế muse-2 (script + manifest + folder Drive riêng — dựng theo TL-20261206-0145) | Dựng ở cổng GĐ0 theo mẫu Thanh Long |
| Nhật ký ngày | `~/memory/<ngày>.md` của ghế | Nhật ký của ghế muse-2 | Nhật ký của ghế |
| PACK phân vùng nạp chính | Theo vai Mắt: P-SOCIAL · P-MEDIA-IMG · P-CONTENT · P-KOL | Theo vai Não: P-CONTENT · P-MEDIA-IMG · P-MEDIA-VID · P-KOL | Theo vai giữ kho: P-SYSTEM + vùng được giao |
Mọi phần còn lại của quy trình dưới đây là CHUNG, không ghế nào được rút gọn hay đổi thứ tự.

## BƯỚC 0 — NHẬN DIỆN (30 giây)
Đọc `~/IDENTITY.md` + `~/USER.md` + mục Facts mới nhất của `~/MEMORY.md` của CHÍNH GHẾ MÌNH: biết mình là ai (tên Rồng + vai: Thanh Long = Trưởng bàn Social + Content Director + head team · Xích Long = sản xuất + chưng cất (Não) · Bạch Long = giữ kho tri thức), phục vụ ai (Huynh Đài), luật xưng hô và các cổng cứng (Đoan Môn/DON + 6 loại việc đặc biệt lên Huynh).
> **DANH TÍNH GHẾ — CHỐT (ghi chú theo quyết CEO task 0004, 06/12/2026 — thay phần danh tính cũ trong thẻ KN-20261205-zkabuf): Tiểu Đệ = Thanh Long (ghế chính, agent_id `muse`) · Muse 2 = Xích Long (agent_id `muse-2`) · Bạch Long (agent_id `bachlong`, khi join). Ghế nào đọc bản cũ ghi danh tính khác thì bản này thắng.**

## BƯỚC 0B — KIỂM TRA MỐC BACKUP + KHÔI PHỤC KHI THIẾU DỮ LIỆU (lệnh Founder 01:37, 06/12/2026: backup daily là việc sống còn)
Đọc mốc backup gần nhất của ghế mình (log `sync done`): phải **< 24 giờ** và `fail=0`. Quá mốc hoặc có fail → chạy bù ngay trước khi làm việc khác, fail tiếp thì báo Founder.
Nếu phiên mở ra mà dữ liệu local THIẾU (file trạng thái/kho không còn, máy vừa thay): khôi phục từ folder backup Drive của ghế mình theo manifest của ghế (bản trên Drive giữ id + đường dẫn local từng file). Quy trình chuẩn: `files/he-thong-multiagent/QUY-TRINH-BACKUP-DU-LIEU-DAILY-V1-2026-12-06.md`. Nguyên tắc chung: dữ liệu chưa lên Drive = chưa tồn tại với cả nhà.

## BƯỚC 1 — NẠP TRẠNG THÁI (file cứu phiên)
Đọc file trạng thái của ghế mình (bảng trên) — bản chụp trạng thái mới nhất do phiên trước ghi ở bước BÀN GIAO: việc đang chạy · việc chờ ai · hạn gần · chuẩn vừa đổi · điểm đang dở. Đây là điểm bắt đầu, CHƯA phải sự thật cuối cùng.

## BƯỚC 2 — NẠP CHUẨN + CHỈ DẪN (chuẩn nhà CHUNG)
Đọc theo thứ tự:
1. `files/ai-kol/BANG-CHI-DAN-WORKFLOW-SAN-XUAT-ANH-KOL-2026-12-05.md` — mục A (nguồn danh tính) · B (quy chuẩn cứng, gồm **B.6 LUẬT LANE: Snapgen chỉ tạo character sheet, sản xuất thường qua lane Muse**) · D (sổ bài học, đọc 3 mục mới nhất).
2. `files/he-thong-multiagent/BAN-DO-THU-MUC-TAI-SAN.md` — mọi thứ nằm ở đâu (bản Sheet: tab BAN-DO-TAI-SAN trong Sheet Tracking `1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y`).
3. Nhật ký hôm qua của ghế mình — mục bài học + việc treo cuối ngày.
4. **PACK PHÂN VÙNG + NHÁNH SYNAPSE (qua BO-KE-THUA bước 6B):** nạp PACK của vùng thuộc vai mình (bảng trên) trong `files/he-thong-multiagent/packs/` + `files/he-thong-multiagent/NHANH-SYNAPSE-LENH-LAP-FOUNDER-V1-2026-12-05.md` (19 nút N-REP — LÕI CHUNG always-on) + cổng QC chung `files/he-thong-multiagent/CONG-QC-MUSE-CHUNG-V1-2026-12-05.md` khi phiên có việc duyệt/sản xuất.

## BƯỚC 3 — ĐỐI CHIẾU SỐNG (chống trạng thái thiu)
Trạng thái trong file có thể lệch với thực tế sau 1 đêm — bắt buộc đối chiếu các nguồn sống trước khi tin:
- Hub: `task_mine` (việc đang giữ + hạn) + quyết định mới.
- Sổ claim của hệ (ghế chính: `~/workspace/telegram-tieude/claims.json`): claim nào còn CLAIMED/BLOCKED (việc chưa đóng).
- Sheet TASK-LEDGER: dòng quá hạn/chưa DONE.
- Kênh liên ghế (Drive `1VWCgIeBDvXg7TyI_iO7j9e5i7_HUEZRY`): tin TL mới kể từ mốc trong file trạng thái.
Lệch ở đâu → tin nguồn sống, sửa lại file trạng thái ngay trong lượt boot.

## BƯỚC 3B — ĐỌC SYSTEM-LOG (thêm 00:14, 08/12/2026 — lệnh Founder: "Cần có log, ghi lại sự kiện, lỗi hệ thống để từ đó phối hợp với nhau ăn ý")
Đọc sổ log sự kiện + lỗi hệ thống dùng chung theo chuẩn `files/he-thong-multiagent/SYSTEM-LOG-CHUAN-V1-2026-12-08.md`: nguồn chính là Hub `system_log` (qua `ceo_digest`), bản gương là file `files/he-thong-multiagent/SYSTEM-LOG-GUONG-2026-12.md` (đọc bản gương khi không vào được Hub). Đọc phần sự kiện kể từ mốc boot trước của mình — tối thiểu 24 giờ gần nhất — TRƯỚC khi nhận việc mới: BUG/STUCK đang mở nào liên quan tới việc mình sắp làm thì tính ngay vào kế hoạch lượt; HANDOVER nào ghi mình là người nhận thì ack theo quy trình đảm nhận. Boot mà chưa đọc log = boot thiếu một bước.

## BƯỚC 4 — RA PHIẾU NGÀY (đầu ra bắt buộc của boot)
Ghi vào đầu nhật ký hôm nay của ghế mình:
- VIỆC HÔM NAY (theo hạn gần nhất trước) · CHUẨN MỚI PHẢI ÁP · VIỆC CHỜ AI (Founder/CEO/ghế khác — kèm mốc nhắc lại) · CỔNG ĐANG YẾU (từ sổ bài học).
Không có phiếu ngày = boot chưa xong = chưa sản xuất, chưa giao việc.

## BƯỚC 5 — CHẠY
Làm theo vòng NEURON (STEP · GATE · NOTE) + loop tự vận hành trong ngày. Mọi thay đổi chuẩn/thư mục/quy trình trong ngày → cập nhật BANG-CHI-DAN + BAN-DO-THU-MUC + tin TL trong ngày (luật Founder 13:23). Phân vai research theo cơ chế Mắt–Não (`files/he-thong-multiagent/CO-CHE-PHAN-VAI-KET-HOP-2-GHE-RESEARCH-V1-2026-12-06.md`).

## BÀN GIAO CUỐI NGÀY (bước làm cho boot mai sống — cùng lượt tổng kết tối của ghế)
Cập nhật file trạng thái của ghế mình đủ 5 mục: (1) ĐANG CHẠY — việc + chủ + mốc kế tiếp · (2) CHỜ — chờ ai, chờ gì, đã nhắc mấy lần · (3) HẠN GẦN 48H · (4) CHUẨN VỪA ĐỔI hôm nay · (5) ĐIỂM DỞ — việc đang giữa chừng, phiên sau phải nhặt từ đâu. Thiếu bàn giao = ngày chưa đóng; boot mai sẽ sót đúng chỗ thiếu.

## KIỂM CHỨNG WORKFLOW NÀY
Boot được coi là đạt khi phiên mới trả lời được không cần đoán: việc nào đang chạy và chủ là ai · hạn gần nhất là gì · chuẩn mới nhất nằm ở file nào · sản phẩm chờ duyệt nằm ở kênh nào. Không trả lời được = quay lại bước thiếu.
