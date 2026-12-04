-- 0006 (v0.2.8): mỗi agent một bot Telegram riêng. Token nằm ở secret TG_BOT_<AGENT> trên Worker, KHÔNG nằm trong D1. Idempotent.
CREATE TABLE IF NOT EXISTS agent_bots (
  agent_id     TEXT PRIMARY KEY,
  bot_id       TEXT,
  bot_username TEXT,
  webhook_url  TEXT,
  checked_at   INTEGER,
  last_error   TEXT
);
-- Tin Founder tag / trả lời / nhắn riêng bot của agent → hàng chờ để agent đọc và trả lời bằng bot của mình.
CREATE TABLE IF NOT EXISTS tg_inbox (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id          TEXT NOT NULL,
  chat_id           TEXT NOT NULL,
  message_id        INTEGER NOT NULL,
  from_id           TEXT NOT NULL,
  text              TEXT NOT NULL,
  reply_to_text     TEXT,
  status            TEXT NOT NULL DEFAULT 'open',   -- open | answered | dismissed
  created_at        INTEGER NOT NULL,
  answered_at       INTEGER,
  answer_message_id INTEGER,
  UNIQUE (agent_id, chat_id, message_id)
);
CREATE INDEX IF NOT EXISTS idx_tg_inbox_open ON tg_inbox (agent_id, status, created_at);
