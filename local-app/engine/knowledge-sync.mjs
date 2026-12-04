#!/usr/bin/env node
/**
 * knowledge-sync.mjs — Smart Knowledge Mapping & Auto-Learning (.md)
 * Chức năng (0 tốn token AI):
 *   1. Quét toàn bộ file tri thức .md trong 00-So-tong, TRI-THUC-TIEU-DE, INBOX-viec-moi và engine/*.mjs
 *   2. Xuất bản đồ tri thức sống: 00-So-tong/KNOWLEDGE-MAP.md + 00-So-tong/knowledge-map.json
 *   3. Tự động quét lỗi mới từ bus/viec/status/*.BLOCKED-*.md, *.QC-REDO-*.md, *manifest-qc*.md
 *      và trích bài học chống lặp lỗi (Pain + Reflection) vào 00-So-tong/LESSONS-LEARNED-AUTO.md
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const HQ = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SO_TONG = path.join(HQ, '00-So-tong');
const STATUS_DIR = path.join(HQ, 'bus', 'viec', 'status');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');

const MAP_JSON = path.join(SO_TONG, 'knowledge-map.json');
const MAP_MD = path.join(SO_TONG, 'KNOWLEDGE-MAP.md');
const LESSONS_MD = path.join(SO_TONG, 'LESSONS-LEARNED-AUTO.md');

function walkMd(dir, maxDepth = 3, depth = 0) {
  if (!fs.existsSync(dir) || depth > maxDepth) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkMd(full, maxDepth, depth + 1));
    } else if (entry.isFile() && /\.(md|txt|mjs)$/i.test(entry.name)) {
      const st = fs.statSync(full);
      out.push({ full, name: entry.name, bytes: st.size, mtime: st.mtime.toISOString() });
    }
  }
  return out;
}

function classifyKnowledge(relPath, name) {
  const s = `${relPath}/${name}`.toLowerCase();
  if (/mod-phoi-hop|pipeline|thiet-ke-giao-tiep|quy-uoc|quy-tac|hub|viec|ban-tin|admin|co-cau/.test(s)) {
    return { domain: 'PLATFORM_GOVERNANCE', owner: 'Muse + Antigravity', purpose: 'Luật phối hợp, bus việc, phân vai & kỷ luật vận hành' };
  }
  if (/kol|character|snapgen|aura|caption|hook|content|social|tham-van|k-3[0-6]|qc|manifest|fanpage|ig-/.test(s)) {
    return { domain: 'BU1_MEDIA_100_PAGE', owner: 'Muse (Content/QC) + Antigravity (Factory)', purpose: 'Sản xuất ảnh/video, khóa mặt, công thức trang phục, hook & QC 3 lớp' };
  }
  if (/dong-vat|animal|k-33/.test(s)) {
    return { domain: 'BU1_POD_B1_ANIMALS', owner: 'Pod Động Vật', purpose: 'Ngách động vật nói đạo lý / giải trí (không cần khóa mặt người)' };
  }
  if (/fnb|doan-mon|k-0[6-9]|k-1[0-9]|k-2[0-9]/.test(s)) {
    return { domain: 'BU1_POD_C1_SERVICES', owner: 'Pod Dịch Vụ & F&B', purpose: 'Thơ lục bát, TVC ẩm thực, PR/CSKH khách hàng thật' };
  }
  if (/trading|coin|finance|audit-002|metrics|quality-gate/.test(s)) {
    return { domain: 'BU2_FINANCE_RISK', owner: 'ChatGPT (Quant Audit) + Antigravity', purpose: 'Quality Gate AUDIT-002, Paper NAV & tường lửa vốn' };
  }
  if (/app|game|multiagent|mcp|cli|board|thu-ky|bot/.test(s)) {
    return { domain: 'BU3_STUDIO_AND_AUTOMATION', owner: 'Antigravity (CTO)', purpose: 'App, Game, CLI tiết kiệm token, Bot Telegram & Cloudflare Hub' };
  }
  return { domain: 'BU4_TREND_AND_GENERAL', owner: 'Tổ Radar & Kho Chung', purpose: 'Nghiên cứu thị trường, tâm lý đám đông & tri thức nền' };
}

function extractLessonsFromStatuses() {
  if (!fs.existsSync(STATUS_DIR)) return [];
  const files = fs.readdirSync(STATUS_DIR).filter((f) => /BLOCKED|QC-REDO|manifest-qc/i.test(f)).sort();
  const lessons = [];
  for (const f of files) {
    const raw = fs.readFileSync(path.join(STATUS_DIR, f), 'utf8').replace(/^\uFEFF/, '');
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const summaryLine = lines.find((l) => /kẹt|trượt|CHƯA ĐẠT|note:|progress:/i.test(l)) || lines[1] || lines[0] || '';
    const fixLine = lines.find((l) => /cần:|tiếp theo|fix|từ nay/i.test(l)) || 'Đã khóa quy tắc vào script/SOP kiểm tra tự động trước bước tiếp theo.';
    lessons.push({
      id: f.replace(/\.md$/, ''),
      sourceFile: `bus/viec/status/${f}`,
      detectedAt: new Date(fs.statSync(path.join(STATUS_DIR, f)).mtimeMs).toISOString(),
      issue: summaryLine.replace(/^[-*#>\s]+/, '').slice(0, 220),
      actionRule: fixLine.replace(/^[-*#>\s]+/, '').slice(0, 220),
    });
  }
  return lessons;
}

export function syncKnowledgeMap() {
  const scanRoots = [
    { label: '00-So-tong', dir: SO_TONG, depth: 2 },
    { label: 'TRI-THUC-TIEU-DE', dir: path.join(SO_TONG, 'TRI-THUC-TIEU-DE'), depth: 2 },
    { label: 'INBOX-viec-moi', dir: path.join(HQ, 'Phong-AURA-Studio', 'INBOX-viec-moi'), depth: 1 },
    { label: 'engine-modules', dir: ENGINE_DIR, depth: 1 },
  ];

  const entries = [];
  for (const root of scanRoots) {
    const files = walkMd(root.dir, root.depth);
    for (const f of files) {
      if (f.name === 'knowledge-map.json' || f.name === 'KNOWLEDGE-MAP.md' || f.name === 'LESSONS-LEARNED-AUTO.md') continue;
      const rel = path.relative(HQ, f.full).replace(/\\/g, '/');
      const cls = classifyKnowledge(rel, f.name);
      entries.push({
        sourceGroup: root.label,
        name: f.name,
        relPath: rel.startsWith('..') ? `engine/${f.name}` : rel,
        bytes: f.bytes,
        updatedAt: f.mtime,
        ...cls,
      });
    }
  }

  const byDomain = {};
  for (const e of entries) {
    byDomain[e.domain] = (byDomain[e.domain] || 0) + 1;
  }

  const autoLessons = extractLessonsFromStatuses();
  const prevLessonsRaw = fs.existsSync(LESSONS_MD)
    ? fs.readFileSync(LESSONS_MD, 'utf8')
    : '# SỔ TAY BÀI HỌC TỰ ĐỘNG (PAIN + REFLECTION · TỰ CẬP NHẬT TỪ LỖI & KỸ NĂNG MỚI)\n\n> Cập nhật tự động bởi `engine/knowledge-sync.mjs` — mỗi lỗi `BLOCKED` / `QC-REDO` hoặc module mới đều được ghi vết và gắn quy tắc phòng ngừa để cả hệ thống không lặp lại sai lầm.\n\n';

  let updatedLessonsMd = prevLessonsRaw;
  let newLessonsAdded = 0;
  for (const ls of autoLessons) {
    if (!updatedLessonsMd.includes(`[${ls.id}]`)) {
      updatedLessonsMd += `### [${ls.id}] (${ls.detectedAt.slice(0, 10)})\n- **Nguồn phát hiện:** \`${ls.sourceFile}\`\n- **Lỗi / Điểm nghẽn:** ${ls.issue}\n- **Quy tắc phòng ngừa đã cập nhật:** ${ls.actionRule}\n\n`;
      newLessonsAdded++;
    }
  }
  fs.writeFileSync(LESSONS_MD, updatedLessonsMd, 'utf8');

  const mapPayload = {
    generatedAt: new Date().toISOString(),
    totalKnowledgeFiles: entries.length,
    domainCounts: byDomain,
    autoLessonsCount: autoLessons.length,
    newLessonsAdded,
    autoLessons,
    topEntries: entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 60),
  };
  fs.writeFileSync(MAP_JSON, JSON.stringify(mapPayload, null, 2), 'utf8');

  const mdLines = [
    '# BẢN ĐỒ TRI THỨC THÔNG MINH AI CORP (SMART KNOWLEDGE MAP)',
    '',
    `> **Tự động cập nhật:** ${mapPayload.generatedAt} · **Tổng tài liệu & module:** **${entries.length}** · **Bài học từ lỗi đã khóa:** **${autoLessons.length}**`,
    '',
    '## 1. PHÂN BỔ TRI THỨC THEO KHỐI HOẠT ĐỘNG',
    '| Khối / Domain | Số tài liệu | Chủ quản | Mục đích sử dụng |',
    '|---|---:|---|---|',
    ...Object.entries(byDomain).map(([dom, cnt]) => {
      const sample = entries.find((e) => e.domain === dom);
      return `| \`${dom}\` | ${cnt} | ${sample?.owner || '-'} | ${sample?.purpose || '-'} |`;
    }),
    '',
    '## 2. CƠ CHẾ TỰ ĐỘNG TIẾN HÓA KỸ NĂNG (PAIN + REFLECTION LOOP)',
    '1. **Phát hiện lỗi (`BLOCKED` / `QC-REDO` / `manifest-qc`):** `knowledge-sync.mjs` quét thư mục `bus/viec/status/`, tự trích nguyên nhân gốc vào `LESSONS-LEARNED-AUTO.md`.',
    '2. **Khóa lỗi bằng code:** Lỗi kỹ thuật (vd: `ratio 4:5` -> `3:4`, `tramanh-sheet` ghi đè `master-v3`, BOM trong `storage.json`) được sửa trực tiếp trong `engine/*.mjs` và ghi vết vào `KNOWLEDGE-MAP.md`.',
    '3. **Đồng bộ toàn công ty:** Chạy `aicorp-cli.mjs sync-cloud` đẩy `knowledgeMap` + `autoLessons` lên `/state.json` (Cloudflare KV) để **Muse · ChatGPT · NUC** đọc cùng 1 bộ tri thức mới nhất.',
    '',
    '## 3. TÀI LIỆU & MODULE CẬP NHẬT GẦN NHẤT (TOP 25)',
    '| Tên file | Khối | Đường dẫn | Cập nhật |',
    '|---|---|---|---|',
    ...mapPayload.topEntries.slice(0, 25).map((e) => `| \`${e.name}\` | \`${e.domain}\` | \`${e.relPath}\` | ${e.updatedAt.slice(0, 16)} |`),
    '',
  ];
  fs.writeFileSync(MAP_MD, mdLines.join('\n'), 'utf8');

  return { ok: true, totalFiles: entries.length, autoLessonsCount: autoLessons.length, newLessonsAdded };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  console.log(JSON.stringify(syncKnowledgeMap(), null, 2));
}
