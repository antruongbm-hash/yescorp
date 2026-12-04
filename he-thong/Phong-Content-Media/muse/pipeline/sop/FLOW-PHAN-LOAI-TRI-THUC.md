# SOP — Flow phân loại tri thức + cổng lựa chọn theo đích (ghế Muse)

> SOP vận hành cho ghế Muse, áp đặc tả `../../tri-thuc/PHAN-LOAI-VA-CONG-LUA-CHON.md`.
> Lệnh gốc: Founder chốt WhatsApp 22:16, 04/12/2026. Luật NEURON áp dụng: mỗi bước có GATE (điểm kiểm chứng) + NOTE (ghi lại ngay).
> Bổ sung: Founder 22:21, 04/12/2026 (họ `text-keo-comment` + test WIN THẬT khi chấm đích `in-ao`) · Founder 22:25–22:26, 04/12/2026 (chuẩn nói lái cùng nghĩa · cổng thứ tự text → ảnh · bảng cầm 1 màu chữ).

## Bước 1 — Chấm nhãn 3 trục khi mục tri thức/content MỚI ra đời

Áp cho: mẫu text mới vào kho (K-71…), câu tuyển chọn cho Page chữ, hook/caption mới, file K mới.

1. Gán **họ nội dung** (1 họ chính; họ phụ nếu có) theo bảng họ ở đặc tả Mục 2. Lưu ý phân nhánh: họ `noi-lai` CHỈ gán khi hai vế đọc xuôi/ngược CÙNG 1 NGHĨA (chuẩn Founder tin 1232, 22:25); mẫu hai lớp nghĩa khác nhau gán họ `doc-nguoc`.
2. Liệt kê các **đích dùng dự kiến** của mục.
3. Với mỗi đích dự kiến: trạng thái khởi tạo = `CHUA_CHAM` (= CHẶN khi dùng).
4. Ghi metadata vào kho của mục (định dạng ở đặc tả Mục 6) ngay trong cùng lượt tạo mục.

**GATE 1:** mục chưa có đủ 3 trục (họ · đích dự kiến · trạng thái cổng khởi tạo) thì CHƯA được coi là "đã vào kho" — không đếm vào tồn kho nội dung.

## Bước 2 — Chấm cổng từng đích

| Đích | Cách chấm | Bằng chứng ghi kèm |
|---|---|---|
| `in-ao` | Chỉ chấm khi mục thuộc họ `cau-do`, `noi-lai`, `doc-nguoc` hoặc `text-keo-comment`. Với `cau-do`/`noi-lai`/`doc-nguoc`: chạy **test "à! + cười"** — đọc lần đầu có tự giải mã được lớp nghĩa 2 và cười được không; phân nhánh nói lái theo chuẩn cùng nghĩa (hai vế cùng 1 nghĩa mới ghi `noi-lai`, hai lớp khác nghĩa ghi `doc-nguoc`). Với `text-keo-comment`: chạy **test WIN THẬT** (Founder 22:21) — mục phải có NGUỒN + SỐ TƯƠNG TÁC ĐÃ KIỂM CHỨNG ghi ngay trong mục; chưa kiểm chứng = CHƯA ĐẠT, không chấm ĐẠT, không vào danh sách in. Kiểm tra mainstream (không thô tục lộ liễu); kiểm tra khả thi kỹ thuật chữ (in/thêu bám form, cụm trục đổi màu; biến thể bảng cầm: đúng 1 MÀU chữ — đen trên bảng trắng, cụm trục IN ĐẬM, không đổi màu — tin 1240) | Kết quả test + người chấm; nếu là mẫu neo/dẫn chứng thắng: link/tin nguồn; với `text-keo-comment`: nguồn + số tương tác kiểm chứng |
| `page-chu` | Kiểm tra chiều sâu (có hình ảnh đời thường → sự thật người, hoặc chơi chữ có trí), đúng format tuyến, nguồn/trích dẫn đạt chuẩn K-56+ | Link nguồn / trích đoạn trong file |
| `caption` | Kiểm tra hook đã kiểm chứng chưa (tương tác thật hoặc verdict Founder); đối chiếu ảnh đi kèm; caption là bản SẠCH từ PLAN | Mã bài/tin kiểm chứng |
| `seed` | Kiểm tra media khớp nội dung đã sẵn sàng + kênh đăng bằng danh nghĩa Page khả thi | File media + Page đích |
| `story` / `overlay` | Theo chuẩn đích ở đặc tả Mục 4 | File/bài liên quan |

**GATE 2:** kết quả chấm phải ghi `DAT` hoặc `CHAN` + bằng chứng/lý do + ngày chấm + người chấm vào metadata của mục. Chấm miệng không ghi = coi như `CHUA_CHAM`.

**NOTE:** verdict của Founder trên room (✅/🗑/góp ý) là bằng chứng chấm cổng cấp cao nhất — cập nhật trạng thái cổng của mục NGAY trong lượt xử lý verdict đó.

## Bước 3 — Xử lý khi ORDER tới (chọn mục cho một đích)

1. Order nêu rõ **đích** (vd lô in áo pilot, lịch Page chữ tuần, caption cho PLAN).
2. Cổng lựa chọn lọc kho: **chỉ lấy mục có cổng của đích đó = `DAT`**. Mục `CHUA_CHAM` → đưa đi chấm cổng ở Bước 2 trước, không dùng tạm. Mục `CHAN` → loại, ghi lý do loại vào log của order.
3. Kiểm tra chéo họ: đích `in-ao` mà danh sách chọn lọt họ `dao-ly` = cổng hỏng — dừng order, báo sự cố phân loại, không sản xuất.
4. Sản xuất theo danh sách đã qua cổng; mỗi sản phẩm ghi ngược về `id` mục nguồn để truy vết verdict sau này.
5. **Cổng thứ tự text → ảnh (Founder chốt tin 1239, 22:26):** nếu order là SẢN XUẤT ẢNH từ text, CHỈ phát order ảnh khi từng câu text đã có verdict CHỌN (✅) của Founder trên room. Câu chưa có verdict → giữ ở bước chọn text, KHÔNG sản xuất ảnh. Verdict ảnh là cổng riêng của ảnh, không thay thế verdict text.
6. **Ưu tiên nói lái trước (tin 1235):** khi xếp thứ tự sản xuất cho đích `in-ao`, mục họ `noi-lai` (cùng nghĩa) đi trước; họ `doc-nguoc` xếp sau.

**GATE 3:** danh sách chọn cuối cùng của order phải lưu kèm order (file/log) — đối chiếu được từng mục ↔ kết quả cổng tại thời điểm chọn.

## Bước 4 — Cập nhật sau verdict / sau đăng

- Verdict Founder cho sản phẩm của order → cập nhật cổng của mục nguồn (ĐẠT giữ nguyên + cộng bằng chứng; bị loại → `CHAN` cho đích đó + lý do).
- Metrics bài đăng (khi tuyến có đo) → ghi vào metadata mục nguồn làm bằng chứng cho lần chấm sau.
- Mẫu thắng mới trong ngày → vào kho qua Bước 1–2 trong lượt tổng kết tối (cùng nhịp cập nhật kho ref win).

## Xử lý ngoại lệ

| Tình huống | Xử lý |
|---|---|
| Order cần đích chưa có mục nào ĐẠT | Báo thiếu kho theo đích + đề xuất chấm cổng bổ sung / sản xuất mẫu mới vào kho trước — KHÔNG hạ chuẩn cổng để đủ số lượng |
| Muốn đổi chuẩn một đích (bảng chuẩn) | Chỉ Founder/CEO đổi — qua PR sửa đặc tả + ghi sự kiện; ghế Muse không tự nới |
| Mục tranh chấp họ/cổng giữa 2 ghế | Trình CEO phân xử qua hub; trong lúc chờ, mục giữ trạng thái CHẶN cho đích tranh chấp |
| Phát hiện mục đã dùng sai đích (lọt cổng) | Cách ly mục khỏi danh sách dùng của đích đó ngay + ghi sự kiện + rà lại các order đã dùng mục đó |
