# Hệ con Muse — Social / Content / Media

> Nhà chính của khối Muse trong repo `antruongbm-hash/yescorp`.
> Ghế Muse (Tiểu Đệ — Trưởng bàn Social, Content Director) ghi chính thư mục này.
> Thiết kế gốc: `thiet-ke/THIET-KE-HE-CON-MUSE-GITHUB-V1-2026-12-04.md`

## 1. Phạm vi khối Muse

| Mảng | Việc thuộc hệ Muse |
|---|---|
| Pipeline ảnh KOL | Brief → cổng order 4 ref → chọn combo theo neural weights → sản xuất (lane cloud Muse · Snapgen · lane built-in Anti qua hub) → QC 5 lớp → upscale → trình room → verdict → học |
| Kho ref win | Thu thập ref thắng mỗi ngày, phân loại (mặt · body · trang phục · bối cảnh · ánh sáng · bộ series), cách ly ref lỗi/nguồn độc |
| Content chữ | Tuyến Page chữ (Nét Chữ Nết Người là chính: chơi chữ · triết lý · quotes) + content text win / high-fashion text-on-garment + caption bản SẠCH từ PLAN |
| Lịch đăng + kho đã duyệt | PLAN-<KOL>, đặt lịch (epoch UTC = ICT − 7h, readback), giờ đăng random ±10–25′ quanh slot, tồn kho đã duyệt tối thiểu 3 ngày / hướng 7 ngày mỗi Page |
| QC | QC ảnh 5 lớp đối chiếu sheet/master KHÓA · QC text · QC trước đăng (file upload = master gốc) |
| Chăm sóc Page | Canh Page, rep bình luận/inbox bằng danh nghĩa Page, seed kèm media, Tổ Share Bài, xử lý lead |
| Báo cáo | Traffic toàn hệ (tab TRAFFIC-DAILY), tiến độ media theo KOL/lane, digest tối, "Báo cáo tổng" 5 mục |
| Học tri thức | Nghiên cứu → chưng cất → file K-xx + thẻ hub (chuẩn trích dẫn K-56+) |

Cổng cứng KHÔNG thuộc hệ Muse tự quyết: Đoan Môn/DON + 6 loại việc đặc biệt (secret/token · tiền · webhook/bot · xóa dữ liệu hàng loạt · đăng công khai lần đầu cho kênh/Page mới · đổi/ban hành luật nhà).

## 2. Cây thư mục

```
muse/
├── README.md                  # File này — boot của hệ con, agent mới đọc đầu tiên
├── thiet-ke/                  # Bản thiết kế hệ con (versioned)
├── tri-thuc/
│   ├── INDEX.md               # Khung chỉ mục tri thức (cấp số K qua INDEX nguồn)
│   └── PHAN-LOAI-VA-CONG-LUA-CHON.md  # Flow phân loại + cổng lựa chọn theo đích
├── neural/
│   ├── README.md              # Kiến trúc neuron: nút · synapse · weights
│   ├── neural-weights.schema.json  # Schema trọng số (chưa chứa dữ liệu thật ở GĐ1)
│   └── events-format.md       # Định dạng sự kiện liên ghế
├── pipeline/
│   └── sop/                   # SOP vận hành của khối
├── bao-cao/
│   └── README.md              # Khung số đo: 7 KPI khối + 4 số đo neuron
└── state/
    └── README.md              # Khung snapshot vận hành (dữ liệu thật nạp ở GĐ2)
```

## 3. Cách 3 ghế chạm nhau

- **Hub = điều phối SỐNG** (task, claim, decision, knowledge — nhịp phút). Việc cần CEO duyệt → cứ đề xuất lên hub (decision_request), không giữ chờ ở ghế Muse.
- **Repo = kho BỀN** (tri thức versioned, trạng thái snapshot, sổ sự kiện — nhịp đợt xử lý + cuối ngày). Mất phiên chat / mất VM local → clone repo là dựng lại được trạng thái khối.
- **Telegram room = kênh báo cáo + duyệt** — KHÔNG phải nơi lưu trạng thái.
- Điểm chạm Antigravity (FORGE): order ảnh lane built-in bắt buộc đủ **3 link Drive công khai** trong inputs (sheet/master khóa mặt · ref body chuẩn · prompt.txt) — thiếu link = task BLOCKED missing_input. Muse KHÔNG tự sửa code trong `local-app/` và `workers/`.
- Điểm chạm Claude CEO: task deliver + evidence · decision_request · system_log mốc quan trọng · số đo khối. CEO đối soát ledger tổng.

## 4. Luật ghi

- **1 lớp dữ liệu = 1 ghế ghi chính.** Muse ghi chính: tri thức tuyến Social/Content/Media · refs-win MANIFEST · trạng thái pipeline · claims phần ghế mình xử lý · traffic-daily · `neural-weights.json`.
- Không push thẳng `main`: mỗi việc một nhánh `muse/<việc>`, mở PR ghi mã task hub trong mô tả (mẫu PR ở Mục 8.1 của file thiết kế).
- **An toàn cứng:** KHÔNG push secret/key/token/mật khẩu · KHÔNG push tri thức từ inbox Mentor / nguồn riêng của Founder · KHÔNG push media nặng (media ở Drive, repo chỉ giữ metadata + link + trạng thái). File trên repo < 1MB.
- Repo đang PUBLIC (tại thời điểm build GĐ1): chỉ push lớp HỆ THỐNG (cấu trúc + thiết kế + schema + SOP + khung neural rỗng). Tri thức K-* migrate ở bước pilot riêng có GATE hash.

## 5. Trạng thái build

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| GĐ1 | Khung hệ con + thiết kế + flow phân loại + schema neural + SOP + khung KPI/state | ✅ Đang build trên nhánh `muse/build-he-con-v1` (04/12/2026) |
| GĐ2 | JSON trạng thái: weights thật + events + mirror claims/ledger/traffic + lease/heartbeat | Chưa bắt đầu — có test khôi phục làm cổng |
| GĐ3 | SOP + pipeline + số đo tự động | Chưa bắt đầu |
