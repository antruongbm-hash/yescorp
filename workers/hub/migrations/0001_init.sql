-- AI CORP OS hub — schema v1 (Cloudflare D1 / SQLite)
-- Nguyên tắc: bảng `events` là nhật ký chỉ-thêm (append-only). Mọi bảng khác là trạng thái hiện hành
-- được cập nhật cùng transaction với event tương ứng. Thời gian lưu dạng epoch milliseconds (UTC).

-- ───────────────────────── Luật (hiến pháp dạng máy đọc) ─────────────────────────
CREATE TABLE policies (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,            -- JSON
  updated_by TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

-- ───────────────────────── Agent & năng lực ─────────────────────────
CREATE TABLE agents (
  id             TEXT PRIMARY KEY,                 -- ví dụ: claude, muse, antigravity
  name           TEXT NOT NULL,
  vendor         TEXT NOT NULL,                    -- anthropic | google | openai | human | custom
  runtime        TEXT NOT NULL,                    -- scheduled-session | ide | api-worker | human
  trust_tier     TEXT NOT NULL DEFAULT 'probation'
                 CHECK (trust_tier IN ('probation','member','trusted','founder','system')),
  status         TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','retired')),
  token_hash     TEXT UNIQUE,                      -- SHA-256 hex của bearer token; token gốc không lưu
  max_concurrent INTEGER NOT NULL DEFAULT 3,
  last_heartbeat INTEGER,
  heartbeat_note TEXT,
  availability   TEXT NOT NULL DEFAULT 'available'
                 CHECK (availability IN ('available','resting','offline')),  -- resting = hết quota
  quota_resets_at INTEGER,                         -- khi nào agent dùng lại được
  invited_by     TEXT,
  card_json      TEXT NOT NULL DEFAULT '{}',       -- Agent Card đầy đủ (A2A-style)
  created_at     INTEGER NOT NULL
);

CREATE TABLE capabilities (
  id          TEXT PRIMARY KEY,                    -- ví dụ: write.caption.vi, qc.visual
  family      TEXT NOT NULL,                       -- strategy | content | social | quality | platform | revenue | coord
  description TEXT NOT NULL
);

CREATE TABLE agent_capabilities (
  agent_id      TEXT NOT NULL REFERENCES agents(id),
  capability_id TEXT NOT NULL REFERENCES capabilities(id),
  declared      REAL NOT NULL DEFAULT 0.5,         -- agent tự khai lúc gia nhập
  quality       REAL NOT NULL DEFAULT 0.5,         -- EMA của QC đạt ngay lần đầu (kernel ghi)
  on_time       REAL NOT NULL DEFAULT 0.5,         -- EMA của giao đúng hạn (kernel ghi)
  tasks_done    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (agent_id, capability_id)
);

CREATE TABLE agent_credentials (
  agent_id   TEXT NOT NULL REFERENCES agents(id),
  credential TEXT NOT NULL,                        -- ví dụ: fb:page:tuanh:admin, drive:hub:rw, fb:page:*
  PRIMARY KEY (agent_id, credential)
);

-- ───────────────────────── Task ─────────────────────────
CREATE TABLE tasks (
  id               TEXT PRIMARY KEY,
  type             TEXT NOT NULL,                  -- content.caption | visual.image | qc.visual | page.setup | lab ...
  title            TEXT NOT NULL,
  project          TEXT,
  state            TEXT NOT NULL DEFAULT 'NEW'
                   CHECK (state IN ('NEW','CLAIMED','DELIVERED','QC_PASS','QC_FAIL','APPROVED',
                                    'PUBLISHED','DONE','BLOCKED','ESCALATED','CANCELLED')),
  risk_tier        TEXT NOT NULL DEFAULT 'T0' CHECK (risk_tier IN ('T0','T1','T2','T3')),
  exec_tier        TEXT NOT NULL DEFAULT 'api'
                   CHECK (exec_tier IN ('api','script','computer_use','human')),
  model_lane       TEXT NOT NULL DEFAULT 'clean' CHECK (model_lane IN ('clean','volume','none')),
  required_caps    TEXT NOT NULL DEFAULT '[]',     -- JSON array
  required_creds   TEXT NOT NULL DEFAULT '[]',     -- JSON array
  inputs           TEXT NOT NULL DEFAULT '{}',     -- JSON (với task visual: character/look/scene/recipe)
  acceptance       TEXT NOT NULL DEFAULT '[]',     -- JSON array
  evidence_required TEXT NOT NULL DEFAULT '[]',    -- JSON array tên loại bằng chứng
  verifier_cap     TEXT,                           -- năng lực của bên QC; NULL = không cần QC
  producer_id      TEXT REFERENCES agents(id),     -- ai đã DELIVER (để chặn tự chấm)
  owner_id         TEXT REFERENCES agents(id),     -- ai đang giữ lease
  lease_until      INTEGER,
  sla_start        INTEGER NOT NULL,
  deliver_by       INTEGER,
  nudged_at        INTEGER,
  overdue_alerted  INTEGER NOT NULL DEFAULT 0,
  revisions        INTEGER NOT NULL DEFAULT 0,
  reclaims         INTEGER NOT NULL DEFAULT 0,
  block_code       TEXT CHECK (block_code IS NULL OR block_code IN ('missing_credential','missing_input','dependency','other')),
  block_note       TEXT,
  parent_id        TEXT REFERENCES tasks(id),
  depends_on       TEXT NOT NULL DEFAULT '[]',     -- JSON array task id
  last_progress_at INTEGER,
  handoff_note     TEXT,                           -- ghi chú bàn giao mới nhất (khi agent hết quota / trả việc)
  created_by       TEXT NOT NULL,
  created_at       INTEGER NOT NULL,
  updated_at       INTEGER NOT NULL
);
CREATE INDEX idx_tasks_state ON tasks(state);
CREATE INDEX idx_tasks_owner ON tasks(owner_id);
CREATE INDEX idx_tasks_deliver ON tasks(deliver_by);

CREATE TABLE task_evidence (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id    TEXT NOT NULL REFERENCES tasks(id),
  agent_id   TEXT NOT NULL REFERENCES agents(id),
  kind       TEXT NOT NULL,                        -- drive_file | asset | url | readback | text_file_id ...
  ref        TEXT NOT NULL,
  note       TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_evidence_task ON task_evidence(task_id);

-- ───────────────────────── Nhật ký sự kiện (nguồn sự thật) ─────────────────────────
CREATE TABLE events (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      INTEGER NOT NULL,
  actor   TEXT NOT NULL,                           -- agent id | founder | kernel
  type    TEXT NOT NULL,                           -- TASK_CREATED, TASK_CLAIMED, DECISION, LEASE_EXPIRED ...
  task_id TEXT,
  payload TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX idx_events_ts ON events(ts);
CREATE INDEX idx_events_task ON events(task_id);
CREATE INDEX idx_events_type ON events(type);

-- ───────────────────────── Quyết định (Founder / Coordinator) ─────────────────────────
CREATE TABLE decisions (
  id             TEXT PRIMARY KEY,
  task_id        TEXT REFERENCES tasks(id),
  tier           TEXT NOT NULL DEFAULT 'T3',
  question       TEXT NOT NULL,
  options        TEXT NOT NULL DEFAULT '[]',       -- JSON array
  recommendation TEXT,
  status         TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','approved','rejected','changes')),
  requested_by   TEXT NOT NULL,
  decided_by     TEXT,
  decided_at     INTEGER,
  note           TEXT,
  action         TEXT,                             -- JSON: việc kernel tự làm khi duyệt (dna_lock, grant ...)
  tg_message_id  INTEGER,
  created_at     INTEGER NOT NULL
);
CREATE INDEX idx_decisions_status ON decisions(status);
CREATE INDEX idx_decisions_tg ON decisions(tg_message_id);

-- ───────────────────────── Số đo & doanh thu ─────────────────────────
CREATE TABLE metrics (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      INTEGER NOT NULL,
  kind    TEXT NOT NULL,                           -- comments_per_post | reach | ctr ...
  subject TEXT NOT NULL,                           -- page id, post id, kol id
  value   REAL NOT NULL,
  source  TEXT NOT NULL,                           -- graph_api | manual | import
  payload TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX idx_metrics_kind ON metrics(kind, subject, ts);

CREATE TABLE revenue (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  date       TEXT NOT NULL,                        -- YYYY-MM-DD giờ Việt Nam
  line       TEXT NOT NULL,                        -- affiliate | client_service | media | cost
  amount_usd REAL NOT NULL,                        -- chi phí ghi số âm
  source     TEXT NOT NULL,                        -- tên báo cáo / hóa đơn
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed')),
  note       TEXT,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_revenue_date ON revenue(date);

-- Việc định kỳ chạy đúng một lần (idempotent) — cron 5 phút tự kiểm tra
CREATE TABLE jobs (
  name    TEXT NOT NULL,
  run_key TEXT NOT NULL,                           -- ví dụ: 2026-12-01
  ran_at  INTEGER NOT NULL,
  PRIMARY KEY (name, run_key)
);

-- ───────────────────────── DNA hình ảnh ─────────────────────────
CREATE TABLE style_families (
  code        TEXT PRIMARY KEY,                    -- PHOTO-LIFE, PHOTO-PET, CINE-AD, MV-MUSIC, BRAND-GFX, STYLIZED
  name        TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE dna (
  id         TEXT NOT NULL,                        -- STY-PHOTO-LIFE-01, CHR-KOL-MAU, LOOK-0042, SCN-..., FMT-..., RCP-...
  version    TEXT NOT NULL,                        -- semver
  kind       TEXT NOT NULL CHECK (kind IN ('style','character','look','scene','format','recipe')),
  status     TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','CANDIDATE','LOCKED','RETIRED')),
  family     TEXT REFERENCES style_families(code), -- chỉ dùng cho kind=style
  spec       TEXT NOT NULL,                        -- JSON theo khuôn DNA
  refs       TEXT NOT NULL DEFAULT '[]',           -- JSON array asset id
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  locked_by  TEXT,
  locked_at  INTEGER,
  PRIMARY KEY (id, version)
);
CREATE INDEX idx_dna_kind ON dna(kind, status);

CREATE TABLE assets (
  id         TEXT PRIMARY KEY,                     -- AST-<8 ký tự đầu sha256>
  sha256     TEXT NOT NULL UNIQUE,
  phash      TEXT,                                 -- hash hình ảnh để bắt ảnh gần giống
  kind       TEXT NOT NULL CHECK (kind IN ('ref','output')),
  uri        TEXT NOT NULL,                        -- drive:<fileId> | r2:<key>
  mime       TEXT,
  width      INTEGER,
  height     INTEGER,
  task_id    TEXT REFERENCES tasks(id),
  pack_hash  TEXT,                                 -- gói DNA đã dùng để sinh (NULL với ref)
  lineage    TEXT NOT NULL DEFAULT '{}',           -- JSON: dna versions, model, seed, prompt
  qc         TEXT NOT NULL DEFAULT '{}',           -- JSON: điểm QC tự động + verdict
  status     TEXT NOT NULL DEFAULT 'registered'
             CHECK (status IN ('registered','qc_pass','qc_fail','published','retired')),
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_assets_task ON assets(task_id);
CREATE INDEX idx_assets_phash ON assets(phash);

CREATE TABLE packs (
  hash       TEXT PRIMARY KEY,
  task_id    TEXT REFERENCES tasks(id),
  spec       TEXT NOT NULL,                        -- JSON gói đã biên dịch
  created_at INTEGER NOT NULL
);

-- Nhật ký dùng look theo nhân vật (luật không lặp trang phục N ngày)
CREATE TABLE dna_usage (
  asset_id     TEXT PRIMARY KEY REFERENCES assets(id),
  character_id TEXT NOT NULL,
  look_id      TEXT NOT NULL,
  used_on      TEXT NOT NULL                       -- YYYY-MM-DD giờ Việt Nam (ngày đăng)
);
CREATE INDEX idx_usage_char ON dna_usage(character_id, used_on);

-- ───────────────────────── Tri thức tự học ─────────────────────────
-- Mọi bài học, xu hướng, quan sát Page cùng ngách đều vào đây trước, rồi được Knowledge Keeper duyệt.
-- Bản canonical được xuất ra Drive 10-TRI-THUC mỗi đêm; bản stale tự hết hạn.
CREATE TABLE knowledge (
  id           TEXT PRIMARY KEY,                   -- KN-<yyyymmdd>-<6 ký tự>
  kind         TEXT NOT NULL CHECK (kind IN ('lesson','trend','lookalike','playbook_patch','fact','handoff')),
  title        TEXT NOT NULL,
  body         TEXT NOT NULL,                      -- tóm tắt bằng lời của agent, không chép nguyên văn nội dung người khác
  domain       TEXT,                               -- ai-kol | kol-dong-vat | k31 | doan-mon | trading | multiagent
  niche        TEXT,                               -- ngách: ví dụ fitness-nu, me-bim, am-thuc
  tags         TEXT NOT NULL DEFAULT '{}',         -- JSON: {format, hook, style, page, platform}
  source_type  TEXT,                               -- own_metrics | public_page | ad_library | report | experiment
  source_url   TEXT,
  evidence     TEXT NOT NULL DEFAULT '{}',         -- JSON: số đo, link bài, ảnh chụp đã lưu
  confidence   REAL NOT NULL DEFAULT 0.5,
  status       TEXT NOT NULL DEFAULT 'draft'
               CHECK (status IN ('draft','canonical','stale','rejected','merged')),
  merged_into  TEXT,
  dedupe_key   TEXT,                               -- chuẩn hóa từ domain+niche+kind+title để gộp trùng
  task_id      TEXT REFERENCES tasks(id),
  submitted_by TEXT NOT NULL,
  reviewed_by  TEXT,
  reviewed_at  INTEGER,
  expires_at   INTEGER,                            -- trend/lookalike có hạn dùng
  created_at   INTEGER NOT NULL
);
CREATE INDEX idx_knowledge_niche ON knowledge(domain, niche, kind, status);
CREATE INDEX idx_knowledge_dedupe ON knowledge(dedupe_key);

-- Danh sách Page cùng ngách / look-alike để radar quét định kỳ
CREATE TABLE watchlist (
  id        TEXT PRIMARY KEY,                      -- WL-<niche>-<n>
  domain    TEXT NOT NULL,
  niche     TEXT NOT NULL,
  platform  TEXT NOT NULL,                         -- facebook | instagram | threads | tiktok
  url       TEXT NOT NULL,
  label     TEXT,
  active    INTEGER NOT NULL DEFAULT 1,
  added_by  TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_watchlist_niche ON watchlist(domain, niche, active);
