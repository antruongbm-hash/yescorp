#!/usr/bin/env node
/**
 * q6-macro-feed.mjs — Live Macro & 9 Asset Rooms Data Fetcher (Q6 Antigravity Axis)
 * Spec: Q6-KHUNG-HOC-THI-TRUONG-TOAN-CAU-V1-MUSE.md (Mục 6)
 *
 * Rules:
 *  - Every series records: id, layer/room, source, url, fetchedAt, dataDate, value, unit, allowedLatency, status
 *  - NEVER invent or extrapolate missing values: unavailable feeds are marked "KHÔNG ĐO ĐƯỢC"
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const TRADING_DIR = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ', '00-So-tong', 'TRI-THUC-TIEU-DE', '05-trading');
const SNAPSHOT_JSON = path.join(TRADING_DIR, 'q6-macro-snapshot.json');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AI-CORP-Q6-MacroFeed/1.0',
  'Accept': 'application/json,text/csv,*/*',
};

async function fetchWithTimeout(url, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

async function fetchFredSeries(seriesId, meta) {
  const url = `https://fred.stlouisfed.org/graph/fredgraph.csv?id=${seriesId}`;
  try {
    const csv = await fetchWithTimeout(url);
    const lines = csv.trim().split(/\r?\n/).slice(1);
    let latest = null;
    let prev = null;
    for (let i = lines.length - 1; i >= 0; i--) {
      const [dt, valStr] = lines[i].split(',');
      const v = Number(valStr);
      if (dt && Number.isFinite(v)) {
        if (!latest) latest = { date: dt, value: v };
        else { prev = { date: dt, value: v }; break; }
      }
    }
    if (!latest) throw new Error('No numeric data');
    const change = prev ? Math.round((latest.value - prev.value) * 10000) / 10000 : null;
    return {
      ...meta,
      source: 'FRED (St. Louis Fed)',
      url,
      dataDate: latest.date,
      value: latest.value,
      prevValue: prev?.value ?? null,
      change,
      status: 'MEASURED',
    };
  } catch (e) {
    return { ...meta, source: 'FRED (St. Louis Fed)', url, value: null, dataDate: null, status: 'KHÔNG ĐO ĐƯỢC', error: e.message };
  }
}

async function fetchYahooSymbol(symbol, meta) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`;
  try {
    const raw = await fetchWithTimeout(url);
    const json = JSON.parse(raw);
    const r = json?.chart?.result?.[0];
    const closes = r?.indicators?.quote?.[0]?.close || [];
    const tsList = r?.timestamp || [];
    const pairs = [];
    for (let i = 0; i < tsList.length; i++) {
      const c = closes[i];
      if (Number.isFinite(c)) {
        pairs.push({ date: new Date(tsList[i] * 1000).toISOString().slice(0, 10), value: Math.round(c * 10000) / 10000 });
      }
    }
    if (!pairs.length) throw new Error('Empty chart closes');
    const latest = pairs[pairs.length - 1];
    const weekAgo = pairs[Math.max(0, pairs.length - 6)];
    const wkPct = weekAgo && weekAgo.value ? Math.round(((latest.value - weekAgo.value) / weekAgo.value) * 10000) / 100 : null;
    return {
      ...meta,
      source: 'Yahoo Finance Chart API',
      url,
      dataDate: latest.date,
      value: latest.value,
      weeklyChangePct: wkPct,
      status: 'MEASURED',
    };
  } catch (e) {
    return { ...meta, source: 'Yahoo Finance Chart API', url, value: null, dataDate: null, status: 'KHÔNG ĐO ĐƯỢC', error: e.message };
  }
}

async function fetchCryptoPack() {
  const results = [];
  const cgUrl = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether,usd-coin&vs_currencies=usd&include_24hr_change=true&include_market_cap=true';
  try {
    const data = JSON.parse(await fetchWithTimeout(cgUrl));
    const stableCapB = Math.round((((data.tether?.usd_market_cap || 0) + (data['usd-coin']?.usd_market_cap || 0)) / 1e9) * 100) / 100;
    results.push({
      id: 'P8_BTC', layer: 'P8 Crypto', name: 'Bitcoin (BTC/USD)', unit: 'USD', allowedLatency: 'Daily / Realtime',
      source: 'CoinGecko API', url: cgUrl, dataDate: new Date().toISOString().slice(0, 10),
      value: data.bitcoin?.usd ?? null, change24hPct: data.bitcoin?.usd_24h_change ? Math.round(data.bitcoin.usd_24h_change * 100) / 100 : null,
      status: Number.isFinite(data.bitcoin?.usd) ? 'MEASURED' : 'KHÔNG ĐO ĐƯỢC',
    });
    results.push({
      id: 'P8_ETH', layer: 'P8 Crypto', name: 'Ethereum (ETH/USD)', unit: 'USD', allowedLatency: 'Daily / Realtime',
      source: 'CoinGecko API', url: cgUrl, dataDate: new Date().toISOString().slice(0, 10),
      value: data.ethereum?.usd ?? null, change24hPct: data.ethereum?.usd_24h_change ? Math.round(data.ethereum.usd_24h_change * 100) / 100 : null,
      status: Number.isFinite(data.ethereum?.usd) ? 'MEASURED' : 'KHÔNG ĐO ĐƯỢC',
    });
    results.push({
      id: 'P8_STABLECAP', layer: 'P8 Crypto', name: 'Stablecoin Supply Proxy (USDT+USDC)', unit: 'B USD', allowedLatency: 'Daily',
      source: 'CoinGecko API', url: cgUrl, dataDate: new Date().toISOString().slice(0, 10),
      value: stableCapB || null, status: stableCapB > 0 ? 'MEASURED' : 'KHÔNG ĐO ĐƯỢC',
    });
  } catch (e) {
    results.push({ id: 'P8_COINGECKO', layer: 'P8 Crypto', name: 'BTC/ETH/Stablecoin', source: 'CoinGecko API', url: cgUrl, status: 'KHÔNG ĐO ĐƯỢC', error: e.message });
  }

  const fngUrl = 'https://api.alternative.me/fng/?limit=2';
  try {
    const fng = JSON.parse(await fetchWithTimeout(fngUrl));
    const latest = fng?.data?.[0];
    results.push({
      id: 'T5_CRYPTO_FNG', layer: 'T5 / P8 Sentiment', name: 'Crypto Fear & Greed Index', unit: '0-100', allowedLatency: 'Daily',
      source: 'Alternative.me', url: fngUrl,
      dataDate: latest?.timestamp ? new Date(Number(latest.timestamp) * 1000).toISOString().slice(0, 10) : null,
      value: latest ? Number(latest.value) : null, classification: latest?.value_classification || null,
      status: latest ? 'MEASURED' : 'KHÔNG ĐO ĐƯỢC',
    });
  } catch (e) {
    results.push({ id: 'T5_CRYPTO_FNG', layer: 'T5 / P8 Sentiment', name: 'Crypto Fear & Greed Index', source: 'Alternative.me', url: fngUrl, status: 'KHÔNG ĐO ĐƯỢC', error: e.message });
  }
  return results;
}

export async function runMacroFeed() {
  const fetchedAt = new Date().toISOString();
  const fredTasks = [
    fetchFredSeries('WALCL', { id: 'T1_FED_ASSETS', layer: 'T1 Thanh khoản', name: 'Fed Total Assets (WALCL)', unit: 'M USD', allowedLatency: 'Tuần (Thứ 5)' }),
    fetchFredSeries('WTREGEN', { id: 'T1_TGA', layer: 'T1 Thanh khoản', name: 'Treasury General Account (TGA)', unit: 'M USD', allowedLatency: 'Tuần' }),
    fetchFredSeries('RRPONTSYD', { id: 'T1_RRP', layer: 'T1 Thanh khoản', name: 'Overnight Reverse Repo (RRP)', unit: 'B USD', allowedLatency: 'Daily (T+1)' }),
    fetchFredSeries('DGS2', { id: 'T2_US2Y', layer: 'T2 Lãi suất', name: 'US 2Y Treasury Yield', unit: '%', allowedLatency: 'Daily (T+1)' }),
    fetchFredSeries('DGS10', { id: 'T2_US10Y', layer: 'T2 Lãi suất & P2', name: 'US 10Y Treasury Yield', unit: '%', allowedLatency: 'Daily (T+1)' }),
    fetchFredSeries('DGS30', { id: 'T2_US30Y', layer: 'T2 Lãi suất & P2', name: 'US 30Y Treasury Yield', unit: '%', allowedLatency: 'Daily (T+1)' }),
    fetchFredSeries('DFII10', { id: 'T2_REAL10Y', layer: 'T2 Lãi suất thực & P6', name: 'US 10Y TIPS Real Yield', unit: '%', allowedLatency: 'Daily (T+1)' }),
    fetchFredSeries('BAMLH0A0HYM2', { id: 'T2_HY_SPREAD', layer: 'T2 Tín dụng & P9', name: 'ICE BofA US High Yield OAS', unit: '%', allowedLatency: 'Daily (T+1)' }),
    fetchFredSeries('BAMLC0A0CM', { id: 'T2_IG_SPREAD', layer: 'T2 Tín dụng', name: 'ICE BofA US Corporate IG OAS', unit: '%', allowedLatency: 'Daily (T+1)' }),
  ];

  const yahooTasks = [
    fetchYahooSymbol('DX-Y.NYB', { id: 'T3_DXY', layer: 'T3 USD & Tỷ giá', name: 'US Dollar Index (DXY)', unit: 'pts', allowedLatency: 'Daily' }),
    fetchYahooSymbol('JPY=X', { id: 'T3_USDJPY', layer: 'T3 USD & Tỷ giá', name: 'USD/JPY (Carry Gauge)', unit: 'JPY', allowedLatency: 'Daily' }),
    fetchYahooSymbol('VND=X', { id: 'T3_USDVND', layer: 'T3 USD & Tỷ giá', name: 'USD/VND Tham chiếu thị trường', unit: 'VND', allowedLatency: 'Daily' }),
    fetchYahooSymbol('BIL', { id: 'P1_TBILL_ETF', layer: 'P1 Tiền mặt / T-bill', name: 'SPDR 1-3M T-Bill ETF (BIL)', unit: 'USD', allowedLatency: 'Daily' }),
    fetchYahooSymbol('TLT', { id: 'P2_TLT', layer: 'P2 Trái phiếu dài hạn', name: 'iShares 20+ Year Treasury (TLT)', unit: 'USD', allowedLatency: 'Daily' }),
    fetchYahooSymbol('^GSPC', { id: 'P3_SP500', layer: 'P3 Cổ phiếu Mỹ', name: 'S&P 500 Index', unit: 'pts', allowedLatency: 'Daily' }),
    fetchYahooSymbol('^IXIC', { id: 'P3_NASDAQ', layer: 'P3 Cổ phiếu Mỹ', name: 'Nasdaq Composite', unit: 'pts', allowedLatency: 'Daily' }),
    fetchYahooSymbol('^STOXX50E', { id: 'P4_EUROSTOXX', layer: 'P4 Cổ phiếu Âu/Nhật', name: 'Euro Stoxx 50', unit: 'pts', allowedLatency: 'Daily' }),
    fetchYahooSymbol('^N225', { id: 'P4_NIKKEI', layer: 'P4 Cổ phiếu Âu/Nhật', name: 'Nikkei 225', unit: 'pts', allowedLatency: 'Daily' }),
    fetchYahooSymbol('EEM', { id: 'P5_EEM', layer: 'P5 EM + VN', name: 'iShares MSCI Emerging Markets (EEM)', unit: 'USD', allowedLatency: 'Daily' }),
    fetchYahooSymbol('VNM', { id: 'P5_VNM_ETF', layer: 'P5 EM + VN', name: 'VanEck Vietnam ETF (VNM proxy)', unit: 'USD', allowedLatency: 'Daily' }),
    fetchYahooSymbol('GC=F', { id: 'P6_GOLD', layer: 'P6 Vàng', name: 'Gold Futures (COMEX)', unit: 'USD/oz', allowedLatency: 'Daily' }),
    fetchYahooSymbol('BZ=F', { id: 'P7_BRENT', layer: 'P7 Dầu & Hàng hóa', name: 'Brent Crude Oil Futures', unit: 'USD/bbl', allowedLatency: 'Daily' }),
    fetchYahooSymbol('HG=F', { id: 'P7_COPPER', layer: 'P7 Dầu & Hàng hóa', name: 'Copper Futures (COMEX)', unit: 'USD/lb', allowedLatency: 'Daily' }),
  ];

  const [fredRes, yahooRes, cryptoRes] = await Promise.all([
    Promise.all(fredTasks),
    Promise.all(yahooTasks),
    fetchCryptoPack(),
  ]);

  const series = [...fredRes, ...yahooRes, ...cryptoRes];
  const byId = Object.fromEntries(series.map((s) => [s.id, s]));

  // Derived verifiable metrics strictly from measured series
  const derived = [];
  if (byId.T1_FED_ASSETS?.status === 'MEASURED' && byId.T1_TGA?.status === 'MEASURED' && byId.T1_RRP?.status === 'MEASURED') {
    const netLiqB = Math.round(((byId.T1_FED_ASSETS.value / 1000) - (byId.T1_TGA.value / 1000) - byId.T1_RRP.value) * 100) / 100;
    derived.push({
      id: 'T1_NET_LIQUIDITY',
      layer: 'T1 Thanh khoản',
      name: 'US Net Liquidity (Fed Assets - TGA - RRP)',
      value: netLiqB,
      unit: 'B USD',
      dataDate: [byId.T1_FED_ASSETS.dataDate, byId.T1_TGA.dataDate, byId.T1_RRP.dataDate].sort().reverse()[0],
      source: 'Derived from FRED WALCL, WTREGEN, RRPONTSYD',
      status: 'MEASURED',
    });
  }
  if (byId.T2_US10Y?.status === 'MEASURED' && byId.T2_US2Y?.status === 'MEASURED') {
    const spread2s10s = Math.round((byId.T2_US10Y.value - byId.T2_US2Y.value) * 1000) / 1000;
    derived.push({
      id: 'T2_CURVE_2S10S',
      layer: 'T2 Lãi suất',
      name: 'US Yield Curve Spread (10Y - 2Y)',
      value: spread2s10s,
      unit: '%',
      dataDate: byId.T2_US10Y.dataDate,
      source: 'Derived from FRED DGS10 - DGS2',
      status: 'MEASURED',
    });
  }

  // Honest "KHÔNG ĐO ĐƯỢC" registry (per Muse Spec Mục 6)
  const unmeasurableRegistry = [
    { id: 'T1_TBILL_ISSUANCE_WEEKLY', layer: 'T1', name: 'Phát hành T-bill ròng tuần tới (forward)', reason: 'KHÔNG ĐO ĐƯỢC tự động real-time không khóa API; chỉ lấy lịch TBAC/Treasury hàng quý & theo dõi TGA hàng tuần' },
    { id: 'T2_CME_FEDWATCH_API', layer: 'T2', name: 'Xác suất lãi suất CME FedWatch Futures', reason: 'KHÔNG ĐO ĐƯỢC trực tiếp qua API miễn phí (Cloudflare block/trả phí CME DataMine); đối chiếu bằng tay trước FOMC hoặc lấy ZQ futures' },
    { id: 'T3_CARRY_POSITIONING_GLOBAL', layer: 'T3', name: 'Vị thế Yen Carry toàn cầu (OTC FX)', reason: 'KHÔNG ĐO ĐƯỢC vị thế OTC; CFTC COT JPY futures có độ trễ 3-5 ngày (chỉ công bố thứ Sáu cho thứ Ba)' },
    { id: 'T5_DEALER_GAMMA_CTA', layer: 'T5', name: 'Dealer Gamma Exposure (GEX) & CTA Flow daily', reason: 'KHÔNG ĐO ĐƯỢC từ nguồn miễn phí chuẩn xác; cần gói SpotGamma/Goldman PB — chỉ ghi nhận khi có tường thuật uy tín' },
    { id: 'T5_VN_MARGIN_DAILY', layer: 'T5', name: 'Dư nợ Margin toàn thị trường VN hàng ngày', reason: 'KHÔNG ĐO ĐƯỢC hàng ngày; chỉ công bố theo quý trong BCTC CTCK (độ trễ quý)' },
    { id: 'P9_PRIVATE_CREDIT_WEEKLY', layer: 'P9', name: 'Dòng tiền Tín dụng tư nhân / BĐS toàn cầu theo tuần', reason: 'KHÔNG ĐO ĐƯỢC giá mark-to-market hàng tuần; dùng proxy HY OAS Spread (BAMLH0A0HYM2) + tin tức' },
  ];

  const measuredCount = series.filter((s) => s.status === 'MEASURED').length;
  const payload = {
    version: '1.0.0',
    taskId: '20261130-hoc-thi-truong-toan-cau-01',
    fetchedAt,
    summary: {
      totalSeriesAttempted: series.length,
      measuredCount,
      failedOrUnavailableCount: series.length - measuredCount,
      derivedCount: derived.length,
      structurallyUnmeasurableCount: unmeasurableRegistry.length,
    },
    derived,
    series,
    unmeasurableRegistry,
  };

  fs.mkdirSync(TRADING_DIR, { recursive: true });
  fs.writeFileSync(SNAPSHOT_JSON, JSON.stringify(payload, null, 2), 'utf8');
  return payload;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  const res = await runMacroFeed();
  console.log(JSON.stringify({ ok: true, fetchedAt: res.fetchedAt, summary: res.summary, derived: res.derived }, null, 2));
}
