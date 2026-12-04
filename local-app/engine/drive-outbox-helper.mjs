#!/usr/bin/env node
/**
 * drive-outbox-helper.mjs — Chuẩn hóa cây Media-QC-OUTBOX theo:
 * Media-QC-OUTBOX / <Dự án> / <Tên KOL / Hạng mục> / <YYYY-MM> / <YYYY-MM-DD>
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

export const OUTBOX_ROOT_ID = '1fiNRyKGLr9W_OrBQQwaHl1rDR70aR9z8';
const CACHE_PATH = path.join(os.homedir(), '.aicorp-engine', 'outbox-tree-cache.json');
const GDRIVE_ENV = { ...process.env };

function gdrive(args) {
  for (let i = 0; i < 4; i++) {
    try {
      return execFileSync('gdrive', args, { encoding: 'utf8', shell: process.platform === 'win32', env: GDRIVE_ENV }).trim();
    } catch (e) {
      if (i === 3) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000 * (i + 1));
    }
  }
}

function loadCache() {
  if (!fs.existsSync(CACHE_PATH)) return {};
  try { return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8')); } catch { return {}; }
}

function saveCache(c) {
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(c, null, 2), 'utf8');
}

function ensureSubfolder(name, parentId, cache) {
  const key = `${parentId}/${name}`;
  if (cache[key]) return cache[key];
  const found = JSON.parse(gdrive(['readonly', 'search', '--name-exact', name, '--parent-id', parentId, '--type', 'folder', '--json']) || '[]');
  if (found[0]?.id) {
    cache[key] = found[0].id;
    saveCache(cache);
    return found[0].id;
  }
  const out = gdrive(['mutate', 'mkdir', name, '--parent', parentId]);
  const m = out.match(/ID:\s*([A-Za-z0-9_-]+)/);
  let id = m ? m[1] : '';
  if (!id) {
    const again = JSON.parse(gdrive(['readonly', 'search', '--name-exact', name, '--parent-id', parentId, '--type', 'folder', '--json']) || '[]');
    id = again[0]?.id || '';
  }
  if (!id) throw new Error(`Cannot create folder ${name} under ${parentId}`);
  cache[key] = id;
  saveCache(cache);
  return id;
}

export function ensureOutboxFolder({ project = 'AI-KOL-Affiliate', targetName = 'Chung', dateStr } = {}) {
  const d = dateStr || new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  const monthStr = d.slice(0, 7);
  const cache = loadCache();
  const beforeLen = Object.keys(cache).length;
  const pId = ensureSubfolder(project, OUTBOX_ROOT_ID, cache);
  const nId = ensureSubfolder(targetName, pId, cache);
  const mId = ensureSubfolder(monthStr, nId, cache);
  const dId = ensureSubfolder(d, mId, cache);
  if (Object.keys(cache).length > beforeLen) {
    try {
      execFileSync('node', [path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'aicorp-cli.mjs'), 'sync-cloud'], { encoding: 'utf8', timeout: 30000 });
    } catch {}
  }
  return { folderId: dId, pathLabel: `Media-QC-OUTBOX/${project}/${targetName}/${monthStr}/${d}` };
}

export function uploadCleanToOutbox({ filePath, project = 'AI-KOL-Affiliate', targetName = 'Chung', dateStr, replaceFileIds = [], replaceNames = [] }) {
  const { folderId, pathLabel } = ensureOutboxFolder({ project, targetName, dateStr });
  const fileName = path.basename(filePath);
  const existing = JSON.parse(gdrive(['readonly', 'ls', folderId, '--max', '200', '--json']) || '[]');
  const toTrash = new Set(replaceFileIds.filter(Boolean));
  const nameSet = new Set([fileName, ...replaceNames.filter(Boolean)]);
  for (const item of existing) {
    if (item.mimeType !== 'application/vnd.google-apps.folder' && nameSet.has(item.name)) {
      toTrash.add(item.id);
    }
  }
  const out = gdrive(['mutate', 'upload', filePath, '--parent', folderId]);
  const m = out.match(/ID:\s*([A-Za-z0-9_-]+)/);
  const newId = m ? m[1] : 'UPLOADED';
  for (const oldId of toTrash) {
    if (oldId && oldId !== newId) {
      try { gdrive(['mutate', 'trash', oldId]); } catch {}
    }
  }
  return { driveId: newId, folderId, pathLabel, trashedOldCount: toTrash.size };
}

function classifyFile(file) {
  const name = file.name;
  // Convert modifiedTime (UTC) to +07:00 date
  const vnDate = new Date(Date.parse(file.modifiedTime) + 7 * 3600 * 1000).toISOString().slice(0, 10);
  if (/^kol-ef-|^METHOD-NOTE-KOL-NGOAI-CO-EF/i.test(name)) {
    return { project: 'AI-KOL-Affiliate', targetName: 'KOL-Moi-Cup-EF', dateStr: vnDate };
  }
  if (/^khavy/i.test(name)) return { project: 'AI-KOL-Affiliate', targetName: 'Kha-Vy', dateStr: vnDate };
  if (/^khanhlinh/i.test(name)) return { project: 'AI-KOL-Affiliate', targetName: 'Khanh-Linh', dateStr: vnDate };
  if (/^tramanh/i.test(name)) return { project: 'AI-KOL-Affiliate', targetName: 'Tram-Anh', dateStr: vnDate };
  if (/^minhthu/i.test(name)) return { project: 'AI-KOL-Affiliate', targetName: 'Minh-Thu', dateStr: vnDate };
  if (/^tuanh/i.test(name)) return { project: 'AI-KOL-Affiliate', targetName: 'Tu-Anh', dateStr: vnDate };
  return { project: 'AI-KOL-Affiliate', targetName: 'Khac', dateStr: vnDate };
}

function organizeRoot() {
  const items = JSON.parse(gdrive(['readonly', 'ls', OUTBOX_ROOT_ID, '--max', '200', '--json']) || '[]');
  const files = items.filter((x) => x.mimeType !== 'application/vnd.google-apps.folder');
  const seenNames = new Map();
  let moved = 0;
  let trashedDup = 0;
  for (const f of files) {
    // Deduplicate identical file names in root (keep newest)
    const prev = seenNames.get(f.name);
    if (prev) {
      const older = Date.parse(prev.modifiedTime) < Date.parse(f.modifiedTime) ? prev : f;
      const newer = older === prev ? f : prev;
      seenNames.set(f.name, newer);
      try {
        gdrive(['mutate', 'trash', older.id]);
        trashedDup++;
        console.log(`[TRASH_DUP] ${older.name} (${older.id})`);
      } catch {}
      if (older === f) continue;
    } else {
      seenNames.set(f.name, f);
    }
  }
  for (const f of seenNames.values()) {
    const cls = classifyFile(f);
    const { folderId, pathLabel } = ensureOutboxFolder(cls);
    gdrive(['mutate', 'mv', f.id, folderId]);
    moved++;
    console.log(`[MOVED] ${f.name} -> ${pathLabel}`);
  }
  console.log(JSON.stringify({ ok: true, moved, trashedDup }, null, 2));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain && process.argv[2] === 'organize') {
  organizeRoot();
}
