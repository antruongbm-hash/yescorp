# INDEX — Khung chỉ mục tri thức hệ Muse

> Khung chỉ mục cho thư mục `tri-thuc/` của hệ con Muse trên GitHub.
> **GĐ1 chỉ dựng khung + 2 dòng mẫu.** Việc migrate các file K-* lên repo là bước pilot riêng, có GATE đối chiếu hash với bản nguồn (Drive/local) — không migrate trong lượt build khung này.

## 1. Cách cấp số K

- INDEX nguồn (`files/studio-knowledge/INDEX.md` ở workspace/Drive) là **nơi cấp số K duy nhất** ở GĐ1–GĐ2: nối dòng "đặt chỗ" vào INDEX nguồn TRƯỚC khi viết file, mỗi số K xuất hiện đúng 1 lần.
- File tri thức tuyến Social/Content/Media trên repo đặt tên: `K-xx-<slug>.md`.
- Commit đưa file K lên repo ghi mã K trong thông điệp commit.
- Điểm cấp số chỉ chuyển sang repo ở GĐ3 khi có quyết riêng của CEO — không tự chuyển.

## 2. Kho hiện tại (trỏ về nguồn đang vận hành)

| Kho | Vị trí hiện hành | Vai trò |
|---|---|---|
| studio-knowledge | `files/studio-knowledge/` (local + Drive) — INDEX là hạt nhân | Kho tri thức chung của nhà; họ K-01…K-71 |
| Refs-win | `files/ai-kol/refs-win/` + MANIFEST | Kho ref thắng; cổng order 4 ref lấy từ đây |
| Hub knowledge | Thẻ tri thức trên Aicorp Hub (domain hợp lệ: `ai-kol / kol-dong-vat / k31 / doan-mon / trading / multiagent`) | Lớp thẻ chưng cất, duyệt chéo giữa các ghế |

Chuẩn nộp tri thức mới (từ K-56): file .md BẮT BUỘC đính kèm link trích dẫn / ảnh ref / trích đoạn nội dung tương tác cao nhất ngay trong file.

## 3. Dòng mẫu — metadata phân loại rút gọn (theo `PHAN-LOAI-VA-CONG-LUA-CHON.md`)

| Mã | Nội dung | Họ nội dung | Cổng theo đích (rút gọn) |
|---|---|---|---|
| K-71 | Kho CONTENT-TEXT-WIN — mẫu text thắng cho in trang phục + Page chữ; gồm họ câu hai lớp nghĩa đọc ngược/nói lái sản xuất hàng loạt theo lệnh Founder 22:12, 04/12/2026 | `noi-lai` · `cau-do` · `dao-ly` (theo từng mẫu trong kho) | `in-ao`: chỉ mẫu `cau-do`/`noi-lai` đạt test "à! + cười" = ĐẠT; mẫu `dao-ly` = CHẶN CỨNG · `page-chu`: mẫu có chiều sâu đúng format = ĐẠT |
| K-73 | Nghiên cứu text hài thắng trên trang phục / fashion-text (slogan tee · thêu chữ dí dỏm · meme-text fashion) + thiết bị chơi chữ gây cười: nói lái + đọc ngược (+ đồng âm khác nghĩa · đảo chữ · lái âm cuối) | `cong-thuc` | Là chuẩn chấm cổng cho `in-ao` và kho K-71 — không phải đích dùng trực tiếp |

> Hai dòng trên là MẪU định dạng. Khi pilot migrate chạy, mỗi file K lên repo thêm 1 dòng vào bảng chỉ mục đầy đủ kèm metadata 3 trục (họ · đích · kết quả cổng) theo đặc tả phân loại.

## 4. Quy ước cập nhật

- INDEX trên repo cập nhật bằng commit kèm mã K; lệch với INDEX nguồn → ghi sự kiện `sync_mismatch`, sửa ở nguồn, không sửa tay bản mirror.
- Kiểm chứng đồng bộ (khi pilot chạy): đối chiếu hash md5 của 3 file mẫu/ngày (đầu/giữa/cuối INDEX) — khớp 100% mới tính là đồng bộ.
