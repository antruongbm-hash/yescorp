#!/usr/bin/env node
/**
 * task-ledger-reader.mjs — Read-only reader for Google Sheet tab TASK-LEDGER
 * Spreadsheet: 1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

export const TASK_LEDGER_SHEET_ID = '1N4C9bRanOVTObk7V5EzmWnQb4Ipma3iczXjCOFg3m_Y';
export const TASK_LEDGER_URL = `https://docs.google.com/spreadsheets/d/${TASK_LEDGER_SHEET_ID}/edit`;

function parseVnDateTime(str) {
  const s = String(str || '').trim();
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const [, dd, mm, yyyy, hh = '23', min = '59'] = m;
  const iso = `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}T${hh.padStart(2, '0')}:${min.padStart(2, '0')}:00+07:00`;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

export function readTaskLedgerStats() {
  const tmpXlsx = path.join(os.tmpdir(), `task-ledger-${process.pid}.xlsx`);
  try {
    execFileSync('gdrive', ['readonly', 'export', TASK_LEDGER_SHEET_ID, tmpXlsx, '--format', 'xlsx'], {
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
    const py = [
      'import json, openpyxl',
      `wb = openpyxl.load_workbook(r"${tmpXlsx.replace(/\\/g, '\\\\')}", data_only=True)`,
      'ws = wb["TASK-LEDGER"] if "TASK-LEDGER" in wb.sheetnames else None',
      'rows = [[("" if c is None else str(c).strip()) for c in r[:9]] for r in ws.iter_rows(values_only=True)] if ws else []',
      'print(json.dumps(rows, ensure_ascii=False))',
    ].join('; ');
    const raw = execFileSync('python', ['-c', py], { encoding: 'utf8' });
    const allRows = JSON.parse(raw);
    const dataRows = allRows.slice(1).filter((r) => r[0] && r[1]);

    const nowMs = Date.now();
    const vnNow = new Date(nowMs + 7 * 3600 * 1000);
    const todayStr = `${String(vnNow.getUTCDate()).padStart(2, '0')}/${String(vnNow.getUTCMonth() + 1).padStart(2, '0')}/${vnNow.getUTCFullYear()}`;
    const dayOfWeek = (vnNow.getUTCDay() + 6) % 7; // Mon=0..Sun=6
    const weekStartMs = Date.UTC(vnNow.getUTCFullYear(), vnNow.getUTCMonth(), vnNow.getUTCDate() - dayOfWeek) - 7 * 3600 * 1000;

    const byStatus = {};
    const byOwner = {};
    const overdueTasks = [];
    let doneToday = 0;
    let doneThisWeek = 0;
    let doneTotal = 0;
    let doneOnTime = 0;

    const rows = dataRows.map((r) => {
      const [id, title, owner, reviewer, statusRaw, deadline, link, updatedAt, note] = r;
      const status = (statusRaw || 'NEW').toUpperCase();
      byStatus[status] = (byStatus[status] || 0) + 1;

      const ownerKey = owner || 'Chưa gán';
      if (!byOwner[ownerKey]) byOwner[ownerKey] = { total: 0, done: 0, active: 0 };
      byOwner[ownerKey].total += 1;
      if (status === 'DONE') byOwner[ownerKey].done += 1;
      else byOwner[ownerKey].active += 1;

      const dlMs = parseVnDateTime(deadline);
      const updMs = parseVnDateTime(updatedAt);
      const isOverdue = dlMs !== null && dlMs < nowMs && status !== 'DONE';
      if (isOverdue) overdueTasks.push({ id, title, owner: ownerKey, status, deadline });

      if (status === 'DONE') {
        doneTotal += 1;
        if (String(updatedAt || '').startsWith(todayStr)) doneToday += 1;
        if (updMs !== null && updMs >= weekStartMs) doneThisWeek += 1;
        if (dlMs === null || (updMs !== null && updMs <= dlMs)) doneOnTime += 1;
      }

      return { id, title, owner: ownerKey, reviewer, status, deadline, link, updatedAt, note, isOverdue };
    });

    const onTimeRatePct = doneTotal > 0 ? Math.round((doneOnTime / doneTotal) * 100) : 100;
    return {
      ok: true,
      sheetId: TASK_LEDGER_SHEET_ID,
      sheetUrl: TASK_LEDGER_URL,
      fetchedAt: new Date(nowMs + 7 * 3600 * 1000).toISOString().replace('Z', '+07:00'),
      totalTasks: rows.length,
      byStatus,
      overdueCount: overdueTasks.length,
      overdueTasks,
      doneToday,
      doneThisWeek,
      doneTotal,
      onTimeRatePct,
      byOwner,
      rows,
    };
  } catch (e) {
    return {
      ok: false,
      sheetId: TASK_LEDGER_SHEET_ID,
      sheetUrl: TASK_LEDGER_URL,
      error: e.message,
      fetchedAt: new Date(Date.now() + 7 * 3600 * 1000).toISOString().replace('Z', '+07:00'),
      totalTasks: 0,
      byStatus: {},
      overdueCount: 0,
      overdueTasks: [],
      doneToday: 0,
      doneThisWeek: 0,
      onTimeRatePct: 0,
      byOwner: {},
      rows: [],
    };
  } finally {
    if (fs.existsSync(tmpXlsx)) try { fs.unlinkSync(tmpXlsx); } catch {}
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  console.log(JSON.stringify(readTaskLedgerStats(), null, 2));
}
