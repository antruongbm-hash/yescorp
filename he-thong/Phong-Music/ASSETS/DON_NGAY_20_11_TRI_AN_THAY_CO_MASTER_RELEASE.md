# DỰ ÁN RA MẮT ĐẠI CHÚNG — NGÀY NHÀ GIÁO VIỆT NAM 20/11/2026
# "NGƯỜI LÁI ĐÒ VÀ KHÚC KHẢI HOÀN TRÊN SÓNG"
### *Tác Phẩm Tri Ân Thầy Cô Giáo • Giọng Ca: DON (Il Don)*
### *(Bản Nâng Cấp Vocal-Forward: Giọng Hát Rõ Nét Nổi Bật Phía Trước • Tình Cảm Da Diết • Không Bị Nhạc Đè)*

---

## I. CHẨN ĐOÁN KỸ THUẬT & CÁCH XỬ LÝ ĐỂ VOCAL RÕ VÀ TÌNH CẢM HƠN

1. **Vì sao bản test trước giọng hơi bị chìm và thiếu độ tình cảm?**
   * Bản trước đặt `heavy electric guitar + brass fanfare + massive stadium choir` ngay từ đầu Style Prompt ở tốc độ `124 BPM`, khiến Suno tạo một "bức tường âm thanh" (wall of sound) quá dày ở dải trung, **đè mất giọng hát chính** và làm ca sĩ phải hát vội, thiếu hơi thở truyền cảm.
2. **4 Điều chỉnh "chí mạng" cho bản mới:**
   * **Đẩy Vocal lên vị trí số 1 trong Style Prompt:** Đặt `Crystal-clear upfront lead male vocal, deeply emotional heartfelt singing, close-mic warm Vietnamese baritone` ở **ngay những chữ đầu tiên** (vì Suno ưu tiên trọng số cao nhất cho 10 từ mở đầu).
   * **Hạ Tempo từ `124 BPM` xuống `116 BPM` (Heroic Mid-Tempo Disco-March):** Vẫn giữ trọn khí thế hành khúc hào hùng, rộn ràng nhưng **dư không gian cho DON ngân nga, rung giọng (vibrato), nhả chữ tiếng Việt tròn vành rõ nét và đầy cảm xúc**.
   * **Tách lớp nhạc cụ theo chiều sâu (Dynamic Arrangement):**
     * **Verse 1 & Verse 2:** Thu gọn dàn nhạc nền (chỉ giữ tiếng nước êm, tiếng Đàn Tranh trong trẻo và nhịp bass/trống gọn sạch) để **giọng DON nổi bật 100% lên phía trước, mộc mạc, gần gũi và sâu lắng**.
     * **Pre-Chorus & Điệp khúc:** Mới bung **Guitar điện (tả gian nan bão giông)**, **nhịp Disco Hành khúc**, và **bè hợp xướng lót phía sau** — giọng chính của DON vẫn đứng cao và rõ nhất trên nền nhạc.
   * **Khóa chặt `Exclude Styles`:** Cấm tuyệt đối `buried vocals, overcrowded mix, wall of sound, heavy reverb on voice, shouting`.

---

## II. CẤU HÌNH SETTING TỐI ƯU VOCAL TRÊN SUNO V6

| Thông Số Suno v6 | Cài Đặt Chuẩn Mới | Lý Do Kỹ Thuật |
| :--- | :---: | :--- |
| **Custom Mode** | **ON** | Bật chế độ nhập Style & Metatags |
| **Instrumental** | **OFF** | Giữ giọng hát chính nổi bật |
| **Vocal Gender** | **Male** | Khóa giọng nam trầm ấm truyền cảm của DON |
| **Style Influence** | **78% – 82%** | Hạ nhẹ từ 85% xuống ~80% để Suno ưu tiên độ tự nhiên và cảm xúc của giọng hát thay vì gồng nhạc cụ quá gắt |
| **Weirdness** | **12% – 15%** | Hạ xuống mức thấp để thanh điệu tiếng Việt chuẩn xác, giọng hát trong trẻo, tròn chữ 100% |
| **Audio Influence** *(nếu dùng Persona DON)* | **70% – 75%** | Giữ chắc màu giọng ấm, da diết đặc trưng của DON |

---

## III. STYLE OF MUSIC & EXCLUDE STYLES (BẢN VOCAL RÕ & TÌNH CẢM)

### 1. Style of Music — Bản Chủ Lực (Vocal Nổi Rõ Phía Trước • Tình Cảm • Hào Hùng):
```text
Crystal-clear upfront Vietnamese male vocal, deeply emotional heartfelt singing, intimate close-mic warm baritone with soulful vibrato and tender phrasing, Heroic Anthemic Disco-March at 116 BPM, clean balanced studio mix with prominent lead voice above instruments, gentle flowing river water intro, delicate traditional Vietnamese Dan Tranh zither melody, spacious rhythmic disco-march kick and crisp snare, expressive electric guitar chords swelling only in pre-chorus and chorus to portray struggle, warm uplifting backing choir behind lead vocal, noble, deeply touching, healing, pristine vocal clarity
```

### 2. Exclude Styles (Bắt buộc copy dán để cấm nhạc đè giọng):
```text
buried vocals, drowned vocals, wall of sound, overcrowded mix, heavy reverb on vocals, muddy low-mid, harsh distortion over voice, shouting, rushed singing, mumble, autotune, female lead vocal, chaotic drums, dark metal
```

---

## IV. LYRICS PROMPT BOX (GIỮ NGUYÊN LỜI HAY • TỐI ƯU METATAG ĐẨY VOCAL LÊN TRƯỚC)

```text
[Intro: Soft flowing river water sound, clean delicate Vietnamese Dan Tranh zither arpeggio, warm soft synth pad, calm atmospheric build]
[Beat Enter: Clean steady 116 BPM disco-march kick drum and warm bassline, leaving wide open space for the voice]

[Verse 1: Intimate close-mic solo male baritone vocal, crystal clear upfront in the mix, tender heartfelt emotional phrasing, light Dan Tranh and clean rhythm only]
Thầy như con đò... còng mình giữa dòng sông,
Mặc cho trời bão giông, nước cuồn cuộn mịt mùng.
Vững một tay chèo, Thầy đưa con vượt gian nguy,
Chẳng một lời than... chẳng giữ riêng điều chi.

Nâng con lớn khôn theo từng ngọn sóng trào,
Dạy con gieo thiện lành, rèn tài đức thanh cao.
Như mạch nguồn dịu hiền, tưới mát tâm hồn con,
Đưa chúng con qua trùng khơi... cập bến bờ bình yên!

[Pre-Chorus 1: Expressive overdrive electric guitar chords swell gently underneath, crisp marching snare build-up, heartfelt rising vocal emotion]
Tóc Thầy bạc thêm sau bao mùa mưa nắng,
Vai áo sờn phai trong những đêm thức trắng.
Lưng Thầy còng xuống... chẳng một lần oán trách,
Chỉ mong đàn con được đứng thẳng giữa đời!

[Stop: Clean half-beat pause, breath intake]

[Chorus: Prominent crystal-clear lead male vocal soaring upfront, warm emotional vocal vibrato, steady heroic 116 BPM disco-march beat, crisp handclaps, supportive electric guitar chords and soft backing choir sitting behind the lead voice]
Cảm ơn Thầy! Cảm ơn Cô! Chở con qua những ngày giông gió!
Cảm ơn Thầy! Cảm ơn Cô! Chẳng bỏ rơi lúc con khốn khó!
Cảm ơn Thầy! Cảm ơn Cô! Dạy con tin vào chính bản thân,
Ngàn bông hoa tươi thắm... con xin gửi tri ân! (Xin gửi tri ân!)

Cảm ơn Thầy! Cảm ơn Cô! Cả một đời lặng lẽ đưa đò!
Cảm ơn Thầy! Cảm ơn Cô! Gánh trên vai bao nhiêu âu lo!
Cảm ơn Thầy! Cảm ơn Cô! Cho con ngày hôm nay bước tới,
Khúc hát từ trái tim... mãi nhớ ơn suốt đời!

[Instrumental Interlude: Soulful Vietnamese Dan Tranh melody trading phrases with expressive emotional electric guitar lead over steady 116 BPM disco-march groove]

[Verse 2: Stripped back clean arrangement, crystal-clear intimate baritone solo vocal right upfront, sincere conversational warmth, gentle Dan Tranh plucks]
Thầy như sợi dây căng mình giữa trời cao,
Giữa không trung lấp lánh vạn ánh sao.
Dìu dắt con tập giữ thăng bằng cuộc sống,
Tung hứng với đời... từng bước đi thêm vững!

Những khi con trượt chân đau đớn vấp ngã,
Thầy như tấm đệm êm, ôm lấy con vượt qua!
Chẳng một tiếng trách, chỉ trao niềm tin ngày mai,
Đưa chúng con chạm tới... bến vinh quang tương lai!

[Pre-Chorus 2: Electric guitar chords and warm strings rise smoothly, passionate clear solo vocal]
Đi qua sóng gió cuộc đời con mới thấu,
Từng lời Thầy dặn ngày xưa thật thâm sâu!
Đằng sau mỗi bước con đi thật vững vàng,
Là mồ hôi Thầy rơi qua biết bao năm tháng!

[Chorus: Upfront powerful clear lead vocal, deeply heartfelt and heroic, steady 116 BPM disco-march groove, crisp handclaps, lush strings and backing choir supporting behind lead]
Cảm ơn Thầy! Cảm ơn Cô! Chở con qua những ngày giông gió!
Cảm ơn Thầy! Cảm ơn Cô! Chẳng bỏ rơi lúc con khốn khó!
Cảm ơn Thầy! Cảm ơn Cô! Dạy con tin vào chính bản thân,
Ngàn bông hoa tươi thắm... con xin gửi tri ân! (Xin gửi tri ân!)

Cảm ơn Thầy! Cảm ơn Cô! Cả một đời lặng lẽ đưa đò!
Cảm ơn Thầy! Cảm ơn Cô! Gánh trên vai bao nhiêu âu lo!
Cảm ơn Thầy! Cảm ơn Cô! Cho con ngày hôm nay bước tới,
Khúc hát từ trái tim... mãi nhớ ơn suốt đời!

[Bridge: Music strips down completely to soft flowing river water and delicate solo Dan Tranh, ultra-intimate close-mic emotional solo vocal, raw heartfelt vocal cry, crystal clear voice]
Hôm nay con đứng đây... tự tay chèo con đò mới,
Đưa những lứa học trò nhỏ vượt sóng ra khơi...
Con mới hiểu hết sao lưng Thầy còng đến thế,
Bởi yêu thương này... Thầy trao đi chẳng giữ về!

[Build-up: Gentle marching snare crescendo, soaring emotional electric guitar swell, clear uplifting lead vocal]
Lá la la lá la... (Lá la la lá la...)
Thầy của con ơi... con đã lớn thật rồi!
Ngàn bông hoa tươi thắm... xin kính dâng lên Người!

[Final Chorus: Key Modulation Up +1 Semitone, crystal-clear soaring lead male vocal dominating the mix, deeply emotional heroic climax, balanced full band with Dan Tranh, electric guitar, disco-march beat and warm choir behind lead]
Cảm ơn Thầy! Cảm ơn Cô! Chở con qua những ngày giông gió!
Cảm ơn Thầy! Cảm ơn Cô! Chẳng bỏ rơi lúc con khốn khó!
Cảm ơn Thầy! Cảm ơn Cô! Dạy con tin vào chính bản thân,
Ngàn bông hoa tươi thắm... con xin gửi tri ân! (Xin gửi tri ân!)

Cảm ơn Thầy! Cảm ơn Cô! Cả một đời lặng lẽ đưa đò!
Cảm ơn Thầy! Cảm ơn Cô! Gánh trên vai bao nhiêu âu lo!
Cảm ơn Thầy! Cảm ơn Cô! Cho con ngày hôm nay bước tới,
Khúc hát từ trái tim... mãi nhớ ơn suốt đời!
(Mãi nhớ ơn Thầy Cô... suốt cả cuộc đời!)

[Outro: Instruments gently fade into shimmering Dan Tranh notes and peaceful flowing river water, soft close-mic heartfelt whisper-singing]
Lưng Thầy còng xuống... cho con đứng thẳng giữa đời...
Con cảm ơn Người... Thầy kính yêu của con!
[Warm Peaceful Final Chord]
[End]
```
