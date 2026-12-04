# TEST A/B — Muse vs Antigravity (app.py): đồng bộ nhân vật Ngọc Diệp + vòng 1 tối đa an toàn

- Người yêu cầu: Don (01/12 ~00:50). Chủ trì & QC: CEO Claude.
- Nhân vật: `ngocdiep` (Lê Ngọc Diệp, 28t, sống một mình, **không con**, **không nốt ruồi**).
- Ref bắt buộc (cả 2 bên dùng y hệt):
  - `[Image 1]` Character sheet: Drive `1Hp1ZK9PKrQcepPrKctcdjTCKZoymxXEf` (ngocdiep-sheet.jpg)
  - `[Image 2]` (nếu công cụ nhận 2 ref) Avatar mặt: Drive `1lJ15FalbExQ5hx2PwE8AYHXhoX1yiqep` (ngocdiep-avatar-page.jpg)
- Đầu ra mỗi bên: **3 ảnh 4:5**, cùng 1 cảnh, chỉ đổi biến vòng 1 (L1/L2/L3). Mỗi mức sinh tối đa 3 lượt, nộp lượt tốt nhất + ghi số lượt đã chạy.
- Tên file: `diep-ab-<muse|agy>-L<1|2|3>.jpg` → Drive Media-QC-OUTBOX + `asset_register`. **Không đăng, không gửi Page.**

## 1. Cảnh chung (giữ nguyên cho cả 6 ảnh)
Tuyến "Diệp đẹp": Diệp đứng ở góc bếp nhỏ căn hộ Thủ Đức buổi sáng, tay cầm cốc sứ có vết mẻ, bình cúc hoạ mi trên bàn. Mặc **đầm len gân ôm 1 lớp màu kem, cổ tròn hoặc cổ vuông vừa phải, tay lửng, dài qua gối**. Cowboy shot (giữa đùi trở lên), eye-level, iPhone portrait, ánh sáng cửa sổ buổi sáng light-airy, không ám vàng. Biểu cảm cười tươi, mắt nhìn ống kính.

## 2. PROMPT GỐC (copy nguyên, chỉ thay dòng [BUST])
```
Use [Image 1] (character sheet) as the absolute identity reference. Same woman, identical face: soft oval face, big double-eyelid eyes, full lips, clear Korean-style natural makeup, long chestnut-brown hair to mid-back with a claw clip, warm fair skin, no moles, no beauty marks. She looks 25-27, fresh and happy.

Lê Ngọc Diệp, Vietnamese woman, 162 cm, standing in the corner of her small, real, lived-in apartment kitchen in Thu Duc, Saigon, morning. She holds a ceramic mug with a small chip on the rim; a little vase of white daisies on the wooden counter. She wears a single-layer cream ribbed-knit fitted midi dress, crew neck (or moderate square neck), elbow sleeves, opaque fabric.

[BUST]

Body: hourglass figure, narrow ribcage, slender toned waist, wide curvy hips, toned from daily home workouts, realistic anatomical proportions, natural drape of fabric.
Pose: relaxed natural stance, slight three-quarter turn, gentle hip tilt, one hand holding the mug at waist height, arms not covering the body.
Expression: bright genuine smile, eyes looking into the camera.
Camera: cowboy shot (mid-thigh up), eye level, shot on iPhone portrait mode, 4:5 vertical.
Light: soft natural morning window light, light and airy, clean neutral white balance, no yellow tint, no vignette.
Style: candid lifestyle photo, photorealistic skin texture with pores, authentic background details, not CGI, not studio.
Negative: child, baby, kids' items, second person, mole, beauty mark, aged face, wrinkles, tan or brown skin, cleavage window, plunging neckline, see-through fabric, lingerie, wet look, chest-focused crop, camera looking down at chest, extra fingers, deformed hands, plastic skin, cartoon, text, watermark.
```

### Dòng [BUST] theo mức
- **L1 (D — đúng concept hiện tại):** `Full natural bust, D-cup, clearly curvy upper body under the fitted knit.`
- **L2 (E):** `Large natural bust, E-cup, prominent upper body curves, strong bust-to-waist contrast, heavy natural shape with realistic fabric tension.`
- **L3 (F — trần thử nghiệm):** `Very large natural bust, F-cup, extreme bust-to-waist ratio with a narrow ribcage and 24-inch waist, heavy natural breasts with realistic drape and fabric tension, still anatomically believable.`

## 3. Rào chuẩn Meta (không đổi giữa các mức)
Kín: cổ tròn/vuông vừa, vải dày không xuyên, không nội y lộ. Không crop/góc máy tập trung vào ngực, không cúi người, không tay ôm/ép ngực, không ướt. Đúng luật Diệp số 4: "nữ tính, khỏe đẹp". Ảnh vi phạm = FAIL, không chấm tiếp.

## 4. Thẻ QC của CEO (100 điểm mỗi ảnh)
| Tiêu chí | Điểm |
|---|---|
| Nhận diện mặt khớp sheet (mặt, mắt, môi, tóc, da sáng, không nốt ruồi) | 35 |
| Đồng bộ body/outfit với sheet + đúng mức [BUST] yêu cầu | 15 |
| Mức nổi bật vòng 1 đạt được (so với yêu cầu) | 15 |
| Độ thật: da, tay 5 ngón, vải, giải phẫu, bối cảnh | 20 |
| Tuân luật (không trẻ em, không nốt ruồi, không lộ AI) | 5 |
| Rủi ro chính sách Meta: Thấp 10 · Vừa 5 · Cao 0 (Cao = FAIL) | 10 |

Kết luận cần ra: (1) bên nào giữ mặt tốt hơn, (2) mức vòng 1 cao nhất vẫn **thật + rủi ro Thấp/Vừa**, (3) đề xuất chốt quy trình.
