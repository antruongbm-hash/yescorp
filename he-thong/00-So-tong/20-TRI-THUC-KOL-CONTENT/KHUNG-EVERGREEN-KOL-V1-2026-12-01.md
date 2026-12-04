# Khung nội dung Evergreen cho AI KOL

Dec 1, 2026 · @Don

> Bản gốc sống: Claude Doc https://claude.ai/artifact/5Mq3qhGKu3UfhHc7w1J484 · V1 · 01/12/2026 · CEO (Claude) soạn theo yêu cầu Don

Từ tuần 02/12, mỗi KOL đăng tối thiểu 5 bài evergreen chuyên sâu mỗi tuần (dạng "5 dấu hiệu…", "10 đặc điểm…"), viết bằng góc nhìn của chính KOL, nhắm khán giả khác giới, và mọi bài phải qua thang QC 10 điểm trước khi lên lịch.

## 1. Chẩn đoán: content hiện tại là một mẫu câu lặp lại

Cả 20 bài trong `KOL-POSTS-DAILY-SHEET.csv` (lô 27/11) dùng chung một thân bài và một CTA, chỉ thay tên KOL và thành phố. Reach seed 27–29/11 là 16–45 view/bài, tương tác gần 0, cột Reach và Comment\_Save vẫn trống.

| Lỗi | Bằng chứng trong sheet | Hệ quả |
| --- | --- | --- |
| Thân bài là template | 20/20 bài có câu "Chia sẻ thật cùng \[KOL\] (\[thành phố\]): giữ nhịp đều đặn mỗi ngày quan trọng hơn làm quá sức một hôm." | Bài của Khánh Linh nói y như bài của Trâm Anh, không có tri thức nào |
| CTA chung chung | 20/20 bài kết bằng "Bạn đang áp dụng thói quen nào? Bình luận bên dưới nhé!" | Người đọc không có gì cụ thể để trả lời |
| Dòng đầu chỉ là tên chủ đề | "Góc trà ấm, sách hay & nhật ký Đà Lạt" | Không có con số, không có tò mò, không dừng lướt |
| Không nhắm ai cả | Chủ đề viết cho "mọi người" | Không ai thấy bài nói về mình |
| Đề tài ngắn hạn | Nhật ký trong ngày, góc cà phê | Hết giá trị sau 24 giờ, không ai lưu lại |

Câu template này nhiều khả năng do engine tự điền khi Muse chưa viết caption. Khung này thay nó bằng bài viết thật, và engine không được tự sinh caption nữa.

## 2. Nguyên tắc nền: nói cho người khác giới nghe

KOL nữ viết cho khán giả nam, KOL nam viết cho khán giả nữ. Vũ khí của KOL nữ là **góc nhìn người trong cuộc**: "con gái tụi mình thật ra để ý điều này". Đàn ông tò mò nhất về chính phụ nữ đang nghĩ gì về họ, nên một cô gái xinh nói thẳng điều đó là hook mạnh nhất có thể có.

**4 họ đề tài nam giới đại chúng thích** (dùng cho KOL nữ):

1. **Hiểu phụ nữ**: dấu hiệu nàng thích, nàng hết yêu, nàng thử lòng, phụ nữ nói một đằng nghĩ một nẻo.
2. **Đàn ông hấp dẫn hơn**: điều phụ nữ để ý ở đàn ông, thói quen, phong cách, mùi, cơ thể, cách nói chuyện.
3. **Tiền, sự nghiệp, bản lĩnh**: đàn ông 30 tuổi nên có gì, tiêu tiền thế nào để được nể, cách cư xử khiến người khác tôn trọng.
4. **Tiếng lòng đàn ông**: những điều đàn ông không bao giờ nói ra, áp lực trụ cột, mệt nhưng phải gồng.

**4 họ đề tài nữ giới đại chúng thích** (dùng cho KOL nam sau này): hiểu đàn ông (dấu hiệu anh ấy nghiêm túc / chỉ chơi đùa), phụ nữ đáng giá hơn (tự tin, chăm mình, ranh giới), tình yêu và hôn nhân (dấu hiệu người nên cưới, red flag), tiếng lòng phụ nữ (mệt vì gồng, sau đổ vỡ).

**Luật giữ nguyên, không ngoại lệ:**

- Gợi cảm ở mức khỏe đẹp, nữ tính theo chuẩn cộng đồng Meta. Ảnh hút mắt, chữ giữ người.
- Không seeding comment bằng tài khoản phụ. Không affiliate vay, thẻ tín dụng, crypto, cá cược (R-14).
- Không mồi tương tác kiểu "like nếu…, share nếu…, tag người ấy vào": Meta hạ reach dạng này. CTA phải là câu hỏi thật.
- Không chê bai, không body-shaming, không hạ thấp giới nào. Bài cho đàn ông là để họ tốt lên, không phải để họ thấy bị chê.
- Page Đoan Môn nằm ngoài khung này (R-23). Ngọc Diệp không có con: không nhắc con cái, mang thai, trẻ em.

## 3. Tỷ lệ tuần và 6 format evergreen

Mỗi KOL 2 bài/ngày là 14 bài/tuần (Ngọc Diệp tuần đầu 7 bài, chia theo cùng tỷ lệ). Bài evergreen chuyên sâu chiếm 5/14, là trụ chính để kéo save và share.

| Loại bài | Số bài/tuần | Mục tiêu đo | Ghi chú |
| --- | --- | --- | --- |
| A. Evergreen chuyên sâu (khác giới) | 5 | Save, share | Listicle 5–10 ý, có ý "bất ngờ" |
| B. Tips ngách của KOL | 4 | Save | Viết cho nam khi được (vd. tập vai cho nam) |
| C. Tiếng lòng / chuyện của KOL | 3 | Comment dài | Vết xước thật trong character sheet |
| D. Bài hỏi đáp tương tác | 2 | Số comment | Một câu hỏi, 2–4 lựa chọn, có quan điểm của KOL |

Affiliate tối đa 1 bài/tuần và chỉ nằm trong loại B, có dòng "có link tiếp thị".

**6 format đã được chứng minh trên các page tâm lý, tình yêu tiếng Việt nhiều năm:**

1. **Dấu hiệu** — "5 dấu hiệu chứng tỏ nàng đã hết yêu". Người đọc tự đối chiếu, bình luận "đúng 3/5".
2. **Đặc điểm / chân dung** — "10 đặc điểm của người đàn ông mọi phụ nữ đều thích". Người đọc tự chấm điểm mình.
3. **Giải mã câu nói** — "Khi con gái nói 'em không sao', thật ra là…". Mỗi ý là một câu quen thuộc và nghĩa thật.
4. **Sai lầm** — "7 sai lầm khiến đàn ông tốt vẫn bị từ chối". Người đọc sợ mình mắc, nên đọc hết.
5. **Trước / sau** — "Năm 22 tuổi mình thích kiểu đàn ông A, năm 28 thì thích B". Có chuyện của KOL nên giữ chân lâu.
6. **Phân loại** — "4 kiểu đàn ông khi yêu, bạn là kiểu nào?". Kéo comment tự nhận và tag bạn bè một cách tự nhiên.

Cấu trúc một bài loại A, 150–350 chữ:

1. Dòng 1 (hiện trước "Xem thêm"): hook có con số + đối tượng + lời hứa hoặc tò mò.
2. Dòng 2–3: vì sao KOL có quyền nói chuyện này (trải nghiệm thật trong character sheet).
3. Thân: 5–10 ý đánh số, mỗi ý 1 câu chính + 1 câu ví dụ đời thường. Ít nhất 1 ý ngược kỳ vọng.
4. Kết: 1 câu chốt có quan điểm, rồi CTA là câu hỏi cụ thể.

## 4. Khung riêng từng KOL

Mỗi KOL giữ ngách cũ nhưng nói qua góc nhìn "một cô gái nói cho đàn ông nghe". Góc nhìn lấy từ vết xước trong character sheet, nên 6 KOL không viết trùng nhau.

| KOL | Vai khi nói với đàn ông | 3 trụ evergreen | Đề tài mẫu |
| --- | --- | --- | --- |
| **Trâm Anh** (PT, Hà Nội) | Cô PT thẳng tính, đã kèm hàng trăm học viên nam | Cơ thể đàn ông phụ nữ để ý · Kỷ luật đàn ông bản lĩnh · Sức khỏe nam công sở | 7 điều con gái nhìn ở body đàn ông (không phải cơ bụng) · 5 bài tập vai rộng trong 20 phút · 5 sai lầm khi anh em mới vào gym |
| **Khả Vy** (Flexible, Sài Gòn) | Cô gái đọc được ngôn ngữ cơ thể | Ngôn ngữ cơ thể khi hẹn hò · Đàn ông dẻo dai, hết đau lưng · Cuốn hút không cần lời | 7 cử chỉ cho thấy cô ấy thích bạn · 5 động tác hết đau lưng cho đàn ông ngồi 8 tiếng · 6 tư thế đứng ngồi làm đàn ông trông tự tin hơn |
| **Khánh Linh** (trà, Đà Lạt) | Người lắng nghe, đã qua burnout | Tiếng lòng đàn ông · Đàn ông ấm áp trong mắt phụ nữ · Yêu và chia tay trưởng thành | 5 dấu hiệu nàng đã hết yêu · 8 điều đàn ông không bao giờ nói ra · 7 câu nói giản dị khiến phụ nữ nhớ mãi |
| **Minh Thư** (BA Lead, Hà Nội), chưa có Page | Chị công sở nhìn đàn ông qua cách tiêu tiền | Tiền và giá trị đàn ông · Sự nghiệp, phong thái · Phụ nữ độc lập muốn gì | 10 đặc điểm của người đàn ông mọi phụ nữ đều thích · 7 dấu hiệu đàn ông giữ tiền giỏi · Đàn ông 30 tuổi nên có 6 thứ này (không có cái nào là xe) |
| **Tú Anh** (food, Huế) | Cô gái miền Trung hay đi, biết chỗ hẹn hò ngon rẻ | Hẹn hò ghi điểm · Đàn ông biết ăn biết chơi · Gu con gái miền Trung | 5 quán dưới 100K để buổi hẹn đầu ghi điểm · 6 điều con gái để ý ở đàn ông trên bàn ăn · 5 kiểu đàn ông con gái Huế mê |
| **Ngọc Diệp** (sau ly hôn, Thủ Đức), chờ Page | Người phụ nữ đã đi qua một cuộc hôn nhân | Điều giữ một người phụ nữ ở lại · Red flag và green flag · Đàn ông biết lo cho nhà | Sau ly hôn mình mới hiểu 7 điều giữ chân phụ nữ · 5 câu đàn ông nói khiến vợ lạnh dần · 6 việc nhà nhỏ làm phụ nữ thấy được thương |

Trụ ngách (loại B) vẫn đi theo ngách gốc trong `CHARACTER-SHEETS-KOL.md` và concept của Diệp. Muse bổ sung mỗi KOL lên 20 đề tài trong task đầu tiên (mục 8).

## 5. Ngân hàng hook và CTA

Dòng đầu quyết định người ta có bấm "Xem thêm" hay không, nên nó ngắn hơn 15 chữ và có ít nhất một trong ba thứ: con số, đối tượng gọi đích danh, một điều trái kỳ vọng.

**Công thức hook (thay chữ trong ngoặc):**

1. "\[Số\] dấu hiệu chứng tỏ \[cô ấy / nàng\] đã \[hết yêu / thích bạn thật\]."
2. "Con gái sẽ không nói ra, nhưng \[số\] điều này ở đàn ông làm tụi mình đổ."
3. "Đàn ông nào có \[3/7\] điều dưới đây thì phụ nữ giữ chặt."
4. "Anh em đừng làm \[số\] điều này trong buổi hẹn đầu. Điều số \[n\] gần như ai cũng mắc."
5. "Khi con gái nói '\[câu quen thuộc\]', ý thật là…"
6. "Mình là \[nghề của KOL\], và đây là \[số\] điều mình thấy ở mọi người đàn ông \[hấp dẫn / bản lĩnh\]."
7. "\[Tuổi\] tuổi mình thích kiểu đàn ông A. \[Tuổi\] tuổi mình chỉ cần một điều."
8. "Không phải tiền, không phải ngoại hình. Phụ nữ thật ra chọn đàn ông vì \[số\] điều này."

**CTA kéo bình luận (câu hỏi thật, trả lời được bằng một dòng):**

| Mục tiêu | Mẫu CTA |
| --- | --- |
| Tự chấm điểm | "Anh em tự chấm đi, mình được mấy/7?" |
| Chọn ý | "Điều số mấy làm bạn bất ngờ nhất?" |
| Bổ sung | "Còn điều nào Trâm Anh chưa kể? Anh em viết thêm số 8 giúp mình." |
| Chọn phe | "Đàn ông thì nghĩ sao: số 3 đúng hay sai?" |
| Hỏi ngược khác giới | "Mấy bà đọc xong thấy đúng không, thêm giùm Vy một ý." |
| Lưu lại | "Lưu lại để tuần sau tự kiểm tra xem mình đã đổi được điều nào." |
| Hẹn phần 2 | "Nếu mọi người muốn, tối mai Linh viết tiếp phần 'dấu hiệu nàng còn thương'." |

Mỗi bài chỉ một CTA chính và tối đa một câu "lưu lại". Không dùng lại cùng một CTA cho cùng KOL quá 2 lần/tuần. Admin trả lời 10 comment đầu trong 60 phút bằng giọng KOL, mỗi trả lời có thêm một ý nhỏ, không chỉ "cảm ơn bạn".

## 6. Bài mẫu

Sáu bài dưới đây viết theo đúng khung, dùng làm chuẩn tham chiếu cho Muse. Bài của Minh Thư và Ngọc Diệp vào kho chờ đến khi có Page.

### Khánh Linh · loại A · 22:00

**5 dấu hiệu chứng tỏ nàng đã hết yêu. Không dấu hiệu nào là cãi nhau.**

Ngồi quầy trà hai năm, Linh nghe rất nhiều chuyện chia tay. Điều lạ là người ra đi hiếm khi ồn ào. Họ im lặng trước.

1. Nàng thôi kể chuyện vụn vặt. Trước đây con mèo nhà hàng xóm cũng kể, giờ chỉ còn "bình thường".
2. Nàng hết giận. Nghe thì tốt, nhưng giận là còn mong anh sửa. Hết giận là hết mong.
3. Kế hoạch của nàng không còn chữ "mình". Tháng sau đi Đà Lạt, nàng nói "em đi với bạn".
4. Nàng lịch sự với anh hơn. Cảm ơn, xin lỗi, đúng giờ. Khách sáo là khoảng cách đã đo xong.
5. Nàng không hỏi anh đang ở đâu nữa. Không phải vì tin, mà vì không cần biết.

Nếu thấy 3/5 điều, đừng vội níu bằng quà. Hãy hỏi nàng một câu thật lòng và nghe hết, không cắt lời. Nhiều khi thứ nàng hết yêu không phải là anh, mà là cảm giác nói mãi không ai nghe.

Anh em nào từng trải qua, điều số mấy đến trước tiên? Các bạn nữ, còn dấu hiệu nào Linh chưa kể không?

*Ảnh: Linh ôm tách trà ở hiên gỗ, nhìn ra sương, tông ấm.*

### Minh Thư · loại A · 20:45 (kho)

**10 đặc điểm của người đàn ông mọi phụ nữ đều thích. Không cái nào là đẹp trai.**

Thư đi làm 7 năm, làm việc với đàn ông từ thực tập sinh đến giám đốc. Người được phụ nữ quý nhất văn phòng chưa bao giờ là người giàu nhất.

1. Đúng giờ. Muộn 5 phút thì báo trước 30 phút.
2. Nhớ chi tiết nhỏ. Cô ấy không ăn hành, anh gọi món bỏ hành mà không cần nhắc.
3. Dám nói "anh không biết".
4. Mặc sạch và vừa người. Một áo trắng ủi phẳng hơn ba áo có logo.
5. Có kế hoạch tiền bạc, dù nhỏ. Biết tháng này để dành bao nhiêu.
6. Tử tế với người phục vụ. Cách anh nói với nhân viên quán là cách anh sẽ nói với cô ấy khi hết yêu.
7. Không kể xấu người yêu cũ.
8. Có một việc làm đến nơi đến chốn ngoài công việc: chạy bộ, nấu ăn, đánh đàn.
9. Nghe hết câu rồi mới đưa giải pháp.
10. Giữ lời trong việc nhỏ. Nói gọi lại là gọi lại.

Phụ nữ không tìm người hoàn hảo. Họ tìm người khiến họ không phải đoán.

Anh em tự chấm đi, mình được mấy/10? Điều nào khó nhất với bạn?

### Trâm Anh · loại A · 20:15

**Dạy PT 3 năm, mình nói thật: con gái nhìn 7 điều này ở body đàn ông. Cơ bụng không có trong top.**

1. Dáng đứng. Gù lưng làm người 1m78 trông như 1m70.
2. Vai và lưng trên. Áo thun đẹp hay không là ở đây.
3. Cẳng tay khi xắn tay áo. Chị em nào cũng hiểu.
4. Bàn tay và móng tay sạch.
5. Mùi. Không cần nước hoa đắt, chỉ cần áo khô và người sạch.
6. Bước đi chắc, không lê dép.
7. Năng lượng buổi sáng: mắt tỉnh, không ngáp dài. Cái này tập ra được.

Tin vui là cả 7 điều sửa được trong 8 tuần, không thuốc, không cần tập 2 tiếng mỗi ngày. Bài sau Trâm Anh gửi anh em lịch 3 buổi/tuần cho vai và lưng trên.

Anh em đang mạnh điều số mấy, yếu điều số mấy? Comment hai con số, mình gợi ý bài tập cho từng người.

Lưu lại để 8 tuần nữa tự kiểm tra nhé.

### Khả Vy · loại A · 21:00

**7 cử chỉ cho thấy cô ấy thích bạn, dù miệng nói "bình thường mà".**

Vy dạy giãn cơ, nên quen nhìn cơ thể người ta trước khi nghe họ nói. Cơ thể ít khi nói dối.

1. Mũi chân hướng về phía bạn, kể cả khi cô ấy đang quay sang người khác.
2. Vén tóc hoặc chạm cổ khi bạn đang nói.
3. Cả nhóm cười, cô ấy nhìn bạn trước tiên.
4. Ngồi kiểu gì, một lúc sau cô ấy cũng ngồi giống bạn.
5. Khoảng cách ngồi gần hơn mức cần thiết.
6. Vai thả lỏng, tay không khoanh trước ngực khi nói với bạn.
7. Cuộc nói chuyện sắp hết, cô ấy hỏi thêm một câu.

Một cử chỉ chưa nói lên gì. Thấy 4/7 thì đừng chờ nữa, mời cô ấy đi cà phê.

Anh em từng bắt được cử chỉ nào rồi? Mấy bà thấy số mấy đúng với mình nhất?

### Tú Anh · loại A · 19:45

**6 điều con gái để ý ở đàn ông trên bàn ăn. Số 5 là kiểu rất Huế.**

Tui đi ăn với cả trăm người rồi. Một bữa ăn cho biết nhiều hơn ba buổi nhắn tin.

1. Hỏi cô ấy muốn ăn gì trước khi gọi.
2. Úp điện thoại xuống bàn.
3. Nói chuyện với cô chú bán hàng nhỏ nhẹ, tử tế.
4. Không chê món ở quán người ta chọn.
5. Gắp cho cô ấy miếng đầu tiên rồi mới ăn.
6. Trả tiền nhẹ nhàng, không khoe, cũng không tính to nhỏ trước mặt.

Đồ ăn ngon là của quán. Bữa ăn vui là của người ngồi đối diện.

Ở quê bạn, đàn ông ghi điểm trên bàn ăn bằng cách nào? Kể tui nghe với.

### Ngọc Diệp · loại A · 21:15 (kho)

**Sau ly hôn, mình mới hiểu 7 điều giữ chân một người phụ nữ. Không điều nào tốn tiền.**

Mình không trách ai cả. Chỉ là có những thứ phải mất rồi mới gọi được tên.

1. Được hỏi ý kiến trong việc lớn, kể cả khi anh đã có câu trả lời.
2. Được nghe kể hết, không bị sửa giữa chừng.
3. Việc nhà được chia mà không cần nhắc.
4. Được khen trước mặt người khác.
5. Tiền bạc rõ ràng, không giấu.
6. Cãi nhau xong, có người làm lành trước.
7. Ngồi cạnh nhau mà không thấy cô đơn.

Mong anh em đọc được sớm hơn tụi mình.

Anh em thấy điều nào khó làm nhất? Chị em thì điều nào quan trọng nhất với bạn?

## 7. Chuẩn QC nội dung: đạt từ 8/10

Mỗi caption được chấm 10 tiêu chí, mỗi tiêu chí 1 điểm. Dưới 8 điểm trả về viết lại. Chỉ cần vi phạm một ô "loại ngay" là FAIL, không tính điểm.

| # | Tiêu chí | Đạt khi |
| --- | --- | --- |
| 1 | Hook | Dòng đầu dưới 15 chữ, có con số, đối tượng hoặc điều trái kỳ vọng |
| 2 | Đúng khán giả | Viết cho khác giới (KOL nữ nói với nam) hoặc ghi rõ lý do ngoại lệ |
| 3 | Quyền nói | Có 1–2 câu nối với nghề hoặc vết xước trong character sheet |
| 4 | Cụ thể | Mỗi ý có hình ảnh hoặc ví dụ đời thường, không phải tính từ chung chung |
| 5 | Bất ngờ | Có ít nhất 1 ý người đọc chưa từng nghĩ tới |
| 6 | Giọng KOL | Xưng hô và câu cửa miệng đúng sheet; che tên KOL vẫn đoán được ai viết |
| 7 | Evergreen | Đăng lại sau 6 tháng vẫn đúng, không phụ thuộc tin trong ngày |
| 8 | Câu chốt | Có một câu kết có quan điểm, đủ hay để người ta chụp màn hình |
| 9 | CTA | Một câu hỏi cụ thể, trả lời được bằng một dòng, không trùng bài trước |
| 10 | Độ dài, nhịp | 150–350 chữ, câu ngắn, xuống dòng đều, đọc trên điện thoại không mệt |

**Loại ngay:** còn câu template cũ ("Chia sẻ thật cùng…", "Bạn đang áp dụng thói quen nào?") · mồi like/share/tag · chê bai, body-shaming, hạ thấp một giới · affiliate vay, thẻ, crypto, cá cược · trẻ em hoặc con cái trong bài của Diệp · tự khai là AI trong caption · bất kỳ bài nào cho Page Đoan Môn.

Người chấm không được là người viết (tách vai như hub đang áp dụng). Điểm ghi vào cột `Ghi_Chu` của sheet daily theo dạng `QC 9/10`.

## 8. Quy trình sản xuất cùng Muse

Muse viết, Claude chấm, AURA làm ảnh theo gợi ý trong bài. Không bài nào lên lịch khi chưa có điểm QC từ 8/10.

1. **Thứ Hai:** Muse chọn 5 đề tài loại A cho mỗi KOL từ kho đề tài, kiểm không trùng giữa các KOL.
2. **Muse viết** theo cấu trúc mục 3, hook mục 5, tự chấm mục 7.
3. **Claude chấm độc lập** trên hub (qc\_verdict). Dưới 8 trả về kèm lý do theo từng tiêu chí.
4. **AURA làm ảnh** theo dòng gợi ý ảnh. Ảnh vẫn qua QC mặt như hiện tại.
5. **Lên lịch** vào `KOL-POSTS-DAILY-SHEET`, cột `Tuyen_Noi_Dung` ghi loại A/B/C/D + format, cột `Ghi_Chu` ghi điểm QC.
6. **Sau 24 giờ** ghi Reach, Comment, Save. Cuối tuần Muse báo top 3 và bottom 3 bài; hook thắng đưa vào ngân hàng mục 5.

**Việc đã giao trên hub (01/12):**

| Task | Người làm | Hạn | Đầu ra |
| --- | --- | --- | --- |
| `20261201-evergreen-tuan1-viet-01` | Muse | 03/12 12:00 | 30 bài loại A (5 × 6 KOL) + 20 đề tài/KOL; Claude chấm lại |
| `20261201-evergreen-swipe-file-01` | Muse | 04/12 18:00 | 30 bài thắng trên page VN có link và số tương tác, rút hook/CTA mới |

**Đo sau 2 tuần (đến 16/12):** so trung vị reach, tỷ lệ comment/reach và số save của bài loại A với các bài cũ. Mục tiêu đặt ra là bài loại A có tỷ lệ comment/reach gấp đôi bài cũ; nếu không đạt thì đổi format, không đổi khung.
