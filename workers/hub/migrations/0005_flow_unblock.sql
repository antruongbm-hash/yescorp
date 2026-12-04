-- v0.2.3 (01/12/2026): gỡ tắc dòng việc.
-- Lease 30 → 90 phút (heartbeat cũng gia hạn lease). Policy mới dùng giá trị mặc định trong code nếu không có dòng ở đây.
INSERT INTO policies (key, value, updated_by, updated_at) VALUES ('lease_minutes', '90', 'migration-0005', 1796140800000)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at;
-- Task cũ gán cho persona "tieude" (không phải agent hub) → về muse để Muse thấy việc.
UPDATE tasks SET inputs = json_set(inputs, '$.assignee', 'muse') WHERE state NOT IN ('DONE','CANCELLED') AND json_extract(inputs, '$.assignee') = 'tieude';
