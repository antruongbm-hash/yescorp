-- 0002: định danh nhiều token/agent + quyền tạo order theo luật. Idempotent: chạy lại nhiều lần không hỏng.

-- Mỗi agent có thể có nhiều token (mỗi máy/IDE một token, có nhãn). Token gốc không lưu, chỉ SHA-256.
CREATE TABLE IF NOT EXISTS agent_tokens (
  token_hash   TEXT PRIMARY KEY,
  agent_id     TEXT NOT NULL REFERENCES agents(id),
  label        TEXT NOT NULL DEFAULT 'default',
  created_at   INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked_at   INTEGER
);
CREATE INDEX IF NOT EXISTS idx_agent_tokens_agent ON agent_tokens(agent_id);

-- Năng lực mới cho đơn hàng content/sản xuất (để Head Social lên order cho bên sản xuất).
INSERT OR IGNORE INTO capabilities (id, family, description) VALUES
 ('order.content', 'coord', 'Lên content order / produce order giao bên sản xuất (không gồm mời agent, ghi doanh thu)');
INSERT OR IGNORE INTO agent_capabilities (agent_id, capability_id, declared, quality, on_time)
 SELECT 'muse', 'order.content', .8, .8, .8 WHERE EXISTS (SELECT 1 FROM agents WHERE id = 'muse');

-- Mức dùng free tier theo ngày (giờ VN) để báo khi gần chạm giới hạn.
CREATE TABLE IF NOT EXISTS usage_daily (
  date         TEXT PRIMARY KEY,
  requests     INTEGER NOT NULL DEFAULT 0,
  rows_read    INTEGER NOT NULL DEFAULT 0,
  rows_written INTEGER NOT NULL DEFAULT 0
);
