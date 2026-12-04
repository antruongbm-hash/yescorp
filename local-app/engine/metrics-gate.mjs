import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const METRICS_PATH = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ', '00-So-tong', 'metrics-weekly.json');
const REPORT_MD_PATH = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ', '00-So-tong', 'METRICS-QUALITY-GATE.md');

const data = JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8').replace(/^\uFEFF/, ''));

const evaluated = (data.pages || []).map((p) => {
  const profit = Number((p.revenueUsd ?? 0) - (p.costUsd ?? 0));
  p.profitUsd = profit;
  const hasSource = Boolean(p.verifiedSource && !p.verifiedSource.startsWith('Chờ'));
  const eligible = p.daysTracked >= 28 && profit > 0 && hasSource;
  if (p.status !== 'PAUSED_EVERGREEN') {
    p.status = eligible ? 'ELIGIBLE_TO_SCALE' : 'HOLD_COLLECTING_DATA';
  }
  return {
    id: p.id,
    name: p.name,
    daysTracked: p.daysTracked,
    profitUsd: profit,
    eligibleToScale: eligible,
    status: p.status,
  };
});

const md = [
  '# CI-2: BẢNG SỐ LIỆU THẬT QUALITY GATE (AUDIT-002)',
  '',
  `> Cập nhật tự động: ${new Date().toISOString()} · Quy tắc cứng: \`daysTracked >= 28\` và \`Profit > 0\` mới được đề xuất scale.`,
  '',
  '| Page / Mô hình | Số ngày đo | Doanh thu (USD) | Chi phí (USD) | Lợi nhuận (USD) | Trạng thái Quality Gate | Nguồn kiểm chứng |',
  '|---|---|---|---|---|---|---|',
  ...(data.pages || []).map((p) => `| **${p.name}** | ${p.daysTracked}/28 | ${p.revenueUsd} | ${p.costUsd} | ${p.profitUsd} | \`${p.status}\` | ${p.verifiedSource} |`),
].join('\n');

fs.writeFileSync(METRICS_PATH, JSON.stringify(data, null, 2), 'utf8');
fs.writeFileSync(REPORT_MD_PATH, md, 'utf8');
console.log(JSON.stringify({ ok: true, checkedPages: evaluated.length, results: evaluated }, null, 2));
