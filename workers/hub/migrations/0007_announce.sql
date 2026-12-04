-- 0007 (v0.2.13): thông báo CEO → mọi agent tự cập nhật + xác nhận. Idempotent.
CREATE TABLE IF NOT EXISTS announcements (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  body           TEXT NOT NULL,
  doc_url        TEXT,
  targets        TEXT NOT NULL DEFAULT '[]',
  ack_within_min INTEGER NOT NULL DEFAULT 120,
  status         TEXT NOT NULL DEFAULT 'open',   -- open | closed
  created_by     TEXT NOT NULL,
  created_at     INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ann_open ON announcements (status, created_at);
-- seat = tab/phiên của cùng một agent (vd antigravity: ky-thuat, content-1, be-dep). '' = không khai tab.
CREATE TABLE IF NOT EXISTS announcement_acks (
  announcement_id TEXT NOT NULL,
  agent_id        TEXT NOT NULL,
  seat            TEXT NOT NULL DEFAULT '',
  note            TEXT,
  acked_at        INTEGER NOT NULL,
  PRIMARY KEY (announcement_id, agent_id, seat)
);
