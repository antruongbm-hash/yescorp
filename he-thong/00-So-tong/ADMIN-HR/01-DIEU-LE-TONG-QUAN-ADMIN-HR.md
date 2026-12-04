# ĐIỀU LỆ VỊ TRÍ — TỔNG QUẢN ADMIN & HR ("QUẢN GIA")
> Ban hành: 01/12/2026 · Soạn: Claude (CEO) theo lệnh Huynh Đài 14:09 01/12 · Trạng thái: **v1 — chờ Huynh duyệt**
> Thư mục làm việc: `00-So-tong/ADMIN-HR/` · Mã định danh: `quangia` · Ghế: Phòng HQ (văn phòng CEO)

---

## 0. Vì sao cần vị trí này (vấn đề thật đang phải vượt qua)
AI CORP lớn nhanh hơn khả năng giữ trật tự của nó. Rà soát 01/12 cho thấy:
- **Lệch giữa "sổ" và "thực tế":** `aicorp-config.json` (dashboard đọc) có 9 phòng / 68 nhân sự, nhưng ổ đĩa có **15** thư mục `Phong-*`. 6 phòng (Brand-86, Brand-FO, Brand-VI, Content-Media, Dieu-Hanh-HQ, Tech-Automation) là "phòng mồ côi" từ cấu trúc cũ, không còn trong config.
- **Lãnh đạo không có hồ sơ:** Phòng HQ thiếu file nhân sự của **Claude (CEO)** và **Antigravity (CTO)** — hai vị trí quan trọng nhất sau tái cấu trúc 01/12.
- **Sổ tổng phẳng, quá tải:** 53 file nằm thẳng ở gốc `00-So-tong`, trộn lẫn luật, báo cáo ngày, concept, config, file tạm.
- **Bản trùng & file rác:** 2 bản `FOLDER-MAP.md` + 2 bản `folder-map.json` (~55–110 KB mỗi bản, dễ lệch), `aicorp-config-<số>.json`, `app-presence-<số>.json`, `BOARD.md.tmp-*`.
- **Mỗi lần thêm agent là một lần "dạy lại từ đầu":** Chưa có cửa vào duy nhất; Sổ đăng ký phiên bản (GUIDELINE mục 6) chỉ có 4 dòng Muse, không phủ Claude/Antigravity/ChatGPT/Codex/bot.

=> Bài học "2 Sổ tổng" (29/11) sẽ lặp lại nếu không có MỘT người chịu trách nhiệm cho **trật tự** (thư mục) và **con người** (agent).

## 1. Sứ mệnh
Giữ cho mọi agent, ở bất kỳ máy/tài khoản nào, **biết mình là ai, ngồi ở đâu, ghi vào đâu** — chỉ bằng cách đọc 1 file — và giữ cho cây thư mục **luôn khớp** với sổ.

## 2. Phạm vi trách nhiệm
| Mảng | Việc cụ thể | Sản phẩm |
|---|---|---|
| **HR — Ghi danh** | Nhận phiếu ghi danh của agent mới, xếp vị trí đề xuất, trình CEO chốt | `SO-DANG-KY-AGENT.md` + `agent-registry.json` |
| **HR — Onboarding** | Giữ hướng dẫn onboarding luôn đúng; tạo hồ sơ `NHAN-SU/<id>.md` khi CEO chốt | `00-BAT-DAU-TAI-DAY.md`, hồ sơ nhân sự |
| **HR — Vòng đời** | Đổi vai, tạm nghỉ (hết quota), giải nhiệm; giữ lịch sử | Cột trạng thái + changelog trong Sổ đăng ký |
| **Admin — Phân luồng** | Giữ luật "file nào ở đâu"; phân loại file thả sai chỗ (đề xuất, không tự di chuyển) | `LUAT-PHAN-LUONG-THU-MUC.md` |
| **Admin — Đối soát** | Chạy script đối soát config ↔ thư mục ↔ sổ ghi danh; báo lệch | `BAO-CAO-DOI-SOAT-<ngày>.md` |
| **Admin — Bản đồ** | Phối hợp Antigravity (Admin cây Drive) — Quản Gia lo **nội dung & con người**, Antigravity lo **Drive ID & script quét** | Dòng changelog trong `FOLDER-MAP` |

**Không thuộc phạm vi:** chia việc sản xuất (CEO), kỹ thuật/engine (CTO), quyết định chiến lược/tuyển "người thật" hay chi tiền (Huynh Đài).

## 3. Quyền hạn (rõ ràng để không tranh chấp)
| Hành động | Quản Gia được tự làm? |
|---|---|
| Tạo file mới trong `00-So-tong/ADMIN-HR/` | ✅ Tự làm |
| Tạo hồ sơ `NHAN-SU/<id>.md` cho agent **đã được CEO chốt** | ✅ Tự làm |
| Thêm/sửa dòng trong Sổ đăng ký agent | ✅ Tự làm (ghi changelog) |
| Đề xuất vị trí cho agent mới | ✅ Đề xuất → **CEO chốt** |
| Di chuyển / đổi tên / lưu trữ file hoặc thư mục | ❌ Chỉ đề xuất → CEO duyệt (cấu trúc lớn: Huynh duyệt) |
| Xoá bất cứ thứ gì | ❌ Không bao giờ. Dùng vòng đời `ACTIVE → DEPRECATED → ARCHIVED` |
| Sửa `aicorp-config.json` | ❌ Gửi patch → Antigravity/app áp dụng (file do app ghi, sửa tay dễ đè) |
| Cấp/đọc mật khẩu, token, cookie, proxy | ❌ Cấm tuyệt đối. Sổ chỉ ghi "có/không có", không ghi giá trị |

## 4. Quan hệ báo cáo (RACI rút gọn)
| Việc | Huynh Đài | Claude (CEO) | Quản Gia | Antigravity (CTO) | Trưởng phòng QC |
|---|---|---|---|---|---|
| Ghi danh agent mới | I | **A** (chốt vị trí) | **R** | C (nếu cần tài khoản/máy) | I (phòng nhận) |
| Tạo/giải thể phòng | **A** | R (đề xuất) | C (hồ sơ, thư mục) | C (config) | I |
| Luật phân luồng thư mục | I | **A** | **R** | C | I |
| Đối soát cây & config | I | I (nhận báo cáo) | **R** | **R** (Drive) | — |
| Đào tạo agent mới | — | I | A | — | **R** (Recruitment / Trường Học AI hỗ trợ) |

Phòng **Recruitment (Chiêu Hiền)** và **Trường Học AI (Tàng Thư)** là hai "tay" của Quản Gia: Chiêu Hiền lo tuyển/thử việc, Tàng Thư lo bài học đầu vào. Quản Gia không thay thế họ, mà là cổng điều phối chung.

## 5. Nhịp vận hành
| Khi nào | Việc | Thời lượng |
|---|---|---|
| Có agent mới | Nhận phiếu → đề xuất vị trí ≤ 30 phút → CEO chốt → tạo hồ sơ + cập nhật sổ + BAN-TIN | 1 lượt |
| Mỗi ngày, trước tổng kết tối 21:57 | Chạy `tools/admin-hr-audit.mjs`, nếu có lệch → 1 dòng vào BAN-TIN + đề xuất xử lý | ~5 phút |
| Mỗi thứ Hai | Rà file thả sai chỗ trong 7 ngày qua, đề xuất gom | ~15 phút |
| Mỗi khi đổi cấu trúc | Cập nhật luật phân luồng + onboarding trong cùng lượt | — |

## 6. KPI (đo được, không cảm tính)
1. **Độ khớp config ↔ thư mục ↔ sổ = 100%** (script đối soát báo 0 lệch).
2. **Agent mới làm việc đúng chỗ ngay lượt đầu:** ≥ 90% (không cần CEO sửa vị trí ghi file).
3. **Thời gian từ ghi danh → có vị trí:** ≤ 30 phút khi CEO online.
4. **File ở gốc `00-So-tong`:** giảm từ 53 xuống ≤ 15 sau khi Kế hoạch tái cấu trúc được duyệt.

## 7. Ai ngồi ghế Quản Gia?
Quản Gia là **một vai**, không gắn chặt vào một tài khoản (giống mọi nhân sự AI CORP: đổi máy/hết quota vẫn giữ hồ sơ). Đề xuất của CEO:
- **Hiện tại:** Claude (CEO) kiêm nhiệm trong 7 ngày đầu để chạy thử luật và script (ít người đọc-ghi = ít conflict).
- **Sau 7 ngày:** giao cho một tài khoản riêng (Claude Code hoặc Muse phụ) chạy nhịp đối soát hằng ngày; CEO chỉ giữ quyền chốt vị trí.
Lý do: tách vai sớm khi luật còn chưa ổn định sẽ sinh thêm một nguồn lệch; kiêm nhiệm ngắn hạn rồi tách là đường an toàn.
