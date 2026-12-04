#!/usr/bin/env node
/**
 * aicorp-cli.mjs — Lightweight AI CORP Local CLI & Micro-App Server
 * Mục tiêu: Đóng gói mọi tác vụ lặp đi lặp lại thành lệnh 1 dòng / giao diện local nhẹ (<20MB RAM),
 * giảm 80-95% token input/output cho Gemini khi điều phối.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { execFileSync } from 'node:child_process';

const HQ = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SO_TONG = path.join(HQ, '00-So-tong');
const BUS_DIR = path.join(HQ, 'bus');
const VIEC_DIR = path.join(BUS_DIR, 'viec');
const STATUS_DIR = path.join(VIEC_DIR, 'status');
const HB_DIR = path.join(BUS_DIR, 'heartbeat');
const ENGINE_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean');
const BOARD_BUILD = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Board', 'build-board.mjs');
const BOARD_HTML = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Board', 'index.html');

const DRIVE_IDS = {
  hubA: '1Px8BgyLr9e7lT4JhP0OUuTW21RvxucYo',
  bantin: '1VKuSV8bmlhkMQwOqFYQPLN43Q3SQ2y4r',
  dailyOrder: '1AnCAp_4HA9Mnz1g4MPtmiT5EBSgMsNGn',
  manifestJson: '1taXRFusykNC9oUPvhiHfjFGHUx4sFN0m',
  manifestMd: '1Fhe-2noMjGGtqSXjIG-lLaYzos-I2qGY',
  busViec: '14o9sisAY156V2qIh1H8yfxKkP7pNerfF',
  busStatus: '1CWh6pRJE2Ux5mNXEBIBz3WknM5kHzNp1',
  busHeartbeat: '1e5T_g8OXK2xhjTLzsfRQBZATKH-1XmVH',
};

function hhmmss() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return d.toISOString().slice(11, 19).replace(/:/g, '');
}

function nowVnIso() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return d.toISOString().replace('Z', '+07:00');
}

function runGdrive(args, cwd = os.tmpdir()) {
  return execFileSync('gdrive', args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' }).trim();
}

function downloadTo(driveId, destPath) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ac-dl-'));
  try {
    runGdrive(['readonly', 'download', driveId], tmpDir);
    const files = fs.readdirSync(tmpDir);
    if (files.length > 0) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(path.join(tmpDir, files[0]), destPath);
      return true;
    }
    return false;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function upsertDriveFile(localPath, parentId, knownId = '') {
  if (knownId) {
    return runGdrive(['mutate', 'update', knownId, localPath]);
  }
  const name = path.basename(localPath);
  const existing = JSON.parse(runGdrive(['readonly', 'ls', parentId, '--json']) || '[]');
  const hit = existing.find((x) => x.name === name);
  if (hit?.id) {
    return runGdrive(['mutate', 'update', hit.id, localPath]);
  }
  return runGdrive(['mutate', 'upload', localPath, '--parent', parentId]);
}

function cmdDigest() {
  const bantinPath = path.join(SO_TONG, 'BAN-TIN.md');
  const btLines = fs.existsSync(bantinPath)
    ? fs.readFileSync(bantinPath, 'utf8').trim().split(/\r?\n/).slice(-12)
    : ['(no BAN-TIN.md)'];

  const hbs = ['muse', 'antigravity'].map((a) => {
    const p = path.join(HB_DIR, `${a}.md`);
    if (!fs.existsSync(p)) return `${a}:MISSING`;
    const m = fs.readFileSync(p, 'utf8').match(/updatedAt:\*?\*?\s*(.+)/i);
    return `${a}:${m ? m[1].trim() : 'OK'}`;
  });

  const tasks = fs.existsSync(VIEC_DIR)
    ? fs.readdirSync(VIEC_DIR).filter((f) => f.endsWith('.md'))
    : [];
  const statuses = fs.existsSync(STATUS_DIR)
    ? fs.readdirSync(STATUS_DIR).filter((f) => f.endsWith('.md')).sort()
    : [];

  const summary = tasks.map((t) => {
    const id = t.replace(/\.md$/, '');
    const latest = statuses.filter((s) => s.startsWith(`${id}.`)).pop() || 'NEW';
    return `  - ${id}: ${latest}`;
  });

  return [
    `=== AI CORP COMPACT DIGEST (${nowVnIso()}) ===`,
    `HEARTBEATS: ${hbs.join(' | ')}`,
    `TASKS (${tasks.length}):`,
    ...(summary.length ? summary : ['  - (none)']),
    `BAN-TIN TAIL:`,
    ...btLines.map((l) => `  ${l}`),
  ].join('\n');
}

function cmdPull() {
  const fetched = [];
  if (downloadTo(DRIVE_IDS.bantin, path.join(SO_TONG, 'BAN-TIN.md'))) fetched.push('BAN-TIN.md');
  if (downloadTo(DRIVE_IDS.dailyOrder, path.join(SO_TONG, 'DAILY-ORDER-LATEST.md'))) fetched.push('DAILY-ORDER-LATEST.md');

  for (const [folderId, targetDir, label, skipExisting] of [
    [DRIVE_IDS.busViec, VIEC_DIR, 'bus/viec', true],
    [DRIVE_IDS.busStatus, STATUS_DIR, 'bus/status', true],
    [DRIVE_IDS.busHeartbeat, HB_DIR, 'bus/heartbeat', false],
  ]) {
    try {
      const items = JSON.parse(runGdrive(['readonly', 'ls', folderId, '--json']) || '[]');
      let cnt = 0;
      let skipped = 0;
      for (const it of items) {
        if (!it.name?.endsWith('.md')) continue;
        const dest = path.join(targetDir, it.name);
        if (skipExisting && fs.existsSync(dest)) {
          skipped++;
          continue;
        }
        if (downloadTo(it.id, dest)) cnt++;
      }
      fetched.push(`${label}:${cnt}(+${skipped}cache)`);
    } catch {
      fetched.push(`${label}:ERR`);
    }
  }
  return `PULL_OK [${fetched.join(', ')}]`;
}

function cmdStatus(taskId, state, progress = 'đang xử lý', deliverable = '-') {
  if (!taskId || !state) throw new Error('Usage: status <taskId> <STATE> [progress] [deliverable]');
  const stUpper = state.toUpperCase();
  fs.mkdirSync(STATUS_DIR, { recursive: true });
  const fileName = `${taskId}.${stUpper}-${hhmmss()}.md`;
  const filePath = path.join(STATUS_DIR, fileName);
  const content = [
    `- **task_id:** ${taskId}`,
    `- **state:** ${stUpper}`,
    `- **timestamp:** ${nowVnIso()}`,
    `- **progress:** ${progress}`,
    `- **deliverable:** ${deliverable}`,
    '',
  ].join('\n');
  fs.writeFileSync(filePath, content, 'utf8');
  let driveOut = 'LOCAL_ONLY';
  try {
    driveOut = runGdrive(['mutate', 'upload', filePath, '--parent', DRIVE_IDS.busStatus]);
  } catch (e) {
    driveOut = `DRIVE_ERR:${e.message}`;
  }
  return `OK ${fileName} | ${driveOut}`;
}

function cmdBantin(title, ...lines) {
  if (!title) throw new Error('Usage: bantin "<title>" "<line1>" ...');
  downloadTo(DRIVE_IDS.bantin, path.join(SO_TONG, 'BAN-TIN.md'));
  const entry = [
    '',
    '---',
    `### [${nowVnIso().slice(0, 16).replace('T', ' ')}] Antigravity · ${title}`,
    ...lines.map((l) => `- ${l}`),
    '',
  ].join('\n');
  const btPath = path.join(SO_TONG, 'BAN-TIN.md');
  fs.appendFileSync(btPath, entry, 'utf8');
  const res = runGdrive(['mutate', 'update', DRIVE_IDS.bantin, btPath]);
  return `BANTIN_OK | ${res}`;
}

function cmdBoard() {
  try {
    execFileSync('node', [path.join(ENGINE_ROOT, 'engine', 'knowledge-sync.mjs')], { encoding: 'utf8' });
  } catch {
    // ignore knowledge sync error
  }
  return execFileSync('node', [BOARD_BUILD], { encoding: 'utf8' }).trim();
}

function cmdManifest(syncDrive = true) {
  let out = 'MANIFEST_FROM_EXISTING';
  try {
    out = execFileSync('node', [path.join(ENGINE_ROOT, 'engine', 'mod-manifest.mjs')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {}
  if (syncDrive) {
    upsertDriveFile(path.join(SO_TONG, 'MANIFEST.json'), DRIVE_IDS.hubA, DRIVE_IDS.manifestJson);
    upsertDriveFile(path.join(SO_TONG, 'MANIFEST-LATEST.md'), DRIVE_IDS.hubA, DRIVE_IDS.manifestMd);
  }
  return out;
}

function cmdServe(port = 8190) {
  cmdBoard();
  const statePath = path.join(path.dirname(BOARD_HTML), 'state.json');
  const server = http.createServer((req, res) => {
    const u = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    if (u.pathname === '/state.json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
      res.end(fs.existsSync(statePath) ? fs.readFileSync(statePath, 'utf8') : '{}');
      return;
    }
    if (u.pathname === '/api/digest') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(cmdDigest());
      return;
    }
    if (u.pathname === '/api/action') {
      const act = u.searchParams.get('cmd');
      try {
        let result = '';
        if (act === 'pull') result = cmdPull();
        else if (act === 'board') result = cmdBoard();
        else if (act === 'manifest') result = cmdManifest(true);
        else if (act === 'ack') result = cmdStatus(u.searchParams.get('id'), 'ACKED', 'đã nhận TASK');
        else result = 'Unknown action';
        if (act === 'pull') cmdBoard();
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, result }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(BOARD_HTML).pipe(res);
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`AICORP_APP_READY http://127.0.0.1:${port}`);
  });
}

async function cmdSyncCloud() {
  cmdBoard();
  const cfgPath = path.join(os.homedir(), '.aicorp-engine', 'cloudflare-sync.json');
  if (!fs.existsSync(cfgPath)) return 'NO_CLOUDFLARE_SYNC_CFG';
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8').replace(/^\uFEFF/, ''));
  const statePath = path.join(path.dirname(BOARD_HTML), 'state.json');
  const payload = JSON.stringify({
    state: fs.readFileSync(statePath, 'utf8'),
    html: fs.readFileSync(BOARD_HTML, 'utf8'),
  });
  const r = await fetch(cfg.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-aicorp-token': cfg.token },
    body: payload,
  });
  const txt = await r.text();
  return `CLOUD_SYNC ${r.status}: ${txt}`;
}

const args = process.argv.slice(2);
const cmd = args[0] || 'digest';

if (cmd === 'digest') console.log(cmdDigest());
else if (cmd === 'pull') console.log(cmdPull());
else if (cmd === 'ack') console.log(cmdStatus(args[1], 'ACKED', args[2] || 'đã nhận TASK'));
else if (cmd === 'status') console.log(cmdStatus(args[1], args[2], args[3], args[4]));
else if (cmd === 'bantin') console.log(cmdBantin(args[1], ...args.slice(2)));
else if (cmd === 'board') console.log(cmdBoard());
else if (cmd === 'manifest') console.log(cmdManifest(true));
else if (cmd === 'sync-cloud') console.log(await cmdSyncCloud());
else if (cmd === 'serve') cmdServe(Number(args[1]) || 8190);
else {
  console.log('Usage: node engine/aicorp-cli.mjs [digest | pull | ack <id> | status <id> <STATE> [note] | bantin "<title>" "<line>" | board | manifest | serve]');
}
