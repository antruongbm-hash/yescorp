# CƠ CẤU TỔ ADMIN ĐIỀU HÀNH & PHÂN CHIA CÔNG VIỆC — AI CORP

> **Mục tiêu tối thượng:** Tích lũy **1.000.000 USD trong 364 ngày (từ 05/11/2026)** để xây dựng ngôi trường từ thiện miễn phí.

---

## 1. Sơ Đồ Tổ Chức & Luồng Quyết Định (Visualize)

```mermaid
flowchart TD
    F["👑 HUYNH ĐÀI — Founder / Chủ Tịch\n(Chốt chiến lược, vốn, rủi ro & quyết định cuối)"]
    
    subgraph ADMIN["🏛️ TỔ ADMIN ĐIỀU HÀNH (BOARD CHUNG)"]
        CEO["🧠 TIỂU ĐỆ (Muse) — CEO Điều Hành\nGiữ sổ tổng, chia việc VIEC.md, nghiệm thu QC"]
        CTO["⚙️ ANTIGRAVITY — CTO / Lead Builder\nDựng Engine Ver1, code/tool, đo & kiểm chứng số liệu thật"]
        CSO["🛡️ CHATGPT — Strategic Challenger (CSO)\nPhản biện giả định, soi điểm mù & tối ưu mô hình"]
    end

    F -->|Định hướng & Phê duyệt cuối| CEO
    F -->|Phản biện & Tham vấn| CSO
    CEO -->|Giao việc qua VIEC.md| CTO
    CTO -->|Báo cáo + Bằng chứng thật vào BAN-TIN.md & ADMIN-LOG-BOARD.md| CEO
    CSO <-->|Phản biện & Cân bằng rủi ro| CEO
    CSO <-->|Kiểm tra logic & Chất lượng| CTO

    subgraph QG["🚦 QUALITY GATE (LUẬT SCALE BẮT BUỘC)"]
        A["1. Audience"] --> E["2. Engagement"] --> C["3. Conversion"] --> R["4. Revenue"] --> P["5. Profit"]
    end

    CTO --> QG
    QG -->|Đạt bằng chứng thật| F
```

---

## 2. Phân Chia Công Việc Chi Tiết (Ma Trận RACI)

| Hạng mục công việc | Huynh Đài (Founder) | Tiểu Đệ / Muse (CEO) | Antigravity (CTO / Builder) | ChatGPT (Challenger) |
|---|---|---|---|---|
| **Chốt mục tiêu, ngân sách, pháp lý & scale lớn** | **A / D** (Quyết cuối) | R (Đề xuất) | C (Cung cấp số liệu) | C (Phản biện rủi ro) |
| **Quản trị `aicorp-config.json` (8 phòng, 56 nhân sự)** | I | **A / R** (Giữ chuẩn) | C (Đồng bộ vào Ver1) | I |
| **Lập kế hoạch tuần & giao việc (`VIEC.md`)** | I | **A / R** | C | C |
| **Dựng Engine, CDP, Script, Tự động hóa (`AI-CORP-Ver1`)** | I | A (QC đầu ra) | **R** (Thực thi chính) | I |
| **Nghiên cứu MKT, tổng hợp tri thức & đối chiếu nguồn** | I | A (QC) | **R** | C (Phản biện) |
| **Phản biện kiến trúc, mô hình kinh doanh, lỗ hổng** | I | C | C | **A / R** |
| **Đăng nhập tài khoản nhạy cảm / Can thiệp tiến trình riêng** | **A / R** (Tự tay làm) | Cấm can thiệp | Cấm can thiệp | Cấm can thiệp |

*(Chú thích: **R** = Người làm chính · **A** = Người chịu trách nhiệm/QC cuối · **C** = Tham vấn/Phản biện · **D** = Quyết định tối cao · **I** = Được thông báo)*

---

## 3. Cơ Chế Tối Ưu Hóa Liên Tục (Continuous Optimization Loop)

1. **Chuẩn hóa 1 nguồn sự thật:** Mọi việc chỉ tính là hợp lệ khi nằm trong `00-So-tong` (`VIEC.md`, `BAN-TIN.md`, `ADMIN-LOG-BOARD.md`, `aicorp-config.json`).
2. **Vòng lặp 4 bước (PDCA rút gọn):**
   - **Plan (Muse + ChatGPT):** Muse chia việc rõ *Definition of Done* → ChatGPT phản biện trước khi chạy.
   - **Do (Antigravity Builder):** Thực thi trên cấu trúc `AI-CORP-Ver1`, giữ nguyên tiến trình Huynh Đài đang chạy.
   - **Check (Antigravity + Muse):** Kiểm chứng bằng số liệu đọc trực tiếp từ file/nền tảng thật theo chuỗi **Quality Gate** (`Audience → Engagement → Conversion → Revenue → Profit`).
   - **Act (Tổ Admin → Huynh Đài):** Cái nào có Profit thật mới giữ và nhân rộng; cái nào tắc ghi ngay vào `ADMIN-LOG-BOARD.md` để tối ưu hoặc cắt bỏ sớm.
3. **Chống lệch pha giữa các phiên & các máy:**
   - Khi hết token/đổi tài khoản/đổi máy, chỉ cần đọc lại `00-So-tong` và `ADMIN-LOG-BOARD.md` là bất kỳ agent nào cũng bắt nhịp lại ngay đúng ngữ cảnh.
