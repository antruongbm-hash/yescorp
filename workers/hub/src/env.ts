export interface Env {
  DB: D1Database;
  /** Chat nhận thông báo và thẻ duyệt (room "Thư Ký Oh Yes"). */
  TG_CHAT_ID: string;
  /** Telegram user_id của Founder — chỉ thao tác từ id này mới được tính là duyệt. */
  FOUNDER_TG_USER_ID?: string;
  /** Secret: token bot. Không có thì hub vẫn chạy, chỉ bỏ qua gửi Telegram. */
  TG_BOT_TOKEN?: string;
  /** Secret (tùy chọn): token bot riêng cho nhắc xin lệnh/duyệt sau 30 phút (mặc định dùng TG_BOT_TOKEN). */
  TG_DECISION_BOT_TOKEN?: string;
  /** Chat ID riêng cho bot nhắc duyệt (mặc định dùng TG_CHAT_ID). */
  TG_DECISION_CHAT_ID?: string;
  /** Var (tùy chọn): chat nhận báo khẩn (ví dụ chat riêng của Founder với bot sự kiện). Mặc định TG_CHAT_ID. */
  TG_ALERT_CHAT_ID?: string;
  /** Var (v0.2.3): URL gốc công khai của hub, ví dụ https://aicorp-hub.<sub>.workers.dev. set-webhook luôn trỏ về đây (không theo host của worker đứng trước). */
  HUB_PUBLIC_URL?: string;
  /** Secret: chuỗi đặt khi setWebhook(secret_token=...), Telegram gửi lại trong header. */
  TG_WEBHOOK_SECRET?: string;
  /** Secret: khóa chỉ-đọc cho ledger.csv, bantin.md, current_state.md, state.json. */
  READ_KEY?: string;
  /** Secret: token quản trị (quyền Founder) để khởi tạo agent và cấp token. */
  ADMIN_TOKEN?: string;
  /** Đường dẫn gốc trên Drive cho gói onboarding, ví dụ "AI-CORP". */
  DRIVE_ROOT?: string;
  /** Secret (tùy chọn, sau khi Founder duyệt): WhatsApp Cloud API access token. */
  WA_ACCESS_TOKEN?: string;
  /** Secret/Var (tùy chọn): WhatsApp Cloud API Phone Number ID. */
  WA_PHONE_NUMBER_ID?: string;
  /** Secret/Var (tùy chọn): Số điện thoại nhận báo cáo WhatsApp (định dạng quốc tế, ví dụ 849...). */
  WA_TO_NUMBER?: string;
}
