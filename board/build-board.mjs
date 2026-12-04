import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { readTaskLedgerStats } from '../AI-CORP-Ver1-Clean/engine/task-ledger-reader.mjs';

const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SO_TONG = path.join(HQ_ROOT, '00-So-tong');
const BUS_DIR = path.join(HQ_ROOT, 'bus');
const VIEC_DIR = path.join(BUS_DIR, 'viec');
const STATUS_DIR = path.join(VIEC_DIR, 'status');
const HB_DIR = path.join(BUS_DIR, 'heartbeat');
const OUT_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Board');
fs.mkdirSync(OUT_DIR, { recursive: true });

const readText = (dir, name) => {
  const p = path.join(dir, name);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '') : '';
};

function parseKvBlock(text) {
  const out = {};
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.replace(/\*\*/g, '').replace(/`/g, '');
    const m = line.match(/^\s*(?:-\s*)?([a-zA-Z0-9_À-ỹ\s-]+?)\s*:\s*(.+)$/);
    if (!m) continue;
    const k = m[1].trim().toLowerCase().replace(/\s+/g, '_');
    const v = m[2].trim();
    if (!(k in out)) out[k] = v;
  }
  return out;
}

function normalizeBucket(rawState) {
  const s = String(rawState || 'NEW').toUpperCase();
  if (/^DONE|QC-PASS/.test(s)) return 'DONE';
  if (/DOING|ACKED|DELIVERED|FALLBACK|PART2-DONE/.test(s)) return 'DOING';
  return 'PENDING'; // NEW, BLOCKED, QC-REDO, PENDING
}

function readHeartbeat(name, label, role, nodeType, driveHint) {
  const txt = readText(HB_DIR, `${name}.md`);
  if (!txt) {
    return { id: name, label, role, nodeType, driveHint, updatedAt: null, status: nodeType === 'advisor' ? 'STANDBY' : 'MISSING', ageMinutes: null, fresh: false };
  }
  const kv = parseKvBlock(txt);
  const ts = kv.updatedat || kv.timestamp || kv.time || null;
  const parsed = ts ? Date.parse(ts) : fs.statSync(path.join(HB_DIR, `${name}.md`)).mtimeMs;
  const ageMin = Number.isFinite(parsed) ? Math.max(0, Math.round((Date.now() - parsed) / 60000)) : null;
  return {
    id: name,
    label,
    role,
    nodeType,
    driveHint,
    updatedAt: ts || new Date(parsed).toISOString(),
    status: kv.status || 'ONLINE',
    ageMinutes: ageMin,
    fresh: ageMin !== null && ageMin < 15,
  };
}

function loadBusTasks() {
  if (!fs.existsSync(VIEC_DIR)) return [];
  const statusFiles = fs.existsSync(STATUS_DIR)
    ? fs.readdirSync(STATUS_DIR).filter((f) => f.endsWith('.md')).sort()
    : [];
  const taskFiles = fs.readdirSync(VIEC_DIR).filter((f) => f.endsWith('.md')).sort().reverse();
  const tasks = [];
  for (const f of taskFiles) {
    if (f.startsWith('status-')) continue;
    const raw = readText(VIEC_DIR, f);
    const kv = parseKvBlock(raw);
    const id = kv.id || f.replace(/\.md$/, '');
    const title = kv.title || kv.ten || f.replace(/\.md$/, '');
    const owner = kv.owner || kv.to || '-';
    const deadline = kv.deadline || '-';
    const checkpoint = kv.checkpoints || kv.checkpoint || '-';
    let rawState = 'NEW';
    let link = kv.deliverable || '-';
    let note = '';
    const matched = statusFiles
      .filter((sf) => sf.startsWith(`${id}.`))
      .map((sf) => {
        const sraw = readText(STATUS_DIR, sf);
        const skv = parseKvBlock(sraw);
        const tsMs = Date.parse(skv.timestamp || skv.created || '');
        const fallbackMs = fs.statSync(path.join(STATUS_DIR, sf)).mtimeMs;
        return { file: sf, raw: sraw, skv, sortMs: Number.isFinite(tsMs) ? tsMs : fallbackMs };
      })
      .sort((a, b) => b.sortMs - a.sortMs);
    if (matched.length > 0) {
      const latest = matched[0];
      const stMatch = latest.file.match(/\.([A-Z0-9-]+)-[^.]+\.md$/);
      if (stMatch) rawState = stMatch[1];
      const skv = latest.skv;
      if (skv.state || skv.trang_thai) rawState = (skv.state || skv.trang_thai).toUpperCase();
      if (skv.link || skv.drive || skv.deliverable) link = skv.link || skv.drive || skv.deliverable;
      note = skv.progress || skv.tien_do || skv.note || '';
    }
    tasks.push({
      id,
      title,
      owner,
      state: rawState,
      bucket: normalizeBucket(rawState),
      deadline,
      checkpoint,
      link,
      note,
    });
  }
  return tasks;
}

const config = JSON.parse(readText(SO_TONG, 'aicorp-config.json') || '{}');
const knowledgeMap = JSON.parse(readText(SO_TONG, 'knowledge-map.json') || '{}');
const manifestJson = JSON.parse(readText(SO_TONG, 'MANIFEST.json') || '{}');
const folderMapJson = JSON.parse(readText(SO_TONG, 'folder-map.json') || '{}');
const q6SimReport = JSON.parse(readText(path.join(SO_TONG, 'TRI-THUC-TIEU-DE', '05-trading'), 'q6-sim-report.json') || '{}');

const docs = {
  hub: readText(SO_TONG, 'HUB.md'),
  viec: readText(SO_TONG, 'VIEC.md'),
  bantin: readText(SO_TONG, 'BAN-TIN.md'),
  quyuoc: readText(SO_TONG, 'QUY-UOC-PHOI-HOP.md'),
  dailyOrder: readText(SO_TONG, 'DAILY-ORDER-LATEST.md'),
  manifestMd: readText(SO_TONG, 'MANIFEST-LATEST.md'),
  modPhoiHop: readText(SO_TONG, 'MOD-PHOI-HOP-SAN-XUAT-MUSE-ANTIGRAVITY-2026-11-29.md'),
  knowledgeMapMd: readText(SO_TONG, 'KNOWLEDGE-MAP.md'),
  lessonsAutoMd: readText(SO_TONG, 'LESSONS-LEARNED-AUTO.md'),
  reassessmentMd: readText(path.join(SO_TONG, 'NGHIEN-CUU-MO-HINH-QUAN-TRI-AI-CORP'), 'FINAL-AI-CORP-V3-REASSESSMENT.md'),
  manifestQcMd: readText(STATUS_DIR, '20261129-manifest-qc.md'),
};

const agents = [
  { id: 'founder', label: 'Huynh Đài', role: 'Chủ tịch · Veto & Web Grid Ngoại Lệ (≤15 mục)', nodeType: 'founder', driveHint: 'Telegram Room + Board', updatedAt: new Date().toISOString(), status: 'COMMAND', ageMinutes: 0, fresh: true },
  readHeartbeat('claude', 'Claude (CEO)', 'CEO · Điều phối tổng · ORDER · Sổ Sheet · QC lớp 2', 'lead', '00-So-tong + TASK-LEDGER'),
  readHeartbeat('muse', 'Tiểu Đệ / Muse (Trưởng bàn Social)', 'Social Ops · FB/IG/Threads · Đăng bài · Tương tác · Đo số', 'lead', 'Page Ops + bus/viec'),
  readHeartbeat('antigravity', 'Antigravity (CTO)', 'Platform CTO · Media AI KOL · CLI · Automation · Live Hub', 'lead', 'Media-QC-OUTBOX + bus/status'),
  { id: 'chatgpt', label: 'ChatGPT (Advisor)', role: 'Kiểm toán Rủi ro · Unit Economics · Phản biện Độc lập', nodeType: 'advisor', driveHint: 'GET /state.json + PART-3', updatedAt: '2026-11-30T01:00:00+07:00', status: 'PART_3_DONE', ageMinutes: null, fresh: true },
  { id: 'nuc-muse-2', label: 'NUC + Muse #2', role: 'Worker Node 24/7 (Scale 6 → 20 → 50 → 100 Pages)', nodeType: 'expansion', driveHint: 'POST /api/sync + Shared Drive', updatedAt: null, status: 'PLANNED_30_11', ageMinutes: null, fresh: false },
];

const orgUnits = [
  {
    code: 'BU-1',
    name: 'Tổ Media & 100 Fanpage (10 Pods)',
    lead: 'Claude (CEO) · Tiểu Đệ (Social) · Antigravity (CTO)',
    status: 'DOING (3 Page Live / 5 KOL Test)',
    bucket: 'DOING',
    detail: 'Cổng AUDIT-002 (6 → 20 → 50 → 100 · ≥28 ngày + ổn định 3 tuần + ≥2 mô hình + Profit > 0). Tỉ lệ Pod: 30 KOL : 50 Theme/Động vật : 20 Dịch vụ/Sandbox.',
    collab: 'Muse xuất ORDER 22:00 → Antigravity Snapgen 4:5 + strip-meta → Drive + MANIFEST → Muse QC & đăng.',
  },
  {
    code: 'BU-2',
    name: 'Tổ Chứng Khoán & Coin (Finance Lab)',
    lead: 'ChatGPT (Quant Audit) + Antigravity (Data)',
    status: 'Q6 HỌC THỊ TRƯỜNG (PAPER-ONLY)',
    bucket: 'DOING',
    detail: 'Trọng tâm Q6: HỌC THỊ TRƯỜNG TOÀN CẦU (5 tầng × 9 phòng). Tường lửa vốn khóa code (NAV ~1.991 USD), chỉ Founder mới được cấp quyền live.',
    collab: 'Muse (K-37 khung lý thuyết) + Antigravity (q6-macro-feed + q6-ecosystem-sim) ↔ ChatGPT kiểm toán.',
  },
  {
    code: 'BU-3',
    name: 'Tổ Product Studio (App & Game)',
    lead: 'Muse (UX/Spec) + Antigravity (Build/Deploy)',
    status: 'INCUBATING (Chuẩn bị PR/FAQ)',
    bucket: 'PENDING',
    detail: 'Mỗi sản phẩm phải qua 1-page PR/FAQ trước khi code; tận dụng traffic từ 100 Page BU-1 đẩy user về.',
    collab: 'Muse viết Spec/Game Loop → Antigravity build/deploy Cloudflare → ChatGPT phản biện Retention.',
  },
  {
    code: 'BU-4',
    name: 'Tổ Trend Radar & Kho Kỹ Năng (66 On-Call Skills)',
    lead: 'Antigravity (1M-Context) + Tổ Đọc Trend',
    status: 'ACTIVE (Auto-Mapping .md)',
    bucket: 'DOING',
    detail: 'Quét Outlier (≥5x trung vị) + tự động hóa cập nhật tri thức .md sau mỗi lỗi (BLOCKED/QC-REDO) qua knowledge-sync.mjs.',
    collab: 'Bơm dữ liệu Outlier & Bài học chống lặp lỗi trực tiếp sang BU-1, BU-2, BU-3.',
  },
];

const busTasks = loadBusTasks();
const workflowStages = [
  { step: '1. ORDER (≤22:00)', owner: 'Muse', status: docs.dailyOrder ? 'DONE' : 'PENDING', note: 'ORDER 30/11 + 4 TASKs đã xuất' },
  { step: '2. ACK (≤30p)', owner: 'Antigravity', status: busTasks.every((t) => t.bucket !== 'PENDING' || /BLOCKED/.test(t.state)) ? 'DONE' : 'DOING', note: '4/4 TASK 30/11 đã ACKED' },
  { step: '3. SẢN XUẤT & DRIVE', owner: 'Antigravity', status: busTasks.some((t) => /BLOCKED|FALLBACK/.test(t.state)) ? 'BLOCKED / FALLBACK' : 'DOING', note: 'anh-trua-01 kẹt Snapgen → Muse bật FALLBACK-ARMED' },
  { step: '4. QC HAI CHIỀU', owner: 'Muse + Huynh', status: 'DOING', note: 'Lô 29/11: 2 ĐẠT / 3 SỬA · Chờ lô 30/11' },
  { step: '5. ĐĂNG & BÁO CÁO 21:57', owner: 'Muse', status: 'PENDING', note: 'Slot trưa 11:30–12:00 · Tổng kết tối 21:57' },
];

const outboxCachePath = path.join(os.homedir(), '.aicorp-engine', 'outbox-tree-cache.json');
const outboxTree = fs.existsSync(outboxCachePath) ? JSON.parse(fs.readFileSync(outboxCachePath, 'utf8')) : {};

const statePayload = {
  generatedAt: new Date().toISOString(),
  mandatoryOutboxRule: 'BẮT BUỘC: Mọi file trong Media-QC-OUTBOX xếp theo Dự án / Tên / Tháng (YYYY-MM) / Ngày (YYYY-MM-DD), đồng bộ outboxTree lên Cloudflare /state.json + BAN-TIN.md, và sau khi thay thế/chỉnh sửa file PHẢI xóa bản cũ không liên quan.',
  outboxTree,
  driveUrl: 'https://drive.google.com/drive/folders/1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo',
  busUrl: 'https://drive.google.com/drive/folders/1H9rR5Q4He0dB0UGRTAtFyBYcNH1ik7Fo',
  researchUrl: 'https://drive.google.com/drive/folders/1o_EQm-csb6H0hj787gnlU5eUn_U8PE-X',
  mediaOutboxUrl: 'https://drive.google.com/drive/folders/1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8',
  workerUrl: 'https://rapid-butterfly-b9d2.andybrandysuno.workers.dev/',
  config,
  docs,
  agents,
  orgUnits,
  workflowStages,
  manifestJson,
  knowledgeMap,
  folderMapSummary: folderMapJson.folders ? {
    updatedAt: folderMapJson.updatedAt,
    treeHealthPct: folderMapJson.treeHealthPct,
    totalFolders: Object.keys(folderMapJson.folders).length,
    activeCount: Object.values(folderMapJson.folders).filter((f) => f.lifecycle_status === 'ACTIVE').length,
    latestChangelog: (folderMapJson.changelog || []).slice(0, 5),
  } : null,
  q6Summary: q6SimReport.generatedAt ? {
    generatedAt: q6SimReport.generatedAt,
    currentRegimeLabel: q6SimReport.currentRegimeLabel,
    observedSignals: q6SimReport.observedSignals,
    keyMacroReadings: q6SimReport.keyMacroReadings,
  } : null,
  heartbeats: {
    muse: agents.find((a) => a.id === 'muse'),
    antigravity: agents.find((a) => a.id === 'antigravity'),
  },
  busTasks,
  taskLedger: readTaskLedgerStats(),
};

fs.writeFileSync(path.join(OUT_DIR, 'state.json'), JSON.stringify(statePayload, null, 2), 'utf8');

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI CORP V3 — Command Board · Workflow · Deadlines · Smart Knowledge</title>
  <style>
    :root {
      --bg: #070b16;
      --panel: #0f172a;
      --panel-2: #16213e;
      --border: #25345e;
      --text: #eef3ff;
      --muted: #93a4cd;
      --accent: #5eead4;
      --accent-2: #60a5fa;
      --purple: #c084fc;
      --warn: #fbbf24;
      --ok: #34d399;
      --danger: #f87171;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, "Segoe UI", system-ui, sans-serif; background: radial-gradient(circle at top right, #172554 0%, var(--bg) 58%); color: var(--text); line-height: 1.5; }
    header { padding: 14px 24px; border-bottom: 1px solid var(--border); background: rgba(7,11,22,0.9); backdrop-filter: blur(10px); position: sticky; top: 0; z-index: 30; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
    .brand h1 { margin: 0; font-size: 18px; }
    .brand p { margin: 2px 0 0; font-size: 12px; color: var(--muted); }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .pill { padding: 5px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--panel); color: var(--text); font-size: 12px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
    .pill.primary { border-color: var(--accent); color: var(--accent); }
    .pill.active-filter { background: var(--accent); color: #05131a; font-weight: 700; border-color: var(--accent); }
    nav { display: flex; gap: 8px; padding: 12px 24px 0; flex-wrap: wrap; max-width: 1460px; margin: 0 auto; }
    .tab-btn { background: var(--panel); color: var(--muted); border: 1px solid var(--border); padding: 8px 14px; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 13px; }
    .tab-btn.active { background: var(--panel-2); color: var(--accent); border-color: var(--accent); }
    main { padding: 16px 24px 48px; max-width: 1460px; margin: 0 auto; }
    .tab-panel { display: none; }
    .tab-panel.active { display: block; }
    .grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
    .card { background: var(--panel); border: 1px solid var(--border); border-radius: 14px; padding: 16px; }
    .kpi-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.6px; }
    .kpi-value { font-size: 24px; font-weight: 700; margin-top: 4px; color: var(--accent); }
    .kpi-sub { font-size: 12px; color: var(--muted); margin-top: 3px; }
    .section-title { font-size: 14.5px; margin: 20px 0 10px; color: var(--accent-2); font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
    .wf-bar { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; }
    .wf-step { background: var(--panel-2); border: 1px solid var(--border); border-radius: 12px; padding: 12px; }
    .wf-step strong { display: block; font-size: 13px; margin-bottom: 4px; }
    .wf-step small { color: var(--muted); font-size: 11.5px; display: block; margin-top: 6px; }
    .hb-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .hb-group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .hb-pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 11px; border-radius: 999px; background: var(--panel-2); border: 1px solid var(--border); font-size: 12px; font-weight: 600; }
    .dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
    .dot.green { background: var(--ok); box-shadow: 0 0 8px var(--ok); }
    .dot.red { background: var(--danger); box-shadow: 0 0 8px var(--danger); }
    .dot.purple { background: var(--purple); box-shadow: 0 0 8px var(--purple); }
    .task-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .task-table th, .task-table td { text-align: left; padding: 9px 10px; border-bottom: 1px solid rgba(37,52,94,0.65); vertical-align: top; }
    .task-table th { color: var(--muted); font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
    .st-badge { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; display: inline-block; margin-right: 4px; }
    .b-DONE { background: rgba(52,211,153,0.18); color: var(--ok); }
    .b-DOING { background: rgba(96,165,250,0.18); color: var(--accent-2); }
    .b-PENDING { background: rgba(251,191,36,0.18); color: var(--warn); }
    .b-BLOCKED { background: rgba(248,113,113,0.2); color: var(--danger); }
    .graph-wrap { display: grid; grid-template-columns: 2fr 1fr; gap: 14px; }
    @media (max-width: 960px) { .graph-wrap { grid-template-columns: 1fr; } }
    .svg-box { background: radial-gradient(circle at center, #131e3f 0%, #090e1d 100%); border: 1px solid var(--border); border-radius: 14px; padding: 8px; }
    svg.net { width: 100%; height: 340px; display: block; }
    .edge-line { stroke: #334982; stroke-width: 1.8; stroke-dasharray: 5 5; fill: none; animation: flow 18s linear infinite; }
    .edge-line.hot { stroke: var(--accent); stroke-width: 2.2; opacity: 0.85; }
    .edge-line.plan { stroke: var(--purple); stroke-dasharray: 3 6; opacity: 0.65; }
    @keyframes flow { to { stroke-dashoffset: -180; } }
    .node-dot { cursor: pointer; }
    .node-title { fill: #eaf0ff; font-size: 12px; font-weight: 700; text-anchor: middle; }
    .node-sub { fill: #93a3cc; font-size: 10px; text-anchor: middle; }
    .edge-label { fill: #7dd3fc; font-size: 9.5px; text-anchor: middle; }
    .inspector-box { background: var(--panel-2); border: 1px solid var(--border); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
    pre.md-box { background: #060914; border: 1px solid var(--border); border-radius: 12px; padding: 14px; white-space: pre-wrap; word-break: break-word; font-family: ui-monospace, Consolas, monospace; font-size: 12.2px; color: #dbe6ff; max-height: 540px; overflow: auto; }
    .dept-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .staff-list { display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow: auto; }
    .staff-item { background: var(--panel-2); border: 1px solid rgba(37,52,94,0.7); border-radius: 8px; padding: 6px 10px; font-size: 12px; }
    .staff-item span { color: var(--muted); display: block; font-size: 11px; }
    .dl-urgent { color: var(--danger); font-weight: 700; }
    .dl-ok { color: var(--ok); }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <h1 id="office-name">AI CORP V3 — Say Yes House</h1>
      <p>Dashboard Điều Hành Tập Trung · Tasks (DOING / DONE / PENDING) · Workflow · Deadlines · Smart Knowledge</p>
    </div>
    <div class="actions">
      <span class="pill" id="sync-time">Đồng bộ: --</span>
      <span id="local-controls" style="display:none;gap:6px;">
        <button class="pill" onclick="runLocal('pull')">⟳ Pull Drive</button>
        <button class="pill" onclick="runLocal('manifest')">📦 Manifest</button>
        <button class="pill" onclick="runLocal('board')">↻ Rebuild</button>
      </span>
      <a class="pill" href="/state.json" target="_blank">API /state.json</a>
      <a class="pill primary" id="research-link" href="#" target="_blank">Kho Nghiên Cứu</a>
      <a class="pill primary" id="drive-link" href="#" target="_blank">Drive 00-So-tong</a>
    </div>
  </header>

  <nav>
    <button class="tab-btn active" data-tab="overview">1. Công Việc · Workflow · Deadline</button>
    <button class="tab-btn" data-tab="units">2. Các Tổ &amp; Sơ Đồ Phối Hợp</button>
    <button class="tab-btn" data-tab="reports">3. Báo Cáo &amp; Tái Đánh Giá V3</button>
    <button class="tab-btn" data-tab="knowledge">4. Smart Knowledge (.md) &amp; Tự Học</button>
    <button class="tab-btn" data-tab="depts">5. Chi Tiết 9 Phòng · 66 Kỹ Năng</button>
  </nav>

  <main>
    <!-- TAB 1: OVERVIEW + TASKS DOING/DONE/PENDING + WORKFLOW + DEADLINE -->
    <section id="tab-overview" class="tab-panel active">
      <div class="grid">
        <div class="card">
          <div class="kpi-label">Trạng thái Việc (DOING / DONE / PENDING)</div>
          <div class="kpi-value" id="kpi-tasks-split">0 / 0 / 0</div>
          <div class="kpi-sub" id="kpi-blocked-note">Đọc từ bus/viec + status</div>
        </div>
        <div class="card">
          <div class="kpi-label">Đèn Phối Hợp Live</div>
          <div class="kpi-value" id="kpi-hb-summary">--</div>
          <div class="kpi-sub">Ngưỡng tươi &lt; 15 phút · Stale &gt; 30 phút bật Fallback</div>
        </div>
        <div class="card">
          <div class="kpi-label">Kho Tri Thức &amp; Tự Học Lỗi</div>
          <div class="kpi-value" id="kpi-know">--</div>
          <div class="kpi-sub" id="kpi-lessons">Tự trích bài học từ BLOCKED &amp; QC-REDO</div>
        </div>
        <div class="card">
          <div class="kpi-label">Quality Gate &amp; Quy Mô</div>
          <div class="kpi-value">6 → 20 → 50 → 100</div>
          <div class="kpi-sub">Hiện tại: 3 Page Live / 5 KOL Test · NAV Paper $1.991</div>
        </div>
      </div>

      <h2 class="section-title">THỐNG KÊ TASK (ĐỌC TRỰC TIẾP TỪ SHEET TASK-LEDGER · AUTO REFRESH 5P)</h2>
      <div class="card" id="task-ledger-panel" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div id="tl-meta" style="font-size:12px;color:var(--muted);">Đang tải dữ liệu TASK-LEDGER...</div>
          <a id="tl-sheet-link" class="pill" href="https://docs.google.com/spreadsheets/d/1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y/edit" target="_blank">Mở Google Sheet TASK-LEDGER ↗</a>
        </div>
        <div class="grid" id="tl-kpis" style="margin-bottom:12px;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;">
          <div>
            <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:6px;">Theo Trạng Thái (bấm để mở Sheet)</div>
            <div id="tl-by-status" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:6px;">Khối Lượng Theo Owner (bấm để mở Sheet)</div>
            <div id="tl-by-owner" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
          </div>
        </div>
        <div id="tl-outbox-rule" style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,.18);font-size:11.5px;color:var(--muted);"></div>
      </div>

      <h2 class="section-title">WORKFLOW VẬN HÀNH 5 CHẶNG &amp; TÌNH TRẠNG HIỆN TẠI</h2>
      <div class="wf-bar" id="wf-stages"></div>

      <h2 class="section-title">BẢNG CÔNG VIỆC · TRẠNG THÁI (DOING / DONE / PENDING) &amp; DEADLINE</h2>
      <div class="card">
        <div class="hb-bar">
          <div class="hb-group" id="hb-leds"></div>
          <div class="hb-group" id="task-filters"></div>
        </div>
        <div style="overflow-x:auto;">
          <table class="task-table">
            <thead>
              <tr>
                <th>Nhóm</th>
                <th>Mã TASK &amp; Chi tiết</th>
                <th>Owner</th>
                <th>Trạng thái chi tiết</th>
                <th>Deadline (Đếm ngược)</th>
                <th>Checkpoint kế</th>
                <th>Sản phẩm / Tiến độ</th>
              </tr>
            </thead>
            <tbody id="bus-task-rows"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 2: UNITS & CONNECTING THE DOTS -->
    <section id="tab-units" class="tab-panel">
      <h2 class="section-title">CÁC TỔ ĐANG HOẠT ĐỘNG &amp; PHỐI HỢP RA SAO</h2>
      <div class="grid" id="org-units-grid" style="grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));"></div>

      <h2 class="section-title">CONNECTING THE DOTS — SƠ ĐỒ TƯƠNG TÁC MULTI-AGENT</h2>
      <div class="graph-wrap">
        <div class="svg-box"><svg class="net" viewBox="0 0 820 340" id="agent-graph"></svg></div>
        <div class="inspector-box">
          <div class="kpi-label">Chi tiết Node đang chọn</div>
          <h3 id="ins-title" style="margin:0;color:var(--accent);">Bấm vào từng Dot</h3>
          <div id="ins-role" style="font-size:13px;"></div>
          <div id="ins-meta" style="font-size:12px;color:var(--muted);"></div>
        </div>
      </div>
    </section>

    <!-- TAB 3: REPORTS & V3 REASSESSMENT -->
    <section id="tab-reports" class="tab-panel">
      <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(430px, 1fr));">
        <div class="card">
          <h3>TÁI ĐÁNH GIÁ HỆ THỐNG V3 (Hợp nhất PART-1 + PART-2)</h3>
          <pre class="md-box" id="doc-reassess"></pre>
        </div>
        <div class="card">
          <h3>BÁO CÁO MANIFEST &amp; QC MỚI NHẤT</h3>
          <pre class="md-box" id="doc-manifest"></pre>
        </div>
        <div class="card">
          <h3>ORDER NGÀY HIỆN TẠI (DAILY-ORDER-LATEST.md)</h3>
          <pre class="md-box" id="doc-order"></pre>
        </div>
        <div class="card">
          <h3>NHẬT KÝ PHỐI HỢP (BAN-TIN.md)</h3>
          <pre class="md-box" id="doc-bantin"></pre>
        </div>
      </div>
    </section>

    <!-- TAB 4: SMART KNOWLEDGE MAPPING (.MD) & AUTO-LEARNER -->
    <section id="tab-knowledge" class="tab-panel">
      <h2 class="section-title">SMART KNOWLEDGE MAPPING (.MD) — TỰ ĐỘNG CẬP NHẬT SAU LỖI &amp; KỸ NĂNG MỚI</h2>
      <div class="grid" id="knowledge-domain-cards" style="margin-bottom:14px;"></div>
      <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(430px, 1fr));">
        <div class="card">
          <h3>SỔ TAY BÀI HỌC TỰ ĐỘNG (LESSONS-LEARNED-AUTO.md)</h3>
          <pre class="md-box" id="doc-lessons"></pre>
        </div>
        <div class="card">
          <h3>BẢN ĐỒ TRI THỨC SỐNG (KNOWLEDGE-MAP.md)</h3>
          <pre class="md-box" id="doc-kmap"></pre>
        </div>
        <div class="card">
          <h3>LUẬT PHỐI HỢP (MOD-PHOI-HOP v1)</h3>
          <pre class="md-box" id="doc-mod"></pre>
        </div>
      </div>
    </section>

    <!-- TAB 5: 9 DEPTS / 66 ON-CALL SKILLS -->
    <section id="tab-depts" class="tab-panel">
      <div class="card" style="margin-bottom:14px;">
        <strong>Nguyên tắc V3 (từ PART-2 B8):</strong> Chuyển 66 nhân sự từ "chatbot nói chuyện vòng vo" sang <strong>66 On-Call Skills</strong> (chỉ gọi đúng kỹ năng khi Workflow cần, giữ nguyên 100% tri thức K-01…K-36 &amp; Thầy Đồ).
      </div>
      <div class="dept-grid" id="dept-grid"></div>
    </section>
  </main>

  <script>
    window.__EMBEDDED_STATE__ = ${JSON.stringify(statePayload)};
    let ACTIVE_FILTER = 'ALL';

    async function boot() {
      let DATA = window.__EMBEDDED_STATE__;
      try {
        const res = await fetch('/state.json', { cache: 'no-store' });
        if (res.ok) {
          const live = await res.json();
          if (live && live.generatedAt) DATA = live;
        }
      } catch {}
      renderAll(DATA);
    }
    if (!window.__AICORP_AUTO_REFRESH__) {
      window.__AICORP_AUTO_REFRESH__ = setInterval(boot, 5 * 60 * 1000);
    }

    function formatDeadlineCountdown(dl) {
      if (!dl || dl === '-') return '<span style="color:var(--muted);">-</span>';
      const cleaned = dl.replace(/\s*\(.*?\)/g, '').trim();
      const ms = Date.parse(cleaned);
      if (!Number.isFinite(ms)) return dl;
      const diffMin = Math.round((ms - Date.now()) / 60000);
      if (diffMin < 0) return dl + ' <div class="dl-urgent">Quá hạn ' + Math.abs(diffMin) + 'p</div>';
      const h = Math.floor(diffMin / 60), m = diffMin % 60;
      const cls = diffMin <= 180 ? 'dl-urgent' : 'dl-ok';
      return dl + ' <div class="' + cls + '">Còn ' + h + 'g ' + m + 'p</div>';
    }

    function renderAll(DATA) {
      const cfg = DATA.config || {};
      const depts = cfg.depts || [];
      const agents = DATA.agents || [];
      const tasks = DATA.busTasks || [];
      const km = DATA.knowledgeMap || {};

      document.getElementById('sync-time').textContent = 'Đồng bộ: ' + new Date(DATA.generatedAt).toLocaleString('vi-VN');
      document.getElementById('drive-link').href = DATA.driveUrl || '#';
      document.getElementById('research-link').href = DATA.researchUrl || '#';

      const cDoing = tasks.filter(t => t.bucket === 'DOING').length;
      const cDone = tasks.filter(t => t.bucket === 'DONE').length;
      const cPending = tasks.filter(t => t.bucket === 'PENDING').length;
      const cBlocked = tasks.filter(t => /BLOCKED/.test(t.state)).length;

      document.getElementById('kpi-tasks-split').textContent = cDoing + ' / ' + cDone + ' / ' + cPending;
      document.getElementById('kpi-blocked-note').textContent = cBlocked > 0 ? ('⚠ Có ' + cBlocked + ' BLOCKED/Fallback đang bật') : 'Tất cả luồng bình thường';

      const freshLeads = agents.filter(a => a.nodeType === 'lead' && a.fresh).length;
      document.getElementById('kpi-hb-summary').textContent = freshLeads + '/2 Leads Xanh';
      document.getElementById('kpi-know').textContent = (km.totalKnowledgeFiles || 0) + ' Files';
      document.getElementById('kpi-lessons').textContent = (km.autoLessonsCount || 0) + ' Bài học tự động đã khóa';

      // TASK-LEDGER Stats Panel
      const tl = DATA.taskLedger || {};
      const tlUrl = tl.sheetUrl || 'https://docs.google.com/spreadsheets/d/1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y/edit';
      const tlLink = document.getElementById('tl-sheet-link');
      if (tlLink) tlLink.href = tlUrl;
      const tlMeta = document.getElementById('tl-meta');
      if (tlMeta) {
        tlMeta.textContent = tl.ok
          ? ('Nguồn: Google Sheet TASK-LEDGER · Tổng ' + (tl.totalTasks || 0) + ' task · Cập nhật: ' + (tl.fetchedAt || ''))
          : ('Chưa đọc được TASK-LEDGER: ' + (tl.error || 'Chưa có dữ liệu'));
      }
      const tlKpis = document.getElementById('tl-kpis');
      if (tlKpis) {
        const ovList = (tl.overdueTasks || []).map(x => x.id).join(', ');
        tlKpis.innerHTML = [
          '<a class="card" href="' + tlUrl + '" target="_blank" style="text-decoration:none;color:inherit;"><div class="kpi-label">Tổng Task (TASK-LEDGER)</div><div class="kpi-value">' + (tl.totalTasks || 0) + '</div><div class="kpi-sub">Bấm mở Sheet gốc</div></a>',
          '<a class="card" href="' + tlUrl + '" target="_blank" style="text-decoration:none;color:inherit;"><div class="kpi-label">Task Quá Hạn (&lt; hiện tại, chưa DONE)</div><div class="kpi-value" style="color:' + ((tl.overdueCount || 0) > 0 ? '#f87171' : '#34d399') + ';">' + (tl.overdueCount || 0) + '</div><div class="kpi-sub">' + (ovList || 'Không có task quá hạn') + '</div></a>',
          '<a class="card" href="' + tlUrl + '" target="_blank" style="text-decoration:none;color:inherit;"><div class="kpi-label">DONE Hôm Nay / Tuần Này</div><div class="kpi-value">' + (tl.doneToday || 0) + ' / ' + (tl.doneThisWeek || 0) + '</div><div class="kpi-sub">Tổng DONE: ' + (tl.doneTotal || 0) + '</div></a>',
          '<a class="card" href="' + tlUrl + '" target="_blank" style="text-decoration:none;color:inherit;"><div class="kpi-label">Tỉ Lệ Đúng Hạn</div><div class="kpi-value">' + (tl.onTimeRatePct ?? 0) + '%</div><div class="kpi-sub">Tính trên task đã DONE</div></a>',
        ].join('');
      }
      const tlSt = document.getElementById('tl-by-status');
      if (tlSt) {
        tlSt.innerHTML = Object.entries(tl.byStatus || {}).map(([st, cnt]) =>
          '<a class="pill" href="' + tlUrl + '" target="_blank">' + st + ': <strong>' + cnt + '</strong></a>'
        ).join('') || '<span style="color:var(--muted);font-size:12px;">Chưa có dữ liệu</span>';
      }
      const tlOw = document.getElementById('tl-by-owner');
      if (tlOw) {
        tlOw.innerHTML = Object.entries(tl.byOwner || {}).map(([ow, info]) =>
          '<a class="pill" href="' + tlUrl + '" target="_blank">' + ow + ': <strong>' + info.total + '</strong> (DONE ' + info.done + ' · Đang chạy ' + info.active + ')</a>'
        ).join('') || '<span style="color:var(--muted);font-size:12px;">Chưa có dữ liệu</span>';
      }
      const tlOutbox = document.getElementById('tl-outbox-rule');
      if (tlOutbox) {
        const treeKeys = Object.keys(DATA.outboxTree || {});
        tlOutbox.innerHTML = '📁 <strong>' + (DATA.mandatoryOutboxRule || '') + '</strong> · Đã map <code>' + treeKeys.length + '</code> thư mục con trong <a href="' + (DATA.mediaOutboxUrl || '#') + '" target="_blank" style="color:var(--accent);">Media-QC-OUTBOX</a>.';
      }

      // Workflow stages
      const wfEl = document.getElementById('wf-stages');
      wfEl.innerHTML = '';
      (DATA.workflowStages || []).forEach(s => {
        const bCls = s.status === 'DONE' ? 'b-DONE' : (/BLOCKED/.test(s.status) ? 'b-BLOCKED' : (s.status === 'DOING' ? 'b-DOING' : 'b-PENDING'));
        const div = document.createElement('div');
        div.className = 'wf-step';
        div.innerHTML = '<strong>' + s.step + '</strong><span class="st-badge ' + bCls + '">' + s.status + '</span> <span style="font-size:11.5px;color:var(--muted);">(' + s.owner + ')</span><small>' + s.note + '</small>';
        wfEl.appendChild(div);
      });

      // Heartbeats
      const hbEl = document.getElementById('hb-leds');
      hbEl.innerHTML = '';
      agents.forEach(a => {
        if (a.id === 'founder') return;
        const cls = a.fresh ? 'green' : (a.nodeType === 'expansion' || a.nodeType === 'advisor' ? 'purple' : 'red');
        const txt = a.fresh ? ('Tươi (' + a.ageMinutes + 'p)') : (a.ageMinutes !== null ? ('Stale (' + a.ageMinutes + 'p)') : a.status);
        const div = document.createElement('span');
        div.className = 'hb-pill';
        div.innerHTML = '<span class="dot ' + cls + '"></span>' + a.label + ': ' + txt;
        hbEl.appendChild(div);
      });

      // Filters
      const renderTable = () => {
        const fEl = document.getElementById('task-filters');
        fEl.innerHTML = '';
        [
          ['ALL', 'Tất cả (' + tasks.length + ')'],
          ['DOING', 'DOING (' + cDoing + ')'],
          ['DONE', 'DONE (' + cDone + ')'],
          ['PENDING', 'PENDING (' + cPending + ')'],
        ].forEach(([k, label]) => {
          const btn = document.createElement('button');
          btn.className = 'pill' + (ACTIVE_FILTER === k ? ' active-filter' : '');
          btn.textContent = label;
          btn.onclick = () => { ACTIVE_FILTER = k; renderTable(); };
          fEl.appendChild(btn);
        });

        const rowsEl = document.getElementById('bus-task-rows');
        rowsEl.innerHTML = '';
        tasks.filter(t => ACTIVE_FILTER === 'ALL' || t.bucket === ACTIVE_FILTER).forEach(t => {
          const tr = document.createElement('tr');
          const bCls = 'b-' + t.bucket;
          const stCls = /BLOCKED|REDO/.test(t.state) ? 'b-BLOCKED' : bCls;
          const linkHtml = /^https?:\\/\\//i.test(t.link) ? ('<a href="' + t.link + '" target="_blank" style="color:var(--accent);">Mở Drive</a>') : t.link;
          tr.innerHTML =
            '<td><span class="st-badge ' + bCls + '">' + t.bucket + '</span></td>' +
            '<td><code>' + t.id + '</code><br/><strong>' + t.title + '</strong></td>' +
            '<td>' + t.owner + '</td>' +
            '<td><span class="st-badge ' + stCls + '">' + t.state + '</span></td>' +
            '<td>' + formatDeadlineCountdown(t.deadline) + '</td>' +
            '<td>' + t.checkpoint + '</td>' +
            '<td>' + linkHtml + (t.note ? ('<div style="font-size:11px;color:var(--muted);margin-top:3px;">' + t.note + '</div>') : '') + '</td>';
          rowsEl.appendChild(tr);
        });
      };
      renderTable();

      // Org Units
      const ouEl = document.getElementById('org-units-grid');
      ouEl.innerHTML = '';
      (DATA.orgUnits || []).forEach(u => {
        const bCls = 'b-' + (u.bucket || 'DOING');
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML =
          '<div class="kpi-label">' + u.code + ' · ' + u.lead + '</div>' +
          '<h3 style="margin:6px 0;">' + u.name + '</h3>' +
          '<span class="st-badge ' + bCls + '">' + u.status + '</span>' +
          '<p style="font-size:12.5px;color:var(--muted);margin:8px 0;">' + u.detail + '</p>' +
          '<div style="font-size:12px;color:var(--accent);border-top:1px solid var(--border);padding-top:8px;"><b>Phối hợp:</b> ' + u.collab + '</div>';
        ouEl.appendChild(div);
      });

      // SVG Connecting-the-Dots
      const svg = document.getElementById('agent-graph');
      const coords = {
        founder: { x: 410, y: 55, color: '#fbbf24' },
        muse: { x: 185, y: 160, color: '#34d399' },
        antigravity: { x: 410, y: 170, color: '#5eead4' },
        chatgpt: { x: 645, y: 115, color: '#c084fc' },
        'nuc-muse-2': { x: 660, y: 210, color: '#a78bfa' },
        drive_bus: { x: 255, y: 285, color: '#60a5fa' },
        tg_qc: { x: 560, y: 285, color: '#38bdf8' },
      };
      const hubs = [
        { id: 'drive_bus', label: 'Shared Drive & Bus', role: '00-So-tong · bus/viec · Media-QC-OUTBOX + KNOWLEDGE-MAP', driveHint: DATA.busUrl, status: 'SINGLE_SOURCE_OF_TRUTH' },
        { id: 'tg_qc', label: 'Telegram QC Room', role: 'Ping DELIVERED + Thả tim ❤️ + Alert BLOCKED', driveHint: 'Group Thư Ký Oh Yes', status: 'ONLINE' },
      ];
      const allNodes = [
        ...agents.map((a, idx) => ({ ...a, ...(coords[a.id] || { x: 120 + idx * 130, y: 220, color: '#60a5fa' }) })),
        ...hubs.map(h => ({ ...h, ...coords[h.id], nodeType: 'hub', fresh: true })),
      ];
      const edges = [
        { from: 'founder', to: 'muse', label: 'Chiến lược & Chốt', hot: true },
        { from: 'founder', to: 'antigravity', label: 'Lệnh Hệ Thống & QC', hot: true },
        { from: 'muse', to: 'antigravity', label: 'ORDER ↔ ACK + MANIFEST', hot: true },
        { from: 'muse', to: 'drive_bus', label: 'ORDER + TASK + QC', hot: true },
        { from: 'antigravity', to: 'drive_bus', label: 'Media + Knowledge Sync', hot: true },
        { from: 'antigravity', to: 'tg_qc', label: 'Preview QC + Ping', hot: true },
        { from: 'founder', to: 'tg_qc', label: 'Thả tim duyệt ❤️', hot: false },
        { from: 'chatgpt', to: 'founder', label: 'Red-Team PART-3', plan: true },
        { from: 'nuc-muse-2', to: 'drive_bus', label: 'Worker Node 24/7', plan: true },
      ];
      let svgHtml = '';
      edges.forEach(e => {
        const a = allNodes.find(n => n.id === e.from), b = allNodes.find(n => n.id === e.to);
        if (!a || !b) return;
        const cls = e.plan ? 'edge-line plan' : (e.hot ? 'edge-line hot' : 'edge-line');
        svgHtml += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" class="' + cls + '" />';
        svgHtml += '<text x="' + ((a.x + b.x) / 2) + '" y="' + ((a.y + b.y) / 2 - 5) + '" class="edge-label">' + e.label + '</text>';
      });
      allNodes.forEach(n => {
        const r = n.id === 'founder' ? 21 : (n.nodeType === 'hub' ? 16 : 18);
        const stroke = n.fresh ? '#34d399' : (n.nodeType === 'expansion' || n.nodeType === 'advisor' ? '#c084fc' : '#f87171');
        svgHtml += '<g class="node-dot" data-node="' + n.id + '"><circle cx="' + n.x + '" cy="' + n.y + '" r="' + (r + 5) + '" fill="none" stroke="' + stroke + '" stroke-width="2" opacity="0.55" /><circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="' + n.color + '" opacity="0.92" /><text x="' + n.x + '" y="' + (n.y + r + 15) + '" class="node-title">' + n.label + '</text><text x="' + n.x + '" y="' + (n.y + r + 27) + '" class="node-sub">' + (n.status || '') + '</text></g>';
      });
      svg.innerHTML = svgHtml;
      const showIns = (node) => {
        if (!node) return;
        document.getElementById('ins-title').textContent = node.label;
        document.getElementById('ins-role').textContent = node.role || '';
        document.getElementById('ins-meta').innerHTML = '• <b>Trạng thái:</b> ' + (node.status || '-') + '<br/>• <b>Heartbeat:</b> ' + (node.updatedAt || 'Chờ kết nối') + '<br/>• <b>Kênh / Drive:</b> ' + (node.driveHint || '-');
      };
      showIns(allNodes.find(n => n.id === 'muse'));
      svg.querySelectorAll('.node-dot').forEach(g => g.addEventListener('click', () => showIns(allNodes.find(n => n.id === g.dataset.node))));

      // Knowledge Domain Cards
      const kdEl = document.getElementById('knowledge-domain-cards');
      kdEl.innerHTML = '';
      Object.entries(km.domainCounts || {}).forEach(([dom, cnt]) => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = '<div class="kpi-label">' + dom + '</div><div class="kpi-value">' + cnt + ' Files</div><div class="kpi-sub">Tự động map &amp; đồng bộ bởi knowledge-sync.mjs</div>';
        kdEl.appendChild(div);
      });

      // Reports & Docs
      document.getElementById('doc-reassess').textContent = DATA.docs?.reassessmentMd || '';
      document.getElementById('doc-manifest').textContent = (DATA.docs?.manifestMd || '') + '\\n\\n=== QC 29/11 ===\\n' + (DATA.docs?.manifestQcMd || '');
      document.getElementById('doc-order').textContent = DATA.docs?.dailyOrder || '';
      document.getElementById('doc-bantin').textContent = DATA.docs?.bantin || '';
      document.getElementById('doc-lessons').textContent = DATA.docs?.lessonsAutoMd || '';
      document.getElementById('doc-kmap').textContent = DATA.docs?.knowledgeMapMd || '';
      document.getElementById('doc-mod').textContent = DATA.docs?.modPhoiHop || '';

      // Depts / 66 Skills
      const dg = document.getElementById('dept-grid');
      dg.innerHTML = '';
      depts.forEach(d => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = '<h3 style="margin:0 0 4px;">' + d.name + '</h3><div style="font-size:12px;color:var(--accent);margin-bottom:8px;">Mã: ' + d.short + ' · On-call Skills: ' + (d.staff ? d.staff.length : 0) + '</div><div class="staff-list">' + (d.staff || []).map(s => '<div class="staff-item"><strong>' + s.name + '</strong><span>' + s.role + '</span></div>').join('') + '</div>';
        dg.appendChild(card);
      });
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      });
    });

    if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
      document.getElementById('local-controls').style.display = 'inline-flex';
    }
    async function runLocal(cmd) {
      const r = await fetch('/api/action?cmd=' + cmd).then(x => x.json());
      alert(r.ok ? r.result : ('Lỗi: ' + r.error));
      if (r.ok) location.reload();
    }
    boot();
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
const depts = config.depts || [];
const totalStaff = depts.reduce((s, d) => s + (d.staff ? d.staff.length : 0), 0);
console.log('BUILT_BOARD_V3_OK:', path.join(OUT_DIR, 'index.html'), 'depts=', depts.length, 'skills=', totalStaff, 'busTasks=', busTasks.length, 'knowFiles=', knowledgeMap.totalKnowledgeFiles || 0);
