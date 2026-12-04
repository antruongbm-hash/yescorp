import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const PULSE_DIR = path.join(HQ_ROOT, 'Phong-PULSE');
const AURA_DIR = path.join(HQ_ROOT, 'Phong-AURA-Studio');
const AURA_PHOTOS = path.join(AURA_DIR, 'OUTBOX', 'kol-photos');
const CHAR_SHEETS = path.join(AURA_DIR, 'OUTBOX', 'character-sheets');
const FANPAGE_KITS = path.join(AURA_DIR, 'OUTBOX', 'fanpage-kits');
const BACKUP_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Media-Backup');
const SO_TONG = path.join(HQ_ROOT, '00-So-tong');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));

const args = process.argv.slice(2);
const cmd = args[0] || 'run';

if (cmd === 'purge-failed') {
  const fileIdx = args.indexOf('--file');
  const targetFile = fileIdx >= 0 ? args[fileIdx + 1] : '';
  const purged = [];
  if (targetFile && fs.existsSync(targetFile)) {
    fs.unlinkSync(targetFile);
    purged.push(targetFile);
  }
  const contentListPath = path.join(PULSE_DIR, 'kol-content-list.json');
  if (fs.existsSync(contentListPath)) {
    const contentData = readJson(contentListPath);
    for (const it of contentData.items || []) {
      if (it.status === 'QC_FAILED' && it.generatedImagePath && fs.existsSync(it.generatedImagePath)) {
        fs.unlinkSync(it.generatedImagePath);
        purged.push(it.generatedImagePath);
        it.generatedImagePath = null;
        it.status = 'QUEUED';
      }
    }
    fs.writeFileSync(contentListPath, JSON.stringify(contentData, null, 2), 'utf8');
  }
  console.log(JSON.stringify({ ok: true, purgedCount: purged.length, purged }, null, 2));
  process.exit(0);
}

const profiles = readJson(path.join(PULSE_DIR, 'kol-profiles-10.json')).kols || [];
const contentData = readJson(path.join(PULSE_DIR, 'kol-content-list.json'));
const items = contentData.items || [];

const now = new Date();
const monthStr = now.toISOString().slice(0, 7); // YYYY-MM
const todayStr = now.toISOString().slice(0, 10); // YYYY-MM-DD

const dayBackupDir = path.join(BACKUP_ROOT, monthStr, todayStr);
const snapshotDir = path.join(dayBackupDir, '_REBUILD_SNAPSHOT');
fs.mkdirSync(snapshotDir, { recursive: true });

// 1. Lưu snapshot toàn bộ dữ liệu lõi để rebuild ngay nếu base die
const coreFiles = [
  path.join(SO_TONG, 'aicorp-config.json'),
  path.join(SO_TONG, 'CHARACTER-SHEETS-KOL.md'),
  path.join(SO_TONG, 'metrics-weekly.json'),
  path.join(PULSE_DIR, 'kol-profiles-10.json'),
  path.join(PULSE_DIR, 'kol-content-list.json'),
  path.join(PULSE_DIR, 'content-win-daily.md'),
];
let snapshotCount = 0;
for (const cf of coreFiles) {
  if (fs.existsSync(cf)) {
    fs.copyFileSync(cf, path.join(snapshotDir, path.basename(cf)));
    snapshotCount++;
  }
}

const sheetRows = [];
let copiedCount = 0;

// 2. Backup media chia theo: <YYYY-MM>/<YYYY-MM-DD>/<KOL>/
for (const kol of profiles) {
  const kolDayDir = path.join(dayBackupDir, kol.id);
  fs.mkdirSync(kolDayDir, { recursive: true });

  // Copy Character Sheet 4K nếu có
  const csFile = path.join(CHAR_SHEETS, `${kol.id}-sheet.jpg`);
  if (fs.existsSync(csFile)) {
    fs.copyFileSync(csFile, path.join(kolDayDir, `${kol.id}-sheet.jpg`));
    copiedCount++;
  }

  // Copy Avatar & Cover Fanpage Kit nếu có
  const kitDir = path.join(FANPAGE_KITS, kol.id);
  if (fs.existsSync(kitDir)) {
    for (const kImg of fs.readdirSync(kitDir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))) {
      fs.copyFileSync(path.join(kitDir, kImg), path.join(kolDayDir, `kit-${kImg}`));
      copiedCount++;
    }
  }

  const kolPhotoDir = path.join(AURA_PHOTOS, kol.id);
  const files = fs.existsSync(kolPhotoDir)
    ? fs.readdirSync(kolPhotoDir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f)).sort()
    : [];

  const kolPosts = items.filter((it) => it.kolId === kol.id);
  kolPosts.forEach((post, idx) => {
    const postDir = path.join(kolDayDir, post.id);
    fs.mkdirSync(postDir, { recursive: true });

    let sourcePhoto = post.generatedImagePath;
    if ((!sourcePhoto || !fs.existsSync(sourcePhoto)) && files[idx]) {
      sourcePhoto = path.join(kolPhotoDir, files[idx]);
    }

    let backupPhotoPath = '';
    if (sourcePhoto && fs.existsSync(sourcePhoto) && post.status !== 'QC_FAILED') {
      const destFile = path.join(postDir, path.basename(sourcePhoto));
      fs.copyFileSync(sourcePhoto, destFile);
      backupPhotoPath = destFile;
      copiedCount++;
    }

    const meta = {
      postId: post.id,
      kolId: kol.id,
      kolName: kol.name,
      month: monthStr,
      date: post.date || todayStr,
      goldenHour: post.goldenHour,
      pillar: post.pillar,
      caption: post.caption,
      status: backupPhotoPath ? (post.status === 'QUEUED' ? 'PHOTO_READY' : post.status) : post.status,
      sourcePhoto: sourcePhoto || null,
      backupPhoto: backupPhotoPath || null,
    };
    fs.writeFileSync(path.join(postDir, 'post-meta.json'), JSON.stringify(meta, null, 2), 'utf8');

    sheetRows.push({
      kolId: kol.id,
      kolName: kol.name,
      qgStatus: kol.qualityGateStatus,
      month: monthStr,
      date: post.date || todayStr,
      goldenHour: post.goldenHour,
      postId: post.id,
      pillar: post.pillar,
      caption: post.caption || '',
      status: meta.status,
      backupPhoto: backupPhotoPath,
      reach: '',
      commentSave: '',
      note: backupPhotoPath ? 'Đã backup cục bộ + sẵn sàng Drive' : 'Chờ tạo ảnh',
    });
  });
}

// 3. Xuất File Sheet CSV đầy đủ cột
const csvHeader = [
  'Ma_Bai_Du_Kien',
  'KOL',
  'Trang_Thai_QG',
  'Fanpage_Meta',
  'Thang_Dang',
  'Ngay_Du_Kien',
  'Gio_Dang',
  'Tuyen_Noi_Dung',
  'Content_Du_Kien',
  'Link_Media_Drive',
  'Media_Local',
  'Status',
  'Reach',
  'Comment_Save',
  'Ghi_Chu',
];

const FANPAGE_NAMES = {
  tramanh: 'Trâm Anh Fitness (@tramanh.fit25)',
  khavy: 'Khả Vy Flexible (@khavy.flexible)',
  khanhlinh: 'Góc Trà Khánh Linh (@khanhlinh.dalat)',
  minhthu: 'Minh Thư Daily (@minhthu.living)',
  tuanh: 'Tú Anh La Cà (@tuanh.laca)',
};

const DRIVE_MEDIA_LINKS = {
  tramanh: 'https://drive.google.com/drive/folders/1hQo0d9YpDAAxn3G7irzLGbKqwHs1EHkU',
  khavy: 'https://drive.google.com/drive/folders/1H0-Qc81UOC8Johbnj5PKZjGjZjeaVh2c',
  khanhlinh: 'https://drive.google.com/drive/folders/1hkaxVybdEwbsLNFXsqe3rwTzZum2GHYl',
  minhthu: 'https://drive.google.com/drive/folders/1GlgfVwNHPwokbdwzCuvPT3p5bbnRRVnx',
  tuanh: 'https://drive.google.com/drive/folders/1umRDXlvA02u0_E4bAwRVWmHv4ecnBiel',
};

const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const csvLines = [
  csvHeader.join(','),
  ...sheetRows.map((r) =>
    [
      r.postId,
      r.kolName,
      r.qgStatus,
      FANPAGE_NAMES[r.kolId] || `${r.kolName} Fanpage`,
      r.month,
      r.date,
      r.goldenHour,
      r.pillar,
      r.caption,
      DRIVE_MEDIA_LINKS[r.kolId] || 'https://drive.google.com/drive/folders/1zQqAiD9Y-32hDJnfRPaM_gvlnDLJYsW9',
      r.backupPhoto,
      r.status,
      r.reach,
      r.commentSave,
      r.note,
    ]
      .map(esc)
      .join(',')
  ),
];

const csvPath = path.join(SO_TONG, 'KOL-POSTS-DAILY-SHEET.csv');
fs.writeFileSync(csvPath, '\uFEFF' + csvLines.join('\r\n'), 'utf8');

// 4. Báo cáo Daily Markdown
const readyCount = sheetRows.filter((r) => Boolean(r.backupPhoto)).length;
const activeRows = sheetRows.filter((r) => r.qgStatus === 'ACTIVE_LIVE');
const dailyMd = [
  `# BÁO CÁO DAILY HỆ THỐNG AI KOL — ${todayStr}`,
  '',
  `- **ĐÃ XONG:** Đã backup media + snapshot rebuild theo cây \`AI-CORP-Media-Backup/${monthStr}/${todayStr}/<KOL>/\` và cập nhật \`KOL-POSTS-DAILY-SHEET.csv\`.`,
  `- **SỐ LIỆU THẬT:** \`${profiles.length}\` KOL · \`${copiedCount}\` tệp media đã backup · \`${snapshotCount}\` tệp snapshot rebuild · \`${readyCount}/${sheetRows.length}\` slot đã gắn ảnh.`,
  `- **BƯỚC TIẾP THEO:** Chạy \`node engine/archive-sync-drive.mjs\` để đẩy toàn bộ cây Tháng/Ngày & Snapshot lên Google Drive.`,
  '',
  '| KOL | Tháng | Ngày | Giờ vàng | Mã bài | Status | Media |',
  '|---|---|---|---|---|---|---|',
  ...activeRows.map((r) => `| **${r.kolName}** | ${r.month} | ${r.date} | ${r.goldenHour} | \`${r.postId}\` | \`${r.status}\` | ${r.backupPhoto ? path.basename(r.backupPhoto) : 'Chờ ảnh'} |`),
].join('\n');

const dailyPath = path.join(SO_TONG, `BAO-CAO-DAILY-${todayStr}.md`);
fs.writeFileSync(dailyPath, dailyMd, 'utf8');

console.log(JSON.stringify({
  ok: true,
  dayBackupDir,
  snapshotCount,
  copiedFiles: copiedCount,
  totalSlots: sheetRows.length,
  readyWithMedia: readyCount,
  csvSheet: csvPath,
  dailyReport: dailyPath,
}, null, 2));
