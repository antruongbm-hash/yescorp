#!/usr/bin/env node
/**
 * folder-map-admin.mjs — Central Registry & Admin Scanner for AI CORP Drive Tree
 * Spec: PROMPT-CHO-ANTIGRAVITY-BUILD-CAY-FOLDER-VA-ADMIN-MAP-2026-11-30.md
 *       + 20261130-build-folder-map-admin-01.SUPPLEMENT-CHATGPT-013500.md
 *
 * Principles locked:
 *  - Primary Key = Drive `folder_id` (path & name are attributes; renames/moves never break links)
 *  - 1 Central Registry (`00-So-tong/FOLDER-MAP.md` + `folder-map.json`) + 1 Derived Local View (`TRI-THUC-TIEU-DE/`)
 *  - Append-only versioned CHANGELOG (no historical line deletion)
 *  - Lifecycle states: ACTIVE -> DEPRECATED -> ARCHIVED -> DELETED
 *  - Audit detects: UNREGISTERED, ORPHAN_RECORD, FILE_COUNT_DRIFT, STALE_FOLDERS (>14 days)
 *  - Tree Health = (ACTIVE folders valid & complete metadata / total ACTIVE folders) * 100% (target >= 98%)
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const HQ = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SO_TONG = path.join(HQ, '00-So-tong');
const TRI_THUC = path.join(SO_TONG, 'TRI-THUC-TIEU-DE');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');
const CLI_PATH = path.join(ENGINE_DIR, 'aicorp-cli.mjs');

const CENTRAL_JSON = path.join(SO_TONG, 'folder-map.json');
const CENTRAL_MD = path.join(SO_TONG, 'FOLDER-MAP.md');
const VIEW_JSON = path.join(TRI_THUC, 'folder-map.json');
const VIEW_MD = path.join(TRI_THUC, 'FOLDER-MAP.md');

const ROOT_HQ_ID = '1K4xY9HogEMqD0AciNEqYuDWSmfGxClcH';
const HUB_A_ID = '1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo';
const TRI_THUC_ID = '1szVekQSeeoJke82ZXt8J-zC4v5eQSRkQ';
const STALE_DAYS_THRESHOLD = 14;

const KNOWN_META = {
  [ROOT_HQ_ID]: { owner: 'Chung (Founder / Muse + Antigravity)', purpose: 'Gốc toàn công ty AI-AGENCY-HQ chứa Hub A (00-So-tong) và Bus chung' },
  [HUB_A_ID]: { owner: 'Muse + Antigravity (Admin cây: Antigravity)', purpose: 'Hub A — Sổ tổng duy nhất toàn hệ thống (ORDER, BAN-TIN, MOD-PHOI-HOP, MANIFEST, KNOWLEDGE-MAP, FOLDER-MAP)' },
  '1REhOHg30Nbhdts67UWdqnmgz_WiBNV71': { owner: 'Antigravity + Muse (QC)', purpose: 'Character sheets & ảnh ref mặt chuẩn của 5 AI KOL' },
  '1o_EQm-csb6H0hj787gnlU5eUn_U8PE-X': { owner: 'Chung (3 AI + Founder)', purpose: 'Thư mục nghiên cứu mô hình quản trị AI CORP V3 (PART 1-3, FINAL)' },
  '1nSDwGvPYS_Ut6LagEmTPVf5iuILQnJmL': { owner: 'Antigravity (Phòng AURA)', purpose: 'Cây sản xuất hình ảnh & media của Phòng AURA Studio' },
  '1aj3q5ou3lFkW74cUZtcx5DlMU0rMVMhP': { owner: 'Muse (gửi) → Antigravity (nhận)', purpose: 'INBOX brief và tham vấn trang phục/sản phẩm cho Phòng AURA' },
  '1rwbSl99i7UoWk_QYGqSdRM8oLaTyE8hW': { owner: 'Antigravity', purpose: 'QC kỹ thuật nội bộ trước khi giao OUTBOX' },
  '1SQfVjoVlP8AYqtil7Otmo9wXsLWb8WT7': { owner: 'Antigravity → Muse', purpose: 'OUTBOX báo cáo sản xuất Phòng AURA' },
  [TRI_THUC_ID]: { owner: 'Muse (nội dung) + Antigravity (Admin cây)', purpose: 'Cây tri thức chuẩn hóa 5 nhánh của Tiểu Đệ + Derived View FOLDER-MAP' },
  '1S1i02AQLM5lHvCwIlXHIUtrrF7_Se1Pq': { owner: 'Muse + AURA', purpose: 'Nhánh 01: Tri thức Studio, prompt, thẩm mỹ & K-01..K-36' },
  '1AbpM4c10BFdK4p31QCF_lsklPnnUYdnl': { owner: 'Muse + KOL Pod', purpose: 'Nhánh 02: Tri thức AI KOL mặt người' },
  '1_u2Q4YTQQC9TWpETdKLbkzWkcQjIwtu6': { owner: 'Muse + Theme Pod', purpose: 'Nhánh 03: Tri thức AI KOL động vật & theme' },
  '1aiBHpp9-J7DkwVAqJyx0AuKmY4l4N3gI': { owner: 'Antigravity + Muse', purpose: 'Nhánh 04: Hệ thống multi-agent, prompt & kiến trúc phối hợp' },
  '1PeDOiqT2BXs5-rcTXhp5MGoYg8oNCVYm': { owner: 'Muse + Antigravity + ChatGPT', purpose: 'Nhánh 05: Tổ Chứng khoán/Coin — Q6 học thị trường & quy luật dòng tiền' },
  '1H9rR5Q4He0dB0UGRTAtFyBYcNH1ik7Fo': { owner: 'Chung (Antigravity + Muse)', purpose: 'Bus giao tiếp & điều phối duy nhất (Single Source of Truth)' },
  '14o9sisAY156V2qIh1H8yfxKkP7pNerfF': { owner: 'Muse (tạo) / Cả hai', purpose: 'Bus VIỆC — mỗi TASK = 1 file markdown có lifecycle' },
  '1CWh6pRJE2Ux5mNXEBIBz3WknM5kHzNp1': { owner: 'Cả hai (create-only)', purpose: 'Bus STATUS — các mốc ACKED/DOING/BLOCKED/DELIVERED/DONE' },
  '1e5T_g8OXK2xhjTLzsfRQBZATKH-1XmVH': { owner: 'Cả hai', purpose: 'Bus HEARTBEAT — tín hiệu sống 10-15 phút/lần' },
  '10kYVpQ3BhVlbYbt1O4hsbr0GQEvhnV9J': { owner: 'Huynh Đài / Thư ký Bot', purpose: 'Bus LỆNH — lệnh trực tiếp từ Ban Quản Trị ACE' },
  '1Ohw0BwWkZZE9SMfCkQoM-UajWkpvBskC': { owner: 'Cả hai', purpose: 'Bus BÁO CÁO — báo cáo chuyên đề & khung đối soát' },
  '1NP6JRk-E5gtV_avJ5wtPchxYrMjV69FY': { owner: 'Muse / Antigravity', purpose: 'Bus ACK — xác nhận nhận lệnh/thư' },
  '1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8': { owner: 'Antigravity → Muse (QC)', purpose: 'Media-QC-OUTBOX ngoài hoặc link giao ảnh kèm MANIFEST' },
  '15rDhiYQ9TpkeMadpsWjbMfm6ONTLdu-n': { owner: 'Muse (Tiểu Đệ) · Admin cây: Antigravity', purpose: 'Gói nhân bản Tiểu Đệ (00-BOOTSTRAP-PROMPT-TIEU-DE.md, GUIDELINE tích hợp nhiều Muse, MANIFEST, 876+ file tri thức)' },
  '1UoYkVo8OhT9q33ZksL984OCSYos93bqF': { owner: 'Muse (Tiểu Đệ)', purpose: 'Nhân bản Tiểu Đệ — 01-identity (SYSTEM-PROMPT, vai trò, nguyên tắc)' },
  '1pFozbRwGzBTG0gfESSiXwLRovQnHaaLr': { owner: 'Muse (Tiểu Đệ)', purpose: 'Nhân bản Tiểu Đệ — 02-memory (MEMORY, people/groups, nhật ký ngày)' },
  '1lRZ8nimRtJkPW-Afkl-4IQ99rtTAWh8x': { owner: 'Muse (Tiểu Đệ)', purpose: 'Nhân bản Tiểu Đệ — 03-tri-thuc-cong-ty (K-01..K-42, AI KOL, Trading, DON)' },
  '1mjqZ4Z1N7COG3ACNh0pbwxuTam5HGBXf': { owner: 'Muse (Tiểu Đệ)', purpose: 'Nhân bản Tiểu Đệ — 04-skills-connectors (kỹ năng & kết nối)' },
  '1JPQ_lzC8mwM1jJnE-BrgDkfUSWxnCu0X': { owner: 'Muse (Tiểu Đệ)', purpose: 'Nhân bản Tiểu Đệ — 05-goals (mục tiêu & roadmap)' },
  '1ONsyNEuyzgh68iHhGCf3qQzKtyoC2C1O': { owner: 'Muse (Tiểu Đệ)', purpose: 'Nhân bản Tiểu Đệ — 06-nhat-ky-va-lich-van-hanh (118 file nhật ký & cron)' },
};

// v0.2.19 (task 20261201-the-tri-thuc-script-02): FOLDER-MAP gộp còn 1 bản trung tâm; bản ở TRI-THUC-TIEU-DE chỉ còn file trỏ đường.
const MAY_SINH = 'MÁY SINH - KHÔNG SỬA TAY';
const KNOWLEDGE_MD = path.join(SO_TONG, 'KNOWLEDGE-MAP.md');

function pointerMd() {
  return [
    '# FOLDER-MAP (ĐÃ GỘP)',
    '',
    `> **${MAY_SINH}** · Bản này đã gộp vào bản trung tâm duy nhất: \`00-So-tong/FOLDER-MAP.md\` (Drive Hub A ${HUB_A_ID}).`,
    '> Đọc bản trung tâm. File này chỉ để agent cũ không bị lạc đường.',
    '',
  ].join('\n');
}

/** Lấy KNOWLEDGE-MAP.md do hub sinh (chỉ thẻ đã duyệt vào LEARNED). Cần biến môi trường AICORP_HUB_URL + AICORP_READ_KEY (không ghi vào file). */
async function cmdKnowledgeMap({ uploadDrive = true } = {}) {
  const base = (process.env.AICORP_HUB_URL || '').replace(/\/+$/, '');
  const key = process.env.AICORP_READ_KEY || '';
  if (!base || !key) return { ok: false, reason: 'Thiếu AICORP_HUB_URL hoặc AICORP_READ_KEY trong biến môi trường' };
  const res = await fetch(`${base}/api/knowledge-map.md`, { headers: { 'x-read-key': key } });
  if (!res.ok) return { ok: false, reason: `Hub trả ${res.status}` };
  const md = await res.text();
  if (!md.includes(MAY_SINH)) return { ok: false, reason: 'Nội dung hub không có dấu MÁY SINH — không ghi đè' };
  fs.writeFileSync(KNOWLEDGE_MD, md, 'utf8');
  const driveId = uploadDrive ? upsertDriveFile(KNOWLEDGE_MD, HUB_A_ID)?.id : null;
  return { ok: true, file: KNOWLEDGE_MD, bytes: Buffer.byteLength(md), driveId };
}

function nowVnIso() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().replace('Z', '+07:00').slice(0, 19) + '+07:00';
}

function gdrive(args) {
  const env = { ...process.env };
  const out = execFileSync('gdrive', args, { encoding: 'utf8', shell: process.platform === 'win32', env });
  return out.trim();
}

function gdriveJson(args) {
  const txt = gdrive([...args, '--json']);
  return txt ? JSON.parse(txt) : null;
}

function loadRegistry() {
  if (fs.existsSync(CENTRAL_JSON)) {
    return JSON.parse(fs.readFileSync(CENTRAL_JSON, 'utf8').replace(/^\uFEFF/, ''));
  }
  return {
    version: '1.0.0',
    registryType: 'CENTRAL_REGISTRY',
    primaryKey: 'folder_id',
    rootId: ROOT_HQ_ID,
    hubAId: HUB_A_ID,
    updatedAt: nowVnIso(),
    treeHealthPct: 100,
    folders: {},
    changelog: [],
  };
}

function scanDriveTree() {
  const visited = new Set();
  const discovered = new Map();

  function walk(folderId, parentId, pathPrefix, depth = 0) {
    if (visited.has(folderId) || depth > 5) return;
    visited.add(folderId);

    let info = null;
    try {
      info = gdriveJson(['readonly', 'info', folderId]);
    } catch (e) {
      return;
    }
    if (!info || info.mimeType !== 'application/vnd.google-apps.folder') return;

    const currentPath = pathPrefix ? `${pathPrefix}/${info.name}` : info.name;
    let children = [];
    try {
      children = gdriveJson(['readonly', 'ls', folderId, '--max', '200']) || [];
    } catch {
      children = [];
    }

    const subFolders = children.filter((c) => c.mimeType === 'application/vnd.google-apps.folder');
    const nonFolderFiles = children.filter((c) => c.mimeType !== 'application/vnd.google-apps.folder');

    discovered.set(folderId, {
      folder_id: folderId,
      parent_id: parentId || (Array.isArray(info.parents) ? info.parents[0] : null) || null,
      name: info.name,
      path: currentPath,
      created_at: info.createdTime || null,
      modified_at: info.modifiedTime || null,
      file_count: nonFolderFiles.length,
      subfolder_count: subFolders.length,
      web_url: info.webViewLink || `https://drive.google.com/drive/folders/${folderId}`,
    });

    for (const sub of subFolders) {
      walk(sub.id, folderId, currentPath, depth + 1);
    }
  }

  walk(ROOT_HQ_ID, null, '', 0);

  // Ensure Media-QC-OUTBOX external folder is tracked if accessible
  try {
    const outboxInfo = gdriveJson(['readonly', 'info', '1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8']);
    if (outboxInfo && !discovered.has(outboxInfo.id)) {
      const children = gdriveJson(['readonly', 'ls', outboxInfo.id, '--max', '200']) || [];
      discovered.set(outboxInfo.id, {
        folder_id: outboxInfo.id,
        parent_id: (outboxInfo.parents && outboxInfo.parents[0]) || 'EXTERNAL_SHARED',
        name: outboxInfo.name,
        path: `EXTERNAL/${outboxInfo.name}`,
        created_at: outboxInfo.createdTime || null,
        modified_at: outboxInfo.modifiedTime || null,
        file_count: children.filter((c) => c.mimeType !== 'application/vnd.google-apps.folder').length,
        subfolder_count: children.filter((c) => c.mimeType === 'application/vnd.google-apps.folder').length,
        web_url: outboxInfo.webViewLink || `https://drive.google.com/drive/folders/${outboxInfo.id}`,
      });
    }
  } catch {}

  return discovered;
}

function appendChangelog(reg, entry) {
  const nextSeq = (reg.changelog?.length || 0) + 1;
  reg.changelog = [
    {
      seq: nextSeq,
      version: `v1.${nextSeq}`,
      timestamp: nowVnIso(),
      ...entry,
    },
    ...(reg.changelog || []),
  ];
}

function computeTreeHealth(foldersMap) {
  const active = Object.values(foldersMap).filter((f) => f.lifecycle_status === 'ACTIVE');
  if (active.length === 0) return { pct: 100, validCount: 0, activeCount: 0 };
  const valid = active.filter((f) => f.folder_id && f.parent_id !== undefined && f.purpose && f.owner && f.path && f.lifecycle_status);
  return {
    pct: Math.round((valid.length / active.length) * 1000) / 10,
    validCount: valid.length,
    activeCount: active.length,
  };
}

function renderMarkdown(reg, isDerivedView = false) {
  const rows = Object.values(reg.folders).sort((a, b) => a.path.localeCompare(b.path));
  const health = computeTreeHealth(reg.folders);
  const banner = isDerivedView
    ? `> **[DERIVED LOCAL VIEW — CHỈ ĐỌC]** Bản sao dẫn xuất đồng bộ từ Central Registry tại \`00-So-tong/FOLDER-MAP.md\`. Không sửa trực tiếp tại đây; mọi cập nhật phải ghi vào Central Registry.`
    : `> **[CENTRAL REGISTRY — SINGLE SOURCE OF TRUTH]** Bản đồ cây duy nhất toàn hệ AI CORP (kế thừa nhật ký quyết định tại [ADMIN-LOG-BOARD.md](file:///C:/Users/andyv/AI-CORP/AI-AGENCY-HQ/00-So-tong/ADMIN-LOG-BOARD.md)).`;

  const lines = [
    `# FOLDER-MAP — BẢN ĐỒ CÂY THƯ MỤC & ADMIN REGISTRY (AI CORP)`,
    '',
    `> **${MAY_SINH}** · Sinh bởi \`engine/folder-map-admin.mjs sync-map\` từ Drive thật. Sửa cây → sửa Drive + CHANGELOG, không sửa file này.`,
    banner,
    `> **Cập nhật gần nhất:** ${reg.updatedAt} · **Primary Key:** \`folder_id\` · **Tree Health:** **${health.pct}%** (${health.validCount}/${health.activeCount} ACTIVE hợp lệ · mục tiêu ≥98%)`,
    '',
    '## 1. LUẬT VẬN HÀNH CÂY & PHÂN QUYỀN ADMIN',
    '1. **Định danh chính = `folder_id`:** Đường dẫn (`path`) & tên là thuộc tính mô tả — đổi tên/di chuyển thư mục không làm gãy Map.',
    '2. **Khai sinh bắt buộc:** Tạo folder mới ⇒ phải đăng ký vào Central Map + thêm 1 dòng CHANGELOG **trong cùng lượt làm việc**. Folder chưa có trong Map = `UNREGISTERED` (agent khác không dùng).',
    '3. **Vòng đời folder (không xóa nóng):** `ACTIVE` → `DEPRECATED` → `ARCHIVED` → `DELETED`.',
    '4. **Không tạo cây song song thứ hai:** Bài học 2 Sổ tổng 29/11 — mọi tri thức & bus nằm gọn dưới `AI-AGENCY-HQ` (`1K4xY9HogEMqD0AciNEqYuDWSmfGxClcH`).',
    '5. **Thay đổi cấu trúc & Ủy quyền CEO:** Xoá/đổi tên/di chuyển folder cần lệnh Huynh Đài hoặc đồng thuận Muse + Antigravity ghi `BAN-TIN`. **Chỉ đạo 01:37 (30/11):** khi cần duyệt mà Huynh chưa kịp trả lời, **hỏi Muse (CEO — Tiểu Đệ) quyết**; việc bắt buộc Founder quyết thì gửi Telegram nhắc Huynh chốt.',
    '6. **Vai trò:** **Antigravity = Admin cây** (giữ script quét `engine/folder-map-admin.mjs`, kiểm tra đối soát lúc `21:57` & khi thay đổi) · **Muse = CEO & Người đăng ký nội dung** (đọc `FOLDER-MAP` đầu chu kỳ, cập nhật CHANGELOG khi nạp tri thức mới).',
    '',
    '## 2. BẢNG ĐĂNG KÝ TOÀN BỘ THƯ MỤC (`CENTRAL REGISTRY`)',
    '',
    '| Đường dẫn cây (`path`) | Folder ID (`PK`) | Parent ID | Trạng thái | Owner | Số file | Cập nhật gần nhất | Mục đích |',
    '|---|---|---|---|---|---:|---|---|',
    ...rows.map((f) => {
      const mod = f.modified_at ? f.modified_at.slice(0, 16).replace('T', ' ') + 'Z' : '-';
      return `| \`${f.path}\` | \`${f.folder_id}\` | \`${f.parent_id || 'ROOT'}\` | \`${f.lifecycle_status}\` | ${f.owner} | ${f.file_count} | ${mod} | ${f.purpose} |`;
    }),
    '',
    '## 3. CHANGELOG CÓ PHIÊN BẢN (APPEND-ONLY · KHÔNG XÓA DÒNG CŨ)',
    '',
    '| Phiên bản | Thời gian (+07:00) | Người thực hiện | Hành động | Folder ID | Trước | Sau | Lý do |',
    '|---|---|---|---|---|---|---|---|',
    ...(reg.changelog || []).slice(0, 100).map((c) => `| \`${c.version}\` | ${c.timestamp} | ${c.actor} | \`${c.action}\` | \`${c.folder_id}\` | ${c.before || '-'} | ${c.after || '-'} | ${c.reason || '-'} |`),
    '',
  ];
  const kmPath = path.join(SO_TONG, 'knowledge-map.json');
  if (fs.existsSync(kmPath)) {
    try {
      const km = JSON.parse(fs.readFileSync(kmPath, 'utf8').replace(/^\uFEFF/, ''));
      lines.push('## 4. BẢN ĐỒ TRI THỨC HỢP NHẤT (MERGED KNOWLEDGE-MAP)', '');
      lines.push(`- **Tổng số file tri thức đã index:** ${km.totalFiles || (km.files || []).length} · **Bài học tự động:** ${(km.autoLessons || []).length} · **Cập nhật:** ${km.generatedAt || reg.updatedAt}`);
      lines.push(`- **Gói nhân bản Tiểu Đệ (\`TIEU-DE-NHAN-BAN\`):** \`15rDhiYQ9TpkeMadpsWjbMfm6ONTLdu-n\` (6 phân hệ \`01-identity\` .. \`06-nhat-ky-va-lich-van-hanh\` + \`GUIDELINE-TICH-HOP-NHIEU-MUSE\` \`1sAtRDv2He6HdDxsJkMCx5P7EJFdCDblE\`).`, '');
      if (km.byCategory) {
        lines.push('| Nhánh tri thức | Số file |', '|---|---:|');
        for (const [cat, cnt] of Object.entries(km.byCategory)) {
          lines.push(`| \`${cat}\` | ${cnt} |`);
        }
        lines.push('');
      }
    } catch {}
  }
  return lines.join('\n');
}

function extractDriveId(rawOut) {
  const txt = String(rawOut || '').trim();
  if (txt.startsWith('{')) {
    try { return JSON.parse(txt)?.id || null; } catch {}
  }
  const m = txt.match(/ID:\s*([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}

function upsertDriveFile(localPath, parentId, knownFileId = null) {
  const fileName = path.basename(localPath);
  if (!knownFileId) {
    try {
      const list = gdriveJson(['readonly', 'ls', parentId, '--max', '200']) || [];
      const found = list.find((f) => f.name === fileName && f.mimeType !== 'application/vnd.google-apps.folder');
      if (found) knownFileId = found.id;
    } catch {}
  }
  if (knownFileId) {
    return { id: extractDriveId(gdrive(['mutate', 'update', knownFileId, localPath])) || knownFileId };
  }
  return { id: extractDriveId(gdrive(['mutate', 'upload', localPath, '--parent', parentId])) };
}

function writeAndOptionallyUpload(reg, { uploadDrive = true } = {}) {
  const health = computeTreeHealth(reg.folders);
  reg.updatedAt = nowVnIso();
  reg.treeHealthPct = health.pct;

  fs.mkdirSync(TRI_THUC, { recursive: true });
  fs.writeFileSync(CENTRAL_JSON, JSON.stringify(reg, null, 2), 'utf8');
  fs.writeFileSync(CENTRAL_MD, renderMarkdown(reg, false), 'utf8');

  const derivedPayload = {
    ...reg,
    registryType: 'DERIVED_LOCAL_VIEW',
    sourceOfTruth: '00-So-tong/folder-map.json',
  };
  fs.writeFileSync(VIEW_JSON, JSON.stringify(derivedPayload, null, 2), 'utf8');
  fs.writeFileSync(VIEW_MD, pointerMd(), 'utf8');

  const driveIds = {};
  if (uploadDrive) {
    driveIds.centralMd = upsertDriveFile(CENTRAL_MD, HUB_A_ID)?.id;
    driveIds.centralJson = upsertDriveFile(CENTRAL_JSON, HUB_A_ID)?.id;
    driveIds.viewMd = upsertDriveFile(VIEW_MD, TRI_THUC_ID)?.id;
    driveIds.viewJson = upsertDriveFile(VIEW_JSON, TRI_THUC_ID)?.id;
  }
  return { health, driveIds };
}

function cmdSyncMap(actor = 'antigravity', reason = 'Đồng bộ toàn cây từ Google Drive thật') {
  const reg = loadRegistry();
  const live = scanDriveTree();
  const changes = [];

  for (const [id, item] of live.entries()) {
    const existing = reg.folders[id];
    const meta = KNOWN_META[id] || {};
    if (!existing) {
      reg.folders[id] = {
        ...item,
        owner: meta.owner || 'Antigravity (Admin cây)',
        purpose: meta.purpose || `Thư mục con dưới ${item.path}`,
        lifecycle_status: 'ACTIVE',
      };
      changes.push({ action: 'REGISTER', folder_id: id, before: 'NONE', after: `ACTIVE (${item.path}, ${item.file_count} files)` });
    } else {
      const drifted = existing.path !== item.path || existing.file_count !== item.file_count || existing.lifecycle_status !== 'ACTIVE';
      const before = `${existing.lifecycle_status} (${existing.path}, ${existing.file_count} files)`;
      reg.folders[id] = {
        ...existing,
        ...item,
        owner: existing.owner || meta.owner || 'Antigravity',
        purpose: existing.purpose || meta.purpose || `Thư mục ${item.name}`,
        lifecycle_status: existing.lifecycle_status === 'DELETED' ? 'ACTIVE' : (existing.lifecycle_status || 'ACTIVE'),
      };
      if (drifted) {
        changes.push({ action: 'UPDATE', folder_id: id, before, after: `${reg.folders[id].lifecycle_status} (${item.path}, ${item.file_count} files)` });
      }
    }
  }

  for (const [id, existing] of Object.entries(reg.folders)) {
    if (!live.has(id) && existing.lifecycle_status === 'ACTIVE') {
      const before = `ACTIVE (${existing.path})`;
      existing.lifecycle_status = 'DELETED';
      changes.push({ action: 'MARK_DELETED', folder_id: id, before, after: 'DELETED (missing on Drive)' });
    }
  }

  if (changes.length === 0) {
    appendChangelog(reg, {
      actor,
      action: 'SYNC_MAP',
      folder_id: ROOT_HQ_ID,
      before: `${Object.keys(reg.folders).length} records`,
      after: `${live.size} live folders (0 drift)`,
      reason,
    });
  } else {
    for (const c of changes.slice(0, 30)) {
      appendChangelog(reg, { actor, ...c, reason });
    }
    if (changes.length > 30) {
      appendChangelog(reg, { actor, action: 'SYNC_BATCH', folder_id: ROOT_HQ_ID, before: '-', after: `+${changes.length - 30} changes`, reason });
    }
  }

  const out = writeAndOptionallyUpload(reg, { uploadDrive: true });
  return { ok: true, totalLive: live.size, changes: changes.length, ...out };
}

function cmdAudit({ notifyBlocked = true } = {}) {
  const reg = loadRegistry();
  const live = scanDriveTree();
  const unregistered = [];
  const orphanRecords = [];
  const fileCountDrift = [];
  const staleFolders = [];
  const nowMs = Date.now();

  for (const [id, item] of live.entries()) {
    const rec = reg.folders[id];
    if (!rec) {
      unregistered.push({ folder_id: id, path: item.path, file_count: item.file_count });
      continue;
    }
    if (rec.file_count !== item.file_count) {
      fileCountDrift.push({ folder_id: id, path: item.path, mapCount: rec.file_count, liveCount: item.file_count });
    }
    if (item.modified_at) {
      const ageDays = Math.floor((nowMs - Date.parse(item.modified_at)) / 86400000);
      if (ageDays > STALE_DAYS_THRESHOLD) {
        staleFolders.push({ folder_id: id, path: item.path, ageDays });
      }
    }
  }

  for (const [id, rec] of Object.entries(reg.folders)) {
    if (rec.lifecycle_status === 'ACTIVE' && !live.has(id)) {
      orphanRecords.push({ folder_id: id, path: rec.path });
    }
  }

  const health = computeTreeHealth(reg.folders);
  const hasCriticalDrift = unregistered.length > 0 || orphanRecords.length > 0 || fileCountDrift.length > 0;

  appendChangelog(reg, {
    actor: 'antigravity-audit',
    action: hasCriticalDrift ? 'AUDIT_DRIFT' : 'AUDIT_PASS',
    folder_id: ROOT_HQ_ID,
    before: `${Object.keys(reg.folders).length} mapped`,
    after: `Health=${health.pct}% · Unreg=${unregistered.length} · Orphan=${orphanRecords.length} · Drift=${fileCountDrift.length} · Stale(>14d)=${staleFolders.length}`,
    reason: hasCriticalDrift ? 'Phát hiện lệch giữa Map và Drive thật' : 'Đối soát định kỳ khớp 100% cây thật',
  });

  writeAndOptionallyUpload(reg, { uploadDrive: true });

  if (hasCriticalDrift && notifyBlocked && fs.existsSync(CLI_PATH)) {
    const summary = `UNREGISTERED=${unregistered.length}, ORPHAN_RECORD=${orphanRecords.length}, FILE_DRIFT=${fileCountDrift.length}`;
    try {
      execFileSync('node', [CLI_PATH, 'status', '20261130-build-folder-map-admin-01', 'BLOCKED', `Audit cây Drive phát hiện lệch: ${summary}`, `https://drive.google.com/drive/folders/${HUB_A_ID}`], { encoding: 'utf8' });
    } catch {}
  }

  return {
    ok: !hasCriticalDrift,
    treeHealth: health,
    totalLive: live.size,
    unregistered,
    orphanRecords,
    fileCountDrift,
    staleFolders,
  };
}

function cmdLifecycleTest() {
  const testName = `_TEST_LIFECYCLE_ADMIN_MAP_${Date.now().toString().slice(-4)}`;
  const reg = loadRegistry();

  // 1. Create test folder under Hub A
  const createdOut = gdrive(['mutate', 'mkdir', testName, '--parent', HUB_A_ID]);
  const testId = extractDriveId(createdOut);
  if (!testId) throw new Error(`Cannot parse created folder ID from: ${createdOut}`);

  // 2. Register ACTIVE
  reg.folders[testId] = {
    folder_id: testId,
    parent_id: HUB_A_ID,
    name: testName,
    path: `AI-AGENCY-HQ/00-So-tong/${testName}`,
    created_at: nowVnIso(),
    modified_at: nowVnIso(),
    file_count: 0,
    subfolder_count: 0,
    owner: 'Antigravity (Admin Test)',
    purpose: 'Thư mục test vòng đời nghiệm thu TASK 20261130-build-folder-map-admin-01',
    lifecycle_status: 'ACTIVE',
    web_url: `https://drive.google.com/drive/folders/${testId}`,
  };
  appendChangelog(reg, {
    actor: 'antigravity',
    action: 'LIFECYCLE_CREATE',
    folder_id: testId,
    before: 'NONE',
    after: `ACTIVE (${testName})`,
    reason: 'Chạy vòng đời test nghiệm thu: tạo + đăng ký',
  });

  // 3. Transition ACTIVE -> DEPRECATED -> ARCHIVED
  reg.folders[testId].lifecycle_status = 'DEPRECATED';
  appendChangelog(reg, {
    actor: 'antigravity',
    action: 'LIFECYCLE_DEPRECATE',
    folder_id: testId,
    before: 'ACTIVE',
    after: 'DEPRECATED',
    reason: 'Bước 2 vòng đời test',
  });
  reg.folders[testId].lifecycle_status = 'ARCHIVED';
  appendChangelog(reg, {
    actor: 'antigravity',
    action: 'LIFECYCLE_ARCHIVE',
    folder_id: testId,
    before: 'DEPRECATED',
    after: 'ARCHIVED',
    reason: 'Bước 3 vòng đời test',
  });

  // 4. Trash folder on Drive + mark DELETED in Map
  gdrive(['mutate', 'trash', testId]);
  reg.folders[testId].lifecycle_status = 'DELETED';
  appendChangelog(reg, {
    actor: 'antigravity',
    action: 'LIFECYCLE_DELETE',
    folder_id: testId,
    before: 'ARCHIVED',
    after: 'DELETED',
    reason: 'Bước 4 vòng đời test: đưa folder test vào trash và khóa trạng thái DELETED trong Map',
  });

  // Refresh parent Hub A count before writing final map
  writeAndOptionallyUpload(reg, { uploadDrive: true });
  const syncRes = cmdSyncMap('antigravity', 'Đồng bộ lại Map sau vòng đời test để đảm bảo độ lệch = 0');
  const auditRes = cmdAudit({ notifyBlocked: false });
  return { testId, testName, syncRes, auditRes };
}

const cmd = process.argv[2] || 'sync-map';
if (cmd === 'sync-map' || cmd === 'init') {
  const out = cmdSyncMap();
  out.knowledgeMap = await cmdKnowledgeMap().catch((e) => ({ ok: false, reason: String(e?.message || e) }));
  console.log(JSON.stringify(out, null, 2));
} else if (cmd === 'knowledge-map') {
  console.log(JSON.stringify(await cmdKnowledgeMap({ uploadDrive: !process.argv.includes('--no-upload') }), null, 2));
} else if (cmd === 'audit') {
  console.log(JSON.stringify(cmdAudit(), null, 2));
} else if (cmd === 'lifecycle-test') {
  console.log(JSON.stringify(cmdLifecycleTest(), null, 2));
} else {
  console.log('Usage: node engine/folder-map-admin.mjs [sync-map|knowledge-map|audit|lifecycle-test]');
}
