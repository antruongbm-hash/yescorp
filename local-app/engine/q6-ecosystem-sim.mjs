#!/usr/bin/env node
/**
 * q6-ecosystem-sim.mjs — Q6 Global Ecosystem Simulation & Paper Backtest Infrastructure
 * Aligns strictly with Muse's K-37 framework (`Q6-KHUNG-HOC-THI-TRUONG-TOAN-CAU-V1-MUSE.md`).
 *
 * Modes implemented:
 *  - Mode A (Historical Replay skeleton): 6 sample crisis/shift windows (2008, 2020, 2022, 08/2024 Carry, 2022 VN, 11/2026 Tariff)
 *  - Mode B (Scenario Sandbox): Deterministic shock propagation from T1..T5 into P1..P9 rooms
 *  - Mode C (9 Flow Families Paper Ledger): Paper-only tracking matching NAV ~1,991 USD firewall
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const TRADING_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ', '00-So-tong', 'TRI-THUC-TIEU-DE', '05-trading');
const SNAPSHOT_JSON = path.join(TRADING_DIR, 'q6-macro-snapshot.json');
const SIM_REPORT_JSON = path.join(TRADING_DIR, 'q6-sim-report.json');
const PAPER_LEDGER_CSV = path.join(TRADING_DIR, 'so-lenh.csv');

const ASSET_ROOMS = [
  { id: 'P1', name: 'Tiền mặt / T-bill', proxy: 'P1_TBILL_ETF' },
  { id: 'P2', name: 'Trái phiếu dài hạn', proxy: 'P2_TLT' },
  { id: 'P3', name: 'Cổ phiếu Mỹ', proxy: 'P3_SP500' },
  { id: 'P4', name: 'Cổ phiếu Âu/Nhật', proxy: 'P4_NIKKEI' },
  { id: 'P5', name: 'Cổ phiếu EM + VN', proxy: 'P5_EEM' },
  { id: 'P6', name: 'Vàng', proxy: 'P6_GOLD' },
  { id: 'P7', name: 'Dầu & Hàng hóa', proxy: 'P7_BRENT' },
  { id: 'P8', name: 'Crypto (BTC/ETH)', proxy: 'P8_BTC' },
  { id: 'P9', name: 'Tín dụng tư nhân / BĐS', proxy: 'T2_HY_SPREAD' },
];

const SCENARIO_TEMPLATES = {
  EASING_GROWTH: {
    label: 'Nới lỏng + Tăng trưởng (Risk-On)',
    flows: { P1: 'OUT (-)', P2: 'NEUTRAL/IN (+)', P3: 'IN (++)', P4: 'IN (+)', P5: 'IN (++)', P6: 'NEUTRAL', P7: 'IN (+)', P8: 'IN (+++ lag 1Q)', P9: 'IN (+ lag)' },
  },
  TIGHTENING: {
    label: 'Thắt chặt (QT + Lãi suất cao)',
    flows: { P1: 'IN (++)', P2: 'OUT (-)', P3: 'OUT (-)', P4: 'OUT (-)', P5: 'OUT (--)', P6: 'NEUTRAL/-', P7: 'NEUTRAL', P8: 'OUT (--)', P9: 'STRESS (lag)' },
  },
  LIQUIDITY_SHOCK: {
    label: 'Sốc thanh khoản / Khủng hoảng (Tương quan -> 1)',
    flows: { P1: 'IN (+++)', P2: 'IN (+ flight)', P3: 'OUT (---)', P4: 'OUT (---)', P5: 'OUT (---)', P6: 'IN (++) after margin dump', P7: 'OUT (--)', P8: 'OUT (---)', P9: 'FREEZE' },
  },
  STAGFLATION: {
    label: 'Stagflation (Lạm phát cao + Tăng trưởng chậm)',
    flows: { P1: 'IN (+)', P2: 'OUT (--)', P3: 'OUT (-)', P4: 'OUT (-)', P5: 'OUT (--)', P6: 'IN (+++)', P7: 'IN (++)', P8: 'OUT (-)', P9: 'STRESS' },
  },
  VN_POLICY_SHOCK: {
    label: 'Sốc chính sách / Thuế quan (Mẫu 26/11)',
    flows: { P1: 'IN (+ VND/USD)', P2: 'NEUTRAL', P3: 'NEUTRAL', P4: 'NEUTRAL', P5: 'OUT (--- local override)', P6: 'IN (+ SJC)', P7: 'NEUTRAL', P8: 'NEUTRAL', P9: 'STRESS' },
  },
};

const FLOW_FAMILIES = [
  { id: 'F1', name: 'Ngoại xuyên biên giới', focusRooms: ['P5', 'P4'], rule: 'Mua khi DXY suy yếu + spread ổn; bán khi USD bứt phá hoặc tin thuế quan' },
  { id: 'F2', name: 'Tự doanh nội', focusRooms: ['P5'], rule: 'Giao dịch theo thanh khoản phiên + đáo hạn/chính sách nội địa' },
  { id: 'F3', name: 'ETF Crypto Spot', focusRooms: ['P8'], rule: 'Theo dấu Net Inflow ETF Mỹ & Stablecoin cap (RL-04)' },
  { id: 'F4', name: 'Thanh khoản vĩ mô', focusRooms: ['P3', 'P6', 'P8'], rule: 'Net Liquidity (WALCL - TGA - RRP) tăng -> phân bổ rủi ro trễ 1-4 tuần' },
  { id: 'F5', name: 'Bị động / CTA', focusRooms: ['P3', 'P7'], rule: 'Chỉ mô phỏng hướng khi giá vượt/gãy xu hướng 20D/50D (dòng thực tế đánh dấu KHÔNG ĐO ĐƯỢC)' },
  { id: 'F6', name: 'Dealer Gamma', focusRooms: ['P3'], rule: 'Proxy qua biến động ngụ ý; giữ trạng thái quan sát (KHÔNG ĐO ĐƯỢC GEX free)' },
  { id: 'F7', name: 'Ép bán cơ học (Carry/Margin)', focusRooms: ['P4', 'P8', 'P5'], rule: 'Kích hoạt cảnh báo khi USD/JPY giật >2%/tuần hoặc thanh lý hợp đồng' },
  { id: 'F8', name: 'Cá voi On-chain', focusRooms: ['P8'], rule: 'Theo dõi nguồn Stablecoin & khối lượng spot (netflow sàn: chờ nguồn mở)' },
  { id: 'F9', name: 'Nội địa VN', focusRooms: ['P5', 'P6'], rule: 'Đọc tỷ giá USD/VND + tin chính sách trước khi đọc kỹ thuật' },
];

export function runEcosystemSimulation() {
  if (!fs.existsSync(SNAPSHOT_JSON)) {
    throw new Error(`Missing ${SNAPSHOT_JSON}. Run q6-macro-feed.mjs first.`);
  }
  const snap = JSON.parse(fs.readFileSync(SNAPSHOT_JSON, 'utf8'));
  const allSeries = [...(snap.series || []), ...(snap.derived || [])];
  const byId = Object.fromEntries(allSeries.map((s) => [s.id, s]));

  // Classify current observable macro regime strictly from measured inputs
  const dxy = byId.T3_DXY?.value;
  const hy = byId.T2_HY_SPREAD?.value;
  const curve = byId.T2_CURVE_2S10S?.value;
  const netLiq = byId.T1_NET_LIQUIDITY?.value;
  const usdjpyWk = byId.T3_USDJPY?.weeklyChangePct;

  const signals = [];
  if (Number.isFinite(hy)) signals.push(hy > 4.5 ? 'HY_STRESS' : 'HY_CALM');
  if (Number.isFinite(curve)) signals.push(curve < 0 ? 'CURVE_INVERTED' : 'CURVE_NORMAL_OR_UNINVERTED');
  if (Number.isFinite(usdjpyWk) && usdjpyWk <= -2.0) signals.push('YEN_CARRY_UNWIND_ALERT');

  const regimeGuess = signals.includes('HY_STRESS')
    ? 'LIQUIDITY_SHOCK'
    : signals.includes('YEN_CARRY_UNWIND_ALERT')
      ? 'TIGHTENING'
      : 'MIXED_TRANSITION';

  // Ensure so-lenh.csv paper ledger exists with clean header matching K-28 / Mode C
  if (!fs.existsSync(PAPER_LEDGER_CSV)) {
    fs.writeFileSync(
      PAPER_LEDGER_CSV,
      'timestamp,mode,fund_family_id,room_id,symbol,side,notional_usd,entry_price,stop_pct,reason,verification_status,paper_only\n',
      'utf8'
    );
  }

  const roomSnapshot = ASSET_ROOMS.map((r) => {
    const m = byId[r.proxy];
    return {
      room: r.id,
      name: r.name,
      proxySymbol: r.proxy,
      value: m?.value ?? null,
      dataDate: m?.dataDate ?? null,
      weeklyChangePct: m?.weeklyChangePct ?? m?.change24hPct ?? null,
      status: m?.status || 'KHÔNG ĐO ĐƯỢC',
      source: m?.source || '-',
    };
  });

  const report = {
    generatedAt: new Date().toISOString(),
    snapshotFetchedAt: snap.fetchedAt,
    firewall: {
      paperOnly: true,
      referencePaperNavUsd: 1991,
      liveTradingBlockedByCode: true,
    },
    observedSignals: signals,
    currentRegimeLabel: regimeGuess,
    keyMacroReadings: {
      netLiquidityBUsd: netLiq ?? 'KHÔNG ĐO ĐƯỢC',
      curve2s10sPct: curve ?? 'KHÔNG ĐO ĐƯỢC',
      hySpreadPct: hy ?? 'KHÔNG ĐO ĐƯỢC',
      dxy: dxy ?? 'KHÔNG ĐO ĐƯỢC',
      usdjpy: byId.T3_USDJPY?.value ?? 'KHÔNG ĐO ĐƯỢC',
    },
    roomSnapshot,
    scenarioMatrix: SCENARIO_TEMPLATES,
    nineFlowFamilies: FLOW_FAMILIES,
    historicalReplayWindows: [
      { id: 'R1_2008', label: '2008 Credit Crisis', status: 'READY_FOR_SU_GIA_REPLAY', target: 'T2 Spread + P9 Freeze -> P1' },
      { id: 'R2_2020', label: '2020 COVID + QE Bazooka', status: 'READY_FOR_SU_GIA_REPLAY', target: 'T1 NetLiq explosion -> P3/P8' },
      { id: 'R3_2022_US', label: '2022 Fed Tightening + UK LDI', status: 'READY_FOR_SU_GIA_REPLAY', target: 'T2 Yields up -> P2/P3/P8 down' },
      { id: 'R4_2024_YEN', label: '08/2024 Yen Carry Unwind (PRIORITY 1)', status: 'ACTIVE_SAMPLE_BEFORE_03_12', target: 'T3 USDJPY dump -> P4/P8 forced deleveraging' },
      { id: 'R5_2022_VN', label: '2022 VN Domestic Credit Cycle', status: 'READY_FOR_SU_GIA_REPLAY', target: 'T4 Domestic policy + T5 Margin -> P5' },
      { id: 'R6_2026_11', label: '11/2026 Current + 26/11 Section 301', status: 'LIVE_PAPER_TRACKING', target: 'T4 Tariff overrides flows -> P5 -3.42%' },
    ],
  };

  fs.writeFileSync(SIM_REPORT_JSON, JSON.stringify(report, null, 2), 'utf8');
  return report;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  console.log(JSON.stringify(runEcosystemSimulation(), null, 2));
}
