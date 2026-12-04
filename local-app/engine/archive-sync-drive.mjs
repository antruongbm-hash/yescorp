import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const DRIVE_SO_TONG_ID = '1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo';
const BACKUP_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Media-Backup');

function runGdrive(args) {
  return execFileSync('gdrive', args, { encoding: 'utf8', shell: process.platform === 'win32' });
}

function ensureFolder(name, parentId) {
  const existing = JSON.parse(runGdrive(['readonly', 'search', '--name-exact', name, '--parent-id', parentId, '--type', 'folder', '--json']) || '[]');
  if (existing[0]?.id) return existing[0].id;
  runGdrive(['mutate', 'mkdir', name, '--parent', parentId]);
  const created = JSON.parse(runGdrive(['readonly', 'search', '--name-exact', name, '--parent-id', parentId, '--type', 'folder', '--json']) || '[]');
  return created[0].id;
}

function syncDirRecursive(localDir, driveParentId, stats) {
  for (const entry of fs.readdirSync(localDir, { withFileTypes: true })) {
    const full = path.join(localDir, entry.name);
    if (entry.isDirectory()) {
      const subId = ensureFolder(entry.name, driveParentId);
      syncDirRecursive(full, subId, stats);
    } else if (entry.isFile()) {
      const found = JSON.parse(runGdrive(['readonly', 'search', '--name-exact', entry.name, '--parent-id', driveParentId, '--json']) || '[]');
      if (found[0]?.id) {
        runGdrive(['mutate', 'update', found[0].id, full]);
        stats.updated++;
      } else {
        runGdrive(['mutate', 'upload', full, '--parent', driveParentId]);
        stats.uploaded++;
      }
    }
  }
}

const now = new Date();
const monthStr = now.toISOString().slice(0, 7);
const todayStr = now.toISOString().slice(0, 10);
const localDayDir = path.join(BACKUP_ROOT, monthStr, todayStr);

if (!fs.existsSync(localDayDir)) {
  throw new Error(`Chưa có thư mục backup ngày hôm nay: ${localDayDir}. Hãy chạy node engine/media-backup.mjs trước.`);
}

const archiveRootId = ensureFolder('AI-CORP-ARCHIVE-BACKUP', DRIVE_SO_TONG_ID);
const monthId = ensureFolder(monthStr, archiveRootId);
const dayId = ensureFolder(todayStr, monthId);

const stats = { uploaded: 0, updated: 0 };
syncDirRecursive(localDayDir, dayId, stats);

console.log(JSON.stringify({
  ok: true,
  archiveRootId,
  monthFolder: `${monthStr} (${monthId})`,
  dayFolder: `${todayStr} (${dayId})`,
  dayDriveUrl: `https://drive.google.com/drive/folders/${dayId}`,
  ...stats,
}, null, 2));
