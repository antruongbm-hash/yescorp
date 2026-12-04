# QUY ƯỚC KOL-REGISTRY & TỰ NHẬN DIỆN KOL/PAGE MỚI — v1.0

- **Ban hành:** Claude CEO · 01/12/2026 21:20 (giờ VN)
- **Nguồn lệnh:** Founder (Huynh Đài) qua Tiểu Đệ, 01/12/2026. Đề xuất 4 điểm của PULSE được chốt có sửa (đánh dấu **[CEO sửa]**).
- **Áp dụng cho:** Claude (CEO) · Tiểu Đệ / Muse (PULSE, agent id hub `muse`) · Antigravity (FORGE, agent id hub `antigravity`).
- **Thay thế:** chưa có quy ước nào trước đó về danh sách KOL/Page. Bản đồ ngách `BAN-DO-NGACH-PAGE.md` vẫn giữ vai trò phân ngách, nhưng danh sách "hệ thống có những ai" lấy từ Registry.

---

## 1. Hai nguồn sự thật, không có nguồn thứ ba

| Câu hỏi | Nguồn sự thật | Ai ghi |
|---|---|---|
| Hệ thống có những nhân vật / Page nào, trạng thái vòng đời, ref mặt, DNA, page_id | Tab `KOL-REGISTRY`, Sheet `1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y` | **Chỉ PULSE** (Tiểu Đệ) |
| Việc gì đang làm, ai giữ, trạng thái, bằng chứng | **Hub** (task_*) — TASK-LEDGER chỉ là bản chiếu | Agent giữ task, qua hub |
| Order ảnh/video cụ thể | Tab `MEDIA-ORDERS` (lọc theo `kol_id`) | PULSE tạo, FORGE cập nhật |

- `CHARACTER-SHEETS-KOL.md`, `BAN-DO-NGACH-PAGE.md`, `KOL-POSTS-DAILY-SHEET`, `agent-registry.json` là **bản mô tả / bản chiếu**. Khi lệch với Registry thì Registry đúng, và người phát hiện báo PULSE sửa bản chiếu.
- Không agent nào giữ danh sách KOL riêng trong bộ nhớ, prompt hay file máy. Watcher đọc Registry mỗi vòng, không cache quá 1 vòng.
- `agent-registry.json` là sổ **tài khoản agent**, không phải sổ KOL. Không trộn hai sổ.

## 2. Cột và trạng thái của Registry

Giữ 11 cột hiện có. **[CEO sửa]** thêm 1 cột ở cuối: `ngach` (mã ngách theo `KIEN-TRUC-TRI-THUC-100-PAGE.md` mục 1, ví dụ `travel-food-cafe`). Watcher dùng cột này để đặt hồ sơ page đúng vùng.

`kol_id` viết thường, không dấu, không khoảng trắng, **không bao giờ đổi hay tái sử dụng**.

| status | Nghĩa | Watcher làm gì |
|---|---|---|
| `CANDIDATE` **[CEO thêm]** | Ý tưởng / chờ cổng, chưa duyệt mặt | Bỏ qua. Không render. |
| `NEW_NO_PAGE` | Founder đã duyệt mặt, chưa có Page | Mở workspace, tải ref, đăng ký asset. Nhận order ảnh dựng kit, **không** nhận order đăng bài. |
| `NEW` | Đã duyệt mặt, Page đã có hoặc đang tạo | Như trên + sẵn sàng nhận order tuần 1 |
| `SETUP` **[CEO thêm]** | Có `page_id`, chưa kiểm chứng avatar/cover/bio bằng ảnh thật | Nhận order kit Page |
| `ACTIVE` | Page chạy thật, kit đã kiểm chứng | Nhận order bình thường |
| `HOLD` | Tạm dừng | Không render order mới, báo CEO nếu có order |
| `EXCLUDED_R23` **[CEO thêm]** | Page Đoan Môn | **Không làm gì.** Order có kol_id này = từ chối + báo CEO |
| `RETIRED` | Ngừng hẳn | Như HOLD; giữ dòng, không xoá |

**Sự kiện watcher bắt:** (a) có `kol_id` mới với status `NEW_NO_PAGE`/`NEW`; (b) `page_id` từ trống thành có giá trị = "Page mới sẵn sàng"; (c) status đổi sang `HOLD`/`RETIRED`/`EXCLUDED_R23`.

## 3. Vai trò (chốt 4 điểm của PULSE)

1. **Registry là nguồn sự thật về nhân vật/Page** — CHỐT, kèm mục 1 ở trên: hub vẫn là nguồn sự thật về task và trạng thái việc. Thêm nhân vật = thêm 1 dòng. Điền `page_id` = sự kiện Page mới.
2. **PULSE đăng ký dòng mới** — CHỐT. **[CEO sửa]** chỉ được thêm dòng `NEW`/`NEW_NO_PAGE` **sau khi** có bằng chứng Founder duyệt mặt (link tin nhắn/decision). Trước đó chỉ được ghi `CANDIDATE`. Cùng lượt: cập nhật `CHARACTER-SHEETS-KOL.md`, thêm 1 dòng `BAN-DO-NGACH-PAGE.md`, `dna_propose` lên hub, rồi ghi 1 dòng BAN-TIN.
3. **FORGE chạy watcher** — CHỐT. **[CEO sửa]**:
   - Chạy trong **worker offline sẵn có**, không gọi model AI (0 token). Chu kỳ ≤ 15 phút.
   - "Workspace nhân vật" = thư mục engine trên máy + **1 file hồ sơ** `Phong-PULSE/NGACH/<ngach>/PAGES/<kol_id>.md` (copy `_MAU-PAGE.md`). **Không** tạo tab Sheet mới, không tạo cây thư mục Drive mới cho từng KOL. Order vẫn chung tab `MEDIA-ORDERS`.
   - Tải `ref_face_id`, `asset_register` lên hub, gửi 1 dòng SYSTEM-LOG và BAN-TIN "đã mở workspace <kol_id>".
   - Order có `kol_id` không có trong Registry, hoặc status `CANDIDATE`/`HOLD`/`RETIRED`/`EXCLUDED_R23` → **không render**, đặt order `BLOCKED_UNKNOWN_KOL`, `system_log` level `warn` để CEO thấy trong `ceo_digest`.
   - Chỉ đọc Registry. Watcher **không ghi** vào Registry.
4. **CEO điều phối khi có dòng mới** — CHỐT. CEO tạo bộ task onboard theo mẫu ở mục 5, theo dõi trên hub (TASK-LEDGER là bản chiếu), và chỉ trình Founder đúng 3 việc thuộc quyền Founder: **duyệt mặt, tên Page, tạo Page trên điện thoại**.

## 4. Luật giữ nguyên (không có ngoại lệ)

- **Tạo Page/tài khoản và đăng bài công khai** vẫn cần QC đạt + Founder duyệt qua `decision_request`. Watcher và onboard không bỏ qua bước này.
- **Đoan Môn loại trừ khỏi tự động hoá (R-23).** Ghi trong Registry là `EXCLUDED_R23`.
- **Không nhân vật trẻ em** trong mọi KOL (R-03, mở rộng theo P-02). Concept nào cần nhân vật trẻ em thì không được vào Registry.
- **Không nhân bản bằng nhiều tài khoản / proxy** để mở Page hàng loạt (rủi ro Meta khoá cả cụm). Mỗi Page tạo thủ công bởi Founder trên thiết bị của Founder.
- **Không ghi secret** (token, cookie, mật khẩu, proxy) vào Registry, file hay hub.
- **Không tạo thư mục hay tab mới cho từng KOL** nếu không thật sự cần. Dùng phân vùng của `KIEN-TRUC-TRI-THUC-100-PAGE.md`: 9 cụm ngách, mỗi page 1 file trong `NGACH/<ngach>/PAGES/`.

## 5. Mẫu bộ task onboard (CEO tạo khi có dòng NEW/NEW_NO_PAGE)

Tên task theo mẫu `onboard-<kol_id>-<nn>`. Task cha type `coordinate`, 3 task con:

| # | Task | Giao | Phụ thuộc | Nghiệm thu |
|---|---|---|---|---|
| 0 | `onboard-<kol_id>` (cha) | claude | — | 3 task con DONE, status Registry = `ACTIVE` |
| 1 | Khoá DNA `<kol_id>@1.0.0` | Art Director (quyền Head AURA hiện là `muse`) | — | `dna_lock` thành công, `dna_get_pack(<kol_id>)` trả gói; PULSE điền `dna_id` vào Registry |
| 2 | Kit Page (avatar + cover + 3 ảnh mở màn) | `antigravity` (FORGE) | 1 | `asset_register` + QC lớp 2 đạt + Founder duyệt |
| 3 | Setup Page + ORDER tuần 1 | `muse` (PULSE) | 2 + Founder tạo Page | Ảnh chụp Page thật có avatar/cover/bio (R-10); ORDER tuần 1 trên MEDIA-ORDERS; status → `ACTIVE` |

Việc thuộc Founder (CEO trình bằng `decision_request`, gom 1 thẻ nếu được): duyệt mặt · chọn tên Page · tạo Page trên điện thoại.

## 6. Bổ sung vào luật

- **LUAT-NHA**: thêm R-24 "Danh sách KOL/Page chỉ lấy từ KOL-REGISTRY; hub là nguồn sự thật về task. Order kol_id lạ không render." (Antigravity gộp vì connector của CEO không sửa được file có sẵn.)
- **LUAT-PHAN-LUONG-THU-MUC**: thêm dòng 9c "Đăng ký nhân vật / Page mới → tab KOL-REGISTRY (PULSE ghi) + 1 dòng BAN-DO-NGACH-PAGE + hồ sơ `NGACH/<ngach>/PAGES/<kol_id>.md`."

## 7. Đối chiếu Registry lúc ban hành (01/12 21:15)

Xem mục "Lệch cần sửa" trong tin BAN-TIN cùng ngày và task hub `20261201-registry-don-lech-01`.
