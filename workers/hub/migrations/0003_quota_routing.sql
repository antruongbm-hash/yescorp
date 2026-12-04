-- 0003: % quota còn lại do agent tự báo, để chuyển việc build sang agent dự phòng. Idempotent.
CREATE TABLE IF NOT EXISTS agent_quota_state (
  agent_id      TEXT PRIMARY KEY REFERENCES agents(id),
  remaining_pct REAL NOT NULL,
  reported_at   INTEGER NOT NULL
);
-- Claude phụ build khi Antigravity dưới 50% quota → cần năng lực engineering.
INSERT OR IGNORE INTO agent_capabilities (agent_id, capability_id, declared, quality, on_time)
 SELECT 'claude', 'engineering', .8, .8, .8 WHERE EXISTS (SELECT 1 FROM agents WHERE id = 'claude');
