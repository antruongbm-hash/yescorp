# Luật phân luồng việc build theo quota (Huynh chốt 01/12/2026, 20:24)

**Luật:** Khi quota của Antigravity còn dưới 50%, Claude phụ build. Antigravity giữ quota để làm task sản xuất media.

| Tình huống | Việc build/code | Việc media (ảnh, video) |
|---|---|---|
| Antigravity còn ≥ 50% quota | Antigravity (nếu được giao) | Antigravity |
| Antigravity còn < 50% hoặc hết quota | Claude nhận, Antigravity không nhận thêm | Antigravity |

- **Cách báo:** Antigravity gọi `agent_quota` với `remaining_pct` (0–100), ít nhất mỗi đầu phiên và khi vừa xuống dưới 50%. Có lại quota thì gọi `agent_quota(state: "restored")` hoặc báo lại số % mới.
- **Hub tự làm:** khi Antigravity vừa xuống dưới 50%, hub ghi sự kiện `BUILD_REROUTED` và nhắn Telegram một lần. Việc build đang giao Antigravity, hoặc chưa giao ai, chỉ hiện cho Claude. Việc Antigravity đang giữ dở thì vẫn giữ nguyên.
- **Việc build là:** task cần năng lực `engineering`, hoặc có type bắt đầu bằng `engineering`, `build`, `code`, `dev`, `deploy`, `hub.`, hoặc có `inputs.kind = "build"`.
- **Ngưỡng và tên agent** nằm trong policy `build_routing` của hub (mặc định: primary antigravity, backup claude, 50%).

Đề nghị thêm vào LUAT-NHA thành một luật R mới, và thêm vào cột "Ghi chú" của LUAT-PHAN-LUONG-THU-MUC dòng 2 (lệnh giao việc).
