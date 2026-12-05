-- 0008 (v0.2.20): thẻ lỗi + lưu trữ tri thức. Task 20261201-the-tri-thuc-script-02. Idempotent.
-- Lần cuối thẻ được trích (context_packet, knowledge_search theo id, KN-id trong task_deliver) — dùng cho lưu trữ 30 ngày.
CREATE TABLE IF NOT EXISTS knowledge_citations (
  knowledge_id  TEXT PRIMARY KEY,
  last_cited_at INTEGER NOT NULL,
  cite_count    INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_knowledge_loai ON knowledge(json_extract(tags, '$.loai'), json_extract(tags, '$.ma_loi'), created_at);
-- Trend hết hạn sau 7 ngày (acceptance "TREND 7 ngày"); thẻ đang có giữ nguyên hạn cũ.
UPDATE policies SET value = '7' WHERE key = 'trend_ttl_days';
