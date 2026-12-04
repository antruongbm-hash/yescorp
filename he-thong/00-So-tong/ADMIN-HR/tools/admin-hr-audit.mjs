#!/usr/bin/env node
// admin-hr-audit.mjs — Đối soát của Quản Gia (Tổng quản Admin & HR), AI CORP.
// CHỈ ĐỌC cây thư mục. Thứ duy nhất được ghi là file báo cáo (khi có --write).
//
// Cách chạy (Node >= 18):
//   node admin-hr-audit.mjs                       # in báo cáo ra màn hình
//   node admin-hr-audit.mjs --write               # ghi ADMIN-HR/BAO-CAO-DOI-SOAT-<ngày>.md
//   node admin-hr-audit.mjs --root "D:\path\AI-AGENCY-HQ" --json
// Mặc định root = ~/AI-CORP/AI-AGENCY-HQ (giống AI-CORP-Board/build-board.mjs).

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const args = process.argv.slice(2);
const argVal = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = path.resolve(argVal('--root') || path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ'));
const SO_TONG = path.join(ROOT, '00-So-tong');
const ADMIN_HR = path.join(SO_TONG, 'ADMIN-HR');
const WRITE = args.includes('--write');
const AS_JSON = args.includes('--json');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const exists = (p) => fs.existsSync(p);
const ls = (p) => (exists(p) ? fs.readdirSync(p, { withFileTypes: true }) : []);

// "Bé Đẹp (Thư Ký Oh Yes)" -> "be-dep-thu-ky-oh-yes" (cùng quy ước tên file NHAN-SU của engine)
const slug = (s) => String(s)
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const stripParen = (s) => String(s).replace(/\s*\(.*?\)\s*/g, ' ').trim();

if (!exists(path.join(SO_TONG, 'aicorp-config.json'))) {
  console.error(`Không tìm thấy ${path.join(SO_TONG, 'aicorp-config.json')}. Dùng --root <đường dẫn AI-AGENCY-HQ>.`);
  process.exit(2);
}

const config = readJson(path.join(SO_TONG, 'aicorp-config.json'));
const depts = config.depts || [];
const findings = []; // {level: 'LECH'|'CANH-BAO'|'GOI-Y', area, msg}
const add = (level, area, msg) => findings.push({ level, area, msg });

// 1) Phòng: config <-> thư mục Phong-*
const phongDirs = ls(ROOT).filter((d) => d.isDirectory() && d.name.startsWith('Phong-')).map((d) => d.name);
const cfgFolders = new Set(depts.map((d) => d.folder));
for (const d of depts) if (!phongDirs.includes(d.folder)) add('LECH', 'Phòng', `Phòng "${d.name}" có trong config nhưng thiếu thư mục ${d.folder}/`);
for (const f of phongDirs) if (!cfgFolders.has(f)) if (exists(path.join(ROOT, f, '_DEPRECATED.md'))) add('GOI-Y', 'Phòng', `${f}/ đã gắn DEPRECATED — chờ lưu trữ vào _LUU-TRU/ khi hết hạn`); else add('LECH', 'Phòng', `Thư mục ${f}/ không có trong config (phòng mồ côi) — đề xuất DEPRECATED hoặc đưa lại vào config`);

// 2) Nhân sự: config staff <-> NHAN-SU/*.md
let staffCount = 0;
const roster = [];
for (const d of depts) {
  const dir = path.join(ROOT, d.folder, 'NHAN-SU');
  const files = new Set(ls(dir).filter((x) => x.isFile() && x.name.endsWith('.md')).map((x) => x.name));
  const expected = new Set();
  for (const s of d.staff || []) {
    staffCount++;
    const file = `${slug(s.name)}.md`;
    expected.add(file);
    const alt = `${slug(stripParen(s.name))}.md`; // tên cũ trước khi config thêm "(...)"
    const found = files.has(file) ? file : (files.has(alt) ? alt : null);
    if (found) expected.add(found);
    roster.push({ id: s.id, name: s.name, dept: d.id, folder: d.folder, role: s.role || '', profile: found ? `${d.folder}/NHAN-SU/${found}` : null });
    if (!found) add('LECH', 'Hồ sơ', `${s.name} (${s.id}) @ ${d.folder}: thiếu hồ sơ NHAN-SU/${file}`);
    else if (found !== file) add('CANH-BAO', 'Hồ sơ', `${s.name} @ ${d.folder}: hồ sơ đang là ${found}, theo tên mới trong config sẽ là ${file} (engine có thể tạo bản thứ hai)`);
  }
  const qcName = d.qc && d.qc.name;
  if (qcName) {
    const qcFile = `${slug(qcName)}__qc.md`;
    const qcAlt = `${slug(stripParen(qcName))}__qc.md`;
    expected.add(qcFile); expected.add(qcAlt);
    if (!files.has(qcFile) && !files.has(qcAlt)) add('CANH-BAO', 'Hồ sơ', `QC "${qcName}" @ ${d.folder}: thiếu NHAN-SU/${qcFile} (config đã đổi QC nhưng hồ sơ chưa theo)`);
  }
  for (const f of files) if (!expected.has(f)) add('CANH-BAO', 'Hồ sơ', `${d.folder}/NHAN-SU/${f} không khớp ai trong config (người cũ / đổi tên?)`);
  if (!exists(path.join(ROOT, d.folder, 'TRI-THUC-PHONG.md'))) add('LECH', 'Phòng', `${d.folder}/TRI-THUC-PHONG.md bị thiếu`);
}

// 3) Sổ đăng ký agent (tài khoản thực thi) <-> config
const regPath = path.join(ADMIN_HR, 'agent-registry.json');
let registry = null;
if (!exists(regPath)) add('LECH', 'Sổ đăng ký', 'Chưa có ADMIN-HR/agent-registry.json');
else {
  registry = readJson(regPath);
  const staffIds = new Set(roster.map((r) => r.id));
  for (const a of registry.agents || []) {
    for (const seat of a.seats || []) if (!staffIds.has(seat)) add('CANH-BAO', 'Sổ đăng ký', `Agent "${a.label}" ngồi ghế "${seat}" nhưng ghế này không có trong config`);
    if (/token|password|cookie|secret|apikey/i.test(JSON.stringify(a.notes || ''))) add('LECH', 'An toàn', `Agent "${a.label}": ghi chú có dấu hiệu chứa bí mật — xoá ngay`);
  }
  const seated = new Set((registry.agents || []).filter((a) => a.status === 'ACTIVE').flatMap((a) => a.seats || []));
  for (const key of ['claude', 'tieude', 'antigravity']) if (!seated.has(key)) add('CANH-BAO', 'Sổ đăng ký', `Ghế lãnh đạo "${key}" chưa có tài khoản ACTIVE nào ngồi`);
}

// 4) Phiếu ghi danh đang chờ
const inbox = path.join(ADMIN_HR, 'INBOX-GHI-DANH');
const pending = ls(inbox).filter((x) => x.isFile() && x.name.endsWith('.md')).map((x) => x.name);
for (const p of pending) add('GOI-Y', 'Ghi danh', `Phiếu chờ xử lý: INBOX-GHI-DANH/${p}`);

// 5) Vệ sinh Sổ tổng
const rootFiles = ls(SO_TONG).filter((x) => x.isFile()).map((x) => x.name);
if (rootFiles.length > 20) add('GOI-Y', 'Sổ tổng', `Gốc 00-So-tong có ${rootFiles.length} file (mục tiêu ≤ 20) — xem KE-HOACH-TAI-CAU-TRUC`);
for (const f of rootFiles) {
  if (/-\d{12,}\.json$/.test(f)) add('CANH-BAO', 'Sổ tổng', `File snapshot đóng dấu thời gian ở gốc: ${f} — đề xuất chuyển BACKUP/`);
}
for (const x of ls(ROOT)) if (x.isFile() && /\.tmp-/.test(x.name)) add('CANH-BAO', 'Rác', `File tạm còn sót: ${x.name}`);
if (exists(path.join(SO_TONG, 'FOLDER-MAP.md')) && exists(path.join(SO_TONG, 'TRI-THUC-TIEU-DE', 'FOLDER-MAP.md'))) {
  const a = fs.readFileSync(path.join(SO_TONG, 'FOLDER-MAP.md'), 'utf8');
  const b = fs.readFileSync(path.join(SO_TONG, 'TRI-THUC-TIEU-DE', 'FOLDER-MAP.md'), 'utf8');
  if (a !== b) add('CANH-BAO', 'Bản đồ', 'Hai bản FOLDER-MAP.md (gốc Sổ tổng & TRI-THUC-TIEU-DE) đang khác nhau');
}

// Báo cáo
const now = new Date();
const ict = new Date(now.getTime() + 7 * 3600e3).toISOString().replace('T', ' ').slice(0, 16);
const count = (lv) => findings.filter((f) => f.level === lv).length;
const result = {
  generatedAtICT: ict, root: ROOT,
  summary: { depts: depts.length, phongDirs: phongDirs.length, staff: staffCount, agents: registry ? (registry.agents || []).length : 0, pendingSignups: pending.length, lech: count('LECH'), canhBao: count('CANH-BAO'), goiY: count('GOI-Y') },
  findings, roster,
};

if (AS_JSON) { console.log(JSON.stringify(result, null, 2)); process.exit(0); }

const s = result.summary;
const lines = [
  `# BÁO CÁO ĐỐI SOÁT ADMIN & HR — ${ict} (ICT)`,
  `> Tạo bởi \`ADMIN-HR/tools/admin-hr-audit.mjs\` (chỉ đọc). Root: \`${ROOT}\``,
  '',
  `**Tổng quan:** ${s.depts} phòng trong config · ${s.phongDirs} thư mục Phong-* · ${s.staff} nhân sự · ${s.agents} tài khoản agent trong sổ · ${s.pendingSignups} phiếu ghi danh chờ`,
  `**Kết quả:** 🔴 ${s.lech} lệch · 🟡 ${s.canhBao} cảnh báo · 🔵 ${s.goiY} gợi ý${s.lech + s.canhBao === 0 ? ' — ✅ KHỚP 100%' : ''}`,
  '',
  '| Mức | Mảng | Chi tiết |', '|---|---|---|',
  ...findings.map((f) => `| ${{ LECH: '🔴 Lệch', 'CANH-BAO': '🟡 Cảnh báo', 'GOI-Y': '🔵 Gợi ý' }[f.level]} | ${f.area} | ${f.msg.replace(/\|/g, '\\|')} |`),
  '',
];
const out = lines.join('\n');
console.log(out);
if (WRITE) {
  const file = path.join(ADMIN_HR, `BAO-CAO-DOI-SOAT-${ict.slice(0, 10)}.md`);
  fs.writeFileSync(file, out, 'utf8');
  console.error(`Đã ghi ${file}`);
}
process.exit(count('LECH') > 0 ? 1 : 0);
