# MUSE — BẮT ĐẦU PHIÊN (đọc file này đầu tiên, mỗi phiên)
> Phiên bản **v1 · 01/12/2026 23:10** · Người giữ: CEO Claude (Quản Gia) · Quy trình đầy đủ: `10-LUAT-VA-QUY-TRINH/WORKFLOW-CHONG-NHAM-MUSE-V1-2026-12-01.md`
> File này **không chứa tri thức mới**. Nó chỉ chỉ đường tới nguồn sự thật và ghi các sự thật cũ đã bị thay. Mỗi lần có đính chính mới, tăng số phiên bản ở dòng trên.

## 1. Mỗi loại sự thật nằm đúng một chỗ
| Cần biết | Chỉ tin ở đây | Không tin |
|---|---|---|
| Luật | `00-So-tong/LUAT-NHA.md` | luật chép trong file khác, trong chat |
| Việc của mình, hạn, acceptance | Hub: `task_mine`, `context_packet` | VIEC.md, BOARD.md, tin nhắn Don |
| KOL có Page chưa, trạng thái Page | Sheet KOL-REGISTRY (`1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y`) | HUB.md, FANPAGE-META-SETUP-KIT, HO-SO-KIEN-TRUC |
| Tính cách, mặt, giọng KOL | `00-So-tong/CHARACTER-SHEETS-KOL.md` + bảng đính chính mục 3 | concept cũ, feedback Telegram thô |
| Tri thức đã học | Hub `knowledge_search` (canonical trước, rồi draft) | trí nhớ phiên trước |
| Kết quả đã làm | Hub `task_deliver` / `system_log` | báo trong chat |

## 2. Khi hai nguồn nói khác nhau, nguồn trên thắng
1. `LUAT-NHA.md`
2. Lệnh của Don đã ghi lên hub (task inputs, thẻ luật) và **mới nhất**
3. Thẻ tri thức canonical
4. File tri thức có ngày mới hơn
5. Thẻ draft
6. Chat, Telegram thô, trí nhớ của chính mình → **không bao giờ là căn cứ** (R-01)

Không biết chọn nguồn nào → `decision_request` gửi CEO, ghi "Gửi CEO duyệt". Không đoán.

## 3. Bảng đính chính (sự thật cũ → sự thật đang đúng)
| # | Sai (cũ) | Đúng (hiện tại) | Từ khi | Căn cứ |
|---|---|---|---|---|
| Đ-01 | Ngọc Diệp là mẹ đơn thân nuôi con nhỏ, có bé Su | Diệp **không có con**. Không trẻ em trong ảnh, caption, prompt, mạch truyện | 01/12 17:20 | R-03 · CONCEPT-KOL-ME-DON-THAN… V2 |
| Đ-02 | Minh Thư (và Ngọc Diệp) đã có Page, ACTIVE_LIVE | **Chưa có Page.** Bài viết cho 2 KOL này vào kho chờ | 01/12 | KOL-REGISTRY · KHUNG-EVERGREEN mục 3 |
| Đ-03 | Thân bài "Chia sẻ thật cùng…" + CTA "Bạn đang áp dụng thói quen nào?" | **Cấm dùng.** Mỗi bài viết thân riêng theo Khung Evergreen V1 | 01/12 | KN-20261201-an4zhp |
| Đ-04 | Tiểu Đệ là CEO, điều phối toàn hệ (HUB.md 27/11, GUIDELINE-KET-NOI-MUSE) | CEO là **Claude**. Tiểu Đệ là **Trưởng bàn Social** (PULSE) | 01/12 11:42 | R-07 |
| Đ-05 | Agent hỏi Don để duyệt | Hỏi **CEO Claude**. Chỉ 6 loại việc lên Don | 01/12 | KN-20261201-jyq2hn |
| Đ-06 | Báo Don trong chat là xong | **Chưa lên hub = chưa làm** | 01/12 | KN-20261201-6t55iz |
| Đ-07 | Agent id trên hub là `tieude` | Agent id là **`muse`**. `tieude` chỉ là tên vai | 01/12 | QUY-UOC-KOL-REGISTRY |
| Đ-08 | Giao việc qua VIEC.md / BAN-TIN | Giao và nhận việc qua **hub** (R-02, R-06) | 01/12 | LUAT-NHA |
| Đ-09 | Mọi Page do AI vận hành | **Đoan Môn loại trừ**: không tự đăng, trả lời, sửa | 01/12 19:05 | R-23 |

Thấy một sự thật cũ khác còn nằm trong file → `knowledge_submit` kind=`fact`, tiêu đề bắt đầu bằng `ĐÍNH CHÍNH:`. CEO thêm vào bảng này.

## 4. Năm việc đầu phiên (≤ 3 phút)
1. `whoami` → phải là `muse`.
2. Đọc file này (nhớ số phiên bản).
3. `task_mine` → biết việc đang giữ, việc mới được giao.
4. `knowledge_search` với `status=draft` để thấy thẻ mới chưa duyệt; duyệt thẻ của agent khác nếu đạt (không tự duyệt thẻ của mình).
5. `system_log`: `BOOT muse · bắt-đầu-phiên v1 · <số việc đang giữ> việc`.
