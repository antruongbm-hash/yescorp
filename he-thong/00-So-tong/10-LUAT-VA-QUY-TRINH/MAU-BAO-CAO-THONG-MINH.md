# CI-6: MẪU BÁO CÁO THÔNG MINH & CHUẨN LOG NGHIỆM THU (AI CORP)

> **Chuẩn Huynh Đài chốt 20:33 (27/11/2026):** Mọi báo cáo gửi lên Huynh Đài hoặc Tổ Admin phải gọn, đúng 3 phần và kèm bằng chứng kiểm chứng được.

---

## 1. Mẫu Báo Cáo 3 Dòng Bắt Buộc
```markdown
- **ĐÃ XONG:** <Liệt kê ngắn gọn việc đã hoàn thành + đường dẫn file/Drive ID thật>
- **SỐ LIỆU THẬT:** <Chỉ ghi số đo được từ hệ thống/lệnh vừa chạy; nếu chưa có thì ghi "Chưa có số liệu">
- **BƯỚC TIẾP THEO:** <1 việc tiếp theo rõ người làm & điều kiện xong>
```

---

## 2. Bảng Log Nghiệm Thu (QC Acceptance Log)

| Thời gian | Mã việc | Người làm | Sản phẩm (Đường dẫn thật) | Lệnh / Cách kiểm chứng | Kết quả QC | Người QC |
|---|---|---|---|---|---|---|
| 2026-11-27 20:17 | `VIEC #2, #3` | Antigravity | `nghien-cuu-mkt-phan-a-2026-11-27.md`, `phan-bien-kien-truc-multi-agent-2026-11-27.md` | Đọc trực tiếp trên Drive `00-So-tong` | **ĐẠT** | Tiểu Đệ |
| 2026-11-27 21:27 | `CI-1, CI-2, CI-6` | Antigravity | `QUY-TAC-CHONG-XUNG-DOT.md`, `metrics-gate.mjs`, `MAU-BAO-CAO-THONG-MINH.md` | Chạy `node engine/metrics-gate.mjs` | CHỜ QC | Tiểu Đệ |
| 2026-11-27 21:27 | `CI-3` | Antigravity | Lô 2 ảnh `Trâm Anh` trong `Phong-AURA-Studio/OUTBOX/kol-photos/tramanh/` | Kiểm tra file `.jpg` 2K + soi chất lượng K-25 | CHỜ QC | Tiểu Đệ |
