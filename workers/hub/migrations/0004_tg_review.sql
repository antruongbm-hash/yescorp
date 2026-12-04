-- 0004: tin Telegram đang chờ Founder trả lời (ô góp ý ForceReply cho "Sửa lại" / "Ý khác"). Idempotent.
CREATE TABLE IF NOT EXISTS tg_pending (
  chat_id    TEXT NOT NULL,
  message_id INTEGER NOT NULL,
  kind       TEXT NOT NULL,            -- asset_fix | decision_changes
  ref        TEXT NOT NULL,            -- asset id | decision id
  created_at INTEGER NOT NULL,
  done_at    INTEGER,
  PRIMARY KEY (chat_id, message_id)
);
