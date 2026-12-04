# PHÂN LOẠI TRI THỨC + CỔNG LỰA CHỌN THEO ĐÍCH

> Đặc tả flow phân loại tri thức/content của hệ Muse.
> Nguồn lệnh: Founder chốt WhatsApp 22:16, 04/12/2026 — gốc rễ vụ text in áo lẫn đạo lý sáo rỗng là flow phân loại/lựa chọn yếu. Flow này chặn lỗi theo CẤU TRÚC, không phụ thuộc người rà.
> SOP vận hành kèm theo: `../pipeline/sop/FLOW-PHAN-LOAI-TRI-THUC.md`

## 1. Nguyên tắc

Mỗi mục tri thức/content BẮT BUỘC được phân loại theo **3 trục** trước khi được dùng cho bất kỳ đích nào:

1. **HỌ NỘI DUNG** — mục này thuộc họ gì.
2. **ĐÍCH DÙNG** — mục này được phép dùng cho đích nào.
3. **KẾT QUẢ CỔNG TỪNG ĐÍCH** — với mỗi đích, mục đạt ĐẠT hay bị CHẶN, kèm bằng chứng.

Một mục gắn được nhiều đích; **mỗi đích chấm cổng riêng**. Khi chọn cho một đích, cổng lựa chọn CHỈ cho qua đúng họ đạt chuẩn của đích đó.

## 2. Trục 1 — HỌ NỘI DUNG

| Mã họ | Tên họ | Ghi chú |
|---|---|---|
| `cau-do` | Câu đố | Có đáp án; đáp án giấu khi đăng, công bố qua story hôm sau |
| `noi-lai` | Nói lái / đọc ngược | Gồm đồng âm khác nghĩa · đảo chữ · lái âm cuối · từ lái tự chế (kiểu "người nắc") |
| `dao-ly` | Đạo lý / triết lý | Câu có chiều sâu, công thức "1 hình ảnh đời thường → 1 sự thật người" |
| `quotes` | Quotes | Trích dẫn / câu nói win có nguồn |
| `caption-hook` | Caption / hook | Câu mở kéo dừng mắt + tương tác |
| `text-keo-comment` | Text kéo comment | Câu hỏi / gợi tranh luận / gợi kể chuyện |
| `tho` | Thơ | Lục bát và các thể thơ nhà |
| `cong-thuc` | Công thức / cơ chế | Tri thức dạng công thức áp dụng được (K-01, K-53, K-60, K-64…) |
| `khac` | Khác | Phải ghi rõ lý do khi dùng mã này |

## 3. Trục 2 — ĐÍCH DÙNG

| Mã đích | Đích | Tuyến |
|---|---|---|
| `in-ao` | In / thêu trên trang phục | High-fashion text-on-garment (KOL mặc) + biến thể cầm tờ giấy/bảng |
| `page-chu` | Đăng Page chữ | Nét Chữ Nết Người và các Page text tương tự |
| `caption` | Caption bài đăng | Caption lấy bản SẠCH từ PLAN |
| `seed` | Bình luận seeding / PR | Bắt buộc kèm media khớp nội dung |
| `story` | Story | Gồm story công bố đáp án câu đố |
| `overlay` | Text overlay trên ảnh | Chữ ghép sau bằng công cụ (vd format bảng đố ghép PIL) |

## 4. Trục 3 — CHUẨN CỔNG THEO ĐÍCH (bảng chuẩn)

| Đích | Họ ĐƯỢC QUA | Chuẩn chất lượng riêng của đích | Họ / trường hợp CHẶN CỨNG |
|---|---|---|---|
| `in-ao` | `cau-do` · `noi-lai` | **Test "à! + cười"**: người lạ đọc lần đầu phải tự giải mã được lớp nghĩa 2 và cười được. Câu hai lớp nghĩa (lớp 2 mở bằng đọc ngược/nói lái), láu cá nhưng mainstream, không thô tục lộ liễu. Kỹ thuật chữ: tinh tế, bám form trang phục (mực in hoặc thêu), chỉ cụm từ trục đổi màu làm điểm nhấn — cấm chữ dán nổi kiểu overlay thô | `dao-ly` **CHẶN CỨNG** (đạo lý chỉ đi tuyến Page chữ) · mọi mẫu đọc không cười / không "thấm qua cười" · thả thính rỗng, sáo rỗng |
| `page-chu` | `dao-ly` · `quotes` · `cau-do` · `noi-lai` · `tho` · `cong-thuc` | Có chiều sâu, đúng format tuyến Page chữ (chơi chữ · triết lý · quotes); nguồn/trích dẫn rõ theo chuẩn K-56+; chữ phải CÓ CHẤT — giảng đạo sáo rỗng vẫn bị loại ở khâu chấm cổng dù đúng họ | Mẫu thả thính rỗng · đạo lý sáo rỗng không có hình ảnh đời thường neo |
| `caption` | `caption-hook` · `text-keo-comment` | Hook đã kiểm chứng (có bằng chứng tương tác hoặc verdict Founder); khớp ảnh đi kèm; không chứa ghi chú nội bộ (bản SẠCH từ PLAN) | Hook chưa kiểm chứng · caption chứa khối ghi chú "Tri thức dùng / Tự QC" |
| `seed` | `text-keo-comment` · `caption-hook` | Có media khớp nội dung chính bình luận đó đính kèm; đăng bằng danh nghĩa Page | Bình luận chữ trơn không media · đăng bằng danh nghĩa cá nhân |
| `story` | `cau-do` (đáp án) · `quotes` | Đáp án khớp câu đố đã đăng; đúng nhịp công bố (sáng hôm sau) | Đáp án lộ trước khi bài đố đăng |
| `overlay` | `cau-do` · `noi-lai` | Soi QC phóng đại từng dấu tiếng Việt; font/màu theo format đã chốt của tuyến | Text chưa qua QC dấu · chữ lệch format |

## 5. Nguyên tắc cổng (hard-gate)

1. **Chưa chấm = CHẶN mặc định.** Mục chưa có kết quả cổng cho một đích thì KHÔNG được dùng cho đích đó.
2. **Cổng là hard-gate ở synapse** — trong mô hình neuron của hệ con, cạnh dẫn tới đích bị chặn có **trọng số 0**. Hệ không tự nới cổng.
3. **Chỉ Founder/CEO đổi luật đích** (bảng chuẩn Mục 4) — thay đổi qua PR + ghi sự kiện, không sửa miệng.
4. **Verdict Founder cập nhật trạng thái cổng**: mẫu được Founder duyệt cho một đích → cổng đích đó = ĐẠT (kèm mã tin/bằng chứng); mẫu bị Founder loại → CHẶN + lý do.
5. **Bằng chứng bắt buộc**: mỗi kết quả cổng ghi kèm bằng chứng (tin room, test cười ghi nhận, số tương tác, hoặc mã task/verdict).

## 6. Định dạng metadata của một mục

```yaml
id: K-71-<ma-mau>            # hoặc mã K / mã mẫu trong kho
ho: noi-lai                  # 1 họ chính; họ phụ ghi ở ho_phu nếu có
dich:                        # kết quả cổng từng đích
  in-ao:  { ket_qua: DAT,   bang_chung: "test cười đạt — trình room tin <id>" }
  page-chu: { ket_qua: CHAN, ly_do: "họ không thuộc chuẩn đích" }
  caption: { ket_qua: CHUA_CHAM }
nguon: <link / tin Founder / file gốc>
ngay_cham: YYYY-MM-DD
nguoi_cham: <ghế / Founder>
```

Trạng thái cổng hợp lệ: `DAT` · `CHAN` · `CHUA_CHAM` (mặc định = chặn khi dùng).

## 7. Ví dụ neo (mẫu số 1 — Founder gửi WhatsApp 22:11, 04/12/2026)

- Câu bề mặt: váy in dòng "em muốn xịch vào Châu" — cụm trục "xịch vào châu" in màu đỏ.
- Họ: `noi-lai` (đọc ngược mở lớp nghĩa 2, láu cá, không thô tục lộ liễu).
- Cổng `in-ao`: **ĐẠT** — đạt test "à! + cười", thiết kế tinh tế (chỉ từ trục đổi màu).
- Đây là thước lọc mẫu cho toàn bộ danh sách in áo của kho K-71.
