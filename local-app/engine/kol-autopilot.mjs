import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const PULSE_DIR = path.join(HQ_ROOT, 'Phong-PULSE');
const PROFILES_PATH = path.join(PULSE_DIR, 'kol-profiles-10.json');
const CONTENT_LIST_PATH = path.join(PULSE_DIR, 'kol-content-list.json');
const CONTENT_MD_PATH = path.join(PULSE_DIR, 'kol-content-list.md');
const WIN_PATH = path.join(PULSE_DIR, 'content-win-daily.md');
const SNAPGEN_SCRIPT = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'snapgen-kol.mjs');

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

function buildInitialContentList() {
  const { kols } = readJson(PROFILES_PATH);
  const today = new Date().toISOString().slice(0, 10);
  const items = [];

  for (const kol of kols) {
    kol.goldenHours.forEach((hour, idx) => {
      const pillar = kol.contentPillars[idx % kol.contentPillars.length];
      const slotLabel = idx === 0 ? 'SÁNG' : 'TỐI';
      items.push({
        id: `${kol.id}-${today}-${idx + 1}`,
        date: today,
        kolId: kol.id,
        kolName: kol.name,
        qualityGateStatus: kol.qualityGateStatus,
        slot: slotLabel,
        goldenHour: hour,
        pillar,
        hook: idx === 0
          ? `[${kol.name}] ${pillar} — bạn thường bắt đầu ngày mới lúc mấy giờ?`
          : `[${kol.name}] ${pillar} — điều nhỏ nào hôm nay làm bạn thấy nhẹ lòng hơn?`,
        caption: `${pillar}\n\nChia sẻ thật cùng ${kol.name} (${kol.city}): giữ nhịp đều đặn mỗi ngày quan trọng hơn làm quá sức một hôm.\n\nBạn đang áp dụng thói quen nào? Bình luận bên dưới nhé!`,
        photoPrompt: `${pillar}, natural candid everyday moment in ${kol.city}, friendly authentic expression`,
        refImage: kol.refImage,
        generatedImagePath: null,
        status: 'QUEUED',
      });
    });
  }

  const out = { updatedAt: new Date().toISOString(), totalPostsPerDay: items.length, items };
  fs.writeFileSync(CONTENT_LIST_PATH, JSON.stringify(out, null, 2), 'utf8');

  const mdLines = [
    `# DANH SÁCH CONTENT TỰ ĐỘNG (2 POST / NGÀY / KOL) — ${today}`,
    '',
    '| ID | KOL | QG | Giờ vàng | Tuyến nội dung | Ảnh | Trạng thái |',
    '|---|---|---|---|---|---|---|',
    ...items.map((it) => `| \`${it.id}\` | ${it.kolName} | ${it.qualityGateStatus} | ${it.goldenHour} | ${it.pillar} | ${it.generatedImagePath ? 'OK' : 'CHỜ TẠO'} | ${it.status} |`),
  ];
  fs.writeFileSync(CONTENT_MD_PATH, mdLines.join('\n'), 'utf8');
  return out;
}

function listProfiles() {
  const { kols } = readJson(PROFILES_PATH);
  return kols.map((k, i) => ({
    no: i + 1,
    id: k.id,
    name: k.name,
    city: k.city,
    goldenHours: k.goldenHours,
    qualityGateStatus: k.qualityGateStatus,
    refExists: fs.existsSync(k.refImage),
    refFile: path.basename(k.refImage),
  }));
}

function getDue(nowHHMM) {
  if (!fs.existsSync(CONTENT_LIST_PATH)) buildInitialContentList();
  const list = readJson(CONTENT_LIST_PATH);
  return list.items.filter((it) => !nowHHMM || it.goldenHour >= nowHHMM);
}

function updateFromWin() {
  if (!fs.existsSync(CONTENT_LIST_PATH)) buildInitialContentList();
  const winText = fs.existsSync(WIN_PATH) ? fs.readFileSync(WIN_PATH, 'utf8') : '';
  const winRows = winText.split(/\r?\n/).filter((l) => l.startsWith('| 202')).length;
  const list = readJson(CONTENT_LIST_PATH);
  list.lastWinSyncAt = new Date().toISOString();
  list.winPatternsRead = winRows;
  fs.writeFileSync(CONTENT_LIST_PATH, JSON.stringify(list, null, 2), 'utf8');
  return { ok: true, winPatternsRead: winRows, totalItems: list.items.length };
}

function generatePhotos({ kolId, limit = 2 }) {
  if (!fs.existsSync(CONTENT_LIST_PATH)) buildInitialContentList();
  const list = readJson(CONTENT_LIST_PATH);
  const targets = list.items.filter((it) => (!kolId || it.kolId === kolId) && !it.generatedImagePath).slice(0, limit);
  const results = [];
  for (const item of targets) {
    const out = execFileSync(
      'node',
      [SNAPGEN_SCRIPT, 'generate', '--kol', item.kolId, '--prompt', item.photoPrompt, '--ref', item.refImage],
      { encoding: 'utf8' }
    );
    const parsed = JSON.parse(out);
    item.generatedImagePath = parsed.outFile;
    item.status = 'PHOTO_READY';
    results.push({ id: item.id, kolId: item.kolId, outFile: parsed.outFile });
  }
  list.updatedAt = new Date().toISOString();
  fs.writeFileSync(CONTENT_LIST_PATH, JSON.stringify(list, null, 2), 'utf8');
  return results;
}

async function generateTrial5() {
  if (!fs.existsSync(CONTENT_LIST_PATH)) buildInitialContentList();
  const { kols } = readJson(PROFILES_PATH);
  const trialIds = kols.filter((k) => k.qualityGateStatus === 'TRIAL_5_PARALLEL').map((k) => k.id);
  const list = readJson(CONTENT_LIST_PATH);
  const results = await Promise.all(
    trialIds.map(async (id) => {
      const item = list.items.find((it) => it.kolId === id && !it.generatedImagePath);
      if (!item) return { kolId: id, skipped: true };
      const { execFile } = await import('node:child_process');
      const { promisify } = await import('node:util');
      const execFileAsync = promisify(execFile);
      const { stdout } = await execFileAsync(
        'node',
        [SNAPGEN_SCRIPT, 'generate', '--kol', item.kolId, '--prompt', item.photoPrompt, '--ref', item.refImage],
        { encoding: 'utf8' }
      );
      const parsed = JSON.parse(stdout);
      item.generatedImagePath = parsed.outFile;
      item.status = 'PHOTO_READY';
      return { id: item.id, kolId: item.kolId, outFile: parsed.outFile };
    })
  );
  list.updatedAt = new Date().toISOString();
  fs.writeFileSync(CONTENT_LIST_PATH, JSON.stringify(list, null, 2), 'utf8');
  return results;
}

const args = process.argv.slice(2);
const cmd = args[0] || 'list';

if (cmd === 'init-content') {
  const res = buildInitialContentList();
  console.log(JSON.stringify({ ok: true, totalPosts: res.totalPostsPerDay, file: CONTENT_LIST_PATH }, null, 2));
} else if (cmd === 'list') {
  console.log(JSON.stringify(listProfiles(), null, 2));
} else if (cmd === 'due') {
  const nowIdx = args.indexOf('--now');
  const now = nowIdx >= 0 ? args[nowIdx + 1] : '';
  console.log(JSON.stringify(getDue(now), null, 2));
} else if (cmd === 'update-from-win') {
  console.log(JSON.stringify(updateFromWin(), null, 2));
} else if (cmd === 'generate-photos') {
  const kIdx = args.indexOf('--kol');
  const lIdx = args.indexOf('--limit');
  const kolId = kIdx >= 0 ? args[kIdx + 1] : 'tramanh';
  const limit = lIdx >= 0 ? Number(args[lIdx + 1]) : 2;
  console.log(JSON.stringify(generatePhotos({ kolId, limit }), null, 2));
} else if (cmd === 'generate-trial-5') {
  console.log(JSON.stringify(await generateTrial5(), null, 2));
} else {
  console.log('Usage: node engine/kol-autopilot.mjs [list | init-content | due [--now HH:MM] | update-from-win | generate-trial-5 | generate-photos --kol tramanh --limit 2]');
}
