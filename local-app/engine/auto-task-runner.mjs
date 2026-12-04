#!/usr/bin/env node
/**
 * auto-task-runner.mjs — Autonomous Antigravity Task Dispatcher ("Thấy task của mình là làm!")
 *
 * Cơ chế chống kẹt việc vĩnh viễn:
 *  1. Kéo mới bus/viec + bus/viec/status (qua aicorp-cli.mjs pull, có cache chống rate limit)
 *  2. Lọc toàn bộ TASK có owner/to = antigravity chưa ở trạng thái DONE / QC-PASS / DELIVERED
 *  3. Tự ACK ngay nếu vẫn đang NEW (không chờ human)
 *  4. Map sang bộ thực thi (run-task-batch.mjs cho task sản xuất ảnh; script riêng cho admin/data)
 *  5. Dùng lockfile .aicorp-engine/auto-runner.lock chống chạy chồng chéo
 *  6. Nếu BLOCKED/FALLBACK-ARMED quá 20 phút, tự thử chạy lại (retry cooldown) với model dự phòng
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { TASKS, runBatch } from './run-task-batch.mjs';

const HQ = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const VIEC_DIR = path.join(HQ, 'bus', 'viec');
const STATUS_DIR = path.join(VIEC_DIR, 'status');
const ENGINE_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine');
const CLI = path.join(ENGINE_DIR, 'aicorp-cli.mjs');
const LOCK_PATH = path.join(os.homedir(), '.aicorp-engine', 'auto-runner.lock');
const RETRY_STATE_PATH = path.join(os.homedir(), '.aicorp-engine', 'auto-runner-state.json');
const GDRIVE_ENV = { ...process.env };

const BATCH_MAP = Object.fromEntries(
  Object.entries(TASKS).map(([batchKey, cfg]) => [cfg.taskId, batchKey])
);

function parseKv(raw) {
  const out = {};
  for (const l of String(raw || '').split(/\r?\n/)) {
    const clean = l.replace(/\*\*/g, '').replace(/`/g, '');
    const m = clean.match(/^\s*(?:-\s*)?([a-zA-Z0-9_À-ỹ\s-]+?)\s*:\s*(.+)$/);
    if (!m) continue;
    const k = m[1].trim().toLowerCase().replace(/\s+/g, '_');
    if (!(k in out)) out[k] = m[2].trim();
  }
  return out;
}

function getEffectiveTaskStates() {
  if (!fs.existsSync(VIEC_DIR)) return [];
  const statusFiles = fs.existsSync(STATUS_DIR) ? fs.readdirSync(STATUS_DIR).filter((f) => f.endsWith('.md')) : [];
  const viecFiles = fs.readdirSync(VIEC_DIR).filter((f) => f.endsWith('.md') && !f.startsWith('status-'));
  const byId = new Map();

  for (const f of viecFiles) {
    const raw = fs.readFileSync(path.join(VIEC_DIR, f), 'utf8').replace(/^\uFEFF/, '');
    const kv = parseKv(raw);
    const id = kv.id || f.replace(/\.md$/, '');
    if (byId.has(id)) continue;
    const owner = (kv.to || kv.owner || '').toLowerCase();

    const matches = statusFiles
      .filter((sf) => sf.startsWith(`${id}.`))
      .map((sf) => {
        const sraw = fs.readFileSync(path.join(STATUS_DIR, sf), 'utf8').replace(/^\uFEFF/, '');
        const skv = parseKv(sraw);
        const stMatch = sf.match(/\.([A-Z0-9-]+)-[^.]+\.md$/);
        const st = (skv.state || skv.trang_thai || (stMatch ? stMatch[1] : 'NEW')).toUpperCase();
        return { sf, st, mtimeMs: fs.statSync(path.join(STATUS_DIR, sf)).mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);

    byId.set(id, {
      id,
      owner,
      title: kv.title || id,
      deadline: kv.deadline || '-',
      state: matches[0]?.st || 'NEW',
      lastStatusMs: matches[0]?.mtimeMs || 0,
    });
  }
  return Array.from(byId.values());
}

export async function runAutoCycle({ skipPull = false, maxBatches = 4, force = false } = {}) {
  fs.mkdirSync(path.dirname(LOCK_PATH), { recursive: true });
  if (fs.existsSync(LOCK_PATH)) {
    const ageMin = (Date.now() - fs.statSync(LOCK_PATH).mtimeMs) / 60000;
    if (ageMin < 20) return { skipped: true, reason: `lock_active_${Math.round(ageMin)}m` };
  }
  fs.writeFileSync(LOCK_PATH, String(process.pid), 'utf8');

  const retryState = fs.existsSync(RETRY_STATE_PATH)
    ? JSON.parse(fs.readFileSync(RETRY_STATE_PATH, 'utf8'))
    : {};

  const executed = [];
  try {
    if (!skipPull) {
      try { execFileSync('node', [CLI, 'pull'], { encoding: 'utf8', env: GDRIVE_ENV, timeout: 45000 }); } catch {}
    }

    const tasks = getEffectiveTaskStates()
      .filter((t) => t.owner.includes('antigravity'))
      .filter((t) => !/^DONE|QC-PASS|DELIVERED/.test(t.state));

    // Priority: anh-trua-01 first, then cover/panel4 (12:00), then anh-toi (18:00), then others
    const priorityScore = (id) => {
      if (id.includes('anh-trua')) return 1;
      if (id.includes('cover') || id.includes('panel4')) return 2;
      if (id.includes('anh-toi')) return 3;
      return 9;
    };
    tasks.sort((a, b) => priorityScore(a.id) - priorityScore(b.id));

    for (const t of tasks) {
      if (t.state === 'NEW') {
        try {
          execFileSync('node', [CLI, 'status', t.id, 'ACKED', 'Auto-Runner ACK và xếp hàng xử lý tự động.', '-'], {
            encoding: 'utf8',
            env: GDRIVE_ENV,
          });
        } catch {}
      }

      const batchKey = BATCH_MAP[t.id];
      if (!batchKey) continue;

      // Cooldown 20m if already attempted recently & failed/blocked
      const lastTryMs = retryState[t.id]?.lastTryMs || 0;
      if (!force && (/BLOCKED|FALLBACK/.test(t.state) || /PARTIAL/.test(retryState[t.id]?.result || '')) && (Date.now() - lastTryMs) < 20 * 60000) {
        continue;
      }
      if (executed.length >= maxBatches) break;

      retryState[t.id] = { lastTryMs: Date.now(), result: 'RUNNING' };
      fs.writeFileSync(RETRY_STATE_PATH, JSON.stringify(retryState, null, 2), 'utf8');

      try {
        const res = await runBatch(batchKey);
        retryState[t.id] = { lastTryMs: Date.now(), result: res.ok ? 'DELIVERED' : 'PARTIAL', state: res.state };
        executed.push(res);
      } catch (e) {
        retryState[t.id] = { lastTryMs: Date.now(), result: `ERR:${e.message}` };
        executed.push({ ok: false, taskId: t.id, error: e.message });
      }
      fs.writeFileSync(RETRY_STATE_PATH, JSON.stringify(retryState, null, 2), 'utf8');
    }

    return { ok: true, pendingFound: tasks.map((x) => ({ id: x.id, state: x.state })), executed };
  } finally {
    if (fs.existsSync(LOCK_PATH)) fs.unlinkSync(LOCK_PATH);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  const skipPull = process.argv.includes('--no-pull');
  const force = process.argv.includes('--force');
  console.log(JSON.stringify(await runAutoCycle({ skipPull, force }), null, 2));
}
