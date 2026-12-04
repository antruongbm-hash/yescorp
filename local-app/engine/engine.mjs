#!/usr/bin/env node
/* =====================================================================
   AI CORP ENGINE — chạy đội AI thật trên máy Mac của chủ Văn Phòng.

   • Mỗi tài khoản Muse = 1 hồ sơ Chrome riêng (profiles/<id>), đăng nhập 1 lần.
   • Engine điều khiển giao diện chat muse.ai thật qua Chrome DevTools Protocol
     (tham khảo cách làm của github.com/Nbill27/muse-opencode — viết lại, không chép code).
   • Cầu nối với app A.I CORP là thư mục Google Drive đồng bộ về máy:
       AI-AGENCY-HQ/00-So-tong/aicorp-config*.json   ← app ghi (phòng, đội, skill, tài khoản)
       AI-AGENCY-HQ/00-So-tong/engine-status.json    → engine ghi (heartbeat, đăng nhập)
       <Phong>/INBOX-viec-moi/*.md                   ← app ghi brief
       <Phong>/QC-noi-bo/<taskId>__SUBMIT__rN.md     → nhân viên nộp QC (trong phòng)
       <Phong>/QC-noi-bo/<taskId>__RETURN__rN.md     → QC trả về sửa (trong phòng)
       <Phong>/OUTBOX-bao-cao/…__<taskId>__APPROVED.md → chỉ khi QC duyệt
   • Không lưu mật khẩu. Không đọc cookie. Session nằm trong hồ sơ Chrome của anh.
   • v1.1: AI HQ duyệt cuối (DECISIONS/), room chat (00-So-tong/CHAT → chat-log.json),
     máy chủ MCP cho Claude / Antigravity / ChatGPT:  node engine.mjs mcp
     cài MCP vào các app:  node engine.mjs install-mcp [claude-desktop|claude-code|antigravity|codex|all]
   Chạy:  node engine.mjs            (vòng làm việc)
          node engine.mjs login <tên tài khoản>   (mở Chrome để đăng nhập thủ công)
          node engine.mjs doctor     (kiểm tra môi trường)
   ===================================================================== */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash as _cH, scryptSync as _scrypt, randomBytes as _rand, createCipheriv as _ciph, createDecipheriv as _deciph } from 'node:crypto';
const createHashSync = k => _cH('sha1').update(String(k)).digest('hex');
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
// Chế độ MCP: stdout dành cho JSON-RPC → mọi log đi stderr
if (process.argv[2] === 'mcp') console.log = (...a) => console.error(...a);
const ENGINE_PATH = fileURLToPath(import.meta.url);

const VERSION = '1.1.0';
// Dữ liệu engine (hồ sơ Chrome, trạng thái) nằm ngoài Drive để session không bị đồng bộ lên mây
const HOME = process.env.AICORP_HOME || path.join(os.homedir(), '.aicorp-engine');
fs.mkdirSync(HOME, { recursive: true });
const CFG_FILE = path.join(HOME, 'engine.config.json');
const STATE_FILE = path.join(HOME, 'engine-state.json');
const PROFILES = path.join(HOME, 'profiles');
const SITE = process.env.AICORP_MUSE_SITE || 'https://muse.ai';
const NEW_THREAD = SITE + '/thread/new';

/* ---------- selectors trên muse.ai (đổi ở đây nếu Muse đổi giao diện) ---------- */
const SEL = { input: 'textarea' };
// Nhiều phiên bản giao diện Muse — thử lần lượt, lấy selector nào có phần tử
const BUBBLE_SELECTORS = ['[data-hatch-assistant-message-body] [data-hatch-markdown-streaming]', '[data-hatch-assistant-message-body] .prose', '[data-hatch-assistant-message-body]', 'div[class*="hatch-agent-bubble-bg"]', '[data-hatch-markdown-streaming]', '[class*="agent-bubble"]', '[data-message-author-role="assistant"]'];
const STOP_SELECTORS = ['button[aria-label*="Stop" i]', 'button[aria-label*="Stopp" i]', 'button[aria-label*="Dừng" i]', 'button[aria-label*="Anhalten" i]', '[data-testid*="stop" i]'];
const LOGIN_HINTS = ['log in', 'sign in', 'create an account', 'use another account', 'đăng nhập'];
const QUOTA_HINTS = ['out of credits', 'usage limit', 'limit reached', 'token limit'];

/* ---------- tiện ích ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const now = () => new Date().toISOString();
const AUDIT_RE = /^(▶|🔎|🏛|✅|↩|⚠|⛔|⊘|🔐|📚|⏻|↗|🧠|📥)/u;
let _auditDirty = false, _auditUpAt = 0;
const auditFile = (t = Date.now()) => { const d = new Date(t); return path.join(HOME, 'audit', `audit-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}.jsonl`); };
function auditWrite(text) { try { const f = auditFile(); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, JSON.stringify({ t: Date.now(), text: String(text).slice(0, 400) }) + '\n'); _auditDirty = true; } catch { } }
const log = (...a) => { console.log(new Date().toLocaleTimeString('vi-VN'), ...a); const m = a.map(x => typeof x === 'string' ? x : (x && x.message) || '').join(' ').trim(); if (AUDIT_RE.test(m)) auditWrite(m); };
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
async function writeAtomic(file, text) { await fsp.mkdir(path.dirname(file), { recursive: true }); const tmp = file + '.tmp-' + process.pid + '-' + Math.random().toString(36).slice(2, 7); await fsp.writeFile(tmp, text); await fsp.rename(tmp, file); }
async function writeFile(file, text) { await fsp.mkdir(path.dirname(file), { recursive: true }); await fsp.writeFile(file, text); }
const slugify = s => String(s || 'viec').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'viec';

/* ---------- cấu hình engine ---------- */
const DEFAULTS = { storage: 'auto', rcloneRemote: 'aicorp:AI-AGENCY-HQ', rclone: '', driveRoot: '', chrome: '', basePort: 19300, pollSeconds: 25, maxReturnRounds: 2, replyTimeoutMinutes: 20, firstTokenSeconds: 300, headless: true, extraArgs: [] };
function loadCfg() { const c = { ...DEFAULTS, ...readJSON(CFG_FILE, {}) }; if (!fs.existsSync(CFG_FILE)) fs.writeFileSync(CFG_FILE, JSON.stringify(c, null, 2)); return c; }
const CFG = loadCfg();

function findDriveRoot() {
  if (CFG.driveRoot && fs.existsSync(CFG.driveRoot)) return CFG.driveRoot;
  const base = path.join(os.homedir(), 'Library', 'CloudStorage');
  let hits = [];
  try {
    for (const acc of fs.readdirSync(base).filter(n => n.startsWith('GoogleDrive-'))) {
      const accDir = path.join(base, acc);
      for (const sub of fs.readdirSync(accDir)) { // "My Drive" / "Drive của tôi" / …
        const p = path.join(accDir, sub, 'AI-AGENCY-HQ');
        if (fs.existsSync(p)) hits.push(p);
      }
    }
  } catch { }
  return hits[0] || '';
}
function findChrome() {
  if (CFG.chrome && fs.existsSync(CFG.chrome)) return CFG.chrome;
  if (process.platform === 'win32') {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    for (const d of roots) for (const sub of [['Google','Chrome'],['Google','Chrome Beta'],['Google','Chrome Dev'],['Chromium']]) {
      const pth = path.join(d, ...sub, 'Application', 'chrome.exe'); if (fs.existsSync(pth)) return pth;
    }
    return '';
  }
  if (process.platform === 'linux') {
    for (const pth of ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/opt/google/chrome/chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/snap/bin/chromium']) if (fs.existsSync(pth)) return pth;
    return '';
  }
  const apps = ['/Applications', path.join(os.homedir(), 'Applications')];
  const names = [['Google Chrome Dev.app', 'Google Chrome Dev'], ['Google Chrome.app', 'Google Chrome'], ['Google Chrome Canary.app', 'Google Chrome Canary'], ['Google Chrome Beta.app', 'Google Chrome Beta'], ['Chromium.app', 'Chromium'], ['Microsoft Edge.app', 'Microsoft Edge']];
  for (const a of apps) for (const [app, bin] of names) { const p = path.join(a, app, 'Contents', 'MacOS', bin); if (fs.existsSync(p)) return p; }
  return '';
}

/* ---------- lưu trữ: Drive desktop (thư mục máy) hoặc rclone (Google Drive API) ---------- */
import { execFile } from 'node:child_process';
function findRclone() {
  const c = [CFG.rclone, path.join(HOME, 'bin', 'rclone'), '/opt/homebrew/bin/rclone', '/usr/local/bin/rclone', path.join(os.homedir(), '.homebrew', 'bin', 'rclone'), '/usr/bin/rclone'];
  return c.find(p => p && fs.existsSync(p)) || '';
}
const errLine = (errOut, err) => { const L = String(errOut || err.message || '').trim().split('\n').filter(l => l && !/client_id, which is being retired/.test(l)); return (L.filter(l => /"reason"|"message"|rateLimit|quota|userRateLimit/i.test(l)).slice(-2).join(' ') || L.filter(l => /CRITICAL|ERROR|Failed|no such host|timeout/i.test(l)).pop() || L.pop() || String(err.message)).trim(); };
// Tự kết nối lại: lỗi mạng/Google tạm thời khi gọi rclone (Drive) → thử lại 3 lần, giãn 5s · 15s · 40s
const TRANSIENT = /root directory ID|no such host|couldn't fetch token|timeout|timed out|TLS handshake|connection (reset|refused)|EOF|rateLimit|RateLimit|quota exceeded|backendError|internalError|50[0-4]|network is unreachable|Command failed: [^\n]*$/i;
const run = async (bin, args, input, timeout = 120000) => {
  const isR = /rclone$/.test(String(bin)), waits = [5000, 15000, 40000];
  for (let i = 0; ; i++) {
    try { return await run1(bin, args, input, timeout); }
    catch (e) { if (!isR || i >= (args[0] === 'lsjson' ? 1 : waits.length) || !TRANSIENT.test(e.message)) throw e; NET_RETRIES++; await sleep(waits[i]); }
  }
};
let NET_RETRIES = 0;
const run1 = (bin, args, input, timeout = 120000) => new Promise((ok, no) => {
  const p = execFile(bin, args, { maxBuffer: 64 * 1024 * 1024, timeout }, (err, out, errOut) => err ? no(new Error(errLine(errOut, err))) : ok(out));
  if (input !== undefined) { p.stdin.end(input); }
});
class LocalStore {
  constructor(root) { this.root = root; this.kind = 'drive-desktop'; this.where = root; }
  async list() { const out = []; const walk = (d, rel, depth) => { if (depth > 4) return; let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
      for (const e of es) { const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(path.join(d, e.name), r, depth + 1); else if (e.isFile()) { const st = fs.statSync(path.join(d, e.name)); out.push({ path: r, name: e.name, mod: st.mtimeMs }); } } };
    walk(this.root, '', 0); return out; }
  async read(f) { return fsp.readFile(path.join(this.root, f.path || f), 'utf8'); }
  async write(rel, text) { await writeAtomic(path.join(this.root, rel), text); }
  async remove(f) { await fsp.rm(path.join(this.root, f.path || f), { force: true }); }
}
class RcloneStore {
  constructor(bin, remote) { this.bin = bin; this.remote = remote.replace(/\/+$/, ''); this.kind = 'rclone'; this.where = remote; }
  async list() { const j = JSON.parse(await run(this.bin, ['lsjson', '-R', '--files-only', '--no-mimetype', '--max-depth', '4', '--exclude', '/*/SKILLS/**', '--exclude', '/*/MEMORY/**', '--exclude', '/00-So-tong/BACKUP/**', '--exclude', '/00-So-tong/AUDIT/**', '--exclude', '/00-So-tong/GOI-PHONG-BAN/**', '--exclude', '/DU-AN/**', '--checkers', '8', this.remote], undefined, 300000)); return j.map(f => ({ path: f.Path, name: f.Name, mod: Date.parse(f.ModTime) || 0, id: f.ID || '' })); }
  // Drive cho phép trùng tên → đọc theo ID (rclone cat theo đường dẫn sẽ gộp các bản trùng)
  async read(f) {
    if (!f.id) return run(this.bin, ['cat', `${this.remote}/${f.path || f}`]);
    const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'aicorp-'));
    try { await run(this.bin, ['backend', 'copyid', this.remote.split(':')[0] + ':', f.id, dir + '/']); const [name] = await fsp.readdir(dir); return await fsp.readFile(path.join(dir, name), 'utf8'); }
    finally { await fsp.rm(dir, { recursive: true, force: true }); }
  }
  async write(rel, text) { await run(this.bin, ['rcat', `${this.remote}/${rel}`], text); }
  async remove(f) { await run(this.bin, ['deletefile', '--drive-use-trash=false', `${this.remote}/${f.path || f}`]); } // xoá hẳn, không vào thùng rác
}
/* ---------- LƯU TRỮ: "Trên máy" (thư mục ~/AI-CORP/AI-AGENCY-HQ là nguồn chính) + sao lưu lên Google Drive / OneDrive bằng rclone ----------
   ~/.aicorp-engine/storage.json do app (bản Mac) ghi: { mode:'local', root, primary:'gdrive'|'onedrive', mirrorAll, clouds:{gdrive:{remote,on}, onedrive:{remote,on}} } */
const STORAGE_FILE = path.join(HOME, 'storage.json');
function storageCfg() {
  const j = readJSON(STORAGE_FILE, {}) || {}, dc = { gdrive: { remote: 'aicorp', type: 'drive', label: 'Google Drive', on: true }, onedrive: { remote: 'aicorp-od', type: 'onedrive', label: 'OneDrive', on: false } };
  const clouds = {}; for (const k of Object.keys(dc)) clouds[k] = { ...dc[k], ...((j.clouds || {})[k] || {}) };
  return { mode: j.mode || '', root: String(j.root || path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ')).replace(/^~(?=\/)/, os.homedir()), primary: j.primary || 'gdrive', mirrorAll: !!j.mirrorAll, sync: j.sync === 'two-way' ? 'two-way' : 'mirror-up', clouds };
}
async function openStore() {
  const SC = storageCfg();
  if (SC.mode === 'local') { fs.mkdirSync(SC.root, { recursive: true }); const ls = new LocalStore(SC.root); ls.kind = 'local'; ls.where = SC.root + ' (trên máy)'; return ls; }
  const mode = CFG.storage;
  if (mode !== 'rclone') { const r = findDriveRoot(); if (r) return new LocalStore(r); if (mode === 'local') return null; }
  const bin = findRclone(); if (!bin) return null;
  try { const remotes = await run(bin, ['listremotes']); if (!remotes.split('\n').includes(CFG.rcloneRemote.split(':')[0] + ':')) return null; } catch { return null; }
  return new RcloneStore(bin, CFG.rcloneRemote);
}

const CLOUD_ST = {}; let _cloudBusy = false, _cloudAt = 0;
async function cloudSync(force) { // sao lưu thành phẩm + báo cáo + bản sao lưu lên mây (chỉ chép thêm, không xoá trên mây)
  const SC = storageCfg(); if (SC.mode !== 'local' || _cloudBusy) return; if (!force && Date.now() - _cloudAt < 3 * 60000) return;
  const bin = findRclone(); if (!bin) return; _cloudBusy = true; _cloudAt = Date.now();
  try {
    let rem = []; try { rem = (await run(bin, ['listremotes'])).split('\n').map(x => x.trim()).filter(Boolean); } catch { }
    for (const [k, c] of Object.entries(SC.clouds)) {
      const s = CLOUD_ST[k] = CLOUD_ST[k] || {}; s.connected = rem.includes(c.remote + ':'); s.remote = c.remote; s.label = c.label; s.on = !!c.on;
      if (!s.connected || !c.on || (k !== SC.primary && !SC.mirrorAll)) continue;
      if (!force && s.pauseUntil && Date.now() < s.pauseUntil) continue; // mây đầy: tạm dừng, không thử lại liên tục
      const twoWay = SC.sync === 'two-way', R = `${c.remote}:AI-AGENCY-HQ`;
      // Loại các thư mục không đồng bộ: nhập tài khoản, file điều khiển runtime, skill/bộ nhớ nội bộ, thùng rác
      const EXC = ['--exclude', '/00-So-tong/POOL-IMPORT/**', '--exclude', '/00-So-tong/engine-command.json', '--exclude', '/00-So-tong/engine-status.json', '--exclude', '/00-So-tong/engine-config-*.json', '--exclude', '**/SKILLS/**', '--exclude', '**/MEMORY/**', '--exclude', '.trash/**'];
      try {
        if (twoWay) {
          // Hai chiều KIỂU GỘP (không xoá): kéo bản mới từ mây về trước, rồi đẩy bản mới từ máy lên. --update = bên nào mới hơn thì giữ.
          await run(bin, ['copy', R, SC.root, '--update', ...EXC, '--transfers', '4', '--checkers', '8'], undefined, 30 * 60000);
          await run(bin, ['copy', SC.root, R, '--update', ...EXC, '--transfers', '4', '--checkers', '8'], undefined, 30 * 60000);
        } else {
          await run(bin, ['copy', SC.root, R, '--filter', '+ /DU-AN/**', '--filter', '+ /*/OUTBOX-bao-cao/**', '--filter', '+ /00-So-tong/BACKUP/**', '--filter', '+ /Pool-Tk/**', '--filter', '- **', '--transfers', '4', '--checkers', '8'], undefined, 30 * 60000);
        }
        s.syncAt = Date.now(); s.mode = twoWay ? 'two-way' : 'mirror-up'; if (s.err) log(`☁️ Đồng bộ ${c.label} chạy lại bình thường`); s.err = ''; s.full = false; s.pauseUntil = 0; }
      catch (e) { const raw = String(e.message || e);
        if (/storageQuotaExceeded|quota has been exceeded|quotaLimitReached|insufficientStorage/i.test(raw)) { const first = !s.full; s.full = true; s.err = `${c.label} hết dung lượng — tạm dừng sao lưu lên mây 6 giờ (file vẫn lưu đủ trên máy)`; s.pauseUntil = Date.now() + 6 * 3600000;
          if (first) { log('☁️', s.err); try { if (TG.loop && TG.owner) tgSend(TG.owner, `☁️ ${s.err}. Dọn bớt ${c.label} hoặc đổi tài khoản trong Setup › Lưu trữ.`).catch(() => { }); } catch { } } }
        else { const m = raw.replace(/\d{4}\/\d\d\/\d\d \d\d:\d\d:\d\d/g, '').replace(/\s+/g, ' ').trim().slice(0, 220); if (m !== s.err) log(`☁️ Sao lưu ${c.label} lỗi:`, m); s.err = m; } }
      if (Date.now() - (s.quotaAt || 0) > 30 * 60000) { try { const q = JSON.parse(await run(bin, ['about', c.remote + ':', '--json'], undefined, 60000)); s.quota = { used: q.used || 0, total: q.total || 0, free: q.free || 0 }; s.quotaAt = Date.now(); } catch { } }
    }
  } finally { _cloudBusy = false; }
}
/* ---------- CDP tối giản (WebSocket có sẵn trong Node ≥ 22) ---------- */
class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.wait = new Map(); this.closed = false; this.subs = new Map();
    ws.addEventListener('message', ev => { const m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString()); if (m.method && this.subs.has(m.method)) for (const fn of this.subs.get(m.method)) { try { fn(m.params || {}); } catch { } } if (m.id && this.wait.has(m.id)) { const { ok, no } = this.wait.get(m.id); this.wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } });
    ws.addEventListener('close', () => { this.closed = true; for (const { no } of this.wait.values()) no(new Error('cdp closed')); this.wait.clear(); });
  }
  on(method, fn) { if (!this.subs.has(method)) this.subs.set(method, new Set()); this.subs.get(method).add(fn); return () => this.subs.get(method).delete(fn); }
  static connect(url) { return new Promise((ok, no) => { const ws = new WebSocket(url); ws.addEventListener('open', () => ok(new CDP(ws)), { once: true }); ws.addEventListener('error', e => no(new Error('cdp connect failed')), { once: true }); }); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((ok, no) => { this.wait.set(id, { ok, no }); setTimeout(() => { if (this.wait.has(id)) { this.wait.delete(id); no(new Error('cdp timeout ' + method)); } }, 60000); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.text || '')); return r.result.value; }
  close() { try { this.ws.close(); } catch { } }
}

/* ---------- Chrome ẩn (headless) ---------- */
// Ẩn mặc định; app Setup › "Hiện cửa sổ Chrome" (showChrome) hoặc engine.config.json "headless": false để hiện
function runMode() { const m = (APP && APP.runMode) || CFG.runMode || (APP && APP.showChrome ? 'window' : 'hidden'); return ['hidden', 'window', 'antidetect'].includes(m) ? m : 'hidden'; }
function chromeHidden() { return CFG.headless !== false && runMode() !== 'window'; }

/* ---------- Antidetect: Dolphin{anty} (khuyên dùng) / AdsPower — mỗi tài khoản Muse = 1 profile antidetect ---------- */
// App Setup › Chế độ chạy › Antidetect: { provider, api, token, profiles: { <accId>: <profileId> } }
function adCfg() { const a = (APP && APP.antidetect) || CFG.antidetect || {}; const provider = a.provider === 'adspower' ? 'adspower' : 'dolphin';
  return { provider, api: (a.api || (provider === 'adspower' ? 'http://local.adspower.net:50325' : 'http://localhost:3001')).replace(/\/$/, ''), token: a.token || '', profiles: a.profiles || {} }; }
function adProfile(acc) { return runMode() === 'antidetect' ? String(adCfg().profiles[acc.id] || '').trim() : ''; }
let AD_STATUS = { ok: null, err: '', at: 0 };
async function adFetch(url, opt = {}) { const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(90000) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { } return { status: r.status, j, t }; }
async function adStart(pid, hidden) {
  const c = adCfg();
  try {
    if (c.provider === 'adspower') {
      const q = new URLSearchParams({ user_id: pid, open_tabs: '1', headless: hidden ? '1' : '0', launch_args: JSON.stringify(['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']) });
      if (c.token) q.set('api_key', c.token);
      let r = await adFetch(`${c.api}/api/v1/browser/start?${q}`, { headers: c.token ? { Authorization: 'Bearer ' + c.token } : {} });
      if (r.j.code !== 0) { const a = await adFetch(`${c.api}/api/v1/browser/active?user_id=${encodeURIComponent(pid)}`); if (a.j.code === 0 && a.j.data && a.j.data.status === 'Active') r = a; else throw new Error('AdsPower: ' + (r.j.msg || r.t.slice(0, 120))); }
      const port = Number(r.j.data.debug_port || String((r.j.data.ws || {}).puppeteer || '').match(/:(\d+)\//)?.[1]);
      AD_STATUS = { ok: true, err: '', at: Date.now() }; return port;
    }
    const url = `${c.api}/v1.0/browser_profiles/${encodeURIComponent(pid)}/start?automation=1${hidden ? '&headless=1' : ''}`;
    let r = await adFetch(url);
    if ((r.status === 401 || /token|unauthori/i.test(r.t)) && c.token) { // Dolphin bản mới: phải đăng nhập Local API bằng token 1 lần
      await adFetch(`${c.api}/v1.0/auth/login-with-token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: c.token }) }); r = await adFetch(url);
    }
    if (!r.j.success || !r.j.automation) throw new Error('Dolphin: ' + (r.j.error || r.j.message || r.t.slice(0, 160) || ('HTTP ' + r.status)) + (/already|running/i.test(r.t) ? ' — đóng profile đang mở tay trong Dolphin rồi thử lại' : ''));
    AD_STATUS = { ok: true, err: '', at: Date.now() }; return Number(r.j.automation.port);
  } catch (e) {
    const msg = /fetch failed|ECONNREFUSED|timeout/i.test(String(e.message)) ? `Không gọi được ${c.provider === 'adspower' ? 'AdsPower' : 'Dolphin Anty'} tại ${c.api} — mở app và đăng nhập` : String(e.message || e);
    AD_STATUS = { ok: false, err: msg, at: Date.now() }; throw new Error(msg);
  }
}
async function adStop(pid) { const c = adCfg(); try { if (c.provider === 'adspower') await adFetch(`${c.api}/api/v1/browser/stop?user_id=${encodeURIComponent(pid)}${c.token ? '&api_key=' + encodeURIComponent(c.token) : ''}`); else await adFetch(`${c.api}/v1.0/browser_profiles/${encodeURIComponent(pid)}/stop`); } catch { } }
let UA_CACHE;
function chromeUA(chrome) { // UA giống Chrome thường (bỏ chữ HeadlessChrome) để Muse không chặn
  if (UA_CACHE !== undefined) return UA_CACHE; UA_CACHE = '';
  try { const v = (execFileSync(chrome, ['--version'], { encoding: 'utf8', timeout: 8000 }).match(/(\d+)\.\d+\.\d+\.\d+/) || [])[1];
    if (v) UA_CACHE = process.platform === 'darwin' ? `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v}.0.0.0 Safari/537.36` : process.platform === 'linux' ? `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v}.0.0.0 Safari/537.36` : `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v}.0.0.0 Safari/537.36`; } catch { }
  return UA_CACHE;
}

/* ---------- 1 tài khoản Muse = 1 Chrome riêng ---------- */
class MuseAccount {
  constructor(acc, index) { this.id = acc.id; this.label = acc.label; this.cookies = acc.cookies || null; this.cookieInjected = false; this.port = this.ownPort = CFG.basePort + index; this.adPid = ''; this.dir = path.join(PROFILES, acc.id); this.proc = null; this.page = null; this.loggedIn = false; this.busy = false; this.lastCheck = null; this.error = ''; this.quota = false; }
  async alive() { try { const r = await fetch(`http://127.0.0.1:${this.port}/json/version`); return r.ok; } catch { return false; } }
  async isHeadless() { // engine ghi dấu (ws id + chế độ) mỗi lần tự mở Chrome; không khớp dấu → không rõ → giữ nguyên (không bật/tắt lại)
    if (this.adPid) return null;
    try { const j = await (await fetch(`http://127.0.0.1:${this.port}/json/version`)).json(); const m = readJSON(path.join(this.dir, '.aicorp-mode.json'), {}); return m.ws && m.ws === j.webSocketDebuggerUrl ? !!m.hidden : null; } catch { return null; } }
  async quit() { // đóng Chrome của riêng hồ sơ này (SIGTERM → Chrome lưu cookie/phiên rồi thoát)
    try { this.page && this.page.close(); } catch { } this.page = null; const _pid = this.proc && this.proc.pid; try { if (process.platform === 'win32' && _pid) { try { spawn('taskkill', ['/PID', String(_pid), '/T', '/F'], { stdio: 'ignore' }); } catch { } } else if (this.proc) this.proc.kill('SIGTERM'); } catch { } this.proc = null;
    if (this.adPid) { await adStop(this.adPid); this.adPid = ''; this.port = this.ownPort; await sleep(1500); return; }
    if (process.platform !== 'win32') { try { await run('pkill', ['-TERM', '-f', `user-data-dir=${this.dir}`]); } catch { } }
    for (let i = 0; i < 20 && await this.alive(); i++) await sleep(500);
  }
  // show=true: cần cửa sổ thật (đăng nhập / người dùng muốn xem). Mặc định chạy ẩn (headless) để màn hình gọn.
  async launch(show = false) {
    const pid = adProfile(this);
    if (pid !== this.adPid && (this.adPid || await this.alive()) && !this.busy) { log(`↔ ${this.label}: đổi sang ${pid ? 'Antidetect' : 'Chrome riêng'}`); await this.quit(); }
    if (pid) { // Antidetect: mở profile qua Local API, lấy cổng DevTools nó cấp
      if (this.adPid === pid && await this.alive()) return;
      this.page = null; this.port = await adStart(pid, false); this.adPid = pid; this.shown = true; this.shownAt = Date.now();
      for (let i = 0; i < 40; i++) { if (await this.alive()) return; await sleep(500); }
      throw new Error('Profile antidetect không mở cổng DevTools ' + this.port);
    }
    const wantHidden = !show && chromeHidden();
    if (await this.alive()) {
      const h = await this.isHeadless();
      if (h === null || h === wantHidden || this.busy) return;
      if (this.switchFail && Date.now() - this.switchFail < 600000) return; // đóng không được → đợi 10 phút rồi thử lại, không lặp
      log(`${wantHidden ? '🙈 Ẩn' : '🪟 Hiện'} Chrome của ${this.label}`); await this.quit();
      if (await this.alive()) { this.switchFail = Date.now(); log(`… ${this.label}: Chrome cũ chưa đóng — giữ nguyên, thử lại sau 10 phút`); return; }
    }
    const chrome = findChrome(); if (!chrome) throw new Error('Không tìm thấy Chrome — đặt đường dẫn "chrome" trong engine.config.json');
    fs.mkdirSync(this.dir, { recursive: true });
    const hidden = wantHidden ? ['--headless=new', '--window-size=1440,960', '--hide-scrollbars', '--mute-audio', ...(chromeUA(chrome) ? [`--user-agent=${chromeUA(chrome)}`] : [])] : [];
    this.shown = !wantHidden; this.shownAt = Date.now();
    this.proc = spawn(chrome, [`--remote-debugging-port=${this.port}`, `--user-data-dir=${this.dir}`, '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', `--window-name=AI CORP · ${this.label}`, ...hidden, ...(CFG.extraArgs || []), NEW_THREAD], { detached: true, stdio: 'ignore' });
    this.proc.unref();
    for (let i = 0; i < 60; i++) { await sleep(500); if (await this.alive()) { try { const j = await (await fetch(`http://127.0.0.1:${this.port}/json/version`)).json(); fs.writeFileSync(path.join(this.dir, '.aicorp-mode.json'), JSON.stringify({ ws: j.webSocketDebuggerUrl, hidden: wantHidden, at: Date.now() })); } catch { } return; } }
    throw new Error('Chrome không mở được cổng DevTools ' + this.port);
  }
  async attach() {
    if (this.page && !this.page.closed) return this.page;
    await this.launch();
    let list = await (await fetch(`http://127.0.0.1:${this.port}/json/list`)).json();
    let t = list.find(x => x.type === 'page' && x.url.startsWith(SITE)) || list.find(x => x.type === 'page');
    if (!t) { t = await (await fetch(`http://127.0.0.1:${this.port}/json/new?${encodeURIComponent(NEW_THREAD)}`, { method: 'PUT' })).json(); }
    this.page = await CDP.connect(t.webSocketDebuggerUrl);
    await this.page.send('Page.enable'); await this.page.send('Runtime.enable');
    return this.page;
  }
  async pageState() {
    const p = await this.attach();
    return p.eval(`(() => { const b = document.body ? document.body.innerText : ''; const h = document.querySelector('[data-hatch-shell-hydration-state]');
      return { url: location.href, hasInput: !!document.querySelector(${JSON.stringify(SEL.input)}),
        ready: document.readyState === 'complete' && !!document.querySelector(${JSON.stringify(SEL.input)}) && (!h || h.getAttribute('data-hatch-shell-hydration-state') === 'hydrated') && !b.includes('Connecting...'),
        head: b.slice(0, 1200).toLowerCase() }; })()`);
  }
  async injectCookies() {
    if (!this.cookies || this.cookieInjected) return;
    const p = await this.attach();
    try { await p.send('Network.enable'); } catch (e) { }
    const exp = Math.floor(Date.now() / 1000) + 30 * 86400;
    for (const [name, value] of Object.entries(this.cookies)) {
      if (!value) continue;
      for (const domain of ['.muse.ai', 'muse.ai']) { // giá trị đặt nguyên văn như trong Cookie header (không giải mã %XX)
        try { await p.send('Network.setCookie', { name, value, domain, path: '/', secure: true, expires: exp }); } catch (e) { }
      }
    }
    this.cookieInjected = true;
    await p.send('Page.navigate', { url: NEW_THREAD }); await sleep(2800);
  }
  // Đang đăng nhập → chép cookie hiện tại của Chrome vào accounts.json (quyền 600), tối đa 6 giờ/lần, để file luôn là phiên mới nhất (Pool Tk sao lưu bản này)
  async refreshCookies() {
    if (this._ckAt && Date.now() - this._ckAt < 6 * 3600000) return; this._ckAt = Date.now();
    const p = await this.attach(); const r = await p.send('Network.getCookies', { urls: [SITE, SITE.replace('://', '://www.')] });
    const ck = {}; for (const c of (r && r.cookies) || []) if (/muse\.ai$/.test(c.domain.replace(/^\./, ''))) ck[c.name] = c.value;
    if (!Object.keys(ck).length) return;
    const af = path.join(HOME, 'accounts.json'); const cur = readJSON(af, []); if (!Array.isArray(cur)) return; const rec = cur.find(a => a.id === this.id); if (!rec) return;
    if (JSON.stringify(rec.cookies || {}) === JSON.stringify(ck)) return;
    rec.cookies = ck; rec.cookiesAt = new Date().toISOString(); this.cookies = ck;
    fs.writeFileSync(af, JSON.stringify(cur, null, 1)); fs.chmodSync(af, 0o600); log(`🔐 Cập nhật phiên đăng nhập mới của ${this.label} vào máy`);
  }
  async sessionInfo() {
    const p = await this.attach();
    return p.eval(`(async () => { try { const r = await fetch('${SITE}/api/session', { credentials: 'include', headers: { 'Accept': 'application/json' } }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (e) {} return { status: r.status, body: j, raw: t.slice(0, 300) }; } catch (e) { return { err: String(e) }; } })()`);
  }
  async wakeVM() {
    const p = await this.attach();
    try {
      const s = await this.sessionInfo();
      const vm = s && s.body && (s.body.vm_id || s.body.vmId);
      const st = s && s.body && (s.body.vm_state || s.body.vmState);
      if (vm && st !== 'DISABLED') {
        await p.eval(`(async () => { try { await fetch('${SITE}/api/hatch/vm/wake', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ vm_id: ${JSON.stringify(vm)}, retry_count: 0, connect_attempt_id: crypto.randomUUID() }) }); } catch (e) {} return 1; })()`);
        this.vmWoken = true; return true;
      }
    } catch (e) { }
    return false;
  }
  // Kịch bản click đánh thức: focus khung chat + bấm các nút kết nối/tiếp tục/thử lại (nhiều ngôn ngữ)
  async clickWake() {
    const p = await this.attach();
    try {
      return await p.eval(`(() => {
        const acted = [];
        const ta = document.querySelector('textarea'); if (ta) { ta.focus(); try { ta.click(); } catch (e) {} acted.push('focus'); }
        const rx = /connect|reconnect|wake|wach|start|starten|resume|continue|fortsetz|weiter|verbind|retry|erneut|try again|reload|neu laden|bắt đầu|kết nối|tiếp tục|thử lại|tải lại|khởi động|wake up|resume session|reconnect/i;
        for (const b of [...document.querySelectorAll('button,[role=button],a')]) {
          if (!b.offsetParent) continue;
          const t = ((b.innerText || '') + ' ' + (b.getAttribute('aria-label') || '')).trim();
          if (t && t.length < 42 && rx.test(t)) { try { b.click(); acted.push(t.slice(0, 24)); } catch (e) {} }
        }
        return acted;
      })()`);
    } catch (e) { return []; }
  }
  async vmAlive() {
    try { const s = await this.sessionInfo(); const st = s && s.body && (s.body.vm_state || s.body.vmState) || ''; return /RUN|READY|ACTIVE|ASSIGNED|LIVE|ONLINE/i.test(st) && st !== 'UNKNOWN'; } catch (e) { return false; }
  }
  async checkLogin(autoLaunch = true) {
    if (!(await this.alive())) {
      // tài khoản chưa đăng nhập: tự mở cửa sổ Chrome tối đa 1 lần / 10 phút (người dùng đóng thì không bật lại liên tục)
      if (!autoLaunch || (this.lastLaunch && Date.now() - this.lastLaunch < 600000)) { this.loggedIn = false; this.page = null; return false; }
      this.lastLaunch = Date.now();
    }
    try {
      // Cookie trong file chỉ dùng khi Chrome CHƯA đăng nhập — không bao giờ ghi đè phiên mới (anh vừa nhập mã) bằng cookie cũ
      let st = await this.pageState();
      const okNow = st.url && st.url.startsWith(SITE) && st.hasInput && !(LOGIN_HINTS.some(h => st.head.includes(h)) && !st.hasInput);
      if (!okNow && this.cookies && !this.cookieInjected && st.url && st.url.startsWith(SITE)) { try { await this.injectCookies(); } catch (e) { } st = await this.pageState(); }
      if (okNow) { this.cookieInjected = true; this.refreshCookies().catch(() => { }); }
      // trang trống → mở muse.ai; đang ở trang đăng nhập của bên thứ ba (Google/Apple…) → để yên cho người dùng đăng nhập
      if (/^(about:|chrome:|data:)/.test(st.url) || !st.url) { await this.page.send('Page.navigate', { url: NEW_THREAD }); await sleep(3000); return this.checkLogin(); }
      if (!st.url.startsWith(SITE)) { this.loggedIn = false; this.lastCheck = now(); return false; }
      const loginish = LOGIN_HINTS.some(h => st.head.includes(h)) && !st.hasInput;
      this.loggedIn = st.hasInput && !loginish; this.error = '';
    } catch (e) { this.loggedIn = false; this.error = String(e.message || e); this.page = null; }
    this.lastCheck = now(); return this.loggedIn;
  }
  async open(url) {
    const p = await this.attach();
    await p.send('Page.navigate', { url });
    const end = Date.now() + 60000;
    while (Date.now() < end) { await sleep(400); try { const st = await this.pageState(); if (st.ready) return st; if (LOGIN_HINTS.some(h => st.head.includes(h)) && !st.hasInput) { this.loggedIn = false; throw new Error('LOGIN'); } } catch (e) { if (e.message === 'LOGIN') throw e; } }
    throw new Error('muse.ai không sẵn sàng');
  }
  async chatState(from = -1) {
    const p = await this.attach();
    return p.eval(`(() => { document.querySelectorAll('*').forEach(e => { const s = getComputedStyle(e); if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 50) e.scrollTop = e.scrollHeight; });
      const SELS = ${JSON.stringify(BUBBLE_SELECTORS)};
      let b = []; for (const sel of SELS) { try { const got = [...document.querySelectorAll(sel)]; if (got.length) { b = got; break; } } catch (e) {} }
      // giữ code block thành \`\`\`lang … \`\`\` và giữ URL của link để Engine tách file / link
      const md = el => { const c = el.cloneNode(true);
        c.querySelectorAll('pre').forEach(p => { const code = p.querySelector('code') || p; const lang = ((code.className || '').match(/language-([\\w+-]+)/) || [])[1] || ''; const q = document.createElement('pre'); q.style.whiteSpace = 'pre'; q.textContent = '\`\`\`' + lang + '\\n' + code.textContent.replace(/\\n$/, '') + '\\n' + '\`\`\`'; p.replaceWith(q); });
        c.querySelectorAll('a[href^="http"]').forEach(a => { if (!a.textContent.includes(a.href)) a.append(' (' + a.href + ')'); });
        const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-99999px;top:0;width:900px;white-space:normal'; box.append(c); document.body.append(box); const t = (c.innerText || c.textContent || '').trim(); box.remove(); return t; };
      const media = []; (${from} >= 0 ? b.slice(${from}) : b.slice(-1)).forEach(el => el.querySelectorAll('img,video,video source,audio,audio source,a[href]').forEach(m => {
        const tag = m.tagName.toLowerCase(); let src = m.currentSrc || m.src || m.getAttribute('href') || ''; if (!src || src.startsWith('data:image/svg')) return;
        if (tag === 'a' && !/\\.(png|jpe?g|webp|gif|mp4|webm|mov|m4v|mp3|wav|m4a|glb)(\\?|#|$)/i.test(src)) return;
        if (tag === 'img') { const r = m.getBoundingClientRect(); if ((m.naturalWidth || r.width) < 96 && (m.naturalHeight || r.height) < 96) return; }
        const kind = tag === 'img' ? 'image' : tag.startsWith('video') || tag === 'source' && m.parentElement && m.parentElement.tagName === 'VIDEO' ? 'video' : tag.startsWith('audio') ? 'audio' : 'link';
        if (!media.some(x => x.src === src)) media.push({ src, kind, alt: (m.alt || m.title || m.textContent || '').trim().slice(0, 60) }); }));
      const atts = [...document.querySelectorAll('[data-testid^="hatch-chat-attachment-presentation-"]')].map(a => { const v = a.querySelector('video'), i = a.querySelector('img'), m = v || i, l = a.querySelector('a[href]');
        return { src: m ? (m.currentSrc || m.src || '') : (l ? l.href : ''), kind: v ? 'video' : i ? 'image' : 'file', alt: ((i && i.alt) || a.getAttribute('aria-label') || a.innerText || '').trim().slice(0, 60), tid: a.getAttribute('data-testid') || '' }; });
      const lastEl = b[b.length - 1]; const last = lastEl ? md(lastEl) : '';
      const all = ${from} >= 0 ? b.slice(${from}).map(md).filter(Boolean).join('\\n\\n') : last;
      const stop = ${JSON.stringify(STOP_SELECTORS)}.some(sel => { try { return !!document.querySelector(sel); } catch (e) { return false; } });
      return { n: b.length, last, all, media, atts, generating: stop, tail: (document.body ? document.body.innerText.slice(-600) : '').toLowerCase(), url: location.href }; })()`);
  }
  // Tải ảnh/video Muse gửi trong khung chat (dùng phiên đăng nhập của trang → tải được cả file riêng tư / blob:)
  async grabMedia(list) {
    const p = await this.attach(), out = [];
    for (const m of (list || []).slice(0, 60)) {
      let buf = null, type = '';
      try {
        const meta = await p.eval(`(async () => { try { const r = await fetch(${JSON.stringify(m.src)}, { credentials: 'include' }); if (!r.ok) return { err: r.status }; const bl = await r.blob(); if (bl.size > 80e6) return { err: 'big' };
          const u = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); window.__am = btoa(s); return { type: bl.type, len: window.__am.length }; } catch (e) { return { err: String(e) }; } })()`);
        if (meta && !meta.err) { let b64 = ''; for (let i = 0; i < meta.len; i += 2e6) b64 += await p.eval(`window.__am.slice(${i}, ${i + 2e6})`); buf = Buffer.from(b64, 'base64'); type = meta.type; }
      } catch (e) { }
      if (!buf && /^https?:/.test(m.src)) { try { const r = await fetch(m.src); if (r.ok) { buf = Buffer.from(await r.arrayBuffer()); type = r.headers.get('content-type') || ''; } } catch (e) { } }
      if (buf && buf.length > 800) out.push({ ...m, buf, type }); else (this.grabErr = this.grabErr || []).push({ src: String(m.src).slice(0, 60), len: buf ? buf.length : 0 });
    }
    try { await p.eval('delete window.__am'); } catch (e) { }
    return out;
  }
  // Gom TOÀN BỘ file Muse gửi trong thread đang mở: ảnh (nút "Open generated image <tên>"), video, và file card (HTML/MD/code…)
  async harvest(task, skip = new Set()) { // skip: tên file đã nhận rồi → bỏ qua (mỗi lần Muse trả lời chỉ tải file mới)
    const p = await this.attach(), out = [], diag = { gen: 0, cards: 0, viaDl: 0, viaBlob: 0, fail: [] };
    const esc = async () => { try { await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); } catch { } await sleep(500); };
    // 0) chờ thread tải xong (số tin nhắn + nút ảnh ổn định 3 lần liền)
    { let last = -1, same = 0; for (let k = 0; k < 30 && (same < 3 || k < 8); k++) { await sleep(1000); const n = await p.eval(`document.querySelectorAll('[data-message-item]').length * 1000 + document.querySelectorAll('button[aria-label^="Open generated"],[data-testid^="hatch-chat-file-card-"]').length`).catch(() => 0); if (n > 0 && n === last) same++; else same = 0; last = n; } }
    // 0b) Muse chỉ dựng nút ảnh/video khi khối đính kèm lọt vào màn hình; khung chat cuộn ngược (column-reverse: scrollTop 0 = đáy, âm = lên trên)
    //     → đưa từng khối đính kèm vào giữa màn hình (từ trên xuống) để Muse dựng hết, rồi mới đếm
    await p.eval(`(async () => { const w = ms => new Promise(r => setTimeout(r, ms));
      for (const e of document.querySelectorAll('*')) { const s = getComputedStyle(e); if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 50) { e.scrollTop = -e.scrollHeight; if (e.scrollTop === 0) e.scrollTop = 0; } }
      await w(900);
      for (let pass = 0; pass < 2; pass++) { const els = [...document.querySelectorAll('[data-testid^="hatch-chat-attachment-presentation-"]')]; for (const e of els) { try { e.scrollIntoView({ block: 'center' }); } catch (x) { } await w(600); } }
      return document.querySelectorAll('button[aria-label^="Open generated"]').length; })()`).catch(() => { });
    // 1) Muse ảo hoá danh sách tin nhắn (tin ngoài màn hình bị gỡ) → cuộn từ đầu tới cuối, gặp file nào xử lý file đó
    const dl = await this.downloadCatcher(path.join(HOME, 'dl', String(task.id)));
    const waitDl = async (before, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (dl.done.length > before) return dl.done[dl.done.length - 1]; await sleep(300); } return null; };
    const seenGen = new Set(), seenCard = new Set(); let uid = 0;
    try {
      await p.eval(`(async () => { const sc = [...document.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e); return (s.overflowY === 'auto' || s.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 50; }); window.__aicSc = sc; for (const e of sc) { e.scrollTop = -e.scrollHeight; if (e.scrollTop >= 0) e.scrollTop = 0; } await new Promise(r => setTimeout(r, 1500));
        for (const b of [...document.querySelectorAll('button')].filter(b => /^\\d+\\s+(messages?|tin nhắn)$/i.test((b.innerText || '').trim()))) { try { b.click(); } catch (e) { } } })()`).catch(() => { });
      for (let step = 0; step < 150; step++) {
        await sleep(700);
        const vis = await p.eval(`(() => { const notUser = el => { const m = el.closest('[data-message-item]'); return !m || m.getAttribute('data-message-role') !== 'user'; };
          const gen = [...document.querySelectorAll('button[aria-label^="Open generated"]')].filter(notUser).map(b => { const al = b.getAttribute('aria-label') || '', im = b.querySelector('img,video'); const key = b.getAttribute('title') || al || (im ? (im.currentSrc || im.src || '') : ''); if (!b.hasAttribute('data-aicorp-gen')) b.setAttribute('data-aicorp-gen', 'g' + Math.random().toString(36).slice(2, 9));
            return { id: b.getAttribute('data-aicorp-gen'), key, kind: /video/i.test(al) || (im && im.tagName === 'VIDEO') ? 'video' : 'image', name: (b.getAttribute('title') || al.replace(/^Open generated (image|video)\\s*/i, '')).trim() }; });
          const cards = [...document.querySelectorAll('[data-testid^="hatch-chat-file-card-"]')].filter(notUser).map(c => { const hex = c.getAttribute('data-testid').replace('hatch-chat-file-card-', ''); let path = ''; try { path = decodeURIComponent(hex.replace(/(..)/g, '%$1')); } catch (e) { } return { hex, path, name: path.split('/').pop() }; });
          const allGen = document.querySelectorAll('button[aria-label^="Open generated"]').length, sc = (window.__aicSc || []).map(e => [e.isConnected ? 1 : 0, Math.round(e.scrollTop), e.scrollHeight, e.clientHeight].join('/')).join(' ');
          return { gen, cards, allGen, sc, items: document.querySelectorAll('[data-message-item]').length }; })()`).catch(e => ({ gen: [], cards: [], err: String(e.message || e) }));
        (diag.steps = diag.steps || []).length < 40 && diag.steps.push({ g: vis.gen.length, all: vis.allGen, c: vis.cards.length, items: vis.items, sc: vis.sc, err: vis.err });
        for (const g of vis.gen) { if (seenGen.has(g.key) || seenGen.size >= 120) continue; seenGen.add(g.key); diag.gen++; if (skip.has(g.name)) continue;
        try {
          const opened = await p.eval(`(() => { const b = document.querySelector('[data-aicorp-gen="${g.id}"]'); if (!b) return false; b.scrollIntoView({ block: 'center' }); b.click(); return true; })()`);
          if (!opened) { diag.fail.push(g.name); continue; }
          let clicked = false; const before = dl.done.length;
          for (let k = 0; k < 20 && !clicked; k++) { await sleep(250); clicked = await p.eval(`(() => { const b = [...document.querySelectorAll('[role=dialog] button[aria-label="Download"], button[aria-label="Download"]')].filter(x => x.getClientRects().length).pop(); if (b) { b.click(); return true; } return false; })()`); }
          const f = clicked ? await waitDl(before, g.kind === 'video' ? 180000 : 30000) : null;
          if (f) { out.push({ kind: g.kind, name: f.name && f.name !== 'download' ? f.name : g.name, buf: await fsp.readFile(f.file), type: '' }); diag.viaDl++; }
          else { // dự phòng: lấy ảnh/video lớn nhất đang hiện trong trình xem
            const src = await p.eval(`(() => { const ms = [...document.querySelectorAll('[role=dialog] img, [role=dialog] video')].filter(x => x.getClientRects().length); ms.sort((a, b) => (b.naturalWidth || b.videoWidth || 0) - (a.naturalWidth || a.videoWidth || 0)); const m = ms[0]; return m ? (m.currentSrc || m.src) : ''; })()`);
            const got = src ? await this.grabMedia([{ kind: g.kind, src, name: g.name }]) : [];
            if (got.length) { out.push(got[0]); diag.viaBlob++; } else diag.fail.push(g.name);
          }
          await esc();
        } catch (e) { diag.fail.push(g.name + ': ' + e.message); await esc(); }
        }
        for (const c of vis.cards) { if (!c.name || seenCard.has(c.hex) || seenCard.size >= 60) continue; seenCard.add(c.hex); diag.cards++; if (skip.has(c.name)) continue;
        try {
          const box = await p.eval(`(() => { const c = [...document.querySelectorAll('[data-testid^="hatch-chat-file-card-"]')].find(x => x.getAttribute('data-testid').endsWith(${JSON.stringify(c.hex)})); if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 60) }; })()`);
          if (!box) { diag.fail.push(c.name); continue; } await sleep(400);
          for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
          let ok = false; const before = dl.done.length;
          for (let k = 0; k < 24 && !ok; k++) { await sleep(300); ok = await p.eval(`(() => { const b = [...document.querySelectorAll('[data-testid="hatch-file-editor-more-actions"]')].filter(x => x.getClientRects().length).pop(); if (b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.click(); return true; } return false; })()`); }
          let hit = false; for (let k = 0; k < 12 && ok && !hit; k++) { await sleep(250); hit = await p.eval(`(() => { const m = [...document.querySelectorAll('[data-testid="hatch-file-editor-download"]')].filter(x => x.getClientRects().length).pop(); if (m) { m.click(); return true; } return false; })()`); }
          const f = hit ? await waitDl(before, 60000) : null;
          if (f) { out.push({ kind: 'file', name: c.name || f.name, path: c.path, buf: await fsp.readFile(f.file), type: '' }); diag.viaDl++; } else diag.fail.push(c.name);
          await p.eval(`(() => { const b = [...document.querySelectorAll('[data-testid="hatch-file-editor-close"]')].filter(x => x.getClientRects().length).pop(); if (b) b.click(); })()`).catch(() => { }); await esc();
        } catch (e) { diag.fail.push(c.name + ': ' + e.message); await esc(); }
        }
        const moved = await p.eval(`(() => { let m = false; for (const e of (window.__aicSc || [])) { if (!e.isConnected) continue; const t = e.scrollTop; e.scrollTop = t + e.clientHeight * 0.7; if (e.scrollTop !== t) m = true; } return m; })()`).catch(() => false);
        if (!moved) { if (step > 0) break; }
      }
    } finally { dl.close(); }
    this.lastHarvest = diag; return out;
  }
  async downloadCatcher(dir) {
    await fsp.mkdir(dir, { recursive: true });
    const v = await (await fetch(`http://127.0.0.1:${this.port}/json/version`)).json(); const b = await CDP.connect(v.webSocketDebuggerUrl);
    const names = new Map(), done = [];
    b.on('Browser.downloadWillBegin', e => names.set(e.guid, e.suggestedFilename || e.guid));
    b.on('Browser.downloadProgress', e => { if (e.state === 'completed') { const name = names.get(e.guid) || e.guid, file = path.join(dir, e.guid); done.push({ name, file }); } });
    await b.send('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: dir, eventsEnabled: true });
    return { done, close: () => { b.send('Browser.setDownloadBehavior', { behavior: 'default' }).catch(() => { }).finally(() => b.close()); } };
  }
  async threadMedia() { // gom mọi ảnh/video đính kèm trong cả thread (kéo lên đầu để tải tin cũ)
    const p = await this.attach();
    for (let k = 0; k < 12; k++) { await p.eval(`(() => { document.querySelectorAll('*').forEach(e => { const s = getComputedStyle(e); if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 50) e.scrollTop = 0; }); })()`); await sleep(1500); }
    const st = await this.chatState(0);
    const all = [...(st.atts || []).filter(a => a.src), ...(st.media || [])]; const seen = new Set();
    return all.filter(m => !seen.has(m.src) && seen.add(m.src));
  }
  async send(text) {
    await this.attach();
    const ok = await this.page.eval(`(() => { const ta = document.querySelector(${JSON.stringify(SEL.input)}); if (!ta) return false; ta.focus();
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, ${JSON.stringify(text)}); ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    if (!ok) throw new Error('Không thấy ô chat');
    const end = Date.now() + 6000;
    while (Date.now() < end) {
      const r = await this.page.eval(`(() => { const btn = [...document.querySelectorAll('button,[role=button]')].filter(b => b.offsetParent !== null).find(b => /send|senden|gửi|gui|submit|g%C3%ADr/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('data-testid') || '') + ' ' + (b.getAttribute('title') || ''))); if (!btn) return 'missing'; if (btn.disabled) return 'disabled'; btn.click(); return 'clicked'; })()`);
      if (r === 'clicked') return;
      await sleep(150);
    }
    for (const type of ['keyDown', 'keyUp']) await this.page.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' ? { text: '\r' } : {}) });
    await sleep(600);
    const empty = await this.page.eval(`!(document.querySelector(${JSON.stringify(SEL.input)}) || { value: '' }).value`);
    if (!empty) throw new Error('Không gửi được tin nhắn');
  }
  /** Gửi 1 lượt chat. thread: url để tiếp tục, hoặc rỗng để mở thread mới. KHÔNG tự gửi lại khi lỗi (tránh tốn quota). */
  async chat(prompt, thread = '', nudge = 0) {
    if (this.cookies && !nudge) { try { await this.wakeVM(); } catch (e) { } }
    if (!nudge) { await this.open(thread || NEW_THREAD); await this.clickWake(); await sleep(1500); }
    const base = await this.chatState();
    this.activity = nudge ? 'Nhắc Muse gửi bản hoàn chỉnh' : 'Đang gửi brief vào Muse'; statusSoon();
    await this.send(prompt);
    this.activity = 'Chờ Muse khởi động (VM)'; statusSoon();
    await this.clickWake(); // một số giao diện cần click lại sau khi gửi để bật VM
    const t0 = Date.now(), maxMs = CFG.replyTimeoutMinutes * 60000;
    let last = '', stable = 0, got = false, lastWake = Date.now(), url = '', media = [];
    while (true) {
      await sleep(1200);
      if (!got && Date.now() - lastWake > 12000) { lastWake = Date.now(); try { await this.clickWake(); } catch (e) { } }
      const st = await this.chatState(base.n); url = st.url;
      const newAtts = (st.atts || []).slice((base.atts || []).length).filter(a => a.src);
      media = [...(st.media || []), ...newAtts.filter(a => !(st.media || []).some(m => m.src === a.src))];
      if (QUOTA_HINTS.some(h => st.tail.includes(h))) { this.quota = true; throw new Error('QUOTA'); }
      const text = st.n > base.n ? st.all : (st.last && st.last !== base.last ? st.last : '');
      if (text) {
        if (!got) { this.activity = 'Muse đang viết'; statusSoon(); }
        got = true; this.chars = text.length;
        // Muse là agent: hay gửi 1 tin "đang làm / sẽ gửi" rồi làm tiếp → chờ lâu hơn trước khi chốt
        const need = looksInterim(text) ? 150 : 5;
        if (text === last && !st.generating) { if (++stable >= need) break; }
        else { stable = 0; last = text; }
      } else if (!got && Date.now() - t0 > CFG.firstTokenSeconds * 1000) throw new Error('Muse không trả lời (VM không lên)');
      if (Date.now() - t0 > maxMs) { if (last) return { text: last, thread: url, media, partial: true }; throw new Error('Hết thời gian chờ Muse'); }
    }
    if (looksInterim(last) && nudge < 2) {
      log(`… ${this.label}: Muse mới gửi tin hứa hẹn — nhắc gửi bản hoàn chỉnh (${nudge + 1}/2)`);
      const r = await this.chat(NUDGE_PROMPT, url, nudge + 1);
      return { text: r.text.length > 200 ? r.text : last + '\n\n' + r.text, thread: r.thread, media: [...media, ...(r.media || [])] };
    }
    return { text: last, thread: url, media };
  }
}
const INTERIM_RE = /(mình|em|tôi|bọn mình)\s+(sẽ\s+)?(gửi|nộp|làm|sửa|code|build)\s+(ngay|liền|xong|sau|tiếp|lại)|sửa xong (mình|em|tôi)?\s*gửi|đang (làm|xử lý|code|build|sửa|viết|chạy|hoàn thiện)|chờ (mình|em|xíu|chút|một chút|tí)|(bắt đầu|tiến hành) (làm|code|build)|working on it|give me a (moment|minute)|i'?ll (send|share|get back)/i;
function looksInterim(t) { t = String(t || ''); return t.length < 1200 && INTERIM_RE.test(t) && !/```/.test(t); }
const NUDGE_PROMPT = `Gửi NGAY bản hoàn chỉnh cuối cùng trong một tin duy nhất: toàn bộ sản phẩm, toàn bộ code (mỗi file một code block, dòng đầu ghi tên file), link https:// của mọi thứ đã làm ra. Không hứa hẹn, không hỏi lại, không báo đang làm — chỉ gửi kết quả.`;

/* ---------- prompt cho nhân viên & QC ---------- */
// Nạp NỘI DUNG skill thật (SKILL.md trên Mac: ~/projects/aicorp-skills/<Phong-X>/SKILLS/<skill>/SKILL.md) — chọn 3 skill hợp việc nhất
const _skCache = new Map();
function skillDoc(folder, name) {
  const f = path.join(skillsDir(), folder || '', 'SKILLS', name, 'SKILL.md');
  try { const st = fs.statSync(f), c = _skCache.get(f); if (c && c.m === st.mtimeMs) return c.v; const raw = fs.readFileSync(f, 'utf8');
    const fm = raw.match(/^---\n([\s\S]*?)\n---\n?/), desc = fm ? ((fm[1].match(/^description:\s*(.+)$/m) || [])[1] || '') : '';
    const v = { name, desc: desc.replace(/^["']|["']$/g, ''), body: (fm ? raw.slice(fm[0].length) : raw).trim() }; _skCache.set(f, { m: st.mtimeMs, v }); return v; } catch { return null; }
}
const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
function pickSkills(d, task, n = 3) {
  const docs = (d.skills || []).map(k => skillDoc(d.folder, k)).filter(Boolean); if (!docs.length) return [];
  const words = new Set(norm(`${task.title} ${task.brief}`).split(/[^a-z0-9]+/).filter(w => w.length > 2));
  const must = htmlVideoMode(d, task) ? ['gsap-timeline', 'motion-doctrine', 'hyperframes-animation', 'motion-graphics'] : [];
  const score = x => (must.includes(x.name) ? 100 - must.indexOf(x.name) : 0) + norm(`${x.name.replace(/-/g, ' ')} ${x.desc}`).split(/[^a-z0-9]+/).filter(w => w.length > 2 && words.has(w)).length;
  return docs.map(x => [score(x), x]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, x]) => x);
}
function skillBlock(d, task) {
  const names = (d.skills || []).join(', ') || '(chưa khai)';
  const custom = (d.custom || []).filter(m => (m.md || '').trim()).map(m => `### Skill: ${m.title}\n${m.md}`).join('\n\n');
  const docs = task ? pickSkills(d, task) : [];
  const docTxt = docs.map(x => `### SKILL: ${x.name}${x.desc ? ' — ' + x.desc.slice(0, 200) : ''}\n${x.body.length > 6000 ? x.body.slice(0, 6000) + '\n…(rút gọn)' : x.body}`).join('\n\n');
  return `Bộ skill của phòng: ${names}.${docTxt ? '\n\n## Skill áp dụng cho việc này (làm ĐÚNG theo hướng dẫn dưới)\n' + docTxt : ''}${custom ? '\n\n' + custom : ''}`;
}
/* ---------- Đo file thật Muse gửi (để QC/HQ duyệt theo FILE, không theo lời mô tả) ---------- */
function imgDims(b) {
  try {
    if (b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; // PNG
    if (b[0] === 0x47 && b[1] === 0x49) return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) }; // GIF
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') { const k = b.toString('ascii', 12, 16);
      if (k === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (k === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      if (k === 'VP8L') { const n = b.readUInt32LE(21); return { w: 1 + (n & 0x3fff), h: 1 + ((n >> 14) & 0x3fff) }; } }
    if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i < b.length) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1], L = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; i += 2 + L; } }
  } catch { } return null;
}
function vidInfo(b) { // MP4/MOV: thời lượng (mvhd) + kích thước khung (tkhd của track hình)
  try { const out = {}; const mv = b.indexOf('mvhd'); if (mv > 0) { const v = b[mv + 4], ts = v === 1 ? b.readUInt32BE(mv + 24) : b.readUInt32BE(mv + 16), du = v === 1 ? Number(b.readBigUInt64BE(mv + 28)) : b.readUInt32BE(mv + 20); if (ts) out.sec = Math.round(du / ts * 10) / 10; }
    let i = 0; while ((i = b.indexOf('tkhd', i + 1)) > 0) { const v = b[i + 4], off = i + (v === 1 ? 92 : 80); const w = b.readUInt32BE(off) >> 16, h = b.readUInt32BE(off + 4) >> 16; if (w && h) { out.w = w; out.h = h; break; } }
    return out; } catch { return {}; }
}
const kb = n => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
function fileFacts(rec) {
  const L = (rec.mediaLocal || []).filter(m => { try { return fs.existsSync(m.file); } catch { return false; } });
  if (!L.length) return 'KHÔNG CÓ FILE THẬT NÀO được đính kèm trong chat (chỉ có chữ / code block / link).';
  return L.map(m => { let b; try { b = fs.readFileSync(m.file); } catch { return `- ${m.name} · không đọc được`; }
    if (m.kind === 'image') { const d = imgDims(b); return `- ${m.name} · ảnh ${d ? d.w + '×' + d.h + ' px' : 'không rõ kích thước'} · ${kb(b.length)}${d && Math.max(d.w, d.h) < 700 ? ' · ⚠ nhỏ (có thể là ảnh thu nhỏ/icon)' : ''}`; }
    if (m.kind === 'video') { const v = vidInfo(b); return `- ${m.name} · video ${v.w ? v.w + '×' + v.h : '?'}${v.sec ? ' · ' + v.sec + ' giây' : ''} · ${kb(b.length)}${motionLine(rec.motion && rec.motion[m.name])}`; }
    return `- ${m.name} · file · ${kb(b.length)}`; }).join('\n') + (rec.tpl ? `\n- (Video dựng từ KHUNG MẪU "${rec.tpl}" của văn phòng bằng khối JSON nội dung trong chat — KHÔNG cần file JSON/HTML riêng; chuyển động do khung mẫu quyết định, nhân viên chỉ chịu trách nhiệm nội dung chữ, màu, độ dài. Chấm theo: đúng brief, chữ đúng chính tả, đủ thông tin, đúng tỉ lệ/thời lượng, có giọng đọc.)` : '') + (rec.htmlRender ? (rec.htmlRender.ok ? `\n- (video-html-render.mp4 do Engine render từ code HTML của nhân viên: ${rec.htmlRender.w}×${rec.htmlRender.h}, ${rec.htmlRender.sec}s, ${rec.htmlRender.fps} khung/giây — xem như thành phẩm video thật)${rec.audio ? (rec.audio.ok ? `\n- Âm thanh đã lồng: ${rec.audio.vo} câu giọng đọc (${rec.audio.voice}), ${rec.audio.sfx} SFX, nhạc nền ${rec.audio.music}${rec.audio.warns && rec.audio.warns.length ? ' · ⚠ ' + rec.audio.warns.join('; ') : ''}` : `\n- ⚠ Chưa có âm thanh: ${rec.audio.err}`) : ''}` : (rec.htmlRender.engineErr ? `\n- (Máy render của Engine gặp sự cố: ${rec.htmlRender.err} — KHÔNG phải lỗi nhân viên, đừng trả về vì lý do này; chấm theo code HTML và keyframe)` : `\n- ⚠ Render code HTML thất bại: ${rec.htmlRender.err}`)) : '');
}
/* ---------- Đo chuyển động video (FFmpeg) — bắt video "ảnh tĩnh zoom in/out" (Ken Burns) ---------- */
let _ffmpeg;
function ffmpegBin() {
  if (_ffmpeg !== undefined) return _ffmpeg;
  const c = [(CFG.ffmpeg || ''), '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', '/usr/bin/ffmpeg'].filter(Boolean);
  for (const f of c) { try { if (fs.existsSync(f)) return (_ffmpeg = f); } catch { } }
  try { const r = execFileSync('/bin/bash', ['-lc', 'command -v ffmpeg'], { encoding: 'utf8' }).trim(); if (r) return (_ffmpeg = r); } catch { }
  return (_ffmpeg = null);
}
const MW = 64, MH = 36, MFPS = 4;
function grabFrames(file, maxSec = 180) {
  return new Promise(res => {
    const bin = ffmpegBin(); if (!bin) return res(null);
    const p = spawn(bin, ['-v', 'error', '-t', String(maxSec), '-i', file, '-vf', `fps=${MFPS},scale=256:144:flags=area,gblur=sigma=2.5,scale=${MW}:${MH}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const chunks = []; let err = '';
    p.stdout.on('data', c => chunks.push(c)); p.stderr.on('data', c => { err += c; });
    const t = setTimeout(() => p.kill('SIGKILL'), 120000);
    p.on('close', () => { clearTimeout(t); const b = Buffer.concat(chunks), n = Math.floor(b.length / (MW * MH)); res(n >= 2 ? { b, n } : (err ? { error: err.slice(0, 200) } : null)); });
    p.on('error', e => { clearTimeout(t); res({ error: e.message }); });
  });
}
// sai khác trung bình (0..1) giữa khung a và khung b đã zoom s quanh tâm + dịch (dx,dy)
function warpDiff(B, a, b, s, dx, dy) {
  const cx = (MW - 1) / 2, cy = (MH - 1) / 2, oa = a * MW * MH, ob = b * MW * MH; let sum = 0, n = 0;
  for (let y = 4; y < MH - 4; y++) for (let x = 4; x < MW - 4; x++) {
    const fx = (x - cx - dx) / s + cx, fy = (y - cy - dy) / s + cy, x0 = Math.floor(fx), y0 = Math.floor(fy);
    if (x0 < 0 || y0 < 0 || x0 >= MW - 1 || y0 >= MH - 1) continue;
    const tx = fx - x0, ty = fy - y0, r = oa + y0 * MW + x0;
    const v = (B[r] * (1 - tx) + B[r + 1] * tx) * (1 - ty) + (B[r + MW] * (1 - tx) + B[r + MW + 1] * tx) * ty;
    sum += Math.abs(B[ob + y * MW + x] - v); n++;
  }
  return n ? sum / n / 255 : 1;
}
async function motionAnalyze(file) {
  const g = await grabFrames(file);
  if (!g) return { ok: false, error: ffmpegBin() ? 'không đọc được khung hình' : 'chưa cài ffmpeg' };
  if (g.error) return { ok: false, error: g.error };
  const { b, n } = g, GAP = MFPS, STEP = MFPS / 2, kinds = [];  // so 2 khung cách nhau 1 giây, trượt mỗi 0,5 giây
  if (n <= GAP) return { ok: false, error: 'video quá ngắn để đo' };
  for (let i = GAP; i < n; i += STEP) {
    const raw = warpDiff(b, i - GAP, i, 1, 0, 0);
    if (raw < 0.005) { kinds.push('still'); continue; }
    // cắt cảnh: 2 khung liền kề trong cửa sổ khác hẳn nhau
    let cut = false; for (let j = i - GAP + 1; j <= i; j++) if (warpDiff(b, j - 1, j, 1, 0, 0) > 0.16) { cut = true; break; }
    if (cut) { kinds.push('cut'); continue; }
    let best = raw;
    for (let s = 0.9; s <= 1.1001; s += 0.01) for (let dx = -3; dx <= 3; dx += 0.5) for (let dy = -3; dy <= 3; dy += 0.5) { if (Math.abs(s - 1) < 1e-6 && !dx && !dy) continue; const d = warpDiff(b, i - GAP, i, s, dx, dy); if (d < best) best = d; }
    // phần lớn sai khác bị "giải thích" bởi zoom/pan toàn khung → camera ảo trên ảnh tĩnh
    kinds.push(best < 0.006 || best < raw * 0.4 ? 'global' : 'local');
  }
  const pairs = kinds.length, cnt = k => kinds.filter(x => x === k).length;
  const cuts = cnt('cut'), local = cnt('local'), still = cnt('still'), glob = cnt('global'), moving = Math.max(1, pairs - cuts);
  const staticRatio = (still + glob) / moving, t0 = k => (k * STEP + GAP) / MFPS - 1;
  const segs = []; let st = -1;  // đoạn tĩnh / chỉ zoom-pan dài ≥ 2 giây
  for (let k = 0; k <= pairs; k++) { const bad = k < pairs && (kinds[k] === 'still' || kinds[k] === 'global'); if (bad && st < 0) st = k; if (!bad && st >= 0) { const a = t0(st), e = t0(k - 1) + 1; const last = segs[segs.length - 1]; if (last && a <= last[1] + 0.5) last[1] = e; else if (e - a >= 2) segs.push([a, e]); st = -1; } }
  return { ok: true, sec: Math.round(n / MFPS * 10) / 10, cuts, local: Math.round(local / moving * 100), still: Math.round(still / moving * 100), zoompan: Math.round(glob / moving * 100), staticPct: Math.round(staticRatio * 100), segments: segs.slice(0, 8) };
}
const fmtSec = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
function motionLine(m) {
  if (!m) return '';
  if (!m.ok) return ` · chuyển động: không đo được (${m.error})`;
  const seg = m.segments.length ? ' · đoạn tĩnh/chỉ zoom: ' + m.segments.map(([a, b]) => `${fmtSec(a)}–${fmtSec(b)}s`).join(', ') : '';
  return ` · CHUYỂN ĐỘNG (Engine đo): ${m.local}% có vật thể chuyển động riêng, ${m.zoompan}% chỉ zoom/pan cả khung, ${m.still}% đứng yên, ${m.cuts} lần cắt cảnh${seg}${m.staticPct >= 50 ? ' · ⚠ VIDEO TĨNH (phần lớn là ảnh đứng yên / zoom-pan)' : ''}`;
}
async function analyzeVideos(rec) {
  rec.motion = rec.motion || {};
  for (const m of (rec.mediaLocal || []).filter(x => x.kind === 'video')) {
    let st; try { st = fs.statSync(m.file); } catch { continue; }
    const key = m.name + '|' + st.size + '|' + st.mtimeMs;
    if (rec.motion[m.name] && rec.motion[m.name].key === key) continue;
    const r = await motionAnalyze(m.file).catch(e => ({ ok: false, error: e.message }));
    rec.motion[m.name] = { ...r, key };
    if (r.ok) log(`🎞 Đo chuyển động ${m.name}: ${r.local}% chuyển động riêng · ${r.zoompan}% zoom/pan · ${r.still}% tĩnh · ${r.cuts} cắt cảnh${r.staticPct >= 50 ? ' → TĨNH' : ''}`);
  }
}
const ALLOW_STATIC = /ken ?burns|slideshow|trình chiếu|ảnh tĩnh|zoom ảnh|photo ?montage/i;
const VIDEO_DELIVERABLE = /(file|thành phẩm|xuất|render|bản)\s*(video|mp4|clip)|video\s*(hoàn chỉnh|thành phẩm|cuối)|\.mp4|mv hoàn chỉnh/i;
// Cổng cứng sau khi QC/HQ DUYỆT: thiếu thành phẩm thật → không cho qua dù QC nói đạt
// Thành phẩm bắt buộc theo phòng: phòng video phải ra VIDEO, phòng thiết kế ra ẢNH, phòng nhạc ra AUDIO, phòng game ra file chơi được — không bao giờ duyệt chỉ chữ/MD
const OUT_LABEL = { video: 'VIDEO MP4', image: 'ẢNH (PNG/JPG)', audio: 'FILE ÂM THANH (MP3/WAV)', game: 'FILE HTML chơi được', doc: 'tài liệu' };
function deptOutput(d) {
  if (!d) return 'doc'; if (d.output && OUT_LABEL[d.output]) return d.output;
  const k = `${d.name} ${d.folder}`.normalize('NFC');
  if (/phim|tvc|cinematic|drama|social|video|reel|clip|motion/i.test(k)) return 'video';
  if (/âm nhạc|am-nhac|music|audio|âm thanh/i.test(k)) return 'audio';
  if (/game/i.test(k)) return 'game';
  if (/branding|thiết kế|thiet-ke|design|đồ hoạ/i.test(k)) return 'image';
  return 'doc';
}
const reqLine = (d, task) => { const n = TEXT_ONLY_OK.test(task.brief || '') ? 'doc' : deptOutput(d); return n === 'doc' ? '' : `- THÀNH PHẨM BẮT BUỘC của phòng ${d.name}: ${OUT_LABEL[n]} thật. Chỉ có chữ / kịch bản / Markdown / ảnh thay thế = KHÔNG ĐẠT, QC phải trả về.\n`; };
const TEXT_ONLY_OK = /\[(chỉ văn bản|text only|chi van ban)\]/i;
function deliverableGate(task, rec, qcText, d) {
  const issues = [], L = rec.mediaLocal || [];
  const need = TEXT_ONLY_OK.test(task.brief || '') ? 'doc' : deptOutput(d);
  const has = { video: L.some(m => m.kind === 'video'), image: L.some(m => m.kind === 'image'), audio: L.some(m => /^(mp3|wav|m4a|aac|ogg|flac)$/.test(m.ext)), game: L.some(m => /^html?$/.test(m.ext)) || /```html/i.test(rec.product || '') };
  if (need !== 'doc' && !has[need]) issues.push(`Phòng ${d.name} phải giao ${OUT_LABEL[need]} thật — bản nộp chỉ có ${L.length ? L.map(m => m.ext).join(', ') : 'chữ/Markdown'}. Không duyệt bản chỉ có mô tả, kịch bản hay ảnh thay cho ${OUT_LABEL[need]}.`);
  const tp = section(qcText || '', 'THÀNH PHẨM');
  if (/THIẾU/i.test(tp)) issues.push('QC ghi còn thành phẩm THIẾU: ' + tp.split('\n').filter(l => /THIẾU/i.test(l)).slice(0, 4).join('; '));
  if (rec.htmlMode && rec.htmlRender && rec.htmlRender.ok && rec.audio && !rec.audio.ok && !rec.audio.engineErr) issues.push(`Video chưa có âm thanh: ${rec.audio.err} — thêm <script type="application/json" id="audio"> với vo (lời đọc + mốc giây), sfx, music.`);
  if (rec.htmlMode && !(rec.htmlRender && rec.htmlRender.ok) && !(rec.htmlRender && rec.htmlRender.engineErr)) issues.push(`Video phải làm bằng CODE HTML: ${rec.htmlRender ? rec.htmlRender.err : 'chưa render'} — gửi lại 1 file HTML hoàn chỉnh trong khối \`\`\`html, có window.__tl = gsap.timeline({ paused: true }) và #stage data-width/data-height/data-duration.`);
  if (VIDEO_DELIVERABLE.test(task.brief || '') && !L.some(m => m.kind === 'video')) issues.push('Brief yêu cầu thành phẩm video nhưng chưa có file video thật (MP4) đính kèm.');
  if (!ALLOW_STATIC.test(task.brief || '')) for (const v of L.filter(m => m.kind === 'video')) { const mo = rec.motion && rec.motion[v.name]; if (mo && mo.ok && mo.sec >= 3 && mo.staticPct >= (rec.tpl ? 70 : 50)) issues.push(`Video ${v.name} gần như TĨNH: ${mo.staticPct}% thời lượng chỉ là ảnh đứng yên hoặc zoom/pan cả khung (Ken Burns), chỉ ${mo.local}% có vật thể chuyển động riêng${mo.segments.length ? '; đoạn tĩnh: ' + mo.segments.map(([a, b]) => `${fmtSec(a)}–${fmtSec(b)}s`).join(', ') : ''}. Cần motion thật: tách lớp (nhân vật / nền / chữ / icon) chuyển động riêng, chữ động, chuyển cảnh.`); }
  if (/keyframe|khung hình|poster|banner|sprite|ảnh|hình ảnh/i.test(task.brief || '') && !L.some(m => m.kind === 'image')) issues.push('Brief yêu cầu ảnh/keyframe nhưng chưa có file ảnh thật đính kèm (chỉ có mô tả hoặc prompt).');
  return issues;
}
const VIDEO_WORD = /video|mp4|clip|motion|tvc|phim|reel|tiktok|animation|hoạt hình|teaser|trailer|mv\b/i;
const isVideoWork = (d, task) => VIDEO_WORD.test((task.brief || '') + ' ' + (task.title || '')) && !ALLOW_STATIC.test(task.brief || '');
const MOTION_RULES = `- VIDEO PHẢI CÓ MOTION THẬT (Engine sẽ đo từng khung hình, video tĩnh bị trả về tự động):
  · KHÔNG làm slideshow ảnh tĩnh phóng to/thu nhỏ/lia (Ken Burns). Đoạn chỉ zoom/pan cả khung không quá 20% thời lượng.
  · Mỗi cảnh tách thành nhiều lớp (nhân vật, nền, chữ, icon/đồ hoạ) dựng bằng HTML/CSS/SVG/GSAP hoặc dựng hình, từng lớp có chuyển động riêng (vào cảnh, di chuyển, biến đổi, ra cảnh) với easing và nhịp rõ.
  · Có chữ động (kinetic typography) khi có thoại/slogan, có chuyển cảnh, nhịp bám theo nhạc/VO.
  · Nếu phòng có skill HyperFrames/Remotion: đọc motion-doctrine / hyperframes-animation (hoặc remotion-markup) trước khi dựng, render MP4 thật và tự xem lại khung hình trước khi nộp.
  · Nộp kèm "## Bảng nhịp": mỗi dòng "giây a–b | lớp nào | chuyển động gì".`;
const SFX_TYPES = ['whoosh', 'pop', 'click', 'impact', 'riser', 'ding', 'swoosh', 'typing', 'glitch', 'sparkle'];
const MUSIC_MOODS = ['upbeat', 'calm', 'cinematic', 'tense', 'none'];
const htmlVideoMode = (d, task) => deptOutput(d) === 'video' && isVideoWork(d, task) && ((d && d.videoMode) || 'html') === 'html'; // chỉ phòng làm video (phòng Nhạc nhắc chữ "TVC" không bị bắt viết HTML)
/* ---------- KHUNG VIDEO MẪU: Muse chỉ điền nội dung JSON, Engine dựng chuyển động + giọng đọc + nhạc → MP4 đều chất lượng ---------- */
const TPL_DIR = path.join(path.dirname(ENGINE_PATH), 'templates');
const TEMPLATES = {
  'tvc-product': { for: 'TVC / quảng cáo sản phẩm (hook → lộ sản phẩm → 3 lợi ích → CTA)', ex: { template: 'tvc-product', ratio: '16:9', duration: 15, brand: 'CELO', product: 'Nước ép cần tây CELO', product_short: 'Cần tây ép lạnh', tagline: 'Xanh mỗi sáng', hook: 'Sáng nay bạn đã nạp gì?', benefits: [{ text: '100% cần tây ép lạnh', icon: 'leaf' }, { text: 'Không đường', icon: 'shield' }, { text: 'Giao trong 2 giờ', icon: 'bolt' }], cta: 'Thử CELO hôm nay', button: 'Đặt ngay', colors: { bg: '#0F2A1D', primary: '#2FBF71', accent: '#D7F75B', text: '#FFFFFF' }, music: 'upbeat' } },
  'kinetic': { for: 'Chữ động / slogan / manifesto / teaser chữ (mỗi câu một kiểu chuyển động)', ex: { template: 'kinetic', ratio: '16:9', brand: 'SAYYES', lines: [{ text: 'Bạn có ý tưởng?', highlight: 'ý tưởng' }, { text: 'Nhưng không có thời gian' }, { text: 'Gặp A.I CORP', highlight: 'A.I CORP' }], end: 'Văn phòng AI của riêng bạn', colors: { bg: '#101318', primary: '#FF5A36', accent: '#FFD23F', text: '#FFFFFF' }, music: 'cinematic' } },
  'reel-tips': { for: 'Reel/TikTok dọc "N mẹo / N bước" (hook số lớn, thẻ từng mẹo, CTA theo dõi)', ex: { template: 'reel-tips', ratio: '9:16', handle: '@sayyes.ai', hook: 'mẹo dùng AI cho dân văn phòng', tips: [{ title: 'Tóm tắt email', text: 'Dán cả chuỗi, xin 3 ý chính.', icon: 'chat' }, { title: 'Viết biên bản họp', text: 'Ghi âm, AI ra biên bản.', icon: 'clock' }], cta: 'Lưu lại và theo dõi', button: 'Theo dõi', colors: { bg: '#14122B', primary: '#7C5CFF', accent: '#4DF0C0', text: '#FFFFFF' } } },
  'logo-reveal': { for: 'Logo reveal / intro / outro thương hiệu (6–8 giây)', ex: { template: 'logo-reveal', ratio: '16:9', brand: 'Mây Chiều', symbol: 'M', tagline: 'Cà phê cho buổi chiều chậm', vo: 'Mây Chiều. Cà phê cho buổi chiều chậm.', colors: { bg: '#1B1410', primary: '#C8865A', accent: '#F2D3A7', text: '#FFF8EE' }, music: 'chill' } },
  'data-story': { for: 'Infographic / số liệu / báo cáo (số đếm lên, biểu đồ cột, kết luận + nguồn)', ex: { template: 'data-story', ratio: '16:9', kicker: 'Báo cáo 2026', title: 'Người Việt dùng AI thế nào?', stats: [{ value: '68', unit: '%', label: 'dân văn phòng dùng AI mỗi tuần' }], chart_title: 'Việc hay giao cho AI', chart: [{ label: 'Email', value: 72 }, { label: 'Tóm tắt', value: 64 }], chart_unit: '%', conclusion: 'AI đã thành đồng nghiệp', source: 'Tên nguồn thật', brand: 'SAYYES', colors: { bg: '#0B1530', primary: '#3D7BFF', accent: '#FFC94D', text: '#FFFFFF' } } },
  'isometric': { for: 'Explainer isometric / quy trình / "một ngày ở…" (thành phố khối, camera lia từng cảnh)', ex: { template: 'isometric', ratio: '16:9', title: 'Một ngày ở văn phòng AI', scenes: [{ label: 'Nhận brief', caption: 'AI HQ giao đúng phòng' }, { label: 'QC kiểm tra', caption: 'Đủ thành phẩm mới qua' }], end: 'Bạn chỉ cần duyệt', brand: 'A.I CORP', colors: { bg: '#10172A', primary: '#FF7A45', accent: '#FFD166', text: '#FFFFFF' } } },
};
const tplOk = n => TEMPLATES[n] && fs.existsSync(path.join(TPL_DIR, n + '.html')) && fs.existsSync(path.join(TPL_DIR, '_kit.html'));
function suggestTpl(task) { const b = ((task.title || '') + ' ' + (task.brief || '')).toLowerCase();
  if (/isometric/.test(b)) return 'isometric'; if (/logo|intro thương hiệu|outro|reveal/.test(b)) return 'logo-reveal'; if (/số liệu|infographic|biểu đồ|thống kê|báo cáo số|data/.test(b)) return 'data-story';
  if (/mẹo|tips?|bước|reel|tiktok|shorts|dọc/.test(b)) return 'reel-tips'; if (/kinetic|chữ động|slogan|manifesto|typography/.test(b)) return 'kinetic'; return 'tvc-product'; }
function pickTemplate(product) {
  const blocks = [...String(product || '').matchAll(/```(?:json|JSON)?\s*\n([\s\S]*?)```/g)].map(m => m[1]).filter(b => /"template"\s*:/.test(b));
  for (const b of blocks.reverse()) { try { const j = JSON.parse(b.replace(/,\s*([}\]])/g, '$1')); if (j && tplOk(j.template)) return j; } catch { } }
  return null;
}
function fillTemplate(c, brief) {
  const j = { ...c }; if (!j.ratio) { const [w, h] = briefSize(brief); j.ratio = w === h ? '1:1' : h > w ? (h / w > 1.5 ? '9:16' : '4:5') : '16:9'; }
  if (!j.duration && briefSec(brief)) j.duration = briefSec(brief);
  const kit = fs.readFileSync(path.join(TPL_DIR, '_kit.html'), 'utf8'), src = fs.readFileSync(path.join(TPL_DIR, j.template + '.html'), 'utf8');
  return src.replace('/*CONTENT*/', JSON.stringify(j).replace(/</g, '\\u003c')).replace('<!--KIT-->', () => kit);
}
const TEMPLATE_RULES = (task) => `- CÁCH LÀM VIDEO — ƯU TIÊN SỐ 1: DÙNG KHUNG MẪU CỦA VĂN PHÒNG. Bạn KHÔNG viết code, KHÔNG tạo ảnh/video: chỉ trả về MỘT khối \`\`\`json … \`\`\` chứa NỘI DUNG theo đúng khung. Engine tự dựng chuyển động chuyên nghiệp, lồng giọng đọc (đọc đúng các câu chữ bạn viết), SFX, nhạc và xuất MP4.
  · Khung gợi ý cho việc này: "${suggestTpl(task)}". Danh sách khung (chọn 1, giữ đúng tên trường như ví dụ):
${Object.entries(TEMPLATES).filter(([n]) => tplOk(n)).map(([n, t]) => `    - ${n}: ${t.for}\n      ví dụ: ${JSON.stringify(t.ex)}`).join('\n')}
  · reel-tips: "hook" KHÔNG ghi con số (khung tự hiện số lượng mẹo thật to), ví dụ hook "mẹo ngủ ngon cho dân văn phòng".
  · Viết nội dung THẬT theo brief: chữ ngắn, mạnh (hook ≤ 9 chữ, mỗi lợi ích/mẹo ≤ 8 chữ, CTA ≤ 7 chữ), tiếng Việt có dấu, màu theo thương hiệu (mã hex). ratio theo brief (16:9 | 9:16 | 1:1 | 4:5); duration = số giây brief yêu cầu.
  · Muốn lời đọc khác chữ trên hình: thêm trường vo_hook / vo_product / vo_cta (tvc-product), "vo" trong từng mục, vo_end… Icon có sẵn: bolt, check, star, heart, clock, leaf, rocket, idea, chat, chart, phone, coffee, gift, shield, sun, money, user, cart, play, sparkle. music: ${MUSIC_MOODS.join(' | ')}.
  · Có ảnh sản phẩm thật (link https công khai) thì thêm "image": "https://…" cho tvc-product.
  · CHỈ KHI brief đòi một phong cách không khung nào làm được mới viết HTML theo quy tắc dưới đây.
`;
const HTML_VIDEO_RULES = `- CÁCH LÀM VIDEO: KHÔNG dùng tính năng tạo video (gen video) của Muse. Dùng CODE: viết HTML/CSS/JS dựng video; Engine sẽ tự render HTML ra MP4 (Chrome, 30 khung/giây) rồi mới QC.
  · BẮT BUỘC dán TOÀN BỘ code HTML hoàn chỉnh ngay trong câu trả lời, trong một khối \`\`\`html … \`\`\` (từ <!DOCTYPE html> đến </html>). Đính kèm file .html là KHÔNG ĐỦ — Engine đọc code từ khối này. Tự chứa: CSS/JS viết thẳng trong file; thư viện chỉ lấy từ CDN (GSAP: https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js); hình vẽ bằng SVG/CSS, ảnh chỉ dùng URL https công khai; font Google Fonts.
  · Khung gốc: <div id="stage" data-width="…" data-height="…" data-duration="(giây)"> đúng tỉ lệ brief — 16:9 = 1920×1080, 9:16 = 1080×1920, 1:1 = 1080×1080, 4:5 = 1080×1350; body margin 0, nền kín khung.
  · MỌI chuyển động nằm trong MỘT timeline GSAP dừng sẵn: window.__tl = gsap.timeline({ paused: true }); … Engine tua từng khung bằng __tl.seek(t). KHÔNG dùng setTimeout/setInterval/Date.now/Math.random/requestAnimationFrame tự chạy cho chuyển động (render sẽ giật hoặc đứng hình). Animation CSS (@keyframes) vẫn được.
  · Thời lượng timeline = data-duration = đúng thời lượng brief.
  · ÂM THANH (bắt buộc): thêm vào file HTML một khối kịch bản âm thanh để Engine tự lồng tiếng — giọng đọc dùng MỘT giọng chuẩn của văn phòng, bạn chỉ viết lời:
    <script type="application/json" id="audio">{"vo":[{"t":0.5,"text":"Lời đọc câu 1"},{"t":4,"text":"Lời đọc câu 2"}],"sfx":[{"t":0.4,"type":"whoosh"},{"t":3.9,"type":"pop"}],"music":"upbeat"}</script>
    · vo: mỗi câu 1 mốc giây t (khớp lúc chữ/hình tương ứng xuất hiện), câu ngắn đọc vừa trong khoảng tới câu sau (~2,5 chữ/giây). Tiếng Việt có dấu.
    · sfx: chọn trong ${SFX_TYPES.join(', ')} — đặt đúng lúc chuyển cảnh, chữ bật vào, va chạm.
    · music: ${MUSIC_MOODS.join(' | ')} (nhạc nền nhỏ, tự hạ khi có giọng đọc).
  · KHÔNG tạo ảnh keyframe/PNG/storyboard, KHÔNG dùng tạo ảnh hay tạo video — thành phẩm DUY NHẤT là file HTML (Engine tự xuất MP4). Số liệu nghiên cứu phải đúng nguồn; nếu chỉ minh hoạ thì ghi rõ trên khung.
  · Tự kiểm: mở file, tua thử vài mốc giây xem khung có đúng không (chữ không đè nhau, không tràn khung) trước khi nộp.
`;
const HTML_PASTE = `Engine KHÔNG nhận được nội dung video. Hãy trả lời NGAY bằng MỘT khối \`\`\`json … \`\`\` điền nội dung theo khung mẫu (có trường "template", ví dụ như trong brief) — Engine tự dựng video. Chỉ khi không khung nào hợp mới dán toàn bộ code HTML trong khối \`\`\`html … \`\`\`. Không cần giải thích.`;
const HTML_REVISE = `\n\nGửi lại TOÀN BỘ file HTML đã sửa trong một khối \`\`\`html … \`\`\` (không gửi đoạn rời, không dùng tính năng tạo video). Giữ window.__tl = gsap.timeline({ paused: true }), #stage data-width/data-height/data-duration và khối <script type="application/json" id="audio"> (lời đọc + SFX + nhạc, chỉnh mốc giây nếu đổi nhịp).`;
function pickHtml(rec, product) {
  const f = (rec.mediaLocal || []).filter(m => /^html?$/.test(m.ext)).pop();
  if (f) { try { return { src: fs.readFileSync(f.file, 'utf8'), from: f.name }; } catch { } }
  const blocks = [...String(product || '').matchAll(/```(?:html|HTML)?\s*\n([\s\S]*?)```/g)].map(m => m[1]).filter(b => /<(html|body|div|svg)[\s>]/i.test(b));
  if (!blocks.length) return null; blocks.sort((a, b) => b.length - a.length);
  let src = blocks[0]; if (!/<html[\s>]/i.test(src)) src = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0">${src}</body></html>`;
  return { src, from: 'khối code trong chat' };
}
function briefSize(brief) { const b = String(brief || ''); if (/9\s*[:x×]\s*16|dọc|vertical|reels?|tiktok|shorts/i.test(b)) return [1080, 1920]; if (/1\s*[:x×]\s*1\b|vuông|square/i.test(b)) return [1080, 1080]; if (/4\s*[:x×]\s*5/.test(b)) return [1080, 1350]; return [1920, 1080]; }
function briefSec(brief) { const m = String(brief || '').match(/(\d{1,3})\s*(s|giây|sec)\b/i); return m ? Math.min(180, Math.max(2, +m[1])) : 0; }
let _renderBusy = Promise.resolve();
function renderHtmlVideo(htmlFile, outFile, opts = {}) { const job = _renderBusy.then(() => _renderHtmlVideo(htmlFile, outFile, opts)); _renderBusy = job.catch(() => { }); return job; }
async function _renderHtmlVideo(htmlFile, outFile, opts) {
  const chrome = findChrome(), ff = ffmpegBin(); if (!chrome) throw new Error('không thấy Chrome'); if (!ff) throw new Error('không thấy ffmpeg (brew install ffmpeg)');
  const port = 9600 + Math.floor(Math.random() * 300), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'aicorp-render-'));
  let [W, H] = opts.size || [1920, 1080];
  const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', '--force-device-scale-factor=1', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `--window-size=${W},${H}`, ...(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
  let page, enc;
  try {
    let t; for (let i = 0; i < 40; i++) { await sleep(300); try { t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); if (t) break; } catch { } }
    if (!t) throw new Error('Chrome render không mở được');
    page = await CDP.connect(t.webSocketDebuggerUrl); await page.send('Page.enable'); await page.send('Runtime.enable');
    await page.send('Page.navigate', { url: 'file://' + htmlFile });
    for (let i = 0; i < 40; i++) { await sleep(250); try { if (await page.eval('document.readyState') === 'complete') break; } catch { } }
    await sleep(1500); try { await page.eval('document.fonts ? document.fonts.ready.then(() => 1) : 1'); } catch { }
    const info = await page.eval(`(() => { const st = document.querySelector('#stage[data-width], [data-width][data-height]') || document.querySelector('#stage');
      const g = window.gsap, tl = window.__tl || (window.__timelines && Object.values(window.__timelines)[0]);
      let gd = 0; try { gd = tl ? tl.duration() : g ? g.globalTimeline.duration() : 0; } catch (e) { }
      let ad = 0; try { for (const a of document.getAnimations()) { const e = a.effect && a.effect.getComputedTiming(); if (e && isFinite(e.endTime)) ad = Math.max(ad, e.endTime / 1000); } } catch (e) { }
      return { w: st ? +st.dataset.width || st.offsetWidth : 0, h: st ? +st.dataset.height || st.offsetHeight : 0, dur: +(window.__duration || (st && st.dataset.duration) || 0), gd, ad, hook: typeof window.__seek === 'function' ? 'seek' : tl ? 'tl' : g ? 'gsap' : 'css', err: window.__err || '', audio: window.__audio ? JSON.stringify(window.__audio) : '' }; })()`);
    if (info.w >= 200 && info.h >= 200) { W = Math.round(info.w / 2) * 2; H = Math.round(info.h / 2) * 2; }
    await page.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    const dur = Math.min(180, info.dur || info.gd || opts.sec || info.ad || 15), fps = opts.fps || 30, N = Math.max(1, Math.round(dur * fps));
    await page.eval(`(() => { const g = window.gsap, tl = window.__tl || (window.__timelines && Object.values(window.__timelines)[0]);
      let g0 = 0; if (!tl && g) { try { g.globalTimeline.pause(); const c = g.globalTimeline.getChildren(false); g0 = c.length ? Math.min(...c.map(x => x.startTime())) : 0; } catch (e) { } }
      if (tl) try { tl.pause(); } catch (e) { }
      window.__aicSeek = async t => {
        if (typeof window.__seek === 'function') await window.__seek(t);
        else if (tl) { tl.seek(t, false); }
        else if (g) { g.globalTimeline.time(g0 + t, false); }
        try { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } } catch (e) { }
        for (const v of document.querySelectorAll('video')) { try { v.pause(); v.currentTime = Math.max(0, t - (+v.dataset.start || 0)); } catch (e) { } }
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      }; return 1; })()`);
    enc = spawn(ff, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'ignore', 'pipe'] });
    let ferr = ''; enc.stderr.on('data', d => ferr += d); const done = new Promise(ok => enc.on('close', c => ok(c)));
    for (let i = 0; i < N; i++) {
      await page.eval(`window.__aicSeek(${(i / fps).toFixed(4)})`);
      const r = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
      if (!enc.stdin.write(Buffer.from(r.data, 'base64'))) await new Promise(ok => enc.stdin.once('drain', ok));
    }
    enc.stdin.end(); const code = await done; if (code !== 0) throw new Error('ffmpeg: ' + ferr.trim().split('\n').pop());
    return { w: W, h: H, sec: dur, fps, frames: N, hook: info.hook, audio: info.audio || '' };
  } finally { try { page && page.close(); } catch { } try { proc.kill('SIGKILL'); } catch { } try { enc && !enc.killed && enc.exitCode === null && enc.kill(); } catch { } setTimeout(() => fs.rm(prof, { recursive: true, force: true }, () => { }), 3000); }
}

/* ---------- ÂM THANH cho video HTML: giọng đọc (1 giọng cố định cho cả văn phòng) + SFX + nhạc nền, tự hạ nhạc khi có giọng ---------- */
// Kịch bản âm thanh nằm trong file HTML: <script type="application/json" id="audio">{"vo":[{"t":0.5,"text":"..."}],"sfx":[{"t":1.2,"type":"whoosh"}],"music":"upbeat"}</script>
function voiceCfg() { const v = { provider: 'vieneu', voice: 'Hải Đăng', rate: 180, ...(CFG.tts || {}), ...((APP && APP.voice) || {}) }; return v; }
/* VieNeu-TTS (github.com/pnnbao97/VieNeu-TTS): giọng Việt tự nhiên, chạy offline trên Mac, 25 giọng mẫu + clone giọng từ 3–8s audio.
   Engine tự cài vào ~/.aicorp-engine/tts/venv (pip install vieneu) lần đầu; lỗi thì tạm dùng giọng macOS để việc vẫn chạy. */
const TTS_DIR = path.join(HOME, 'tts'), VN_PY = path.join(TTS_DIR, 'venv', 'bin', 'python');
let _vnState = { ready: fs.existsSync(path.join(TTS_DIR, 'venv', '.ok')), busy: null, err: '' };
const VN_SCRIPT = `import sys, json
from vieneu import Vieneu
job = json.load(open(sys.argv[1], encoding='utf-8'))
tts = Vieneu()
if job.get('list'):
    try: print(json.dumps([v[0] if isinstance(v, (list, tuple)) else str(v) for v in tts.list_preset_voices()], ensure_ascii=False))
    except Exception as e: print('[]')
    sys.exit(0)
for it in job['lines']:
    kw = {'ref_audio': job['ref_audio']} if job.get('ref_audio') else {'voice': job.get('voice') or None}
    if kw.get('voice') is None: kw = {}
    a = tts.infer(it['text'], temperature=0.7, **kw)
    tts.save(a, it['out'])
print('ok')
`;
async function findPython() {
  const cands = ['/opt/homebrew/bin/python3.12', '/opt/homebrew/bin/python3.11', '/opt/homebrew/bin/python3.13', path.join(os.homedir(), '.homebrew/bin/python3.12'), path.join(os.homedir(), '.homebrew/bin/python3'), '/usr/local/bin/python3.12', '/usr/local/bin/python3.11', '/opt/homebrew/bin/python3', '/usr/local/bin/python3', '/usr/bin/python3'];
  for (const c of cands) { if (!fs.existsSync(c)) continue; try { const v = (await run(c, ['-c', 'import sys;print("%d.%d"%sys.version_info[:2])'])).trim(); const [a, b] = v.split('.').map(Number); if (a === 3 && b >= 10) return c; } catch { } }
  try { const p = (await run('/bin/bash', ['-lc', 'for p in python3.12 python3.11 python3.13 python3; do command -v $p && break; done'])).trim().split('\n')[0]; if (p) { const v = (await run(p, ['-c', 'import sys;print("%d.%d"%sys.version_info[:2])'])).trim(); if (+v.split('.')[1] >= 10) return p; } } catch { }
  return '';
}
function ensureVieneu() { // cài 1 lần (chạy nền), các lần sau dùng ngay
  if (_vnState.ready) return Promise.resolve(true); if (_vnState.busy) return _vnState.busy;
  _vnState.busy = (async () => {
    try {
      fs.mkdirSync(TTS_DIR, { recursive: true }); fs.writeFileSync(path.join(TTS_DIR, 'vieneu_tts.py'), VN_SCRIPT);
      if (!fs.existsSync(VN_PY)) { const py = await findPython(); if (!py) throw new Error('cần Python ≥ 3.10 (mở Terminal: brew install python@3.12)'); log(`🔊 Đang cài giọng đọc VieNeu-TTS (lần đầu, vài phút)…`); await run(py, ['-m', 'venv', path.join(TTS_DIR, 'venv')], undefined, 300000); }
      await run(path.join(TTS_DIR, 'venv', 'bin', 'pip'), ['install', '-q', '--upgrade', 'pip'], undefined, 600000).catch(() => { });
      await run(path.join(TTS_DIR, 'venv', 'bin', 'pip'), ['install', '-q', 'vieneu'], undefined, 1800000);
      fs.writeFileSync(path.join(TTS_DIR, 'venv', '.ok'), String(Date.now())); _vnState.ready = true; _vnState.err = ''; log('🔊 Đã cài VieNeu-TTS — video sẽ dùng giọng đọc tiếng Việt tự nhiên');
      return true;
    } catch (e) { _vnState.err = e.message.slice(0, 300); log('🔇 Chưa cài được VieNeu-TTS:', _vnState.err, '— tạm dùng giọng macOS'); return false; }
    finally { _vnState.busy = null; }
  })();
  return _vnState.busy;
}
async function vieneuBatch(lines, vc, tmp) { // 1 lần chạy cho cả video: nạp model 1 lần, đọc mọi câu bằng CÙNG 1 giọng
  const job = path.join(tmp, 'vn-job.json');
  fs.writeFileSync(job, JSON.stringify({ voice: vc.voice || '', ref_audio: vc.refAudio && fs.existsSync(vc.refAudio) ? vc.refAudio : '', lines }));
  await run(VN_PY, [path.join(TTS_DIR, 'vieneu_tts.py'), job], undefined, 900000);
}
function parseAudioScript(html) {
  const m = String(html || '').match(/<script[^>]*id=["']audio["'][^>]*>([\s\S]*?)<\/script>/i); if (!m) return null;
  try { const j = JSON.parse(m[1].trim()); return { vo: (j.vo || []).filter(x => x && x.text && isFinite(x.t)).map(x => ({ t: Math.max(0, +x.t), text: String(x.text).slice(0, 600), end: isFinite(x.end) ? +x.end : null })), sfx: (j.sfx || []).filter(x => x && isFinite(x.t)).map(x => ({ t: Math.max(0, +x.t), type: SFX_TYPES.includes(x.type) ? x.type : 'pop' })), music: MUSIC_MOODS.includes(j.music) ? j.music : 'calm' }; } catch { return null; }
}
let _sayVoice = null;
async function macVoice(want) { // tìm giọng tiếng Việt có trên máy (Linh); không có thì báo rõ cách tải
  if (_sayVoice !== null) return _sayVoice;
  try { const out = await run('/usr/bin/say', ['-v', '?']); const lines = out.split('\n'); const pick = lines.find(l => l.startsWith(want + ' ')) || lines.find(l => /vi[_-]VN/.test(l)); _sayVoice = pick ? pick.split(/\s{2,}|\s+(?=[a-z]{2}[_-][A-Z]{2})/)[0].trim() : ''; } catch { _sayVoice = ''; }
  return _sayVoice;
}
async function ttsLine(text, outWav, vc) {
  const ff = ffmpegBin();
  if (vc.provider === 'elevenlabs' && vc.apiKey) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vc.voiceId || vc.voice)}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': vc.apiKey, 'content-type': 'application/json' }, body: JSON.stringify({ text, model_id: vc.model || 'eleven_multilingual_v2' }) });
    if (!r.ok) throw new Error('ElevenLabs ' + r.status); const mp3 = outWav.replace(/\.wav$/, '.mp3'); await fsp.writeFile(mp3, Buffer.from(await r.arrayBuffer()));
    await run(ff, ['-y', '-loglevel', 'error', '-i', mp3, '-ar', '44100', '-ac', '1', outWav]); return;
  }
  if (process.platform !== 'darwin') throw new Error('giọng đọc mặc định cần macOS (lệnh say) — hoặc đặt "tts": {"provider":"elevenlabs",...} trong engine.config.json');
  const v = await macVoice(vc.voice || 'Linh'); if (!v) throw new Error('máy chưa có giọng đọc tiếng Việt — vào Cài đặt hệ thống › Trợ năng › Nội dung được đọc › Giọng hệ thống › Quản lý giọng, tải giọng "Linh"');
  const aiff = outWav.replace(/\.wav$/, '.aiff'); await run('/usr/bin/say', ['-v', v, '-r', String(vc.rate || 180), '-o', aiff, text]);
  await run(ff, ['-y', '-loglevel', 'error', '-i', aiff, '-ar', '44100', '-ac', '1', outWav]);
}
const SFX_SRC = { // tiếng động tổng hợp bằng ffmpeg (không cần thư viện âm thanh ngoài, không lo bản quyền)
  whoosh: 'anoisesrc=d=0.55:c=pink:a=0.5,highpass=f=300,lowpass=f=3500,afade=t=in:d=0.25,afade=t=out:st=0.3:d=0.25',
  swoosh: 'anoisesrc=d=0.35:c=white:a=0.35,bandpass=f=2500:w=1800,afade=t=in:d=0.12,afade=t=out:st=0.15:d=0.2',
  pop: 'sine=f=880:d=0.09,afade=t=out:st=0.02:d=0.07,volume=0.6',
  click: 'sine=f=2400:d=0.03,afade=t=out:st=0.005:d=0.025,volume=0.5',
  impact: 'sine=f=55:d=0.6,afade=t=out:st=0.05:d=0.55,volume=1.6',
  riser: "aevalsrc='0.35*sin(2*PI*(200+900*t)*t)':d=1.2,afade=t=in:d=1.0,afade=t=out:st=1.1:d=0.1",
  ding: "aevalsrc='0.4*sin(2*PI*1320*t)*exp(-4*t)+0.2*sin(2*PI*1980*t)*exp(-5*t)':d=1",
  typing: "aevalsrc='0.4*(mod(floor(t*14),2))*sin(2*PI*1800*t)*exp(-60*mod(t,0.0714))':d=0.8",
  glitch: 'anoisesrc=d=0.25:c=white:a=0.4,acrusher=bits=4:samples=20,volume=0.7',
  sparkle: "aevalsrc='0.25*sin(2*PI*2600*t)*exp(-6*t)+0.2*sin(2*PI*3300*(t))*exp(-8*t)':d=0.7",
};
const MUSIC_SRC = { // nhạc nền đơn giản (hợp âm + nhịp) tổng hợp bằng ffmpeg, rất nhỏ, tự hạ khi có giọng
  upbeat: (d) => `aevalsrc='0.10*sin(2*PI*261.6*t)+0.08*sin(2*PI*329.6*t)+0.07*sin(2*PI*392*t)+0.12*sin(2*PI*65.4*t)*lt(mod(t,0.5),0.12)':d=${d},tremolo=f=4:d=0.25`,
  calm: (d) => `aevalsrc='0.09*sin(2*PI*220*t)+0.07*sin(2*PI*277.2*t)+0.06*sin(2*PI*329.6*t)':d=${d},tremolo=f=0.25:d=0.4,lowpass=f=1500`,
  cinematic: (d) => `aevalsrc='0.12*sin(2*PI*55*t)+0.08*sin(2*PI*110*t)+0.06*sin(2*PI*164.8*t)+0.04*sin(2*PI*220*t)':d=${d},tremolo=f=0.15:d=0.5,lowpass=f=900`,
  tense: (d) => `aevalsrc='0.10*sin(2*PI*73.4*t)+0.07*sin(2*PI*77.8*t)+0.05*sin(2*PI*146.8*t)':d=${d},tremolo=f=6:d=0.3,lowpass=f=1200`,
};
async function addAudioTrack(videoFile, html, outFile, opts = {}) {
  const sc = parseAudioScript(html); if (!sc || (!sc.vo.length && !sc.sfx.length)) return { ok: false, err: 'thiếu kịch bản âm thanh <script id="audio">' };
  const ff = ffmpegBin(), vc = voiceCfg(), dur = opts.sec || 15, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aicorp-audio-'));
  try {
    const inputs = [], filters = [], voTags = [], fxTags = []; let n = 1; const warns = []; // input 0 = video
    let useVn = vc.provider === 'vieneu' && await ensureVieneu(), voiceName = useVn ? `VieNeu ${vc.refAudio ? 'giọng clone' : vc.voice}` : (vc.provider === 'elevenlabs' ? `ElevenLabs ${vc.voice || vc.voiceId}` : 'macOS Linh');
    if (useVn) { try { await vieneuBatch(sc.vo.map((v, i) => ({ text: v.text, out: path.join(tmp, `vn${i}.wav`) })), vc, tmp); } catch (e) { warns.push('VieNeu lỗi, dùng giọng macOS: ' + e.message.slice(0, 120)); useVn = false; voiceName = 'macOS Linh'; } }
    for (const [i, v] of sc.vo.entries()) { // giọng đọc: mỗi câu 1 file, đặt đúng giây; câu dài hơn chỗ trống thì đọc nhanh hơn chút (tối đa 1.25×)
      const w = path.join(tmp, `vo${i}.wav`);
      if (useVn) await run(ff, ['-y', '-loglevel', 'error', '-i', path.join(tmp, `vn${i}.wav`), '-ar', '44100', '-ac', '1', w]);
      else await ttsLine(v.text, w, vc.provider === 'vieneu' ? { ...vc, provider: 'mac', voice: 'Linh' } : vc);
      const len = parseFloat((await run(ff.replace(/ffmpeg$/, 'ffprobe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]).catch(() => '0')).trim()) || 0;
      const next = v.end || (sc.vo[i + 1] ? sc.vo[i + 1].t : dur) ; const room = Math.max(0.5, next - v.t - 0.1); let tempo = 1;
      if (len > room) { tempo = Math.min(1.25, len / room); if (len / room > 1.25) warns.push(`câu VO ở giây ${v.t} dài ${len.toFixed(1)}s, chỉ có ${room.toFixed(1)}s`); }
      inputs.push('-i', w); filters.push(`[${n}:a]${tempo > 1.01 ? `atempo=${tempo.toFixed(3)},` : ''}adelay=${Math.round(v.t * 1000)}:all=1,apad[v${i}]`); voTags.push(`[v${i}]`); n++;
    }
    for (const [i, x] of sc.sfx.entries()) { inputs.push('-f', 'lavfi', '-i', SFX_SRC[x.type]); filters.push(`[${n}:a]aresample=44100,aformat=channel_layouts=mono,adelay=${Math.round(x.t * 1000)}:all=1,apad[s${i}]`); fxTags.push(`[s${i}]`); n++; }
    let mus = '';
    if (sc.music !== 'none' && MUSIC_SRC[sc.music]) { inputs.push('-f', 'lavfi', '-i', MUSIC_SRC[sc.music](dur + 1)); filters.push(`[${n}:a]aresample=44100,aformat=channel_layouts=mono,volume=0.35,afade=t=in:d=1,afade=t=out:st=${Math.max(0, dur - 1.2)}:d=1.2[mraw]`); mus = '[mraw]'; n++; }
    const vo = voTags.length ? (voTags.length > 1 ? `${voTags.join('')}amix=inputs=${voTags.length}:normalize=0[vo]` : `${voTags[0]}anull[vo]`) : '';
    if (vo) filters.push(vo);
    const fx = fxTags.length ? (fxTags.length > 1 ? `${fxTags.join('')}amix=inputs=${fxTags.length}:normalize=0,volume=0.8[fx]` : `${fxTags[0]}volume=0.8[fx]`) : '';
    if (fx) filters.push(fx);
    if (mus && vo) { filters.push('[vo]asplit=2[vo1][vosc]'); filters.push(`${mus}[vosc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[mduck]`); }
    const parts = [vo ? (mus ? '[vo1]' : '[vo]') : '', fx ? '[fx]' : '', mus ? (vo ? '[mduck]' : mus) : ''].filter(Boolean);
    filters.push(`${parts.join('')}amix=inputs=${parts.length}:normalize=0,atrim=0:${dur},loudnorm=I=-16:TP=-1.5:LRA=11,aformat=sample_rates=48000:channel_layouts=stereo[aout]`);
    await run(ff, ['-y', '-loglevel', 'error', '-i', videoFile, ...inputs, '-filter_complex', filters.join(';'), '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outFile], undefined, 300000);
    return { ok: true, vo: sc.vo.length, sfx: sc.sfx.length, music: sc.music, voice: voiceName, warns };
  } finally { fs.rm(tmp, { recursive: true, force: true }, () => { }); }
}
async function renderHtmlDeliverable(d, task, rec, product) {
  rec.htmlMode = true; const tp = pickTemplate(product); let h = null;
  if (tp) { try { h = { src: fillTemplate(tp, task.brief), from: 'khung mẫu ' + tp.template }; rec.tpl = tp.template; log(`🧩 “${task.title}”: dùng khung mẫu ${tp.template}`); } catch (e) { log('điền khung mẫu lỗi:', e.message); } }
  if (!h) { h = pickHtml(rec, product); if (h) rec.tpl = ''; }
  if (!h) { rec.htmlRender = { ok: false, err: 'chưa nộp nội dung khung mẫu (khối json) hay code HTML' }; log(`🎬 “${task.title}”: chưa thấy code HTML để render`); return; }
  const dir = path.join(HOME, 'media', task.id); await fsp.mkdir(dir, { recursive: true });
  const htmlFile = path.join(dir, 'video-code.html'), out = path.join(dir, 'video-html-render.mp4');
  await fsp.writeFile(htmlFile, h.src); const t0 = Date.now();
  try {
    const r = await renderHtmlVideo(htmlFile, out, { size: briefSize(task.brief), sec: briefSec(task.brief) });
    if (r.audio && !/<script[^>]*id=["']audio["']/i.test(h.src)) { h.src = h.src.replace(/<\/body>/i, () => `<script type="application/json" id="audio">${r.audio.replace(/</g, '\\u003c')}</script></body>`); await fsp.writeFile(htmlFile, h.src); }
    // ghép giọng đọc + SFX + nhạc nền vào video
    try { const tmpOut = out.replace(/\.mp4$/, '.audio.mp4'); const a = await addAudioTrack(out, h.src, tmpOut, { sec: r.sec });
      if (a.ok) { await fsp.rename(tmpOut, out); rec.audio = a; log(`🔊 Âm thanh “${task.title}”: ${a.vo} câu giọng đọc (${a.voice}) · ${a.sfx} SFX · nhạc ${a.music}${a.warns.length ? ' · ⚠ ' + a.warns.join('; ') : ''}`); }
      else { rec.audio = a; log(`🔇 “${task.title}”: ${a.err}`); } } catch (e) { rec.audio = { ok: false, err: e.message.slice(0, 200), engineErr: true }; log(`🔇 Ghép âm thanh lỗi “${task.title}”: ${e.message}`); }
    const buf = await fsp.readFile(out), { createHash } = await import('node:crypto');
    rec.mediaLocal = (rec.mediaLocal || []).filter(m => !(m.base === 'video-html-render' || m.base === 'video-code'));
    rec.mediaLocal.push({ file: out, kind: 'video', ext: 'mp4', base: 'video-html-render', name: 'video-html-render.mp4', hash: createHash('sha1').update(buf).digest('hex'), src: '' });
    rec.mediaLocal.push({ file: htmlFile, kind: 'file', ext: 'html', base: 'video-code', name: 'video-code.html', hash: createHash('sha1').update(h.src).digest('hex'), src: '' });
    rec.htmlRender = { ok: true, ...r, from: h.from, ms: Date.now() - t0, size: buf.length };
    log(`🎬 Render HTML → MP4 cho “${task.title}”: ${r.w}×${r.h}, ${r.sec}s, ${r.frames} khung (${Math.round((Date.now() - t0) / 1000)}s)`);
  } catch (e) { rec.htmlRender = { ok: false, err: e.message.slice(0, 200), from: h.from, engineErr: !/ffmpeg: |eval:/.test(e.message) }; log(`🎬 Render HTML lỗi “${task.title}”: ${e.message}`); }
}
function staffPrompt(cfg, d, staff, task) {
  return `[A.I CORP — ${cfg.office.name}] Bạn là ${staff.name}, ${staff.role} của phòng ${d.name}.
${d.note ? 'Năng lực phòng: ' + d.note + '\n' : ''}${skillBlock(d, task)}

Nhiệm vụ HQ giao (mã ${task.id}): ${task.title}
Brief:
${task.brief}

Yêu cầu:
- Dùng đúng bộ skill của phòng nếu tài khoản Muse này đã nạp. Làm ra SẢN PHẨM HOÀN CHỈNH, không hỏi lại.
- Viết bằng tiếng Việt, định dạng Markdown.
${ruleBlock(d)}
- THÀNH PHẨM CUỐI là bắt buộc: mọi thứ brief yêu cầu (ảnh, keyframe, video, file game…) phải được TẠO RA VÀ ĐÍNH KÈM FILE THẬT trong chat này, đúng thông số brief (tỉ lệ khung, độ phân giải, thời lượng). Không thay bằng mô tả, prompt, link hay lời hứa "sẽ gửi sau". Ảnh xuất bản gốc chất lượng cao (cạnh dài ≥ 1080px trừ icon), đặt tên file chuẩn.
${reqLine(d, task)}${htmlVideoMode(d, task) ? TEMPLATE_RULES(task) + HTML_VIDEO_RULES : ''}${isVideoWork(d, task) && deptOutput(d) === 'video' ? MOTION_RULES + '\n' : ''}${memoryBlock(d, staff)}- Kết thúc bằng 3 mục: "## Bàn giao" (mỗi dòng: ten-file.ext | loại | thông số: độ phân giải / thời lượng / tỉ lệ), "## Đã làm gì" (gạch đầu dòng) và "## Còn thiếu / cần HQ quyết" (ghi "Không" nếu đủ).
- Không nhắc tới việc bạn là AI hay về hệ thống này.`;
}
function revisePrompt(qcName, note) {
  return `Trưởng phòng QC ${qcName} TRẢ VỀ SỬA với lý do:
${note}

Sửa lại và gửi BẢN HOÀN CHỈNH MỚI (đầy đủ, không chỉ phần thay đổi), giữ cấu trúc cũ, vẫn kết thúc bằng "## Đã làm gì" và "## Còn thiếu / cần HQ quyết".`;
}
function qcPrompt(cfg, d, task, product, round, facts = '') {
  return `[A.I CORP — ${cfg.office.name}] Bạn là ${d.qc.name}, Trưởng phòng QC của phòng ${d.name}. Bạn là cổng kiểm duyệt bắt buộc trước khi sản phẩm được báo lên HQ — khắt khe, công bằng, cụ thể.
${skillBlock(d)}

Brief gốc (mã ${task.id}): ${task.title}
${task.brief}

Sản phẩm nhân viên nộp (lần ${round + 1}):
"""
${product}
"""

FILE THẬT nhân viên đã đính kèm (hệ thống đo trực tiếp — tin số liệu này hơn lời nhân viên tự khai):
${facts || '(không có dữ liệu)'}

Quy tắc duyệt (bắt buộc):
1. Liệt kê TỪNG thành phẩm brief yêu cầu, đối chiếu với danh sách FILE THẬT ở trên. Mục nào chỉ có mô tả, prompt, link, code block thay cho file, hoặc lời hứa → ghi THIẾU và TRẢ VỀ.
2. Thông số phải đúng brief: tỉ lệ khung, độ phân giải, thời lượng, số lượng (vd. brief cần 3 keyframe thì phải đủ 3 file ảnh). Ảnh nhỏ (⚠) dùng làm thành phẩm chính → TRẢ VỀ.
3. Chất lượng chuyên môn so với brief và chuẩn của phòng.
4. Quy tắc lưu trữ: tên file chuẩn (chữ thường, không dấu, gạch ngang), tài nguyên ngoài có link https:// đầy đủ.
5. VIDEO: đọc dòng "CHUYỂN ĐỘNG (Engine đo)" của từng file video. Video gắn ⚠ VIDEO TĨNH, hoặc phần lớn thời lượng chỉ là ảnh đứng yên / zoom-pan cả khung → TRẢ VỀ (trừ khi brief ghi rõ cần slideshow ảnh tĩnh). Đối chiếu "## Bảng nhịp" của nhân viên với số đo: khai có chuyển động ở đoạn mà Engine đo là tĩnh → TRẢ VỀ, nêu đúng giây.
Chỉ DUYỆT khi không còn mục THIẾU.

Trả lời ĐÚNG định dạng:
KẾT LUẬN: DUYỆT   hoặc   KẾT LUẬN: TRẢ VỀ
THÀNH PHẨM: <mỗi dòng: - mục brief yêu cầu | tên file thật (thông số) hoặc THIẾU>
LÝ DO: <tối đa 6 gạch đầu dòng, cụ thể, sửa được>
CÒN THIẾU CẦN HQ QUYẾT: <hoặc "Không">`;
}
function verdict(text) {
  const t = text.normalize('NFC').toUpperCase();
  const m = t.match(/KẾT LUẬN\s*[:：]\s*(DUYỆT|TRẢ VỀ)/);
  if (m) return m[1] === 'DUYỆT';
  if (/\bTRẢ VỀ\b/.test(t) && !/\bDUYỆT\b/.test(t)) return false;
  return /\bDUYỆT\b/.test(t) && !/TRẢ VỀ/.test(t);
}
const section = (text, label) => { const m = text.match(new RegExp(label + '\\s*[:：]\\s*([\\s\\S]*?)(?:\\n[A-ZÀ-Ỹ ]{4,}\\s*[:：]|$)', 'i')); return m ? m[1].trim() : ''; };
const mdSection = (text, title) => { const m = text.match(new RegExp('##\\s*' + title + '[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s|$)', 'i')); return m ? m[1].trim() : ''; };

/* ---------- đọc dữ liệu app trên Drive ---------- */
const readCache = new Map(); // path → {mod, text}
// Bộ nhớ đệm đọc file Drive — lưu cả xuống đĩa (~/.aicorp-engine/cache) để khởi động lại không phải tải lại hàng trăm file (trước đây lượt đầu treo vài phút)
const RC_DIR = path.join(HOME, 'cache');
async function cachedRead(f) {
  const k = f.id || f.path; const c = readCache.get(k); if (c && c.mod === f.mod) return c.text;
  const df = path.join(RC_DIR, createHashSync(k) + '.json');
  try { const j = JSON.parse(fs.readFileSync(df, 'utf8')); if (j.mod === f.mod) { readCache.set(k, { mod: f.mod, text: j.text }); return j.text; } } catch { }
  const text = await STORE.read(f); readCache.set(k, { mod: f.mod, text });
  try { if (text.length < 2e6) { fs.mkdirSync(RC_DIR, { recursive: true }); fs.writeFileSync(df, JSON.stringify({ mod: f.mod, text })); } } catch { }
  return text;
}
async function loadAppConfig(files) {
  let best = null;
  const cands = files.filter(f => /^00-So-tong\/aicorp-config.*\.json$/i.test(f.path)).sort((a, b) => b.mod - a.mod).slice(0, 3);
  for (const f of cands) { try { const c = JSON.parse(await cachedRead(f)); if (c && c.version === 1 && (!best || (c.writtenAt || 0) > (best.writtenAt || 0))) best = c; } catch { } }
  return best;
}
function parseInbox(txt, file) {
  const id = (txt.match(/Mã việc:\s*([a-z0-9]+)/i) || [])[1]; if (!id) return null;
  return { id, title: (txt.match(/^#\s*Brief\s*[—-]\s*(.+)$/m) || [])[1] || path.basename(file, '.md'), staffId: (txt.match(/Mã nhân viên:\s*([a-z0-9]+)/i) || [])[1] || '', staffName: (txt.match(/Người làm:\s*(.+)$/m) || [])[1] || '', brief: mdSection(txt, 'Brief') || txt, file, project: ((txt.match(/^- Dự án:\s*(.+)$/m) || [])[1] || '').trim(), source: ((txt.match(/^- Nguồn:\s*(.+)$/m) || [])[1] || '').trim(), created: ((txt.match(/^- Ngày giao:\s*(.+)$/m) || [])[1] || '').trim() };
}

/* ---------- trạng thái ---------- */
const state = readJSON(STATE_FILE, { tasks: {} });
const saveState = () => writeAtomic(STATE_FILE, JSON.stringify(state, null, 2));
const accounts = new Map(); // id → MuseAccount
let MUSE_OFF_AT = 0;
let INBOX_INDEX = [], FILE_INDEX = {}, chatPendingCount = 0;
let ROOT = '', STORE = null, FILES = [], APP = null, running = new Set(), lastErr = '';

let _statusTimer = null, _statusAt = 0;
/* ---------- Bộ skill từng phòng: bản gốc trên máy (~/projects/aicorp-skills/<thư mục phòng>/SKILLS) → Drive <thư mục phòng>/SKILLS ---------- */
let _skAt = 0, _skBusy = false;
const skillsDir = () => CFG.skillsDir || path.join(os.homedir(), 'projects', 'aicorp-skills');
function dirSig(dir) { let n = 0, t = 0; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { const st = fs.statSync(p); n++; t += Math.round(st.mtimeMs) + st.size; } } }; try { walk(dir); } catch { } return n + ':' + t; }
async function skillsSync(force = false) {
  if (_skBusy || (!force && Date.now() - _skAt < 10 * 60000)) return; _skAt = Date.now();
  if (!STORE) return; const base = skillsDir(); if (!fs.existsSync(base)) return;
  if (running.size) return;  // đang có việc thật → nhường quota Drive, đồng bộ skill sau
  _skBusy = true; try {
  state.skillsSig = state.skillsSig || {};
  for (const folder of fs.readdirSync(base)) {
    const src = path.join(base, folder, 'SKILLS'); if (!/^Phong-/.test(folder) || !fs.existsSync(src)) continue;
    const sig = dirSig(src); if (!force && state.skillsSig[folder] === sig) continue;
    try {
      if (STORE.kind === 'rclone') await run(STORE.bin, ['copy', src, `${STORE.remote}/${folder}/SKILLS`, '--transfers', '2', '--checkers', '4', '--tpslimit', '2'], undefined, 60 * 60000);  // chạy chậm, chừa quota Drive cho việc chính
      else fs.cpSync(src, path.join(STORE.root, folder, 'SKILLS'), { recursive: true });
      state.skillsSig[folder] = sig; saveState();
      log(`📚 Đã đồng bộ bộ skill ${folder} lên Drive (${sig.split(':')[0]} file)`);
    } catch (e) { log(`Đồng bộ skill ${folder} lỗi:`, String(e.message || e).slice(0, 160)); }
    if (running.size) break;
  }
  } finally { _skBusy = false; }
}
/* ---------- Google Pool (Gateway 127.0.0.1:9000) → hiển thị trong app › Pool Account › tab Google / Flow ---------- */
let GPOOL = { ok: false, at: 0, error: 'chưa kiểm tra' }, _gpAt = 0;
const gpCfg = () => ({ url: (CFG.gpool && CFG.gpool.url) || 'http://127.0.0.1:9000', keyFile: (CFG.gpool && CFG.gpool.keyFile) || path.join(os.homedir(), 'projects', 'google-pool-editing-video', 'secrets', 'gateway_api_key') });
async function gpFetch(p, opt = {}) {
  const c = gpCfg(); let key = ''; try { key = fs.readFileSync(c.keyFile, 'utf8').trim(); } catch { throw new Error('chưa cài Google Pool (không thấy secrets/gateway_api_key)'); }
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), opt.timeout || 10000);
  try { const r = await fetch(c.url + p, { method: opt.method || 'GET', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: opt.body, signal: ac.signal });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status); return j; }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'Gateway không phản hồi' : /fetch failed|ECONNREFUSED/.test(String(e.cause || e.message)) ? 'Gateway chưa chạy (mac/start.command)' : e.message); }
  finally { clearTimeout(t); }
}
async function gpoolRefresh(force = false) {
  if (!force && Date.now() - _gpAt < 60000) return; _gpAt = Date.now();
  try {
    const [ov, acc] = await Promise.all([gpFetch('/admin/api/overview'), gpFetch('/admin/api/accounts', { timeout: 25000 })]);
    const pick = a => ({ pool: a.pool, id: a.account_id, label: a.label, email: a.email_masked || '', status: a.status, paused: !!a.paused, msg: (a.status_message || '').slice(0, 120), cooldown: a.cooldown_until || null, tier: a.tier || '', primary: a.pool_primary || '', shared: !!a.shared_account, warning: a.warning || '', credits: a.credits ? { value: a.credits.value ?? null, source: a.credits.source || '', at: a.credits.at || 0, error: a.credits.error || '' } : null, today: a.today || {}, counter: a.counter_label || 'Đếm nội bộ' });
    GPOOL = { ok: true, at: Date.now(), dashboard: gpCfg().url, pools: (ov.pools || []).map(p => ({ id: p.id, name: p.name, state: p.state, error: p.error || '', accounts: p.accounts, healthy: p.healthy, jobs: p.jobs_today, version: p.version || '' })),
      alerts: (ov.alerts || []).map(a => a.text).slice(0, 8), running: ov.gateway ? ov.gateway.running_jobs : 0, disk: ov.disk ? ov.disk.free_gb : null, errors: acc.errors || {}, accounts: (acc.data || []).map(pick) };
  } catch (e) { GPOOL = { ...GPOOL, ok: false, at: Date.now(), error: e.message }; }
}
async function gpoolAction(j) {
  const ops = { check: 'check', pause: 'pause', resume: 'resume', credits: 'credits' };
  if (j.op !== 'refresh') { if (!['A', 'B', 'C'].includes(j.pool) || !ops[j.op] || !j.id) return;
    try { await gpFetch(`/admin/api/accounts/${j.pool}/${encodeURIComponent(j.id)}/${ops[j.op]}`, { method: 'POST', body: '{}', timeout: 60000 }); log(`🔷 Google Pool ${j.pool}: ${j.op} ${j.id}`); } catch (e) { log('Google Pool lỗi:', e.message); } }
  else { try { await gpFetch('/admin/api/refresh', { method: 'POST', timeout: 60000 }); } catch { } }
  await gpoolRefresh(true); await writeStatus();
}
function statusSoon() { if (_statusTimer) return; const wait = Math.max(0, 15000 - (Date.now() - _statusAt)); _statusTimer = setTimeout(() => { _statusTimer = null; writeStatus().catch(() => { }); }, wait); }
async function writeStatus() {
  if (!STORE) return; _statusAt = Date.now();
  const st = { version: 1, engine: VERSION, heartbeat: Date.now(), host: os.hostname(), officeOn: !OFFICE_OFF, chromeHidden: chromeHidden(), runMode: runMode(), antidetect: runMode() === 'antidetect' ? { provider: adCfg().provider, api: adCfg().api, ...AD_STATUS } : null, chrome: path.basename(findChrome() || ''),
    accounts: Object.fromEntries([...accounts.values()].map(a => [a.id, { label: a.label, loggedIn: a.loggedIn, busy: a.busy, quota: a.quota, window: !!a.window, shown: !!(a.window && a.shown), via: a.adPid ? 'antidetect' : 'chrome', launchedAt: a.lastLaunch || 0, lastCheck: a.lastCheck, error: a.error, activity: a.busy ? (a.activity || '') : '', chars: a.busy ? (a.chars || 0) : 0, doing: a.busy ? (a.doing || '') : '' }])),
    running: [...running], tasks: Object.fromEntries(Object.entries(state.tasks).slice(-200).map(([k, v]) => [k, { stage: v.stage, step: v.step || '', stepAt: v.stepAt || 0, round: v.round, hqRounds: v.hqRounds || 0, account: v.account, at: v.at, error: v.error || '', hq: v.hq || null, title: v.title || '', dept: v.deptId || '', project: v.project || '' }])), error: lastErr,
    hq: { auto: hqCfg().auto, account: hqCfg().account || '', directorFinal: directorFinal() }, inbox: INBOX_INDEX.slice(-300), files: FILE_INDEX, idle: IDLE, checkedAt: state.checkedAt || 0, music: state.music || null, wa: state.wa || null, public: { base: PUBLIC_BASE, err: state.publicErr || '', links: publicIndex() }, mcp: state.mcp || {}, mcpPath: ENGINE_PATH, node: process.execPath, chatPending: chatPendingCount, gpool: GPOOL };
  st.gpoolImport = GP_IMPORT_RESULT; st.syncMode = storageCfg().sync; st.waOff = !!state.waOff; st.poolTk = { keyed: fs.existsSync(POOLKEY_FILE), at: state.poolBkAt || 0, msg: state.poolMsg || null, files: (() => { try { return STORE && STORE.kind !== 'rclone' ? fs.readdirSync(path.join(STORE.root, 'Pool-Tk')).filter(f => f.endsWith('.aicorp-pool')).sort().reverse().slice(0, 10) : []; } catch { return []; } })() }; { const SC = storageCfg(); st.storage = { mode: SC.mode || (STORE ? STORE.kind : ''), where: STORE ? STORE.where : '', primary: SC.primary, mirrorAll: SC.mirrorAll, clouds: Object.fromEntries(Object.entries(SC.clouds).map(([k, c]) => [k, { label: c.label, remote: c.remote, on: !!c.on, ...(CLOUD_ST[k] || {}) }])) }; } st.telegram = { state: TG.token ? TG.state : 'off', bot: (TG.me && TG.me.username) || '', owner: !!TG.owner, ownerName: TG.ownerName, group: TG.groupTitle, pairLink: !TG.owner && TG.pair && TG.me ? `https://t.me/${TG.me.username}?start=${TG.pair}` : '', err: TG.err }; st.waWeb = { state: WA.state, err: WA.err || WA.pairErr || '', qr: WA.state === 'qr' ? WA.qr : '', qrAt: WA.qrAt, pairCode: WA.state === 'pair' ? WA.pairCode : '', pairAt: WA.pairAt || 0 }; st.memory = memIndex(); { const h = hqAccId(); st.hqAccount = h ? (accounts.get(h) || {}).label || h : ''; } st.storage = STORE.kind; try { await STORE.write('00-So-tong/engine-status.json', JSON.stringify(st, null, 2)); } catch (e) { log('không ghi được status:', e.message); }
}

let _lastLocal = [];
/* ---------- Thêm tài khoản Muse từ file txt (app → Drive 00-So-tong/POOL-IMPORT → accounts.json quyền 600 → xoá hẳn trên Drive) ---------- */
async function poolImports() {
  const list = (FILES || []).filter(f => /^00-So-tong\/POOL-IMPORT\/import-\d+\.json$/.test(f.path)); if (!list.length) return;
  const af = path.join(HOME, 'accounts.json'); let cur = readJSON(af, []); if (!Array.isArray(cur)) cur = [];
  for (const f of list) {
    let n = 0;
    try {
      const j = JSON.parse(await STORE.read(f));
      for (const a of (j.accounts || [])) {
        if (!a || !a.id || !a.cookies || typeof a.cookies !== 'object' || !Object.keys(a.cookies).length) continue;
        const ex = cur.find(x => x.id === a.id); const rec = { id: String(a.id), label: String(a.label || a.id).slice(0, 40), cookies: a.cookies, importedAt: Date.now() };
        if (ex) Object.assign(ex, rec); else cur.push(rec); n++;
        const live = accounts.get(rec.id); if (live) { live.cookies = rec.cookies; live.cookieInjected = false; live.lastLaunch = 0; }
      }
      await writeAtomic(af, JSON.stringify(cur, null, 2)); try { fs.chmodSync(af, 0o600); } catch { }
      _lastLocal = cur;
      log(`🔐 Đã nhận ${n} tài khoản Muse từ file — cookie lưu trên máy này (accounts.json, quyền 600), xoá bản trên Drive`);
    } catch (e) { log('đọc file thêm tài khoản lỗi:', e.message); }
    try { await STORE.remove(f); } catch (e) { log('không xoá được file thêm tài khoản trên Drive:', e.message); }
  }
}
/* ---------- Thêm tài khoản Google (Pool B) bằng cookie: app → Drive POOL-IMPORT/gpool-*.json → Engine chuyển vào Google Pool → xoá hẳn trên Drive ---------- */
const GP_PENDING = () => path.join(HOME, 'gpool-pending.json');
async function gpoolImports() {
  const list = (FILES || []).filter(f => /^00-So-tong\/POOL-IMPORT\/gpool-\d+\.json$/.test(f.path));
  let pend = readJSON(GP_PENDING(), []); if (!Array.isArray(pend)) pend = [];
  for (const f of list) {
    try { const j = JSON.parse(await STORE.read(f)); for (const a of (j.accounts || [])) if (a && a.cookie) pend.push({ label: String(a.label || 'google').slice(0, 60), cookie: String(a.cookie) }); } catch (e) { log('đọc file thêm tài khoản Google lỗi:', e.message); }
    try { await STORE.remove(f); } catch (e) { log('không xoá được file thêm tài khoản Google trên Drive:', e.message); }
  }
  if (!pend.length) return;
  try { await writeAtomic(GP_PENDING(), JSON.stringify(pend)); fs.chmodSync(GP_PENDING(), 0o600); } catch { }
  try {
    const r = await gpFetch('/admin/api/accounts/B', { method: 'POST', body: JSON.stringify({ accounts: pend }), timeout: 60000 });
    const okN = (r.results || []).filter(x => x.ok).length, bad = (r.results || []).filter(x => !x.ok);
    log(`🔐 Google Pool: thêm ${okN}/${pend.length} tài khoản bằng cookie${bad.length ? ' · lỗi: ' + bad.map(x => `${x.label} (${String(x.error).slice(0, 80)})`).join('; ') : ''} — cookie không lưu trong app, đã xoá bản trên Drive`);
    fs.writeFileSync(GP_PENDING(), '[]'); GP_IMPORT_RESULT = { at: Date.now(), ok: okN, total: pend.length, errors: bad.map(x => ({ label: x.label, error: String(x.error).slice(0, 120) })) };
    await gpoolRefresh(true);
  } catch (e) { if (!_gpPendWarned) log(`🔐 Google Pool chưa nhận được ${pend.length} tài khoản (${e.message}) — giữ tạm trên máy (quyền 600), tự gửi lại khi Gateway chạy`); _gpPendWarned = true; }
}
let GP_IMPORT_RESULT = null, _gpPendWarned = false;
/* ---------- Trí nhớ riêng từng nhân viên: bài học sau mỗi lần bị trả về ---------- */
const MEM_DIR = path.join(HOME, 'memory');
const memFile = (d, staff) => path.join(MEM_DIR, slugify(d.id || d.folder), slugify(staff.id || staff.name) + '.json');
function memLoad(d, staff) { const l = readJSON(memFile(d, staff), []); return Array.isArray(l) ? l : []; }
function addLesson(d, staff, task, by, note) {
  if (!d || !staff || !note) return;
  try {
    const L = memLoad(d, staff), text = String(note).replace(/\n{3,}/g, '\n\n').trim().slice(0, 600);
    if (L.some(x => x.note === text)) return;
    L.push({ t: Date.now(), by, task: task.title || task.id, id: task.id, note: text }); while (L.length > 40) L.shift();
    const f = memFile(d, staff); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(L, null, 1));
    log(`🧠 ${staff.name} ghi bài học từ ${by}: “${task.title}”`);
    const md = `# Trí nhớ — ${staff.name} (${staff.role || ''}) · ${d.name}\n\nBài học rút ra sau mỗi lần bị trả về. Engine tự nhắc lại các bài gần nhất khi giao việc mới.\n\n` + L.slice().reverse().map(x => `## ${new Date(x.t).toLocaleString('vi-VN')} · ${x.by} · ${x.task}\n${x.note}\n`).join('\n');
    STORE.write(`${d.folder}/MEMORY/${slugify(staff.name)}.md`, md).catch(() => { });
  } catch (e) { }
}
function memoryBlock(d, staff) {
  const L = memLoad(d, staff).slice(-8); if (!L.length) return '';
  return `\n## Bài học từ các lần trước (TRÁNH LẶP LẠI)\n${L.map(x => `- [${x.by} · ${x.task}] ${x.note.split('\n').filter(Boolean).slice(0, 4).join(' / ').slice(0, 300)}`).join('\n')}\n`;
}
function memIndex() { const out = {}; try { for (const dd of fs.readdirSync(MEM_DIR)) for (const f of fs.readdirSync(path.join(MEM_DIR, dd))) { const L = readJSON(path.join(MEM_DIR, dd, f), []); if (Array.isArray(L) && L.length) { const sid = (APP && APP.depts || []).flatMap(d => d.staff).find(s => slugify(s.id || s.name) + '.json' === f); out[sid ? sid.id : f.replace(/\.json$/, '')] = { n: L.length, last: L[L.length - 1].t }; } } } catch { } return out; }
async function auditUpload(force) {
  if (!STORE || !_auditDirty || (!force && Date.now() - _auditUpAt < 10 * 60000)) return; _auditUpAt = Date.now(); _auditDirty = false;
  try { const f = auditFile(); await STORE.write(`00-So-tong/AUDIT/${path.basename(f)}`, fs.readFileSync(f, 'utf8')); } catch (e) { _auditDirty = true; }
}
function loadLocalAccounts() { const f = path.join(HOME, 'accounts.json'); if (!fs.existsSync(f)) return []; const l = readJSON(f, null); if (Array.isArray(l)) { _lastLocal = l; return l; } return _lastLocal; }
function syncAccounts() {
  const base = (APP && (!MUSE_OFF_AT || (APP.writtenAt || 0) > MUSE_OFF_AT) && APP.pool) || [], local = loadLocalAccounts();
  const pool = [...base.map(p => { const l = local.find(x => x.id === p.id); return l && l.cookies && !p.cookies ? { ...p, cookies: l.cookies } : p; }), ...local.filter(l => !base.some(p => p.id === l.id))];
  pool.forEach((a, i) => { const ex = accounts.get(a.id); if (!ex) accounts.set(a.id, new MuseAccount(a, i)); else { ex.label = a.label; if (a.cookies && !ex.cookies) ex.cookies = a.cookies; } });
  for (const id of [...accounts.keys()]) if (!pool.find(a => a.id === id)) accounts.delete(id);
}

/* ---------- Link public cho asset: server tĩnh trên Mac + Cloudflare Quick Tunnel (không cần tài khoản) ---------- */
// ~/.aicorp-engine/public/<ma-phong>/<file>  →  https://<ngau-nhien>.trycloudflare.com/<ma-phong>/<file>
const PUBLIC_DIR = path.join(HOME, 'public'), PUB_PORT = Number(process.env.AICORP_PUBLIC_PORT || 19400);
let PUBLIC_BASE = '', tunnelProc = null, tunnelTry = 0, pubServer = null;
const MIME = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', svg: 'image/svg+xml', css: 'text/css', js: 'text/javascript', json: 'application/json', md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', mp3: 'audio/mpeg', mp4: 'video/mp4', glb: 'model/gltf-binary' };
const pubRel = (d, name) => `${slugify(d.short || d.name).toLowerCase()}/${name}`;
const publicUrl = rel => PUBLIC_BASE ? `${PUBLIC_BASE}/${rel.split('/').map(encodeURIComponent).join('/')}` : '';
async function publishLocal(d, name, body) { const rel = pubRel(d, name); await writeAtomic(path.join(PUBLIC_DIR, rel), body); return rel; }
// Tên lưu chuẩn: 2026-..__PHONG__ten-viec__maviec__MEDIA__05-v9-01-nhan-vat.webp → tên gốc "v9-01-nhan-vat.webp"
const origName = n => String(n).split('/').pop().split('__').pop().replace(/^(\d+|r\d+(-hq\d+)?)-/, '').replace(/^__/, '').toLowerCase();
function relinkHtml(html, siblings, self = '') {
  const tid = String(self).split('/').pop().split('__')[3] || '';
  const map = new Map(); for (const f of [...siblings].sort((x, y) => ((y.split('__')[3] === tid) - (x.split('__')[3] === tid)) || y.localeCompare(x))) { const o = origName(f); if (o && !map.has(o)) map.set(o, f); }
  return html.replace(/(["'(])((?:\.\/)?[\w\-./]+\.(?:png|jpe?g|webp|gif|svg|mp4|webm|mp3|wav|ogg|m4a|glb|gltf|json|ttf|otf|woff2?))(["')])/gi, (m, a, ref, b) => {
    if (/^(https?:|data:|blob:|\/\/)/i.test(ref)) return m; const hit = map.get(ref.split('/').pop().toLowerCase()); return hit ? a + encodeURIComponent(hit) + b : m; });
}
function startPublicServer() {
  if (pubServer || CFG.publicLinks === false) return;
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  pubServer = http.createServer((req, res) => {
    if (/^\/up\//.test(req.url)) return handleUpload(req, res);
    try {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
      const file = path.resolve(PUBLIC_DIR, u || '.');
      if (!file.startsWith(path.resolve(PUBLIC_DIR))) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(file) && fs.statSync(file).isFile()) {
        const ext = (file.split('.').pop() || '').toLowerCase();
        res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': 'no-cache', 'x-robots-tag': 'noindex' });
        if (ext === 'html' || ext === 'htm') return res.end(relinkHtml(fs.readFileSync(file, 'utf8'), fs.readdirSync(path.dirname(file)), file)); // game trỏ ảnh/sprite theo đường dẫn tương đối → nối sang file cùng việc
        return fs.createReadStream(file).pipe(res);
      }
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Không có file này — A.I CORP');
    } catch { res.writeHead(400); res.end(); }
  }).listen(PUB_PORT, '127.0.0.1', () => log(`🌐 Server asset: http://127.0.0.1:${PUB_PORT}`));
  setTimeout(() => { if (voiceCfg().provider === 'vieneu') ensureVieneu(); }, 20000); // cài sẵn giọng đọc VieNeu ở nền
  pubServer.on('error', e => { log('server asset lỗi:', e.message); pubServer = null; });
  startTunnel();
}
/* ---------- Muse tải file thật từ máy ảo lên văn phòng: curl -T <file> <PUBLIC_BASE>/up/<token>/<đường-dẫn> ---------- */
const UPLOAD_MAX = 300 * 1024 * 1024;
const upQueue = []; let upBusy = false;
function uploadBlock(rec) {
  if (!PUBLIC_BASE) return '';
  rec.upTok = rec.upTok || [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 28);
  const url = `${PUBLIC_BASE}/up/${rec.upTok}/`;
  return `\n\nBÀN GIAO FILE THẬT (bắt buộc với mọi file bạn tạo trong máy ảo: ảnh, video, âm thanh, font, sprite, code, zip…):
Chạy trong thư mục chứa file bàn giao:
find . -type f -not -path '*/.*' -size -300M | while read f; do curl -sS -T "$f" "${url}$(printf '%s' "\${f#./}" | sed 's/ /%20/g')"; echo; done
Mỗi lệnh trả về {"ok":true,...}. Ghi lại danh sách file đã tải lên trong câu trả lời. Văn phòng tự lưu vào Google Drive của phòng và tạo link xem trước.`;
}
function handleUpload(req, res) {
  const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (!['PUT', 'POST'].includes(req.method)) return send(405, { ok: false, error: 'Dùng curl -T <file> <url>' });
  const m = req.url.match(/^\/up\/([a-z0-9]{16,40})\/(.+)$/i); if (!m) return send(400, { ok: false, error: 'Sai đường dẫn' });
  const id = Object.keys(state.tasks).find(k => state.tasks[k].upTok === m[1]); if (!id) return send(403, { ok: false, error: 'Mã tải lên không hợp lệ' });
  let rel = ''; try { rel = decodeURIComponent(m[2].split('?')[0]); } catch { return send(400, { ok: false }); }
  const parts = rel.split(/[\\/]+/).filter(x => x && x !== '.' && x !== '..').map(x => slugify(x.replace(/\.([a-z0-9]{1,6})$/i, '')).toLowerCase() + ((x.match(/\.[a-z0-9]{1,6}$/i) || [''])[0].toLowerCase()));
  if (!parts.length) return send(400, { ok: false, error: 'Thiếu tên file' });
  const dir = path.join(HOME, 'uploads', id); fs.mkdirSync(dir, { recursive: true });
  const local = path.join(dir, parts.join('__')); let size = 0, aborted = false;
  const out = fs.createWriteStream(local);
  req.on('data', c => { size += c.length; if (size > UPLOAD_MAX && !aborted) { aborted = true; out.destroy(); req.destroy(); send(413, { ok: false, error: 'File quá 300MB' }); } });
  req.pipe(out);
  out.on('finish', () => { if (aborted) return; const rec = state.tasks[id];
    rec.uploads = (rec.uploads || []).filter(u => u.rel !== parts.join('/')); rec.uploads.push({ rel: parts.join('/'), local, size, round: rec.round || 0, at: Date.now(), drive: '', pub: '' });
    upQueue.push({ id, local, relParts: parts }); if (!upBusy) upPump(); saveState();
    send(200, { ok: true, file: parts.join('/'), bytes: size, note: 'Đã nhận — đang lưu lên Google Drive' }); });
  out.on('error', e => send(500, { ok: false, error: e.message }));
}
async function upPump() { // đẩy lần lượt lên Drive (ASSETS) + thư mục public
  upBusy = true;
  while (upQueue.length) {
    const j = upQueue.shift(), rec = state.tasks[j.id]; const d = rec && APP && APP.depts.find(x => x.id === rec.deptId); if (!d) continue;
    const task = { id: j.id, title: rec.title || j.id };
    const name = stdName(d, task, 'FILE', `__r${rec.round || 0}-${j.relParts.join('-')}`).slice(0, 200);
    try {
      const buf = await fsp.readFile(j.local); await STORE.write(`${d.folder}/ASSETS/${name}`, buf);
      const link = await linkOf(`${d.folder}/ASSETS/${name}`); let pub = ''; try { pub = publicUrl(await publishLocal(d, name, buf)); } catch { }
      const u = (rec.uploads || []).find(x => x.local === j.local); if (u) Object.assign(u, { name, drive: link, pub });
      log(`⬆ ${d.name}: lưu “${j.relParts.join('/')}” lên Drive (${Math.round(buf.length / 1024)} KB)`);
    } catch (e) { log('⬆ lỗi lưu Drive:', e.message); }
    await saveState(); statusSoon();
  }
  upBusy = false;
}
const uploadList = rec => (rec.uploads || []).length ? '\n\n## File đã tải lên văn phòng (Engine xác nhận)\n' + rec.uploads.map(u => `- ${u.rel} — ${Math.max(1, Math.round(u.size / 1024))} KB${u.drive ? ' — ' + u.drive : ''}`).join('\n') : '';

async function cloudflaredBin() {
  for (const b of [path.join(HOME, 'bin', 'cloudflared'), '/opt/homebrew/bin/cloudflared', '/usr/local/bin/cloudflared']) if (fs.existsSync(b)) return b;
  if (process.platform !== 'darwin') return '';
  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64', dir = path.join(HOME, 'bin'); fs.mkdirSync(dir, { recursive: true });
  const tgz = path.join(dir, 'cloudflared.tgz');
  log('⬇ Tải cloudflared (tạo link public)…');
  const r = await fetch(`https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-${arch}.tgz`);
  if (!r.ok) throw new Error('Không tải được cloudflared: HTTP ' + r.status);
  await fsp.writeFile(tgz, Buffer.from(await r.arrayBuffer()));
  await run('tar', ['-xzf', tgz, '-C', dir]); await fsp.unlink(tgz).catch(() => { });
  const bin = path.join(dir, 'cloudflared'); await fsp.chmod(bin, 0o755); try { await run('xattr', ['-d', 'com.apple.quarantine', bin]); } catch { }
  return bin;
}
async function startTunnel() {
  if (process.env.AICORP_PUBLIC_BASE) { PUBLIC_BASE = process.env.AICORP_PUBLIC_BASE.replace(/\/+$/, ''); return; }
  if (tunnelProc || CFG.publicLinks === false) return;
  let bin = ''; try { bin = await cloudflaredBin(); } catch (e) { log('✖', e.message); }
  if (!bin) { state.publicErr = 'Chưa có cloudflared'; return; }
  tunnelTry++;
  const p = tunnelProc = spawn(bin, ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${PUB_PORT}`], { stdio: ['ignore', 'pipe', 'pipe'] });
  const onData = b => { const m = (String(b).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/g) || []).filter(u => !/\/\/api\./.test(u)).pop() ? [(String(b).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/g) || []).filter(u => !/\/\/api\./.test(u)).pop()] : null; if (m && m[0] !== PUBLIC_BASE) { PUBLIC_BASE = m[0]; state.publicErr = ''; log('🌐 Link public:', PUBLIC_BASE); statusSoon(); } };
  p.stdout.on('data', onData); p.stderr.on('data', onData);
  p.on('exit', () => { tunnelProc = null; PUBLIC_BASE = ''; statusSoon(); setTimeout(startTunnel, Math.min(300000, 15000 * tunnelTry)); });
}
process.on('exit', () => { try { tunnelProc && tunnelProc.kill(); } catch { } });
// Kéo các file ASSETS (html/svg/…) trên Drive về thư mục public để có link
async function syncPublic() {
  if (!APP || CFG.publicLinks === false) return;
  state.pubSynced = state.pubSynced || {};
  for (const d of APP.depts) for (const f of FILES.filter(f => f.path.startsWith(d.folder + '/ASSETS/'))) {
    if (state.pubSynced[f.path] === f.mod) continue;
    try {
      if (BIN_RE.test(f.name)) { const dst = path.join(PUBLIC_DIR, pubRel(d, f.name)); await fsp.mkdir(path.dirname(dst), { recursive: true });
        if (STORE.kind === 'rclone') await run(STORE.bin, ['copyto', `${STORE.remote}/${f.path}`, dst]); else await fsp.copyFile(path.join(STORE.root, f.path), dst); }
      else await publishLocal(d, f.name, await cachedRead(f));
      state.pubSynced[f.path] = f.mod; } catch { }
  }
}
function publicIndex() { // map đường dẫn Drive → link public (cho app)
  const out = {}; if (!APP || !PUBLIC_BASE) return out;
  for (const d of APP.depts) for (const f of FILES.filter(f => f.path.startsWith(d.folder + '/ASSETS/'))) out[f.path.slice(d.folder.length + 1)] = publicUrl(pubRel(d, f.name));
  return out;
}

/* ---------- Quy tắc lưu trữ: đặt tên đầy đủ, có hệ thống + mọi file đều có link ---------- */
// <Phong>/<THU-MUC>/<YYYY-MM-DD>__<MaPhong>__<ten-viec>__<maViec>__<LOAI>[__rN][__NN-ten-file.ext]
const deptCode = d => slugify(d.short || d.name).toUpperCase().slice(0, 14) || 'PHONG';
const stdName = (d, task, kind, extra = '') => `${new Date().toISOString().slice(0, 10)}__${deptCode(d)}__${slugify(task.title).toLowerCase().slice(0, 40)}__${task.id}__${kind}${extra}`;
const driveLink = id => id ? `https://drive.google.com/file/d/${id}/view` : '';
async function linkOf(rel) { // link Drive của file vừa ghi (rclone: hỏi ID; Drive desktop: tra trong danh sách lần sau)
  try {
    if (STORE.kind === 'rclone') { const j = JSON.parse(await run(STORE.bin, ['lsjson', '--no-mimetype', `${STORE.remote}/${rel}`])); return driveLink(j[0] && j[0].ID); }
    const f = FILES.find(x => x.path === rel); return driveLink(f && f.id);
  } catch { return ''; }
}
async function saveFile(rel, text) { await STORE.write(rel, text); const link = await linkOf(rel); return { rel, name: rel.split('/').pop(), link }; }
const EXT = { html: 'html', htm: 'html', svg: 'svg', css: 'css', js: 'js', javascript: 'js', jsx: 'jsx', ts: 'ts', json: 'json', python: 'py', py: 'py', csv: 'csv', xml: 'xml', yaml: 'yml', yml: 'yml', glsl: 'glsl', srt: 'srt', markdown: 'md', md: 'md', txt: 'txt', prompt: 'txt' };
// Tách các khối code/ảnh vector/prompt dài trong sản phẩm thành file asset riêng
function extractAssets(product) {
  const out = []; const re = /```([\w+-]*)[^\n]*\n([\s\S]*?)```/g; let m;
  while ((m = re.exec(product))) {
    const lang = (m[1] || '').toLowerCase(), body = m[2].trim(); if (body.length < 160) continue;
    let ext = EXT[lang] || (/^\s*<svg[\s>]/i.test(body) ? 'svg' : /^\s*<!doctype html|<html[\s>]/i.test(body) ? 'html' : lang ? '' : 'txt'); if (!ext) ext = 'txt';
    const named = (body.match(/^(?:<!--|\/\/|#|\/\*)\s*(?:file|tên file|ten file)\s*[:：]\s*([\w .\-]+?)\s*(?:-->|\*\/)?\s*$/im) || [])[1];
    const base = named ? slugify(named.replace(/\.[a-z0-9]+$/i, '')).toLowerCase() : (ext === 'txt' ? 'prompt' : ext === 'html' ? 'ban-chay-thu' : 'asset');
    out.push({ ext, base, body });
  }
  const links = [...new Set((product.match(/https?:\/\/[^\s)\]>"'`]+/g) || []).map(u => u.replace(/[.,;:]+$/, '')))];
  const uniq = new Map(); out.forEach(f => uniq.set(f.base + '.' + f.ext, f)); // cùng tên file → giữ bản mới nhất
  return { files: [...uniq.values()].slice(0, 12), links: links.slice(0, 30) };
}
const MEDIA_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/mp4': 'm4a', 'model/gltf-binary': 'glb' };
const BIN_RE = /\.(png|jpe?g|webp|gif|mp4|webm|mov|m4v|mp3|wav|m4a|glb)$/i;
async function probeDownloads(acc) {
  const p = await acc.attach(); const info = { at: now(), acc: acc.label };
  let st = await acc.pageState(); if (!st.url.startsWith(SITE)) { await acc.open(SITE + '/'); await sleep(5000); }
  await p.eval(`(async () => { for (let i = 0; i < 12; i++) { document.querySelectorAll('*').forEach(e => { const s = getComputedStyle(e); if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 50) e.scrollTop = i % 2 ? e.scrollHeight : 0; }); await new Promise(r => setTimeout(r, 700)); } })()`).catch(() => { });
  info.url = (await acc.pageState()).url;
  const dlDir = path.join(HOME, 'probe-dl'); await fsp.mkdir(dlDir, { recursive: true });
  const reqs = new Map(), downloads = [], targets0 = await (await fetch(`http://127.0.0.1:${acc.port}/json/list`)).json();
  try { await p.send('Network.enable'); } catch { }
  let dc = null; try { dc = await acc.downloadCatcher(dlDir); } catch (e) { info.dlBehaviorErr = e.message; }
  const offs = [p.on('Network.requestWillBeSent', e => { if (!/^data:/.test(e.request.url)) reqs.set(e.requestId, { u: e.request.url.slice(0, 400), m: e.request.method, t: e.type, post: (e.request.postData || '').slice(0, 300), at: Date.now() }); }),
    p.on('Network.responseReceived', e => { const r = reqs.get(e.requestId); if (r) { r.s = e.response.status; r.mime = e.response.mimeType; r.len = e.response.encodedDataLength; } }),
    p.on('Page.downloadWillBegin', e => downloads.push({ u: (e.url || '').slice(0, 400), name: e.suggestedFilename })), p.on('Page.downloadProgress', e => { if (e.state === 'completed') downloads.push({ done: e.guid, bytes: e.receivedBytes }); })];
  const snap = (since) => [...reqs.values()].filter(r => r.at >= since && !/\.(js|css|woff2?)(\?|$)|analytics|sentry|posthog|segment|intercom|datadog|clarity|google/i.test(r.u)).slice(0, 60);
  try {
    info.cards = await p.eval(`(() => [...document.querySelectorAll('[data-testid^="hatch-chat-file-card-"]')].slice(-8).map(c => { const hex = c.getAttribute('data-testid').replace('hatch-chat-file-card-', ''); let path = ''; try { path = decodeURIComponent(hex.replace(/(..)/g, '%$1')); } catch (e) { path = '?'; }
      return { hex: hex.slice(0, 120), path, text: (c.innerText || '').slice(0, 120), html: c.outerHTML.slice(0, 1500), attrs: [...c.attributes].map(a => a.name + '=' + String(a.value).slice(0, 80)) }; }))()`);
    info.images = await p.eval(`(async () => { const els = [...document.querySelectorAll('[data-testid="hatch-chat-attachment-presentation-image"]')].slice(-6); for (const e of els) { e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 900)); }
      return els.map(e => ({ html: e.outerHTML.slice(0, 1200), imgs: [...e.querySelectorAll('img')].map(i => ({ src: (i.currentSrc || i.src || '').slice(0, 300), w: i.naturalWidth, h: i.naturalHeight })) })); })()`);
    info.dom = await p.eval(`(() => { const items = [...document.querySelectorAll('[data-message-item]')]; const inItem = e => items.some(m => m.contains(e));
      const gen = [...document.querySelectorAll('button[aria-label^="Open generated"]')].map(b => { const i = b.querySelector('img') || (b.parentElement || b).querySelector('img'); return { al: b.getAttribute('aria-label'), inItem: inItem(b), role: (b.closest('[data-message-item]') || {}).getAttribute?.('data-message-role'), img: i ? { src: (i.currentSrc || i.src || '').slice(0, 80), w: i.naturalWidth, c: i.complete } : null, html: b.outerHTML.slice(0, 600), parent: (b.parentElement || {}).outerHTML?.slice(0, 900) }; });
      const vids = [...document.querySelectorAll('video')].map(v => ({ src: (v.currentSrc || v.src || '').slice(0, 80), inItem: inItem(v), poster: v.poster, al: (v.closest('[aria-label]') || {}).getAttribute?.('aria-label'), html: (v.parentElement || v).outerHTML.slice(0, 900) }));
      const roles = items.map(m => m.getAttribute('data-message-role'));
      const cardIn = [...document.querySelectorAll('[data-testid^="hatch-chat-file-card-"]')].map(c => inItem(c));
      return { gen, vids, roles, cardIn, pres: [...document.querySelectorAll('pre')].map(x => ({ len: (x.textContent || '').length, inItem: inItem(x), vis: x.getClientRects().length > 0 })) }; })()`);
    const shot = async n => { try { const r = await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 60 }); await fsp.writeFile(path.join(dlDir, n + '.jpg'), Buffer.from(r.data, 'base64')); } catch (e) { } };
    await shot('0-truoc');
    try { const hv = await acc.harvest({ id: 'probe' }); info.harvest = { ...acc.lastHarvest, out: hv.map(g => ({ kind: g.kind, name: g.name, len: g.buf ? g.buf.length : 0, type: g.type })) }; } catch (e) { info.harvestErr = e.message; }
    try { // mở ảnh lớn: bấm ảnh đầu tiên → xem có nút tải bản gốc
      const t2 = Date.now(); await p.eval(`(() => { window.__added = []; window.__mo && window.__mo.disconnect(); window.__mo = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && window.__added.length < 40) window.__added.push(n); }); window.__mo.observe(document.body, { childList: true, subtree: true }); const b = document.querySelector('button[aria-label^="Open generated image"]'); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); } return !!b; })()`);
      await sleep(3500); await shot('anh-lon');
      info.lightbox = await p.eval(`(() => ({ added: (window.__added || []).filter(n => n.isConnected).slice(0, 12).map(n => ({ tag: n.tagName, btns: [...n.querySelectorAll('button,a,[role=button],[role=menuitem]')].map(b => [b.tagName, b.getAttribute('aria-label'), b.getAttribute('title'), (b.innerText || '').slice(0, 30), b.getAttribute('data-testid'), (b.getAttribute('href') || '').slice(0, 80)].join('|')).slice(0, 25), imgs: [...n.querySelectorAll('img')].map(i => [i.naturalWidth, i.naturalHeight, (i.currentSrc || i.src).slice(0, 60)].join('x')) })) }))()`);
      info.lightbox.reqs = snap(t2);
      const dlb = await p.eval(`(() => { const b = [...document.querySelectorAll('button,a,[role=button]')].filter(x => x.getClientRects().length && /download|tải/i.test((x.getAttribute('aria-label') || '') + (x.getAttribute('title') || '') + (x.innerText || ''))).pop(); if (b) { b.click(); return (b.getAttribute('aria-label') || b.innerText || b.title || '').slice(0, 40); } return ''; })()`);
      info.lightbox.clicked = dlb; await sleep(4000); info.lightbox.downloads = downloads.slice(); info.lightbox.reqs2 = snap(t2);
      await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(1000);
    } catch (e) { info.lightboxErr = e.message; }
    const steps = [];
    for (let k = 0; k < Math.min(2, info.cards.length); k++) {
      const t0 = Date.now(), hex = info.cards[info.cards.length - 1 - k].hex;
      const box = await p.eval(`(() => { const c = [...document.querySelectorAll('[data-testid^="hatch-chat-file-card-"]')].find(x => x.getAttribute('data-testid').includes(${JSON.stringify(hex)})); if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      if (!box) continue; await sleep(600);
      await p.eval(`(() => { window.__added = []; window.__mo && window.__mo.disconnect(); window.__mo = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && window.__added.length < 40) window.__added.push(n); }); window.__mo.observe(document.body, { childList: true, subtree: true }); })()`);
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
      await sleep(5000); await shot('card' + k);
      try { await p.eval(`(() => { const b = [...document.querySelectorAll('[data-testid="hatch-file-editor-more-actions"]')].filter(x => x.getClientRects().length).pop(); if (b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.click(); } return !!b; })()`); await sleep(1500); await shot('menu' + k);
        const menu = await p.eval(`(() => [...document.querySelectorAll('[role=menuitem],[role=menu] button,[data-radix-popper-content-wrapper] *')].filter(x => x.getClientRects().length && (x.innerText || '').trim() && x.children.length < 4).map(x => [x.tagName, x.getAttribute('role'), (x.innerText || '').trim().slice(0, 40), x.getAttribute('data-testid')].join('|')).slice(0, 30))()`);
        const t3 = Date.now(), before = downloads.length;
        const hit = await p.eval(`(() => { const m = [...document.querySelectorAll('[role=menuitem]')].filter(x => x.getClientRects().length && /download|tải/i.test(x.innerText || '')).pop(); if (m) { m.click(); return m.innerText.trim().slice(0, 40); } return ''; })()`);
        await sleep(5000);
        var moreInfo = { menu, hit, downloads: downloads.slice(before), reqs: snap(t3) };
      } catch (e) { var moreInfo = { err: e.message }; }
      const ui = await p.eval(`(() => { const d = [...document.querySelectorAll('[role=dialog],[aria-modal=true],[data-state=open]')].filter(e => e.offsetParent || e.getClientRects().length).slice(-3);
        const btns = [...document.querySelectorAll('button,a,[role=button],[role=menuitem]')].filter(b => b.offsetParent && /download|tải|save|lưu|open|mở|export|copy/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '') + ' ' + (b.innerText || '') + ' ' + (b.getAttribute('data-testid') || ''))).slice(-15).map(b => ({ tag: b.tagName, al: b.getAttribute('aria-label'), title: b.getAttribute('title'), t: (b.innerText || '').slice(0, 40), tid: b.getAttribute('data-testid'), href: (b.getAttribute('href') || '').slice(0, 200), dl: b.getAttribute('download') }));
        const blobs = [...document.querySelectorAll('[src^="blob:"],[href^="blob:"],iframe,embed,object,pre')].slice(-8).map(e => ({ tag: e.tagName, src: (e.src || e.href || '').slice(0, 200), len: (e.textContent || '').length }));
        return { url: location.href, dialogs: d.map(x => x.outerHTML.slice(0, 3500)), btns, blobs }; })()`);
      const added = await p.eval(`(() => (window.__added || []).filter(n => n.isConnected).map(n => ({ tag: n.tagName, len: (n.outerHTML || '').length, html: n.outerHTML.slice(0, 1200), btns: [...n.querySelectorAll('button,a,[role=button],[role=tab]')].map(b => [b.tagName, b.getAttribute('aria-label'), b.getAttribute('title'), (b.innerText || '').slice(0, 30), b.getAttribute('data-testid')].join('|')).slice(0, 30), pres: [...n.querySelectorAll('pre,code,textarea')].map(x => (x.textContent || x.value || '').length) })).slice(0, 15))()`).catch(e => String(e));
      const step = { hex, box, ui, added, more: moreInfo, reqs: snap(t0) };
      const dlBtn = ui.btns.find(b => /download|tải/i.test([b.al, b.title, b.t, b.tid].join(' ')));
      if (dlBtn) { const t1 = Date.now(); await p.eval(`(() => { const b = [...document.querySelectorAll('button,a,[role=button],[role=menuitem]')].filter(b => b.offsetParent && /download|tải/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '') + ' ' + (b.innerText || '') + ' ' + (b.getAttribute('data-testid') || ''))).pop(); if (b) b.click(); return !!b; })()`); await sleep(6000); step.afterDl = { reqs: snap(t1), downloads: downloads.slice() }; }
      await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(1500);
      steps.push(step);
    }
    info.steps = steps; info.downloads = downloads;
    const targets1 = await (await fetch(`http://127.0.0.1:${acc.port}/json/list`)).json(); info.newTargets = targets1.filter(t => !targets0.some(o => o.id === t.id)).map(t => ({ type: t.type, url: t.url.slice(0, 300) }));
    info.files = fs.readdirSync(dlDir).map(f => ({ f, size: fs.statSync(path.join(dlDir, f)).size }));
    info.apiSeen = [...new Set([...reqs.values()].map(r => r.u.replace(/[?#].*/, '')).filter(u => u.includes('/api/')))].slice(0, 80);
    info.caught = dc ? dc.done : [];
  } finally { offs.forEach(f => f()); if (dc) dc.close(); }
  return info;
}
const TEXT_MIME = { html: 'text/html', htm: 'text/html', md: 'text/markdown', txt: 'text/plain', json: 'application/json', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', py: 'text/x-python', csv: 'text/csv' };
async function harvestFiles(acc, task, rec, append = true, skipKnown = append) { // ảnh + video + file card trong thread → ~/.aicorp-engine/media/<mã việc>/ (chống trùng sha1) → rec.mediaLocal
  const skipSet = () => skipKnown ? new Set((rec.mediaLocal || []).map(m => m.name).filter(Boolean)) : new Set();
  let got = []; try { got = await acc.harvest(task, skipSet()); } catch (e) { log('gom file lỗi:', e.message); }
  const diagLine = tag => { try { const d = acc.lastHarvest || {}; fs.appendFileSync(path.join(HOME, 'diag.log'), JSON.stringify({ at: new Date().toISOString(), tag, task: task.id, acc: acc.label, gen: d.gen, cards: d.cards, viaDl: d.viaDl, viaBlob: d.viaBlob, fail: (d.fail || []).slice(0, 10), steps: (d.steps || []).slice(0, 12) }) + '\n'); } catch { } };
  diagLine('harvest');
  // Chrome ẩn (headless) có lúc Muse không dựng lưới ảnh/video → thread trông như 0 ảnh. Thấy vậy thì mở cửa sổ thật, gom lại 1 lần.
  const maxAll = Math.max(0, ...((acc.lastHarvest && acc.lastHarvest.steps) || []).map(s => s.all || 0));
  const thread = rec.thread || task.thread;
  // Muse tải lưới ảnh/video SAU tin nhắn → lần đầu có thể chưa thấy. Không thấy ảnh nào → mở lại thread, chờ lâu hơn, gom lại 1 lần
  if (!got.some(g => g.kind !== 'file') && maxAll === 0 && thread && /\/thread\//.test(thread)) {
    const headless = await acc.isHeadless() === true;
    log(`⏳ ${acc.label}: chưa thấy ảnh/video — mở lại thread${headless ? ' (hiện cửa sổ)' : ''} và nhận lại`);
    try { if (headless) { await acc.quit(); acc.page = null; await acc.launch(true); acc.shownAt = Date.now(); }
      await acc.open(thread); const p = await acc.attach();
      for (let k = 0; k < 25; k++) { await sleep(1000); const n = await p.eval(`document.querySelectorAll('button[aria-label^="Open generated"]').length`).catch(() => 0); if (n > 0 && k >= 7) break; }
      const again = await acc.harvest(task, skipSet()); diagLine('harvest-visible');
      const have = new Set(got.map(g => g.kind + ':' + g.name)); for (const g of again) if (!have.has(g.kind + ':' + g.name)) got.push(g);
    } catch (e) { log('gom file (cửa sổ) lỗi:', e.message); }
  }
  if (!got.length) return 0;
  const dir = path.join(HOME, 'media', task.id); await fsp.mkdir(dir, { recursive: true });
  if (!append) rec.mediaLocal = []; rec.mediaLocal = (rec.mediaLocal || []).filter(m => { try { return fs.existsSync(m.file); } catch { return false; } });
  const { createHash } = await import('node:crypto'); const hashes = new Set(rec.mediaLocal.map(m => m.hash)); let added = 0, n = rec.mediaLocal.length;
  for (const g of got) {
    if (!g.buf || g.buf.length < (g.kind === 'file' ? 1 : 800)) continue;
    const hsh = createHash('sha1').update(g.buf).digest('hex'); if (hashes.has(hsh)) continue; hashes.add(hsh);
    const nm = String(g.name || '').trim(), m = nm.match(/^(.*?)\.([a-z0-9]{1,5})$/i);
    const ext = (m ? m[2] : MEDIA_EXT[(g.type || '').split(';')[0]] || ((g.src || '').match(BIN_RE) || [])[1] || (g.kind === 'video' ? 'mp4' : g.kind === 'file' ? 'txt' : 'png')).toLowerCase().replace('jpeg', 'jpg');
    const base = slugify(m ? m[1] : nm || (g.kind === 'video' ? 'video' : g.kind === 'file' ? 'file' : 'anh')).toLowerCase().slice(0, 40) || 'file';
    // file cùng tên đã có (bản cũ) → thay bằng bản mới
    const same = rec.mediaLocal.findIndex(x => x.base === base && x.ext === ext); const idx = same >= 0 ? same : n++;
    const file = path.join(dir, `${String(idx + 1).padStart(2, '0')}-${base}.${ext}`); await fsp.writeFile(file, g.buf);
    const entry = { file, kind: g.kind, ext, base, name: nm || `${base}.${ext}`, hash: hsh, path: g.path || '', src: /^https?:/.test(g.src || '') ? g.src : '' };
    if (same >= 0) rec.mediaLocal[same] = entry; else rec.mediaLocal.push(entry); added++;
  }
  const c = k => rec.mediaLocal.filter(x => x.kind === k).length;
  const dg = acc.lastHarvest || {};
  log(`🖼 Nhận file Muse cho “${task.title}”: +${added} mới · tổng ${c('image')} ảnh, ${c('video')} video, ${c('file')} file (thread có ${dg.gen || 0} ảnh/video, ${dg.cards || 0} file)${dg.fail && dg.fail.length ? ` · chưa lấy được ${dg.fail.length}: ${dg.fail.slice(0, 4).join(', ')}` : ''}`);
  await saveState(); return added;
}
async function keepMedia(acc, task, rec, list, append = false) { // tải ngay khi Muse vừa gửi (blob: chỉ sống khi trang còn mở)
  if (!list || !list.length) return;
  try {
    const got = await acc.grabMedia(list); if (!got.length) return;
    const dir = path.join(HOME, 'media', task.id); await fsp.mkdir(dir, { recursive: true });
    if (!append) rec.mediaLocal = []; rec.mediaLocal = rec.mediaLocal || []; const off = rec.mediaLocal.length;
    const { createHash } = await import('node:crypto'); const hashes = new Set(rec.mediaLocal.map(m => m.hash).filter(Boolean)); let added = 0;
    for (let i = 0; i < got.length; i++) {
      const hsh = createHash('sha1').update(got[i].buf).digest('hex'); if (hashes.has(hsh)) continue; hashes.add(hsh);
      const g = got[i], ext = MEDIA_EXT[(g.type || '').split(';')[0]] || ((g.src.match(BIN_RE) || [])[1] || (g.kind === 'video' ? 'mp4' : 'png')).toLowerCase().replace('jpeg', 'jpg');
      const base = slugify(g.alt || (g.kind === 'video' ? 'video' : g.kind === 'audio' ? 'am-thanh' : 'anh')).toLowerCase().slice(0, 30) || 'media';
      const file = path.join(dir, `${String(off + (++added)).padStart(2, '0')}-${base}.${ext}`); await fsp.writeFile(file, g.buf);
      rec.mediaLocal.push({ file, kind: g.kind, ext, base, hash: hsh, src: /^https?:/.test(g.src) ? g.src : '' });
    }
    log(`🖼 Lưu ${added} ảnh/video từ Muse cho “${task.title}”${got.length > added ? ` (bỏ ${got.length - added} bản trùng)` : ""}`);
  } catch (e) { log('media lỗi:', e.message); }
}
async function writeDrafts(d, task, rec, qcDir) {
  try {
    const r = `__r${rec.round}${rec.hqRounds ? '-hq' + rec.hqRounds : ''}`; let n = 0;
    const real = new Set((rec.mediaLocal || []).map(m => `${m.base}.${m.ext}`));
    for (const a of extractAssets(rec.product || '').files) { if (real.has(`${a.base}.${a.ext}`)) continue; await STORE.write(`${qcDir}/${stdName(d, task, 'DRAFT', `${r}__${String(++n).padStart(2, '0')}-${a.base}.${a.ext}`)}`, a.body); }
    for (const m of (rec.mediaLocal || [])) await STORE.write(`${qcDir}/${stdName(d, task, 'DRAFT', `${r}__${String(++n).padStart(2, '0')}-${m.base}.${m.ext}`)}`, await fsp.readFile(m.file));
  } catch (e) { log('bản nháp lỗi:', e.message); }
}
async function writeAssets(d, task, rec) {
  const ex = extractAssets(rec.product || ''), real = new Set((rec.mediaLocal || []).map(m => `${m.base}.${m.ext}`));
  const files = ex.files.filter(a => !real.has(`${a.base}.${a.ext}`)), links = ex.links; const saved = []; // file thật từ Muse thay cho code block cùng tên
  for (let i = 0; i < files.length; i++) { const a = files[i]; try { const name = stdName(d, task, 'ASSET', `__${String(i + 1).padStart(2, '0')}-${a.base}.${a.ext}`); const sv = await saveFile(`${d.folder}/ASSETS/${name}`, a.body); try { sv.pub = publicUrl(await publishLocal(d, name, a.body)); } catch { } saved.push(sv); } catch (e) { log('asset lỗi:', e.message); } }
  for (const [i, m] of (rec.mediaLocal || []).entries()) { // ảnh / video Muse gửi
    try { const buf = await fsp.readFile(m.file); const name = stdName(d, task, m.kind === 'file' ? 'FILE' : 'MEDIA', `__${String(i + 1).padStart(2, '0')}-${m.base}.${m.ext}`);
      await STORE.write(`${d.folder}/ASSETS/${name}`, buf); const sv = { rel: `${d.folder}/ASSETS/${name}`, name, link: await linkOf(`${d.folder}/ASSETS/${name}`) };
      try { sv.pub = publicUrl(await publishLocal(d, name, buf)); } catch { } saved.push(sv); } catch (e) { log('media lỗi:', e.message); }
  }
  return { saved, links };
}
const ruleBlock = (d) => `Quy tắc lưu trữ của văn phòng (bắt buộc):
- Mỗi file/asset bạn tạo (code, HTML chơi được, SVG, prompt, kịch bản, bảng) đặt trong 1 code block riêng, dòng đầu ghi tên file: <!-- file: ten-file.ext --> (HTML/SVG) hoặc // file: ten-file.ext (code).
- Tên file: chữ thường không dấu, nối bằng gạch ngang, đủ nghĩa (vd. storyboard-tvc-celo-15s.md). Engine tự lưu thành ${new Date().toISOString().slice(0, 10)}__${deptCode(d)}__<ten-viec>__<ma-viec>__ASSET__01-ten-file.ext trong thư mục ASSETS của phòng.
- Mọi tài nguyên ở ngoài (ảnh, video, render, tài liệu tham khảo) phải kèm LINK đầy đủ https://…; không có link thì ghi rõ "chưa có link" trong mục Còn thiếu.
- Game / web / app / tool chạy trên trình duyệt: BẮT BUỘC dán toàn bộ code thành 1 file HTML tự chứa (CSS + JS nằm trong file; thư viện chỉ lấy từ CDN https như cdn.jsdelivr.net, unpkg.com) trong 1 code block \`\`\`html, dòng đầu <!-- file: ten-game.html -->. Engine sẽ lưu file và tạo LINK PUBLIC để chơi/xem ngay. Không chỉ mô tả hay gửi link nội bộ máy ảo.
- Ảnh / video / âm thanh / sprite bạn tạo: ĐÍNH KÈM file vào chat khi bàn giao (Engine tự tải về Google Drive của phòng, thư mục ASSETS). Game 3D: dùng three.js từ cdn.jsdelivr.net hoặc unpkg.com, texture/model tự vẽ bằng code hoặc nhúng data: URI (không tải ảnh từ host khác) để nhúng được vào app.
- Chỉ trả lời khi đã xong: không gửi tin kiểu "đang làm / sửa xong mình gửi", gửi một lần toàn bộ kết quả.`;

/* ---------- AI HQ: duyệt cuối thay Director ---------- */
const directorFinal = () => state.directorFinal != null ? !!state.directorFinal : !!((APP && APP.hq) || {}).directorFinal; // Director duyệt cuối (qua Telegram)
function hqCfg() { const h = { auto: true, account: '', reviewApproved: true, ...((APP && APP.hq) || {}) }; if (directorFinal()) h.auto = false; return h; }
// AI HQ được ưu tiên: luôn giữ riêng 1 tài khoản để điều phối (chat HQ, duyệt cuối), không dùng cho việc của nhân viên
function hqAccId() {
  const want = hqCfg().account, w = want && accounts.get(want); if (w && w.loggedIn && !w.quota) return w.id;
  const live = [...accounts.values()].filter(a => a.loggedIn && !a.quota); if (!live.length) return '';
  const depts = (APP && APP.depts) || [], used = id => depts.filter(d => (d.accounts || []).includes(id));
  const spare = id => Math.min(...used(id).map(d => (d.accounts || []).filter(x => x !== id && accounts.get(x) && accounts.get(x).loggedIn).length), 99);
  live.sort((a, b) => used(a.id).length - used(b.id).length || spare(b.id) - spare(a.id));
  const c = live[0]; return used(c.id).length && spare(c.id) === 0 ? '' : c.id; // không lấy tài khoản duy nhất của 1 phòng
}
function hqAccount(fallback) { const id = hqAccId(), a = id && accounts.get(id); return a && !a.busy ? a : fallback; }
function hqPrompt(cfg, d, task, product, history, kind, facts = '') {
  return `[A.I CORP — ${cfg.office.name}] Bạn là AI HQ — Giám đốc điều hành, được Director (anh) uỷ quyền duyệt cuối mọi việc trước khi chốt. Công bằng, thực dụng: việc đạt brief thì DUYỆT, chỉ TRẢ VỀ khi có lỗi thật sự ảnh hưởng tới khách.
${kind === 'needs-hq' ? `Tình huống: Trưởng phòng QC ${d.qc.name} đã trả về quá ${CFG.maxReturnRounds} lần, cần HQ phân xử.` : `Tình huống: Trưởng phòng QC ${d.qc.name} đã DUYỆT. HQ nghiệm thu lần cuối trước khi báo Director.`}

Phòng: ${d.name}
Brief (mã ${task.id}): ${task.title}
${task.brief}

Lịch sử QC:
${history || '(không có)'}

FILE THẬT đã đính kèm (hệ thống đo): ${'\n'}${facts || '(không có dữ liệu)'}
Quy tắc: thiếu thành phẩm cuối bằng file thật, hoặc sai thông số brief (tỉ lệ, độ phân giải, thời lượng, số lượng) → TRẢ VỀ.

Bản cuối:
"""
${product}
"""

Trả lời ĐÚNG định dạng:
QUYẾT ĐỊNH: DUYỆT   hoặc   QUYẾT ĐỊNH: TRẢ VỀ
LÝ DO: <tối đa 4 gạch đầu dòng>
CHỈ ĐẠO SỬA: <nếu trả về: việc cần sửa cụ thể; nếu duyệt: "Không">
BÁO DIRECTOR: <1–2 câu tóm tắt cho anh>`;
}
function hqVerdict(text) {
  const t = text.normalize('NFC').toUpperCase(); const m = t.match(/QUYẾT ĐỊNH\s*[:：]\s*(DUYỆT|TRẢ VỀ)/);
  if (m) return m[1] === 'DUYỆT'; return verdict(text);
}
// Mỗi việc 1 thư mục riêng, đặt theo tên việc: DU-AN/<Dự án>/<Tên việc · mã>/ (brief, thành phẩm, báo cáo)
const cleanName = t => String(t || '').replace(/[\/\\:*?"<>|#%\n\r\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Viec';
const taskDir = (task, rec) => `DU-AN/${cleanName(task.project || (rec && rec.project) || 'Việc lẻ')}/${cleanName(task.title)} · ${String(task.id).slice(0, 6)}`;
async function packTask(d, task, rec, status, reportMd) {
  const base = taskDir(task, rec); rec.packDir = base; rec.packed = rec.packed || {};
  try {
    if (!rec.packed.brief) { await STORE.write(`${base}/BRIEF.md`, `# Brief — ${task.title}\n- Phòng: ${d.name}\n- Dự án: ${task.project || rec.project || '—'}\n- Mã việc: ${task.id}\n\n${task.brief || ''}\n`); rec.packed.brief = 1; }
    for (const m of (rec.mediaLocal || [])) {
      if (!m.file || rec.packed[m.hash] || !fs.existsSync(m.file)) continue;
      if (/^(md|txt)$/.test(m.ext) && !/kich-ban|script|bang-nhip/i.test(m.base)) continue;
      await STORE.write(`${base}/${cleanName(m.name || `${m.base}.${m.ext}`)}`, await fsp.readFile(m.file)); rec.packed[m.hash] = 1;
    }
    await STORE.write(`${base}/BAO-CAO.md`, reportMd || `# ${task.title}\n- Trạng thái: ${status}\n- Phòng: ${d.name}\n- Cập nhật: ${new Date().toLocaleString('vi-VN')}\n`);
    log(`📁 Thư mục việc: ${base} (${status})`);
  } catch (e) { log('ghi thư mục việc lỗi:', e.message); }
  return base;
}
async function writeReport(d, task, staff, rec, qcText, extra = {}) {
  const stamp = new Date().toISOString().slice(0, 10), product = rec.product || '';
  const hq = rec.hq;
  const report = [`# Report — ${task.title}`, `- Mã việc: ${task.id}`, `- Phòng: ${d.name}`, task.project ? `- Dự án: ${task.project}` : '', `- Ngày: ${new Date().toLocaleDateString('vi-VN')}`, `- Người làm: ${staff.name} (${staff.role || ''})`,
    `- QC duyệt: ${extra.qcOverride ? 'Không đạt — HQ quyết định chốt' : `Đạt${rec.round ? ` (sau ${rec.round} lần trả về sửa)` : ''}`} — ${d.qc.name}`,
    hq ? `- HQ duyệt: ${hq.ok ? 'Đạt' : 'Trả về'} — ${hq.by}${hq.summary ? ' · ' + hq.summary : ''}` : '',
    `- Trạng thái: Đã báo HQ`, `- Tài khoản Muse: ${rec.account || ''}`,
    `- Đã làm gì:\n${(mdSection(product, 'Đã làm gì') || '(xem file đính kèm)').split('\n').filter(Boolean).slice(0, 4).map(l => l.slice(0, 220)).join('\n')}`, `- Còn thiếu / cần HQ quyết: ${section(qcText || '', 'CÒN THIẾU CẦN HQ QUYẾT') || mdSection(product, 'Còn thiếu') || 'Không'}`,
    '', `> Chi tiết (nhận xét QC, quyết định HQ, brief, sản phẩm đầy đủ): xem file CHITIET trong QC-noi-bo`].filter(x => x !== '').join('\n');
  try { await STORE.write(`${d.folder}/QC-noi-bo/${stdName(d, task, 'CHITIET')}.md`, [`# Chi tiết — ${task.title}`, '## Nhận xét QC', qcText || '(không có)', hq ? '\n## Quyết định HQ\n' + hq.text : '', '', '## Brief gốc', task.brief, '', '## Sản phẩm', product].join('\n')); } catch (e) { }
  let att = { saved: [], links: [] }; try { att = await writeAssets(d, task, rec); } catch (e) { log('asset lỗi:', e.message); }
  const briefF = FILES.find(f => /INBOX-viec-moi\//.test(f.path) && f.path.startsWith(d.folder + '/') && f.name.includes(task.id));
  const subs = FILES.filter(f => f.path.startsWith(d.folder + '/QC-noi-bo/') && f.name.includes(task.id + '__SUBMIT')).sort((a, b) => b.mod - a.mod);
  const isMain = a => /\.(mp4|mov|webm|m4v|png|jpe?g|webp|gif|mp3|wav|m4a)$/i.test(a.name), mains = att.saved.filter(isMain).sort((a, b) => (/\.(mp4|mov|webm|m4v)$/i.test(b.name) ? 1 : 0) - (/\.(mp4|mov|webm|m4v)$/i.test(a.name) ? 1 : 0));
  const kindOf = n => /\.(mp4|mov|webm|m4v)$/i.test(n) ? '🎬 Video' : /\.(mp3|wav|m4a)$/i.test(n) ? '🎵 Âm thanh' : '🖼 Ảnh';
  const deliver = ['', '## ▶ THÀNH PHẨM', ...(mains.length ? mains.map(a => `- ${kindOf(a.name)}: ${a.link || a.name}`) : ['- (việc này không có file media)']), ...att.saved.filter(a => a.pub && /\.html?$/.test(a.name) && deptOutput(d) === 'game').slice(0, 1).map(a => `- 🎮 Chơi thử (link tạm, đổi khi Engine khởi động lại): ${a.pub}`)].join('\n');
  const attach = ['', '## File phụ (brief, bản nộp, code)', `- Brief: ${briefF ? `${briefF.name} — ${driveLink(briefF.id) || briefF.path}` : '(trong INBOX-viec-moi)'}`,
    ...(subs[0] ? [`- Bản nộp QC cuối: ${subs[0].name} — ${driveLink(subs[0].id) || subs[0].path}`] : []),
    ...(rec.uploads || []).filter(u => u.drive || u.name).map(u => `- File: ${u.name || u.rel} — ${u.drive || ''}${u.pub ? `\n  - Link public: ${u.pub}` : ''}`),
    ...att.saved.filter(a => !isMain(a)).map(a => `- ${a.name} — ${a.link || d.folder + '/ASSETS/' + a.name}`),
    ].join('\n');
  rec.assets = att.saved.map(a => ({ name: a.name, link: a.link, pub: a.pub || '' }));
  const outRel = `${d.folder}/OUTBOX-bao-cao/${stdName(d, task, 'APPROVED')}.md`;
  const pack = await packTask(d, task, rec, 'Đã duyệt', report + '\n' + deliver + '\n' + attach + '\n');
  await STORE.write(outRel, report.replace('\n- Trạng thái: Đã báo HQ', `\n- Trạng thái: Đã báo HQ\n- 📁 Thư mục việc: ${pack}`) + '\n' + deliver + '\n' + attach + '\n');
  const outLink = await linkOf(outRel);
  const vMain = mains.find(a => /\.(mp4|mov|webm|m4v)$/i.test(a.name));
  notify('approved', `✅ ${d.name}: “${task.title}” đã xong${hq ? ' — ' + hq.by + ' duyệt' : ' — QC duyệt'}${hq && hq.summary ? '\n' + hq.summary : ''}${vMain ? `\n🎬 Video: ${vMain.link}` : mains[0] ? `\n${kindOf(mains[0].name)}: ${mains[0].link}` : ''}\nReport: ${outLink || outRel}`);
  tgSendDeliverables(d, task, rec).catch(e => log('✈️ gửi file Telegram lỗi:', e.message));
  Object.assign(rec, { stage: 'approved', step: 'done', stepAt: Date.now(), at: Date.now() });
}
const setStep = (rec, step, acc, doing) => { rec.step = step; rec.stepAt = Date.now(); if (acc) { acc.doing = doing || ''; acc.activity = ''; acc.chars = 0; } statusSoon(); };

async function processTask(acc, d, task) {
  const rec = state.tasks[task.id] = state.tasks[task.id] || { stage: 'new', round: 0 };
  Object.assign(rec, { account: acc.label, at: Date.now(), error: '', title: task.title, deptId: d.id, project: task.project || rec.project || '', staffId: task.staffId, brief: task.brief });
  const staff = d.staff.find(s => s.id === task.staffId) || d.staff.find(s => s.name === task.staffName) || d.staff[0] || { name: 'Nhân viên', role: '' };
  const qcDir = `${d.folder}/QC-noi-bo`;
  const writeFile = (rel, text) => STORE.write(rel, text);
  running.add(task.id); acc.busy = true; await writeStatus();
  try {
    let product = rec.product || '', thread = rec.thread || '';
    if (!product || rec.stage === 'revise') {
      log(`▶ ${d.name} · ${staff.name} làm “${task.title}” (lần ${rec.round + 1}) trên ${acc.label}`);
      setStep(rec, rec.stage === 'revise' ? 'revising' : 'working', acc, `${staff.name} ${rec.stage === 'revise' ? 'sửa' : 'làm'} “${task.title}”`);
      const r = rec.stage === 'revise' && thread ? await acc.chat(revisePrompt(rec.noteBy || d.qc.name, rec.note || '') + (htmlVideoMode(d, task) ? (rec.tpl ? `\n\nGửi lại MỘT khối \`\`\`json\`\`\` nội dung đã sửa theo khung mẫu (giữ trường "template"; được đổi khung nếu hợp hơn). Không viết code, không tạo ảnh/video.` : HTML_REVISE) : ''), thread) : await acc.chat(staffPrompt(APP, d, staff, task));
      product = r.text; thread = r.thread;
      rec.thread = r.thread || rec.thread; await harvestFiles(acc, task, rec, true, rec.stage !== 'revise'); // tự nhận mọi ảnh/video/file Muse gửi (bản sửa: lấy lại cả file trùng tên)
      for (let w = 0; w < 30 && upQueue.length; w++) await sleep(2000); // chờ file vừa tải lên lưu xong
      if (htmlVideoMode(d, task)) {
        if (!pickTemplate(product) && !pickHtml(rec, product) && thread) { // Muse chỉ mô tả "đã đính kèm" mà không có code → hỏi lại 1 lần trong cùng thread
          log(`🎬 “${task.title}”: chưa thấy code HTML — nhắc ${staff.name} dán code vào chat`);
          try { const r2 = await acc.chat(HTML_PASTE, thread); product += '\n\n' + r2.text; await harvestFiles(acc, task, rec, true, true); } catch (e) { log('nhắc dán code lỗi:', e.message); }
        }
        setStep(rec, 'render', acc, `Render code HTML → MP4 “${task.title}”`); await renderHtmlDeliverable(d, task, rec, product);
      }
      product += uploadList({ uploads: (rec.uploads || []).filter(u => u.round === (rec.round || 0)) });
      if (rec.stage === 'cancelled') { log(`⊘ Bỏ qua “${task.title}” — Director đã bỏ việc`); return; }
      Object.assign(rec, { product, thread, stage: 'submitted' }); await saveState();
      await writeFile(`${qcDir}/${stdName(d, task, 'SUBMIT', `__r${rec.round}${rec.hqRounds ? '-hq' + rec.hqRounds : ''}`)}.md`, `# Nộp QC — ${task.title}\n- Mã việc: ${task.id}\n- Người làm: ${staff.name}\n- Lần: ${rec.round + 1}\n- Thời gian: ${now()}\n\n${product}\n`);
      await writeDrafts(d, task, rec, qcDir); // file + ảnh/video của bản nộp → QC-noi-bo để Director xem trước
    }
    log(`🔎 QC ${d.qc.name} duyệt “${task.title}”`);
    if (rec.stage === 'cancelled') return;
    if (rec.stage !== 'needs-hq') setStep(rec, 'qc', acc, `QC ${d.qc.name} duyệt “${task.title}”`);
    const legacy = rec.stage === 'needs-hq'; // việc cũ kẹt "chờ HQ" → AI HQ phân xử luôn
    if (!legacy) await analyzeVideos(rec);
    const q = legacy ? { text: rec.qcText || 'KẾT LUẬN: TRẢ VỀ' } : await acc.chat(qcPrompt(APP, d, task, product, rec.round, fileFacts(rec) + '\n' + reqLine(d, task)));
    if (legacy) rec.qcLog = rec.qcLog || [`QC trả về quá ${CFG.maxReturnRounds} lần`]; else rec.qcLog = [...(rec.qcLog || []), `Lần ${rec.round + 1}: ${verdict(q.text) ? 'DUYỆT' : 'TRẢ VỀ'} — ${(section(q.text, 'LÝ DO') || q.text).slice(0, 500)}`].slice(-6);
    let ok = verdict(q.text); rec.qcText = q.text;
    if (ok && !legacy) { const gate = deliverableGate(task, rec, q.text, d); if (gate.length) { ok = false; q.text = `KẾT LUẬN: TRẢ VỀ\nLÝ DO:\n${gate.map(x => '- ' + x).join('\n')}\n- Gửi lại THÀNH PHẨM CUỐI bằng file thật đính kèm trong chat, đúng thông số brief.\n\n(QC đã duyệt nhưng hệ thống chặn vì thiếu thành phẩm thật)\n${q.text}`; rec.qcText = q.text; rec.qcLog[rec.qcLog.length - 1] = `Lần ${rec.round + 1}: TRẢ VỀ (hệ thống chặn) — ${gate[0].slice(0, 160)}`; log(`⛔ Chặn duyệt “${task.title}”: ${gate[0]}`); } }
    const H = hqCfg();
    const hqReview = async (kind) => {
      const ha = hqAccount(acc); if (ha !== acc) { ha.busy = true; }
      setStep(rec, 'hq', ha, `AI HQ duyệt cuối “${task.title}”`); log(`🏛 AI HQ duyệt cuối “${task.title}” trên ${ha.label}`);
      try { const h = await ha.chat(hqPrompt(APP, d, task, product, rec.qcLog.join('\n'), kind, fileFacts(rec))); const hok = hqVerdict(h.text); rec.hq = { ok: hok, by: 'AI HQ', text: h.text, summary: section(h.text, 'BÁO DIRECTOR').split('\n')[0].slice(0, 200), at: Date.now() }; return hok; }
      finally { if (ha !== acc) ha.busy = false; }
    };
    if (ok) {
      if (H.auto && H.reviewApproved && (rec.hqRounds || 0) < 1) {
        const hok = await hqReview('approved');
        if (!hok) { rec.hqRounds = (rec.hqRounds || 0) + 1; Object.assign(rec, { stage: 'revise', note: section(rec.hq.text, 'CHỈ ĐẠO SỬA') || rec.hq.text, noteBy: 'AI HQ' }); addLesson(d, staff, task, 'AI HQ', rec.note); setStep(rec, 'revise'); log(`↩ AI HQ trả về “${task.title}”`); await writeFile(`${qcDir}/${stdName(d, task, 'HQRETURN', `__r${rec.round}`)}.md`, `# AI HQ trả về sửa — ${task.title}\n- Mã việc: ${task.id}\n\n${rec.hq.text}\n`); return; }
      }
      rec.qcPassed = true; rec.qcText = q.text;
      if (directorFinal()) { Object.assign(rec, { stage: 'needs-hq', waitFinal: true }); setStep(rec, 'director'); log(`⏳ “${task.title}” qua QC — chờ Director duyệt cuối`); await packTask(d, task, rec, 'Qua QC — chờ Director duyệt'); tgAskDecision(d, task, rec).catch(e => log('✈️ hỏi duyệt lỗi:', e.message)); notify('director', `⏳ ${d.name}: “${task.title}” đã qua QC — chờ anh duyệt cuối`); }
      else { await writeReport(d, task, staff, rec, q.text); log(`✅ Duyệt “${task.title}” → OUTBOX`); }
    } else {
      rec.round += 1; rec.note = section(q.text, 'LÝ DO') || q.text; rec.noteBy = d.qc.name; addLesson(d, staff, task, 'QC ' + d.qc.name, rec.note);
      if (!legacy) await writeFile(`${qcDir}/${stdName(d, task, 'RETURN', `__r${rec.round}`)}.md`, `# QC trả về sửa — ${task.title}\n- Mã việc: ${task.id}\n- QC: ${d.qc.name}\n- Lần trả về: ${rec.round}\n\n${rec.note}\n\n---\n${q.text}\n`);
      if (legacy) rec.round = Math.max(rec.round, CFG.maxReturnRounds + 1);
      if (rec.round > CFG.maxReturnRounds) {
        if (H.auto && (rec.hqRounds || 0) < 1) {
          const hok = await hqReview('needs-hq');
          const g2 = hok ? deliverableGate(task, rec, rec.hq.text, d) : [];
          if (hok && g2.length) { Object.assign(rec, { stage: 'needs-hq' }); setStep(rec, 'director'); log(`⚠ “${task.title}” — AI HQ muốn chốt nhưng thiếu thành phẩm thật, chờ Director`); notify('director', `⚠ ${d.name}: “${task.title}” chưa có ${OUT_LABEL[deptOutput(d)]} thật — cần anh quyết.`); }
          else if (hok) { await writeReport(d, task, staff, rec, q.text, { qcOverride: true }); log(`✅ AI HQ chốt duyệt “${task.title}”`); }
          else { rec.hqRounds = (rec.hqRounds || 0) + 1; rec.round = CFG.maxReturnRounds; Object.assign(rec, { stage: 'revise', note: section(rec.hq.text, 'CHỈ ĐẠO SỬA') || rec.hq.text, noteBy: 'AI HQ' }); addLesson(d, staff, task, 'AI HQ', rec.note); setStep(rec, 'revise'); log(`↩ AI HQ chỉ đạo sửa “${task.title}” (lần cuối)`); }
        } else { Object.assign(rec, { stage: 'needs-hq' }); setStep(rec, 'director'); log(`⚠ “${task.title}” — chờ Director quyết`); await packTask(d, task, rec, 'Chờ Director quyết'); tgAskDecision(d, task, rec).catch(() => { }); notify('director', `⚠ ${d.name}: “${task.title}” cần anh quyết — QC${rec.hqRounds ? ' và AI HQ' : ''} chưa chốt.${rec.hq && rec.hq.summary ? '\nAI HQ: ' + rec.hq.summary : ''}\nMở app › phòng ${d.name} › tab QC.`); }
      }
      else { Object.assign(rec, { stage: 'revise' }); setStep(rec, 'revise'); log(`↩ QC trả về “${task.title}” lần ${rec.round}`); }
    }
  } catch (e) {
    rec.error = String(e.message || e); log(`✖ ${task.title}: ${rec.error}`);
    if (['LOGIN', 'QUOTA'].includes(rec.error)) notify('error', `✖ Tài khoản ${acc.label} ${rec.error === 'LOGIN' ? 'bị đăng xuất khỏi Muse — mở Pool để đăng nhập lại' : 'hết quota Muse'} (việc “${task.title}”).`);
    if (rec.error === 'LOGIN') acc.loggedIn = false;
    const flaky = /không trả lời|VM không lên|cdp (closed|timeout|connect)|Chrome không mở/i.test(rec.error);
    if (flaky) { acc.cool = Date.now() + 10 * 60000; log(`🔁 ${acc.label} không phản hồi — tạm nghỉ 10 phút, việc “${task.title}” chuyển tài khoản khác`); }
    rec.retryAt = Date.now() + (rec.error === 'QUOTA' ? 30 * 60000 : flaky ? 60000 : 3 * 60000);
  } finally { acc.busy = false; acc.doing = ''; acc.activity = ''; running.delete(task.id); rec.at = Date.now(); await saveState(); await writeStatus(); }
}

async function pendingTasks(d) {
  const files = FILES.filter(f => f.path.startsWith(d.folder + '/INBOX-viec-moi/') && f.name.endsWith('.md'));
  const out = [];
  for (const f of files) {
    let t; try { t = parseInbox(await cachedRead(f), f.path); } catch { continue; } if (!t) continue;
    if (!INBOX_INDEX.some(x => x.id === t.id)) INBOX_INDEX.push({ id: t.id, title: t.title, dept: d.id, staffId: t.staffId, staffName: t.staffName, project: t.project, source: t.source, brief: t.brief.slice(0, 1500), mod: f.mod });
    const rec = state.tasks[t.id];
    if (rec && (rec.stage === 'approved' || rec.stage === 'cancelled')) continue;
    if (rec && rec.stage === 'needs-hq' && !(hqCfg().auto && !(rec.hqRounds >= 1) && rec.product)) continue;
    if (running.has(t.id) || (rec && rec.retryAt && rec.retryAt > Date.now())) continue;
    if ((APP.cancelled || []).includes(t.id) || (APP.done || []).includes(t.id)) continue;
    out.push(t);
  }
  return out;
}

/* ---------- Nghỉ khi tắt HQ: lưu phiên, đóng Chrome + tunnel, chỉ nghe Drive; có việc / mở lại app thì tự chạy tiếp ---------- */
let OFFICE_OFF = false, IDLE = false, STOPPING = false;
const LA_PLIST = path.join(os.homedir(), 'Library/LaunchAgents/ai.aicorp.engine.plist');
function appPresence() { let t = 0; for (const f of FILES) { const m = f.path.match(/^00-So-tong\/app-presence-(\d+)\.json$/); if (m) t = Math.max(t, +m[1]); } return t; }
async function hasWork() {
  if (running.size) return true;
  const decs = FILES.filter(f => /^00-So-tong\/DECISIONS\//.test(f.path)); if (decs.some(f => (state.decided || {})[f.path] !== f.mod)) return true;
  const chatFiles = FILES.filter(f => CHAT_RE.test(f.path)), rep2 = new Set(chatFiles.filter(f => /__REPLY/.test(f.name)).map(f => (f.name.match(/^\d+-([a-z0-9]+)__/) || [])[1]));
  if (chatFiles.some(f => /__DIRECTOR\.md$/.test(f.name) && !rep2.has((f.name.match(/^\d+-([a-z0-9]+)__/) || [])[1]) && !((state.chatTried || {})[(f.name.match(/^\d+-([a-z0-9]+)__/) || [])[1]] > 2) && Date.now() - +f.name.split('-')[0] < 3 * 864e5)) return true;
  for (const d of APP.depts) { try { if ((await pendingTasks(d)).length) return true; } catch { } }
  const mr = FILES.find(f => f.path === '00-So-tong/music-request.json' || f.path === '00-So-tong/mcp-install-request.json'); if (mr && mr.mod !== state.musicHandled && mr.mod !== state.mcpReqHandled) return true;
  return false;
}
async function closeChromes() { // SIGTERM để Chrome tự lưu cookie / phiên đăng nhập Muse rồi thoát
  for (const a of accounts.values()) { try { a.proc && a.proc.kill('SIGTERM'); } catch { } if (a.adPid) { await adStop(a.adPid); a.adPid = ''; a.port = a.ownPort; } a.page = null; a.window = false; a.proc = null; }
  try { const out = await run('ps', ['-axo', 'pid=,command=']); const prof = path.join(HOME, 'profiles'); for (const l of String(out.stdout || out || '').split('\n')) { const m = l.trim().match(/^(\d+)\s+(.*)$/); if (m && m[2].includes(prof) && !m[2].includes(path.join(prof, 'whatsapp'))) { try { process.kill(+m[1], 'SIGTERM'); } catch { } } } } catch { } // giữ Chrome của bot WhatsApp
}
async function enterIdle(reason) {
  if (IDLE) return; IDLE = true; log(`💤 Nghỉ (${reason}) — đã lưu phiên, đóng Chrome + link public. Có việc mới hoặc mở lại HQ sẽ tự chạy tiếp.`);
  await saveState(); await closeChromes(); try { tunnelProc && tunnelProc.kill(); } catch { } tunnelTry = 0; await writeStatus();
}
function exitIdle(reason) { if (!IDLE) return; IDLE = false; log(`▶ Chạy lại (${reason})`); startTunnel(); }
async function shutdown(reason, unload) {
  if (STOPPING) return; STOPPING = true; log(`⏻ Tắt Engine (${reason}) — lưu phiên, đóng Chrome, tunnel, server`);
  for (const t of running) { const r = state.tasks[t]; if (r) { r.resume = true; r.retryAt = 0; } } // việc dang dở chạy lại khi bật
  await saveState(); await closeChromes();
  try { tunnelProc && tunnelProc.kill(); } catch { } try { pubServer && pubServer.close(); } catch { }
  try { if (STORE) await STORE.write('00-So-tong/engine-status.json', JSON.stringify({ version: 1, heartbeat: 0, stopped: true, stoppedAt: Date.now(), error: 'Engine đã tắt — bật lại bằng start.command trên Mac', accounts: {}, tasks: {} })); } catch { }
  if (unload && process.platform === 'darwin' && fs.existsSync(LA_PLIST)) { try { spawn('launchctl', ['unload', LA_PLIST], { detached: true, stdio: 'ignore' }).unref(); } catch { } await sleep(3000); }
  process.exit(0);
}
// Khởi động lại chính nó (nạp engine.mjs mới): chạy nền bằng launchd thì thoát để KeepAlive bật lại; chạy tay thì nạp launchd rồi thoát
async function selfRestart(reason) {
  log(`🔁 Khởi động lại Engine (${reason})`); await saveState();
  try { tunnelProc && tunnelProc.kill(); } catch { } try { pubServer && pubServer.close(); } catch { }
  const underLaunchd = /aicorp/i.test(process.env.XPC_SERVICE_NAME || '') || process.ppid === 1;
  if (!underLaunchd && process.platform === 'darwin' && fs.existsSync(LA_PLIST)) { try { spawn('/bin/sh', ['-c', `sleep 3; launchctl load "${LA_PLIST}"`], { detached: true, stdio: 'ignore' }).unref(); } catch { } }
  await sleep(500); process.exit(0);
}
// Engine tự ghi lại các file .command (file do Engine tạo trên Mac luôn chạy được)
async function writeHelpers() {
  if (process.platform !== 'darwin') return; const dir = path.dirname(ENGINE_PATH);
  const files = {
    'restart.command': `#!/bin/bash\n# Khởi động lại AI Corp Engine (chạy nền)\nPL="$HOME/Library/LaunchAgents/ai.aicorp.engine.plist"\nlaunchctl unload "$PL" 2>/dev/null\nfor i in $(seq 1 20); do pgrep -f "aicorp-engine/engine.mjs" >/dev/null || break; sleep 1; done\npkill -f "aicorp-engine/engine.mjs" 2>/dev/null; sleep 1\nlaunchctl load "$PL" && echo "Đã khởi động lại AI Corp Engine."\n`,
    'stop.command': `#!/bin/bash\nlaunchctl unload "$HOME/Library/LaunchAgents/ai.aicorp.engine.plist" 2>/dev/null && echo "Đã dừng AI Corp Engine (đã lưu phiên, đóng Chrome)." || echo "Engine không chạy."\n`,
  };
  for (const [n, t] of Object.entries(files)) { const f = path.join(dir, n); try { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== t) { try { fs.unlinkSync(f); } catch { } fs.writeFileSync(f, t, { mode: 0o755 }); } } catch (e) { log('không ghi được', n, e.message); } }
}

/* ---------- Pool Tk: sao lưu dữ liệu đăng nhập (accounts.json + telegram.json) dạng MÃ HOÁ AES-256-GCM, khoá từ mật khẩu của anh (scrypt) ----------
   File nằm ở AI-AGENCY-HQ/Pool-Tk/ → tự chép lên mây. Không có mật khẩu thì không mở được. Mật khẩu không lưu; chỉ lưu khoá dẫn xuất (quyền 600) để tự sao lưu định kỳ. */
const POOLKEY_FILE = path.join(HOME, 'pool-key.json');
function poolPayload() { const r = {}; for (const f of ['accounts.json', 'telegram.json']) { const x = path.join(HOME, f); if (fs.existsSync(x)) r[f] = fs.readFileSync(x, 'utf8'); } return r; }
function poolKeyNew(pass) { const salt = _rand(16), key = _scrypt(String(pass), salt, 32, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }); const k = { salt: salt.toString('base64'), key: key.toString('base64'), at: Date.now() }; fs.writeFileSync(POOLKEY_FILE, JSON.stringify(k)); try { fs.chmodSync(POOLKEY_FILE, 0o600); } catch { } return k; }
async function poolBackup(pass, why) {
  if (!STORE) return; const k = pass ? poolKeyNew(pass) : readJSON(POOLKEY_FILE, null); if (!k) return;
  const P = poolPayload(); if (!P['accounts.json']) return;
  const iv = _rand(12), c = _ciph('aes-256-gcm', Buffer.from(k.key, 'base64'), iv), data = Buffer.concat([c.update(JSON.stringify(P), 'utf8'), c.final()]);
  let n = 0; try { n = JSON.parse(P['accounts.json']).length; } catch { }
  const out = { app: 'A.I CORP', kind: 'pool-tk', v: 1, kdf: 'scrypt-N32768-r8-p1', salt: k.salt, iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64'), at: new Date().toISOString(), accounts: n };
  const name = `pool-tk-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.aicorp-pool`;
  await STORE.write(`Pool-Tk/${name}`, JSON.stringify(out));
  state.poolBkAt = Date.now(); state.poolBkSig = poolSig(); await saveState();
  log(`🔐 Đã sao lưu Pool Tk (${n} tài khoản, mã hoá) → Pool-Tk/${name}${why ? ' · ' + why : ''}`);
  if (STORE.kind !== 'rclone') { try { const dir = path.join(STORE.root, 'Pool-Tk'); const fl = fs.readdirSync(dir).filter(f => f.endsWith('.aicorp-pool')).sort(); const tr = path.join(STORE.root, '..', '.trash'); fs.mkdirSync(tr, { recursive: true }); for (const f of fl.slice(0, -10)) fs.renameSync(path.join(dir, f), path.join(tr, Date.now() + '-' + f)); } catch { } }
  cloudSync(true).catch(() => { });
}
function poolSig() { try { const f = path.join(HOME, 'accounts.json'); const st = fs.statSync(f); return st.mtimeMs + ':' + st.size; } catch { return ''; } }
async function poolAutoBackup() { if (!fs.existsSync(POOLKEY_FILE)) return; const sig = poolSig(); if (sig && (sig !== state.poolBkSig || Date.now() - (state.poolBkAt || 0) > 24 * 3600000)) await poolBackup(null, 'tự động'); }
async function poolRestore(file, pass) {
  const raw = STORE.kind === 'rclone' ? await STORE.read(`Pool-Tk/${file}`) : fs.readFileSync(path.join(STORE.root, 'Pool-Tk', path.basename(file)), 'utf8');
  const o = JSON.parse(raw), key = _scrypt(String(pass), Buffer.from(o.salt, 'base64'), 32, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const d = _deciph('aes-256-gcm', key, Buffer.from(o.iv, 'base64')); d.setAuthTag(Buffer.from(o.tag, 'base64'));
  let P; try { P = JSON.parse(Buffer.concat([d.update(Buffer.from(o.data, 'base64')), d.final()]).toString('utf8')); } catch { throw new Error('Sai mật khẩu hoặc file hỏng'); }
  const af = path.join(HOME, 'accounts.json'); let cur = readJSON(af, []); if (!Array.isArray(cur)) cur = []; let add = 0;
  for (const a of JSON.parse(P['accounts.json'] || '[]')) { const i = cur.findIndex(x => x.id === a.id); if (i >= 0) cur[i] = a; else { cur.push(a); add++; } }
  fs.writeFileSync(af, JSON.stringify(cur, null, 1)); fs.chmodSync(af, 0o600);
  if (P['telegram.json'] && !fs.existsSync(path.join(HOME, 'telegram.json'))) { const tf = path.join(HOME, 'telegram.json'); fs.writeFileSync(tf, P['telegram.json']); fs.chmodSync(tf, 0o600); }
  log(`🔐 Đã khôi phục Pool Tk từ ${file}: ${cur.length} tài khoản (${add} mới)`);
}
async function handleCommand() { // app: Setup › Tắt hẳn Engine
  const f = FILES.find(f => f.path === '00-So-tong/engine-command.json'); if (!f || f.mod === state.cmdHandled) return;
  state.cmdHandled = f.mod; await saveState(); let j = {}; try { j = JSON.parse(await cachedRead(f)); } catch { }
  if (j.action === 'stop' && Date.now() - (j.at || 0) < 30 * 60000) await shutdown('lệnh từ HQ', true);
  if (j.action === 'office-off' && Date.now() - (j.at || 0) < 30 * 60000) { state.officeOff = true; state.officeCmdAt = Date.now(); }
  if (j.action === 'office-on' && Date.now() - (j.at || 0) < 30 * 60000) { state.officeOff = false; state.officeCmdAt = Date.now(); }
  if (j.action === 'gpool' && Date.now() - (j.at || 0) < 30 * 60000) await gpoolAction(j);
  if (j.action === 'skills-sync' && Date.now() - (j.at || 0) < 30 * 60000) await skillsSync(true);
  if (j.action === 'wa-login' && Date.now() - (j.at || 0) < 30 * 60000) { WA.greet = true; await waStart(); log('📱 Mở bot WhatsApp — quét mã QR trong app (Setup › WhatsApp)'); }
  if (j.action === 'wa-pair' && Date.now() - (j.at || 0) < 30 * 60000) { WA.greet = true; waPair(j.phone || waCfgE().phone).catch(() => { }); }
  if (j.action === 'wa-test' && Date.now() - (j.at || 0) < 30 * 60000) notify('test', j.text ? String(j.text).slice(0, 1200) : 'Tin thử từ AI Corp Engine — WhatsApp đã nối.');
  if (j.action === 'director-final' && Date.now() - (j.at || 0) < 30 * 60000) { state.directorFinal = j.on !== false; saveState(); log(`🏛 Director duyệt cuối: ${state.directorFinal ? 'BẬT (AI HQ không tự duyệt)' : 'tắt'}`); }
  if (j.action === 'cloud-sync' && Date.now() - (j.at || 0) < 30 * 60000) cloudSync(true).catch(() => { });
  if (j.action === 'sync-mode' && Date.now() - (j.at || 0) < 30 * 60000) { try { const cfg = readJSON(STORAGE_FILE, {}) || {}; cfg.sync = j.mode === 'two-way' ? 'two-way' : 'mirror-up'; fs.writeFileSync(STORAGE_FILE, JSON.stringify(cfg, null, 2)); log(`☁️ Chế độ đồng bộ: ${cfg.sync === 'two-way' ? 'Hai chiều (gộp)' : 'Một chiều lên mây'}`); } catch (e) { log('đổi chế độ đồng bộ lỗi:', e.message); } cloudSync(true).catch(() => { }); }
  if ((j.action === 'pool-backup' || j.action === 'pool-restore') && Date.now() - (j.at || 0) < 30 * 60000) {
    const pass = j.pass; try { await STORE.write('00-So-tong/engine-command.json', JSON.stringify({ action: 'done', was: j.action, at: j.at, handled: Date.now() })); } catch { } // xoá mật khẩu khỏi file lệnh ngay
    try { if (j.action === 'pool-backup') await poolBackup(pass, 'theo yêu cầu'); else { await poolRestore(String(j.file || ''), pass); setTimeout(() => selfRestart('khôi phục Pool Tk'), 3000); } state.poolMsg = { ok: true, at: Date.now(), action: j.action }; }
    catch (e) { state.poolMsg = { ok: false, at: Date.now(), action: j.action, err: String(e.message || e) }; log('🔐 Pool Tk lỗi:', e.message); }
  }
  if (j.action === 'tg-off' && Date.now() - (j.at || 0) < 30 * 60000) tgStop(true);
  if (j.action === 'tg-test' && Date.now() - (j.at || 0) < 30 * 60000) tgNotify('test', 'Tin thử từ AI Corp Engine — Telegram đã nối.');
  if (j.action === 'wa-logout' && Date.now() - (j.at || 0) < 30 * 60000) await waStop(true);
  if (j.action === 'wa-off' && Date.now() - (j.at || 0) < 30 * 60000) { state.waOff = j.on !== false; await saveState(); if (state.waOff) { await waStop(true); log('📴 Đã tắt hẳn WhatsApp — sẽ không tự bật lại'); } else log('📱 Cho phép WhatsApp chạy lại (bật trong Setup)'); }
  if (j.action === 'muse-off' && Date.now() - (j.at || 0) < 30 * 60000) { // Director ngắt kết nối Muse: đóng Chrome, xoá phiên đăng nhập + cookie trên máy này
    if (running.size) log('⏻ Ngắt Muse: đang có việc chạy — đợi xong rồi ngắt'); else {
      for (const a of accounts.values()) { try { await a.quit(); } catch { } try { if (a.dir && a.dir.startsWith(HOME)) fs.rmSync(a.dir, { recursive: true, force: true }); } catch { } }
      accounts.clear(); try { const af = path.join(HOME, 'accounts.json'); fs.writeFileSync(af, '[]'); fs.chmodSync(af, 0o600); } catch { } _lastLocal = [];
      MUSE_OFF_AT = Date.now(); log('⏻ Đã ngắt kết nối Muse — đóng Chrome, xoá phiên đăng nhập và cookie trên máy này');
    }
  }
  if (j.action === 'sleep') { state.forceIdleAt = Date.now(); await enterIdle('lệnh từ HQ'); }
  if (j.action === 'restart' && Date.now() - (j.at || 0) < 30 * 60000) await selfRestart('lệnh từ HQ');
  if (j.action === 'check') { // Pool › Kiểm tra kết nối: thức dậy + kiểm tra đăng nhập từng tài khoản ngay
    log('🔄 Kiểm tra kết nối Pool theo yêu cầu'); state.forceIdleAt = 0; exitIdle('kiểm tra Pool');
    for (const a of accounts.values()) { if (a.busy) continue; a.lastLaunch = 0; try { await Promise.race([a.checkLogin(), sleep(45000)]); a.window = await a.alive(); } catch (e) { a.error = String(e.message || e); } }
    state.checkedAt = Date.now(); await saveState(); await writeStatus();
    log(`🔄 Pool: ${[...accounts.values()].filter(a => a.loggedIn).length}/${accounts.size} tài khoản đăng nhập`);
  }
}

const stepT = (name, pr, ms = 120000) => { let tm; return Promise.race([Promise.resolve(pr).finally(() => clearTimeout(tm)), new Promise(ok => { tm = setTimeout(() => { log(`⏱ ${name} quá ${ms / 1000}s — bỏ qua lượt này để việc khác chạy tiếp`); ok(); }, ms); })]); };
let _tickN = 0, _idxBusy = false;
async function tick() {
  const _t0 = Date.now(); _tickN++;
  STORE = STORE || await openStore();
  if (!STORE) { lastErr = 'Chưa nối Google Drive — chạy setup.command (rclone) hoặc cài Google Drive for desktop'; log('…', lastErr); return; }
  try { FILES = await STORE.list(); } catch (e) { lastErr = 'Không đọc được Drive: ' + e.message; log('…', lastErr); return; }
  APP = await loadAppConfig(FILES);
  if (!APP) { lastErr = 'Chưa có aicorp-config.json — mở app > Setup > Google Drive > Đồng bộ'; await writeStatus(); log('…', lastErr); return; }
  lastErr = ''; try { await poolImports(); } catch (e) { log('thêm tài khoản lỗi:', e.message); } try { await gpoolImports(); } catch (e) { log('thêm tài khoản Google lỗi:', e.message); } try { await tgImports(); tgTick(); } catch (e) { log('Telegram lỗi:', e.message); } cloudSync().catch(() => { }); poolAutoBackup().catch(e => log('🔐 Pool Tk tự sao lưu lỗi:', e.message)); try { const ww = waCfgE(); if (ww.auto && ww.mode === 'web' && !WA.page && !WA.starting && (WA.state !== 'error' || Date.now() - (WA.errAt || 0) > 90000) && fs.existsSync(path.join(HOME, 'profiles', 'whatsapp', 'Default'))) waStart(); waDailyReport(); } catch { } syncAccounts(); auditUpload().catch(() => { }); gpoolRefresh().then(() => statusSoon()).catch(() => { }); skillsSync().catch(() => { });
  try { await handleCommand(); } catch (e) { log('lệnh lỗi:', e.message); }
  // Nút Bật/Tắt Văn Phòng (cạnh logo trong app): tắt = dừng nhận việc, lưu phiên, đóng Chrome + link public; Engine chỉ chờ lệnh bật
  { const cmdOff = state.officeOff, cfgOff = APP.officeOn === false; const off = cmdOff !== undefined && Date.now() - (state.officeCmdAt || 0) < 5 * 60000 ? cmdOff : cfgOff; // lệnh nhanh thắng trong 5 phút, sau đó theo cấu hình app
    if (off) { if (!OFFICE_OFF) { OFFICE_OFF = true; for (const t of running) { const r = state.tasks[t]; if (r) { r.resume = true; r.retryAt = 0; } } log('⏻ Văn Phòng đã tắt — dừng nhận việc, lưu phiên, đóng Chrome'); await enterIdle('Văn Phòng tắt'); } await writeStatus(); return; }
    if (OFFICE_OFF) { OFFICE_OFF = false; log('⏻ Văn Phòng bật lại'); exitIdle('Văn Phòng bật'); } }
  if (CFG.autoIdle !== false) {
    const pres = appPresence(), stale = Date.now() - pres > (CFG.idleMinutes || 10) * 60000;
    const forced = state.forceIdleAt && pres < state.forceIdleAt;
    const work = await hasWork();
    if ((stale || forced) && !work) { await enterIdle(forced ? 'HQ yêu cầu' : 'HQ đã đóng'); await writeStatus(); return; }
    if (IDLE) exitIdle(work ? 'có việc mới' : 'HQ mở lại');
  }
  // đăng nhập: app bấm "Mở cửa sổ đăng nhập" → mở lại ngay; tài khoản mới → tự mở Chrome; luôn kiểm tra session
  const reqs = APP.loginRequests || {};
  // kiểm tra đăng nhập SONG SONG (trước đây tuần tự: 8 tài khoản × tới 45s → lượt đầu treo vài phút, việc chưa được giao)
  await Promise.all([...accounts.values()].map(async a => { try {
    if (reqs[a.id] && reqs[a.id] > (state.loginHandled?.[a.id] || 0)) {
      state.loginHandled = { ...(state.loginHandled || {}), [a.id]: reqs[a.id] }; await saveState();
      a.lastLaunch = 0; log(`↗ Mở cửa sổ đăng nhập cho ${a.label}`);
      try { a.loginWin = true; await a.launch(true); a.lastLaunch = Date.now(); a.page = null; const p = await a.attach(); await p.send('Page.bringToFront'); } catch (e) { a.error = String(e.message || e); }
    }
    if (!a.busy) { let done = false; await Promise.race([a.checkLogin().finally(() => { done = true; }), sleep(45000).then(() => { if (!done && !a.busy) { a.page = null; a.error = 'Chrome không phản hồi'; } })]); if (done && a.error === 'Chrome không phản hồi') a.error = ''; a.window = await a.alive();
      // đăng nhập xong (hoặc đổi chế độ ẩn/hiện trong Setup) → mở lại đúng chế độ khi tài khoản rảnh
      if (!a.busy && adProfile(a) !== a.adPid && (a.window || a.adPid)) { try { await a.launch(); a.page = null; await a.checkLogin(); a.window = await a.alive(); } catch (e) { a.error = String(e.message || e); } }
      if (a.window && !a.busy && !a.adPid) { const h = await a.isHeadless(); if (h !== null) a.shown = !h; const want = chromeHidden() && !(a.loginWin && !a.loggedIn);
        if (h !== null && h !== want && (!a.loginWin || a.loggedIn) && Date.now() - (a.shownAt || 0) > 20000) { a.loginWin = false; try { await a.launch(); a.page = null; await a.checkLogin(); } catch (e) { a.error = String(e.message || e); } } } }
    } catch (e) { a.error = String(e.message || e); } }));
  // ♻️ Keep-alive: giữ phiên sống — mỗi 4 giờ ghé lại muse.ai cho từng tài khoản ĐANG đăng nhập (một tài khoản/lượt để nhẹ máy), rồi chép phiên mới nhất về file
  if (!OFFICE_OFF && !IDLE) { try {
    const due = [...accounts.values()].filter(a => a.loggedIn && !a.busy && a.window && Date.now() - (a.keepAt || 0) > 4 * 3600000);
    const a = due.sort((x, y) => (x.keepAt || 0) - (y.keepAt || 0))[0];
    if (a) { a.keepAt = Date.now(); try { const pg = await a.attach(); await pg.send('Page.navigate', { url: NEW_THREAD }); await sleep(2500); await a.checkLogin(false); if (a.loggedIn) { a.refreshCookies().catch(() => { }); log(`♻️ Keep-alive: làm mới phiên ${a.label}`); } } catch (e) { a.keepAt = Date.now() - 3.5 * 3600000; } }
  } catch (e) { } }
  try { if (!_idxBusy) { _idxBusy = true; await stepT('indexAll', indexAll().finally(() => { _idxBusy = false; })); } } catch (e) { log('index lỗi:', e.message); }
  try { await stepT('handleDecisions', handleDecisions()); } catch (e) { log('quyết định lỗi:', e.message); }
  try { await stepT('handleMcpRequest', handleMcpRequest()); } catch (e) { log('mcp lỗi:', e.message); }
  try { await stepT('handleMusic', handleMusic()); } catch (e) { log('nhạc lỗi:', e.message); }
  try { handleWaTest(); } catch (e) { }
  try { await stepT('syncPublic', syncPublic()); } catch (e) { }
  try { await stepT('handleChat', handleChat()); } catch (e) { log('chat lỗi:', e.message); }
  if (_tickN <= 2) log(`🫀 Lượt quét ${_tickN}: kiểm tra xong sau ${Math.round((Date.now() - _t0) / 1000)}s — giao việc`);
  // giao việc cho tài khoản rảnh của đúng phòng
  for (const d of APP.depts) {
    const hqId = hqAccId(), ok = a => a && a.loggedIn && !a.busy && !a.quota && a.id !== hqId && !(a.cool > Date.now());
    let accs = (d.accounts || []).map(id => accounts.get(id)).filter(ok);
    // phòng chưa gán tài khoản → mượn tài khoản đang rảnh của văn phòng (để việc luôn chạy)
    const borrow = !(d.accounts || []).map(id => accounts.get(id)).some(a => a && a.loggedIn && !a.quota && a.id !== hqId); // không có tài khoản riêng dùng được (chưa gán / đăng xuất / đang giữ cho HQ)
    if (borrow) accs = [...accounts.values()].filter(ok);
    if (!accs.length) continue;
    const list = await pendingTasks(d);
    for (const t of list) {
      const r = state.tasks[t.id], own = r && r.thread && r.account ? [...accounts.values()].find(a => a.label === r.account) : null;
      let a;
      if (own && own.loggedIn && !own.quota) { if (!ok(own) && own.id !== hqId) continue; a = accs.includes(own) ? own : (ok(own) ? own : null); if (a) accs = accs.filter(x => x !== a); } // việc đang sửa → giữ đúng tài khoản có thread cũ
      if (!a) a = accs.shift(); if (!a) break;
      if (borrow && !own) log(`🔀 ${d.name} chưa có tài khoản riêng — mượn ${a.label} làm “${t.title}”`);
      processTask(a, d, t);
    }
  }
  // Dò cách Muse tải file đính kèm: 00-So-tong/probe-dl.txt (nội dung: nhãn tài khoản) → probe-dl.json (Drive + ~/.aicorp-engine)
  try {
    const pd = FILES.find(f => f.path === '00-So-tong/probe-dl.txt');
    if (pd && pd.mod !== state.probeDl) {
      const want = (await cachedRead(pd)).trim(), rec = state.tasks[want];
      const acc = rec ? [...accounts.values()].find(a => a.label === rec.account) : [...accounts.values()].find(a => a.label === want || a.id === want) || [...accounts.values()].find(a => a.loggedIn && !a.busy);
      if (acc && !acc.busy) { state.probeDl = pd.mod; await saveState(); acc.busy = true;
        try { if (rec && rec.thread) { await acc.open(rec.thread); await sleep(8000); } const info = await probeDownloads(acc); const txt = JSON.stringify(info, null, 1); await fsp.writeFile(path.join(HOME, 'probe-dl.json'), txt); await STORE.write('00-So-tong/probe-dl.json', txt); log('🔍 Đã dò cách tải file đính kèm trên', acc.label); }
        catch (e) { log('dò tải file lỗi:', e.message); } finally { acc.busy = false; } }
    }
  } catch (e) { }
  // Dò file đính kèm trong thread của 1 việc: 00-So-tong/probe-attach.txt (nội dung: mã việc)
  try {
    const pa = FILES.find(f => f.path === '00-So-tong/probe-attach.txt');
    if (pa && pa.mod !== state.probeAttach) {
      const id = (await cachedRead(pa)).trim(), rec = state.tasks[id], acc = rec && [...accounts.values()].find(a => a.label === rec.account);
      if (acc && !acc.busy && rec.thread) {
        state.probeAttach = pa.mod; acc.busy = true;
        try {
          await acc.open(rec.thread); await sleep(6000);
          const p = await acc.attach();
          const info = await p.eval(`(() => {
            const SELS = ${JSON.stringify(BUBBLE_SELECTORS)}; let b = []; for (const sel of SELS) { const g = [...document.querySelectorAll(sel)]; if (g.length) { b = g; break; } }
            const root = document.querySelector('main') || document.body;
            const links = [...root.querySelectorAll('a[href],[download]')].slice(-80).map(a => ({ href: a.getAttribute('href') || '', dl: a.getAttribute('download'), text: (a.innerText || '').trim().slice(0, 80), cls: (a.className || '').toString().slice(0, 80) }));
            const fileish = [...root.querySelectorAll('*')].filter(e => e.children.length < 3 && /\\.(webp|png|jpe?g|gif|mp4|webm|zip|ttf|py|md|html|json)\\b/i.test(e.textContent || '') && (e.textContent || '').length < 120).slice(-60).map(e => ({ tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 100), text: e.textContent.trim().slice(0, 100), attrs: [...e.attributes].map(x => x.name + '=' + String(x.value).slice(0, 60)).join(' ').slice(0, 300), parent: e.parentElement ? e.parentElement.outerHTML.slice(0, 400) : '' }));
            const btns = [...root.querySelectorAll('button,[role=button]')].filter(x => /download|tải|attach|file|open/i.test((x.getAttribute('aria-label') || '') + (x.innerText || ''))).slice(-40).map(x => ({ al: x.getAttribute('aria-label'), t: (x.innerText || '').slice(0, 60), html: x.outerHTML.slice(0, 300) }));
            const imgs = [...root.querySelectorAll('img,video')].slice(-40).map(x => ({ tag: x.tagName, src: (x.currentSrc || x.src || '').slice(0, 200), w: x.naturalWidth || x.width, alt: x.alt }));
            const last = b.slice(-3).map(x => x.outerHTML.slice(0, 3000));
            const atts = [...document.querySelectorAll('[data-testid^="hatch-chat-attachment-presentation-"]')].slice(-12).map(x => ({ tid: x.getAttribute('data-testid'), html: x.outerHTML.slice(0, 2500), btns: [...x.querySelectorAll('button,a,[role=button]')].map(y => ({ tag: y.tagName, al: y.getAttribute('aria-label'), t: (y.innerText || '').slice(0, 40), href: y.getAttribute('href') })) }));
            const items = [...document.querySelectorAll('[data-message-item]')].slice(-10).map(x => ({ role: x.getAttribute('data-message-role'), id: x.getAttribute('data-message-id'), text: (x.innerText || '').slice(0, 120), hasAtt: !!x.querySelector('[data-testid^="hatch-chat-attachment"]'), html: x.querySelector('[data-testid^="hatch-chat-attachment"]') ? x.outerHTML.slice(0, 2000) : '' }));
            const nav = [...document.querySelectorAll('nav a[href], aside a[href], [data-testid*="thread"] a[href], a[href*="/c/"], a[href*="/chat"], a[href*="thread"]')].slice(0, 30).map(a => ({ href: a.getAttribute('href'), t: (a.innerText || '').trim().slice(0, 60) }));
            const testids = [...new Set([...document.querySelectorAll('[data-testid]')].map(e => e.getAttribute('data-testid').replace(/[0-9a-f-]{8,}/g, '*')))].slice(0, 120);
            return { url: location.href, bubbles: b.length, links, fileish, btns, imgs, last, atts, items, nav, testids };
          })()`);
          try { // bấm thử 1 file card + nút "+N", ghi lại request mà trang gọi để tải file
            info.click = await p.eval(`(async () => {
              window.__reqs = []; const of = window.fetch; window.fetch = function (i, o) { try { window.__reqs.push('F ' + (typeof i === 'string' ? i : (i && i.url) || '')); } catch (e) {} return of.apply(this, arguments); };
              const XO = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u) { window.__reqs.push('X ' + m + ' ' + u); return XO.apply(this, arguments); };
              const plus = [...document.querySelectorAll('[data-message-item] *')].find(e => /^\\+\\d+$/.test((e.innerText || '').trim()) && e.children.length < 3);
              const plusHtml = plus ? (plus.closest('[data-message-item]') || plus).outerHTML.slice(0, 2500) : '';
              document.querySelectorAll('[data-testid="hatch-chat-attachment-presentation-image"]').forEach(e => e.scrollIntoView({ block: 'center' }));
              await new Promise(r => setTimeout(r, 2500));
              const imgsAfter = [...document.querySelectorAll('[data-testid="hatch-chat-attachment-presentation-image"] img')].map(i => ({ src: (i.currentSrc || i.src || '').slice(0, 300), w: i.naturalWidth }));
              const card = document.querySelector('[data-testid^="hatch-chat-file-card-"]'); if (card) card.click();
              await new Promise(r => setTimeout(r, 4000));
              const dlg = document.querySelector('[role=dialog],[data-state=open][role],[aria-modal=true]');
              const out = { plusHtml, imgsAfter, reqs: window.__reqs.slice(0, 40), dialog: dlg ? dlg.outerHTML.slice(0, 4000) : '', dlLinks: [...document.querySelectorAll('a[download],a[href^="blob:"]')].map(a => a.href.slice(0, 200)) };
              document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
              if (plus) { window.__reqs = []; plus.click(); await new Promise(r => setTimeout(r, 2500)); out.afterPlus = { reqs: window.__reqs.slice(0, 20), dialog: (document.querySelector('[role=dialog],[aria-modal=true]') || {}).outerHTML?.slice(0, 3000) || '', atts: document.querySelectorAll('[data-testid^="hatch-chat-attachment-presentation-"]').length }; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
              return out; })()`);
          } catch (e) { info.clickErr = e.message; }
          await STORE.write('00-So-tong/probe-attach.json', JSON.stringify(info, null, 1)); log('🔍 Đã dò file đính kèm của', id);
        } catch (e) { log('dò đính kèm lỗi:', e.message); }
        finally { acc.busy = false; }
      }
    }
  } catch (e) { }
  // Yêu cầu dò giao diện: app/Drive đặt file 00-So-tong/probe-request.txt (nội dung: nhãn tài khoản). Dùng ngay account của Engine (không trùng cổng).
  const reqF = FILES.find(f => f.path === '00-So-tong/probe-request.txt');
  if (reqF && reqF.mod !== state.probeHandled) {
    state.probeHandled = reqF.mod; await saveState();
    let label = 'muse03'; try { label = (await cachedRead(reqF)).trim().split('\n')[0] || label; } catch (e) { }
    const acc = [...accounts.values()].find(a => a.label === label && a.loggedIn) || [...accounts.values()].find(a => a.loggedIn);
    if (acc && !acc.busy) { acc.busy = true; await writeStatus(); log('🔬 Dò giao diện Muse với', acc.label); try { await runProbe(acc, 'Viết 1 kịch bản TVC 15 giây cho nước ép cần tây, kết bằng CTA.'); log('🔬 Đã ghi probe.txt'); } catch (e) { log('probe lỗi:', e.message); } acc.busy = false; await writeStatus(); }
  }
  await writeStatus();
}

/* ---------- chỉ mục INBOX + file/link theo phòng (cho tab Theo dõi) ---------- */
async function indexAll() {
  if (!APP) return;
  const idx = {};
  for (const d of APP.depts) {
    for (const f of FILES.filter(f => f.path.startsWith(d.folder + '/INBOX-viec-moi/') && f.name.endsWith('.md'))) {
      if (INBOX_INDEX.some(x => x.mod === f.mod && x.dept === d.id && x.file === f.path)) continue;
      try { const t = parseInbox(await cachedRead(f), f.path); if (t && !INBOX_INDEX.some(x => x.id === t.id)) INBOX_INDEX.push({ id: t.id, title: t.title, dept: d.id, staffId: t.staffId, staffName: t.staffName, project: t.project, source: t.source, brief: t.brief.slice(0, 1500), mod: f.mod, file: f.path }); } catch { }
    }
    const mine = FILES.filter(f => f.path.startsWith(d.folder + '/')).sort((a, b) => b.mod - a.mod);
    const links = new Set();
    for (const f of mine.filter(f => /OUTBOX-bao-cao\/.*\.md$/.test(f.path)).slice(0, 15)) {
      try { const t = await cachedRead(f); (t.match(/https?:\/\/[^\s)\]>"']+/g) || []).forEach(u => links.size < 40 && links.add(u)); } catch { }
    }
    idx[d.id] = { files: mine.slice(0, 120).map(f => ({ p: f.path.slice(d.folder.length + 1), id: f.id || '', mod: f.mod, task: (f.name.match(/__([a-z0-9]{6,})__(?:BRIEF|SUBMIT|DRAFT|RETURN|HQRETURN|APPROVED|ASSET|MEDIA|FILE|REPORT)/) || f.name.match(/^([a-z0-9]{6,})__(?:SUBMIT|RETURN|HQRETURN|APPROVED)/) || f.name.match(/-([a-z0-9]{8,})(?:-REPORT)?\.md$/) || [])[1] || '' })), links: [...links] };
  }
  FILE_INDEX = idx;
  if (INBOX_INDEX.length > 400) INBOX_INDEX = INBOX_INDEX.slice(-400);
}

/* ---------- quyết định của Director (app / MCP) ---------- */
// 00-So-tong/DECISIONS/<taskId>__APPROVE.md | __RETURN.md (nội dung = ghi chú)
async function handleDecisions() {
  const files = FILES.filter(f => /^00-So-tong\/DECISIONS\/[a-z0-9]+__(APPROVE|RETURN|FETCH|CANCEL)[^/]*\.md$/i.test(f.path));
  state.decided = state.decided || {};
  for (const f of files) {
    const k = f.path; if (state.decided[k] === f.mod) continue;
    const [, id, kind] = f.name.match(/^([a-z0-9]+)__(APPROVE|RETURN|FETCH|CANCEL)/i);
    if (/CANCEL/i.test(kind)) { // Director bỏ việc: dừng ngay (cả khi đang chạy — kết quả đang làm sẽ bị bỏ)
      state.decided[k] = f.mod; let note = ''; try { note = (await cachedRead(f)).replace(/^#.*\n/, '').trim(); } catch { }
      const r0 = state.tasks[id] = state.tasks[id] || { stage: 'new', round: 0 };
      Object.assign(r0, { stage: 'cancelled', step: 'cancelled', stepAt: Date.now(), cancelNote: note, error: '', retryAt: 0 });
      const d0 = APP.depts.find(x => x.id === r0.deptId) || APP.depts.find(x => FILES.some(ff => ff.path.startsWith(x.folder + '/') && ff.path.includes(id)));
      if (d0) { const ib = INBOX_INDEX.find(x => x.id === id) || { id, title: r0.title || id }; try { await STORE.write(`${d0.folder}/QC-noi-bo/${stdName(d0, { ...ib, id }, 'CANCELLED')}.md`, `# Director bỏ việc — ${ib.title}\n- Mã việc: ${id}\n- Thời gian: ${now()}\n\n${note || '(không ghi lý do)'}\n`); } catch { } }
      log(`⊘ Director bỏ việc “${r0.title || id}”`); statusSoon(); continue;
    }
    const rec = state.tasks[id]; if (!rec || running.has(id)) continue;
    if (/FETCH/i.test(kind)) { // lấy lại file/code từ đúng thread Muse đã làm, lưu asset + tạo link public
      const acc = [...accounts.values()].find(a => a.label === rec.account);
      if (!acc || !acc.loggedIn || acc.busy || !rec.thread) { if (!rec.thread || !acc) state.decided[k] = f.mod; continue; }
      state.decided[k] = f.mod; fetchFiles(acc, id, rec); continue;
    }
    state.decided[k] = f.mod;
    let note = ''; try { note = (await cachedRead(f)).replace(/^#.*\n/, '').trim(); } catch { }
    const d = APP.depts.find(x => x.id === rec.deptId) || APP.depts.find(x => FILES.some(ff => ff.path.startsWith(x.folder + '/') && ff.path.includes(id)));
    if (!d) continue;
    const inbox = INBOX_INDEX.find(x => x.id === id) || { id, title: rec.title || id, brief: rec.brief || '', project: rec.project || '' };
    const staff = d.staff.find(s => s.id === (inbox.staffId || rec.staffId)) || d.staff[0] || { name: 'Nhân viên', role: '' };
    if (/APPROVE/i.test(kind)) {
      if (rec.stage === 'approved') continue;
      rec.hq = { ok: true, by: 'Director', text: note || 'Director duyệt.', summary: note.split('\n')[0].slice(0, 200), at: Date.now() };
      try { rec.waitFinal = false; await writeReport(d, { ...inbox, id }, staff, rec, rec.qcText || '', { qcOverride: !rec.qcPassed }); log(`✅ Director duyệt “${rec.title}”`); } catch (e) { log('ghi report lỗi:', e.message); }
    } else {
      Object.assign(rec, { stage: 'revise', round: 0, hqRounds: 1, hq: null, qcPassed: false, waitFinal: false, note: note || 'Director yêu cầu làm lại.', noteBy: 'Director', retryAt: 0, error: '' }); addLesson(d, staff, { id, title: rec.title || id }, 'Director', note); setStep(rec, 'revise');
      log(`↩ Director trả về “${rec.title}”`);
    }
  }
  await saveState();
}

const FETCH_PROMPT = `Director cần FILE THẬT của sản phẩm bạn vừa làm. Đính kèm lại TOÀN BỘ file thành phẩm (ảnh, video, sprite, nút UI…) vào chat này như lần bàn giao trước, rồi trong cùng tin gửi toàn bộ code / nội dung cuối cùng, mỗi file một code block, dòng đầu ghi tên file (vd. <!-- file: ten-game.html -->). Game / web: gộp thành 1 file HTML tự chứa (CSS + JS trong file, thư viện lấy từ CDN https). Kèm mọi link https:// đã tạo. Không mô tả, không hứa — chỉ gửi file.`;
async function fetchFiles(acc, id, rec) {
  const d = APP.depts.find(x => x.id === rec.deptId); if (!d) return;
  const inbox = INBOX_INDEX.find(x => x.id === id) || { id, title: rec.title || id, brief: rec.brief || '', project: rec.project || '' };
  const staff = d.staff.find(s => s.id === (inbox.staffId || rec.staffId)) || d.staff[0] || { name: 'Nhân viên', role: '' };
  acc.busy = true; acc.doing = `Lấy file “${rec.title}”`; running.add(id); setStep(rec, 'fetch', acc, acc.doing); log(`📦 Lấy file thật “${rec.title}” từ ${acc.label}`);
  try {
    const before = (rec.uploads || []).length;
    if (!rec.thread || !/\/thread\//.test(rec.thread)) throw new Error('việc này không lưu địa chỉ thread Muse — không mở lại được');
    await acc.open(rec.thread); await sleep(5000); await harvestFiles(acc, { id, title: rec.title }, rec, false); // lấy lại toàn bộ thread → thay danh sách cũ (bỏ ảnh thu nhỏ/rác)
    let r = { text: '' };
    if (!(rec.mediaLocal || []).length) { // thread chưa có file đính kèm → nhờ Muse đính kèm file thật vào chat rồi gom lại
      r = await acc.chat(FETCH_PROMPT, rec.thread);
      for (let w = 0; w < 60 && upQueue.length; w++) await sleep(2000);
      await harvestFiles(acc, { id, title: rec.title }, rec, true);
      log(`📦 Muse trả lời (${r.text.length} ký tự): ${r.text.replace(/\s+/g, ' ').slice(0, 220)}`);
      try { await STORE.write(`${d.folder}/QC-noi-bo/${stdName(d, { ...inbox, id }, 'FETCHREPLY', `-${Date.now()}`)}.md`, `# Muse trả lời lệnh lấy file\n\n${r.text}\n${uploadList(rec)}\n`); } catch { }
    }
    const gotUp = (rec.uploads || []).length > before;
    if (!gotUp && !/```/.test(r.text) && !/https?:\/\//.test(r.text) && !(rec.mediaLocal || []).length) throw new Error('Muse chưa gửi file/link');
    if (r.text) rec.product = (rec.product || '') + '\n\n---\n## File bàn giao (lấy lại)\n' + r.text + uploadList(rec);
    if (rec.stage === 'approved') await writeReport(d, { ...inbox, id }, staff, rec, rec.qcText || '');
    else { await writeDrafts(d, { ...inbox, id }, rec, `${d.folder}/QC-noi-bo`); setStep(rec, rec.stage === 'needs-hq' ? 'director' : rec.step || 'revise'); }
    log(`📦 Đã lưu file “${rec.title}” — ${(rec.assets || []).length} asset`);
  } catch (e) { rec.error = 'Lấy file: ' + (e.message || e); log('✖', rec.error); setStep(rec, rec.stage === 'approved' ? 'done' : rec.stage === 'needs-hq' ? 'director' : 'revise'); }
  finally { acc.busy = false; acc.doing = ''; running.delete(id); await saveState(); statusSoon(); }
}

/* ---------- Room chat: Director ↔ HQ ↔ phòng ban ---------- */
// app/MCP ghi 00-So-tong/CHAT/<ts>-<msgId>__<room>__DIRECTOR.md ; engine trả 00-So-tong/CHAT/<ts>-<msgId>__<room>__REPLY-<who>.md
// tổng hợp 00-So-tong/chat-log.json (app chỉ đọc 1 file)
const CHAT_RE = /^00-So-tong\/CHAT\/(\d+)-([a-z0-9]+)__([a-z0-9-]+)__(DIRECTOR|REPLY)(?:-([a-z0-9-]+))?\.md$/i;
let chatBusyRooms = new Set(), _chatLogSig = '';
function deptByMention(text) {
  const out = []; const t = text.normalize('NFC').toLowerCase();
  for (const d of APP.depts) { const keys = [d.name, d.short, d.id].filter(Boolean).map(x => x.normalize('NFC').toLowerCase()); if (keys.some(k => t.includes('@' + k) || t.includes('@' + slugify(k).toLowerCase()))) out.push(d); }
  if (/@(tất cả|tat ca|all|mọi phòng)/i.test(text)) return APP.depts.slice();
  return out;
}
function officeBrief() {
  return APP.depts.map(d => {
    const ts = Object.entries(state.tasks).filter(([, r]) => r.deptId === d.id);
    const open = ts.filter(([, r]) => !['approved'].includes(r.stage)).map(([id, r]) => `${r.title || id} (${r.step || r.stage})`).slice(0, 4);
    return `- ${d.name}${d.short ? ' [@' + d.short + ']' : ''}: ${d.staff.map(s => s.name + ' – ' + s.role).join('; ')}; QC ${d.qc.name}. Việc mở: ${open.join(', ') || 'không'}. Đã xong: ${ts.filter(([, r]) => r.stage === 'approved').length}`;
  }).join('\n');
}
function chatPrompt(room, who, msg, history) {
  const known = knownProjects();
  const giao = `Nếu Director muốn giao việc, thêm cuối câu trả lời mỗi việc 1 dòng đúng mẫu:
@GIAO <tên phòng> | <tiêu đề ngắn> | <brief đầy đủ, đủ để làm> | <tên dự án>${room !== 'hq' ? ' (tên phòng = ' + who.d.name + ')' : ''}
Tên dự án: việc thuộc dự án đang có thì dùng ĐÚNG tên đó; việc/ngữ cảnh mới thì đặt tên dự án mới ngắn gọn (2–6 chữ, theo khách hàng/sản phẩm/chiến dịch). Các việc cùng một yêu cầu dùng chung 1 dự án.
Dự án đang có: ${known.length ? known.slice(0, 30).join(' · ') : '(chưa có)'}
Chỉ thêm dòng @GIAO khi Director thật sự yêu cầu giao/làm việc.`;
  const head = who.kind === 'hq'
    ? `[A.I CORP — ${APP.office.name}] Bạn là AI HQ — Giám đốc điều hành của văn phòng, trợ lý trực tiếp của Director (anh). Bạn điều phối 8 phòng ban, nắm tiến độ, trả lời ngắn gọn, rõ ràng, bằng tiếng Việt. Không bịa số liệu.\nTình hình văn phòng:\n${officeBrief()}`
    : `[A.I CORP — ${APP.office.name}] Bạn là ${who.d.qc.name}, Trưởng phòng ${who.d.name}, thay mặt cả đội (${who.d.staff.map(s => s.name + ' – ' + s.role).join('; ')}) trả lời Director (anh). Ngắn gọn, chuyên môn, tiếng Việt.${who.d.note ? '\nNăng lực phòng: ' + who.d.note : ''}\nViệc của phòng: ${Object.values(state.tasks).filter(r => r.deptId === who.d.id).slice(-6).map(r => `${r.title} (${r.step || r.stage})`).join(', ') || 'chưa có'}`;
  return `${head}\n\nTrao đổi gần đây trong room “${room === 'hq' ? 'Director · HQ · các phòng' : who.d.name}”:\n${history || '(chưa có)'}\n\nDirector vừa nhắn:\n${msg}\n\n${giao}`;
}
async function createInboxTask(d, title, brief, opts = {}) {
  const id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
  const staff = (opts.staff && d.staff.find(s => s.name.toLowerCase() === String(opts.staff).toLowerCase() || s.id === opts.staff)) || d.staff[Object.values(state.tasks).filter(r => r.deptId === d.id).length % Math.max(1, d.staff.length)] || d.staff[0];
  const stamp = new Date().toISOString().slice(0, 10);
  const text = [`# Brief — ${title}`, `- Phòng: ${d.name}`, `- Ngày giao: ${new Date().toLocaleString('vi-VN')}`, `- Người làm: ${staff.name}`, `- Trưởng phòng QC: ${d.qc.name}`, `- Mã việc: ${id}`, `- Mã nhân viên: ${staff.id}`, opts.project ? `- Dự án: ${opts.project}` : '', `- Nguồn: ${opts.source || 'HQ'}`, '', '## Brief', brief, '', '## Quy trình', 'Làm bằng bộ skill của phòng → nộp QC → QC duyệt → AI HQ nghiệm thu → report vào OUTBOX-bao-cao.'].filter(x => x !== '').join('\n');
  const rel = `${d.folder}/INBOX-viec-moi/${stdName(d, { title, id }, 'BRIEF')}.md`;
  await STORE.write(rel, text);
  INBOX_INDEX.push({ id, title, dept: d.id, staffId: staff.id, staffName: staff.name, project: opts.project || '', source: opts.source || 'HQ', brief: brief.slice(0, 1500), mod: Date.now(), file: rel });
  return { id, staff: staff.name, dept: d.name, file: rel };
}
function knownProjects() { const set = new Map(); for (const r of [...Object.values(state.tasks || {}), ...INBOX_INDEX]) { const p = String(r.project || '').trim(); if (p && !set.has(p.toLowerCase())) set.set(p.toLowerCase(), p); } for (const p of ((APP && APP.projects) || [])) { const n = String(p.name || p || '').trim(); if (n && !set.has(n.toLowerCase())) set.set(n.toLowerCase(), n); } return [...set.values()]; }
function matchProject(p, known) { if (!p) return ''; const k = p.normalize('NFC').toLowerCase().replace(/^dự án\s*:?\s*/i, '').trim(); return known.find(x => x.normalize('NFC').toLowerCase() === k) || p.replace(/^dự án\s*:?\s*/i, '').trim().slice(0, 60); }
function findDept(q) { if (!q) return null; const k = String(q).normalize('NFC').toLowerCase().trim(); return APP.depts.find(d => d.id === q) || APP.depts.find(d => [d.name, d.short].filter(Boolean).some(x => x.normalize('NFC').toLowerCase() === k)) || APP.depts.find(d => [d.name, d.short].filter(Boolean).some(x => x.normalize('NFC').toLowerCase().includes(k) || k.includes(x.normalize('NFC').toLowerCase()))); }
async function readChat() {
  const msgs = [];
  for (const f of FILES.filter(f => CHAT_RE.test(f.path))) {
    const [, ts, mid, room, kind, who] = f.path.match(CHAT_RE);
    let text = ''; try { text = await cachedRead(f); } catch { continue; }
    const by = (text.match(/^- Người gửi:\s*(.+)$/m) || [])[1] || (kind === 'DIRECTOR' ? 'Director' : who || 'HQ');
    msgs.push({ ts: +ts, mid, room, kind, who: who || '', by, text: text.replace(/^#.*\n(- .*\n)*\n?/, '').trim() });
  }
  return msgs.sort((a, b) => a.ts - b.ts);
}
async function handleChat() {
  const msgs = await readChat();
  const replied = new Set(msgs.filter(m => m.kind === 'REPLY').map(m => m.mid));
  state.chatTried = state.chatTried || {};
  const pending = msgs.filter(m => m.kind === 'DIRECTOR' && !replied.has(m.mid) && !(state.chatTried[m.mid] > 2) && Date.now() - m.ts < 3 * 864e5);
  chatPendingCount = pending.length;
  // tổng hợp chat-log
  const rooms = {};
  for (const m of msgs) (rooms[m.room] = rooms[m.room] || []).push({ ts: m.ts, mid: m.mid, kind: m.kind, who: m.who, by: m.by, text: m.text.slice(0, 6000) });
  for (const k in rooms) rooms[k] = rooms[k].slice(-200);
  const live = Object.fromEntries([...chatBusyRooms].map(r => [r, true]));
  const sig = JSON.stringify([msgs.length, msgs.at(-1)?.ts, [...chatBusyRooms]]);
  if (sig !== _chatLogSig) { _chatLogSig = sig; await STORE.write('00-So-tong/chat-log.json', JSON.stringify({ version: 1, at: Date.now(), typing: live, rooms })); }
  for (const m of pending) {
    if (chatBusyRooms.has(m.room)) continue;
    const isHQ = m.room === 'hq';
    const d = isHQ ? null : APP.depts.find(x => x.id === m.room);
    if (!isHQ && !d) continue;
    const targets = isHQ ? (deptByMention(m.text).length ? deptByMention(m.text).map(dd => ({ kind: 'dept', d: dd })) : [{ kind: 'hq' }]) : [{ kind: 'dept', d }];
    const hqId = hqAccId(), free = [...accounts.values()].filter(a => a.loggedIn && !a.busy && !a.quota && a.id !== hqId && !(a.cool > Date.now()));
    const pick = (t) => t.kind === 'hq' ? (hqAccount(null) || free[0]) : (((t.d.accounts || []).map(id => accounts.get(id)).find(a => a && a.loggedIn && !a.busy && !a.quota && a.id !== hqId)) || free[0]);
    const acc = pick(targets[0]); if (!acc) continue;
    chatBusyRooms.add(m.room); acc.busy = true; acc.doing = `Trả lời chat ${isHQ ? 'HQ' : d.name}`; state.chatTried[m.mid] = (state.chatTried[m.mid] || 0) + 1; await saveState();
    (async () => {
      try {
        const hist = (rooms[m.room] || []).filter(x => x.mid !== m.mid || x.kind !== 'DIRECTOR').slice(-8).map(x => `${x.kind === 'DIRECTOR' ? 'Director' : x.by}: ${x.text.slice(0, 600)}`).join('\n');
        for (const t of targets.slice(0, 3)) {
          const who = t.kind === 'hq' ? { kind: 'hq' } : t;
          const name = t.kind === 'hq' ? 'AI HQ' : `${t.d.qc.name} · ${t.d.name}`;
          const tkey = (t.kind === 'hq' ? 'hq' : t.d.id) + '@' + m.room;
          state.chatThreads = state.chatThreads || {};
          log(`💬 ${name} trả lời room ${m.room}`);
          const r = await acc.chat(chatPrompt(m.room, who, m.text, hist), state.chatThreads[tkey] || '');
          state.chatThreads[tkey] = r.thread;
          let reply = r.text; const made = [], known = knownProjects(); let replyProject = '';
          for (const line of reply.split('\n')) {
            const g = line.match(/^\s*@GIAO\s+(.+)$/i); if (!g) continue;
            const parts = g[1].split(/\s*\|\s*/); if (parts.length < 3) continue;
            const dd = findDept(parts[0]) || (t.kind === 'dept' ? t.d : null); if (!dd) continue;
            const title = parts[1].trim(); let proj = parts.length >= 4 ? parts[parts.length - 1].trim() : '', brief = parts.slice(2, parts.length >= 4 ? -1 : undefined).join(' | ').trim();
            proj = matchProject(proj, known) || replyProject || title.slice(0, 60); replyProject = replyProject || proj;
            const isNew = !known.some(k => k.toLowerCase() === proj.toLowerCase()); if (isNew) known.push(proj);
            try { const c = await createInboxTask(dd, title, brief, { source: `Chat ${m.room === 'hq' ? 'HQ' : dd.name}`, project: proj }); made.push(`→ Đã giao “${title}” cho ${c.dept} (${c.staff}) · mã ${c.id} · 📁 ${proj}${isNew ? ' (dự án mới)' : ''}`); if (isNew) log(`📁 AI HQ tạo dự án mới “${proj}”`); } catch (e) { made.push('→ Không giao được: ' + e.message); }
          }
          reply = reply.split('\n').filter(l => !/^\s*@GIAO\s/i.test(l)).join('\n').trim() + (made.length ? '\n\n' + made.join('\n') : '');
          const wid = t.kind === 'hq' ? 'hq' : t.d.id;
          const tgm = (state.tgMids || {})[m.mid]; if (tgm) await tgSend(tgm.chat, `💬 ${name}:\n${reply}`, tgm.msg); else notify((state.waMids || {})[m.mid] ? 'test' : 'chat', `💬 ${name}: ${reply.slice(0, (state.waMids || {})[m.mid] ? 1500 : 600)}`);
          await STORE.write(`00-So-tong/CHAT/${Date.now()}-${m.mid}__${m.room}__REPLY-${wid}.md`, `# Trả lời\n- Người gửi: ${name}\n- Trả lời tin: ${m.mid}\n\n${reply}\n`);
        }
      } catch (e) { log('chat lỗi:', e.message); if (e.message === 'LOGIN') acc.loggedIn = false; }
      finally { chatBusyRooms.delete(m.room); acc.busy = false; acc.doing = ''; acc.activity = ''; await saveState(); statusSoon(); }
    })();
  }
}

/* ---------- Tự động báo WhatsApp cho Director (CallMeBot — gửi về chính số của anh) ---------- */
const waQ = []; let waBusy = false;
function waCfgE() { const w = (APP && APP.wa) || {}; return { auto: state.waOff ? false : !!w.auto, mode: w.mode || (w.apikey ? 'callmebot' : 'web'), reportHour: isFinite(w.reportHour) ? +w.reportHour : 18, phone: String(w.phone || '').replace(/[^\d+]/g, ''), apikey: String(w.apikey || '').trim(), events: { approved: true, director: true, chat: false, error: true, report: true, ...(w.events || {}) } }; }
function notify(kind, text) {
  try { tgNotify(kind, text); } catch { }
  const w = waCfgE(); if (!w.auto || !w.phone || (w.mode === 'callmebot' && !w.apikey) || (kind !== 'test' && !w.events[kind])) return;
  waQ.push(`*${APP.office.name}* · ${text}`.slice(0, 1500)); if (!waBusy) waPump();
}
async function waPump() {
  waBusy = true;
  while (waQ.length) {
    const w = waCfgE(), text = waQ.shift();
    if (w.mode === 'web') { // Bot WhatsApp Web chạy trong Chrome của Engine — gửi về chính số của anh
      try { await waWebSend(w.phone, text); state.wa = { ...(state.wa || {}), lastAt: Date.now(), ok: true, info: 'WhatsApp Web', sent: ((state.wa && state.wa.sent) || 0) + 1 }; log('📱 WhatsApp: đã gửi'); }
      catch (e) { state.wa = { ...(state.wa || {}), lastAt: Date.now(), ok: false, info: String(e.message || e).slice(0, 160) }; log('📱 WhatsApp lỗi:', e.message); if (WA.state !== 'ready') { waQ.unshift(text); break; } }
      await sleep(2500); continue;
    }
    try {
      const r = await fetch(`https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(w.phone)}&apikey=${encodeURIComponent(w.apikey)}&text=${encodeURIComponent(text)}`);
      const body = (await r.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      state.wa = { ...(state.wa || {}), lastAt: Date.now(), ok: r.ok && !/error|invalid|not/i.test(body.slice(0, 120)), info: body.slice(0, 160), sent: ((state.wa && state.wa.sent) || 0) + 1 };
      log(`📱 WhatsApp: ${state.wa.ok ? 'đã gửi' : 'lỗi'} — ${body.slice(0, 80)}`);
    } catch (e) { state.wa = { ...(state.wa || {}), lastAt: Date.now(), ok: false, info: String(e.message || e) }; }
    await sleep(6000); // CallMeBot giới hạn tốc độ
  }
  waBusy = false; saveState(); statusSoon();
}
/* ---------- Bot WhatsApp Web: Chrome riêng (hồ sơ ~/.aicorp-engine/profiles/whatsapp), cửa sổ để ngoài màn hình; mã QR hiện trong app để quét ---------- */
const WA = { proc: null, page: null, state: 'off', qr: '', qrAt: 0, err: '', me: '', loop: null };
const waDigitsE = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '84' + d.slice(1); return d; };
async function waStart() {
  if (WA.page || WA.starting) return; WA.starting = true;
  try {
    const chrome = findChrome(); if (!chrome) throw new Error('không thấy Chrome');
    const port = 9450 + Math.floor(Math.random() * 40), dir = path.join(HOME, 'profiles', 'whatsapp'); fs.mkdirSync(dir, { recursive: true });
    WA.proc = spawn(chrome, [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--window-position=-2400,-2400', '--window-size=1200,900', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'https://web.whatsapp.com/'], { stdio: 'ignore' });
    WA.proc.on('exit', () => { WA.page = null; WA.proc = null; if (WA.state !== 'off') WA.state = 'stopped'; });
    let t; for (let i = 0; i < 40 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page' && /whatsapp/.test(x.url)); } catch { } }
    if (!t) throw new Error('Chrome WhatsApp không mở được');
    WA.page = await CDP.connect(t.webSocketDebuggerUrl); await WA.page.send('Page.enable'); await WA.page.send('Runtime.enable');
    WA.state = 'loading'; WA.err = '';
    clearInterval(WA.loop); WA.loop = setInterval(() => waWatch().catch(() => { }), 4000);
  } catch (e) { WA.state = 'error'; WA.err = e.message; WA.errAt = Date.now(); try { WA.proc && WA.proc.kill(); } catch { } WA.proc = null; log('📱 Bot WhatsApp lỗi:', e.message); }
  finally { WA.starting = false; }
}
async function waWatch() { // theo dõi: chưa đăng nhập → chụp mã QR gửi lên app; đã đăng nhập → sẵn sàng
  if (!WA.page || WA.sending) return;
  const r = await WA.page.eval(`(() => { const ready = document.querySelector('#pane-side, [data-testid="chat-list"], div[aria-label="Chat list"], div[aria-label="Danh sách đoạn chat"]');
    const qr = document.querySelector('canvas[aria-label], div[data-ref] canvas, [data-testid="qrcode"] canvas'); let box = null;
    if (qr) { const b = qr.getBoundingClientRect(); box = { x: b.x, y: b.y, w: b.width, h: b.height }; }
    return { ready: !!ready, box }; })()`);
  if (r.ready && WA.state === 'ready') { waInbox().catch(() => { }); return; }
  if (r.ready) { if (WA.state !== 'ready') { WA.state = 'ready'; WA.qr = ''; WA.pairing = false; WA.pairCode = ''; log('📱 Bot WhatsApp đã kết nối — tự báo cáo về số của anh'); statusSoon(); if (WA.greet) { WA.greet = false; notify('test', '✅ Bot WhatsApp của A.I CORP đã kết nối. Từ giờ việc xong, việc cần anh quyết, lỗi và báo cáo cuối ngày sẽ gửi về đây.'); } if (waQ.length && !waBusy) waPump(); } return; }
  if (WA.pairing && Date.now() - (WA.pairAt || Date.now()) < 180000) return; WA.pairing = false;
  if (r.box && r.box.w > 50) {
    const shot = await WA.page.send('Page.captureScreenshot', { format: 'png', clip: { x: r.box.x - 12, y: r.box.y - 12, width: r.box.w + 24, height: r.box.h + 24, scale: 1 } });
    const qr = 'data:image/png;base64,' + shot.data; if (qr !== WA.qr) { WA.qr = qr; WA.qrAt = Date.now(); WA.state = 'qr'; writeStatus().catch(() => { }); }
  }
}
async function waPair(phone) { // đăng nhập bằng số điện thoại: WhatsApp Web cấp mã 8 ký tự, nhập trên điện thoại (Thiết bị đã liên kết › Liên kết bằng số điện thoại)
  const d = waDigitsE(phone); if (d.length < 9) throw new Error('số điện thoại chưa đúng');
  if (WA.page && WA.state !== 'ready') { WA.pairing = false; WA.state = 'loading'; WA.qr = ''; await WA.page.send('Page.navigate', { url: 'https://web.whatsapp.com/' }).catch(() => { }); await sleep(3000); } // mã cũ hết hạn → tải lại trang lấy mã mới
  if (!WA.page) await waStart(); for (let i = 0; i < 40 && !['qr', 'ready'].includes(WA.state); i++) await sleep(1000);
  if (WA.state === 'ready') return log('📱 Bot WhatsApp đã đăng nhập sẵn');
  WA.pairing = true; WA.pairCode = ''; WA.pairErr = '';
  try {
    const RX = '/log in with phone|link with phone|phone number instead|bằng số điện thoại|số điện thoại thay/i';
    let ok = false; for (let i = 0; i < 20 && !ok; i++) { ok = await WA.page.eval(`(() => { const rx = ${RX}; const els = [...document.querySelectorAll('[role="button"], button, span, div, a')].filter(e => rx.test(e.textContent || '') && (e.textContent || '').length < 60); const e = els.find(e => e.matches('[role="button"],button,a')) || els[els.length - 1]; if (!e) return false; (e.closest('[role="button"],button,a') || e).click(); return true; })()`).catch(() => false); if (!ok) await sleep(1000); }
    if (!ok) throw new Error('không thấy nút "Đăng nhập bằng số điện thoại" trên WhatsApp Web');
    let has = false; for (let i = 0; i < 20 && !has; i++) { await sleep(700); has = await WA.page.eval(`(() => { const i = document.querySelector('input[aria-label*="phone" i], input[aria-label*="điện thoại" i], input[type="text"], input[type="tel"]'); if (!i) return false; i.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`).catch(() => false); }
    if (!has) throw new Error('không thấy ô nhập số điện thoại');
    await WA.page.send('Input.insertText', { text: '+' + d }); await sleep(800);
    await WA.page.eval(`(() => { const rx = /^(next|tiếp|tiếp theo)$/i; const b = [...document.querySelectorAll('[role="button"], button')].find(e => rx.test((e.textContent || '').trim())); if (b) { b.click(); return true; } return false; })()`).catch(() => false);
    let code = ''; for (let i = 0; i < 30 && !code; i++) { await sleep(1000); code = await WA.page.eval(`(() => { const e = document.querySelector('[data-link-code]'); if (e) return e.getAttribute('data-link-code').replace(/,/g, ''); const m = (document.body.innerText || '').replace(/\\s*-\\s*/g, '').match(/\\b([A-Z0-9]{4})\\s?([A-Z0-9]{4})\\b/); return m ? m[1] + m[2] : ''; })()`).catch(() => ''); }
    if (!code) throw new Error('WhatsApp chưa cấp mã ghép nối');
    WA.pairCode = code.slice(0, 4) + '-' + code.slice(4, 8); WA.pairAt = Date.now(); WA.state = 'pair'; log('📱 Mã ghép nối WhatsApp:', WA.pairCode, '— nhập trên điện thoại trong 3 phút'); await writeStatus();
  } catch (e) { WA.pairErr = e.message; WA.pairing = false; log('📱 Ghép nối WhatsApp lỗi:', e.message); await writeStatus(); }
}
const waNorm = t => String(t || '').replace(/[\s*_~]+/g, '').slice(0, 40);
async function waInbox() { // Director nhắn vào khung "Nhắn tin cho chính mình" → chuyển thành chat với AI HQ (giao việc được)
  const w = waCfgE(); if (!WA.page || WA.state !== 'ready' || WA.sending || waBusy || !w.auto || w.mode !== 'web') return;
  const me = waDigitsE(w.phone); if (me.length < 9) return;
  if (WA.chatOpen !== me) { WA.chatOpen = me; WA.seen = null; await WA.page.send('Page.navigate', { url: `https://web.whatsapp.com/send?phone=${me}` }).catch(() => { }); await sleep(6000); return; }
  if (!WA.me) { const wid = await WA.page.eval(`(() => { try { return localStorage.getItem('last-wid-md') || localStorage.getItem('last-wid') || ''; } catch (e) { return ''; } })()`).catch(() => ''); WA.me = String(wid || '').replace(/[:@].*$/, '').replace(/\D/g, ''); if (WA.me) log('📱 Bot đang dùng số', WA.me === me ? 'của anh (tự nhắn cho chính mình)' : 'riêng ' + WA.me.slice(0, 4) + '…' + WA.me.slice(-3)); }
  const separate = WA.me && WA.me !== me; // bot có số riêng → chỉ đọc tin anh gửi đến (tin đến)
  const rows = await WA.page.eval(`(() => [...document.querySelectorAll('#main [data-id]')].filter(e => /^(true|false)_/.test(e.getAttribute('data-id'))).slice(-20).map(e => { const t = e.querySelector('span.selectable-text') || e.querySelector('.copyable-text'); return { id: e.getAttribute('data-id'), text: t ? t.innerText : '' }; }))()`).catch(() => null);
  if (!rows) return; if (!rows.length && !WA.seen) { WA.seen = new Set(); return; }
  if (!WA.seen) { WA.seen = new Set(rows.map(r => r.id)); return; } // lần đầu: bỏ qua tin cũ
  for (const r of rows) {
    if (WA.seen.has(r.id)) continue; WA.seen.add(r.id);
    const text = String(r.text || '').trim(); if (!text) continue;
    if (!separate && APP && APP.office && text.startsWith(String(APP.office.name || '\u0000') + ' ·')) continue; // định dạng tin bot
    if (separate && !r.id.startsWith('false_')) continue; // tin bot gửi đi
    const n = waNorm(text); if (!separate && (WA.sent || []).some(x => x && (x.startsWith(n) || n.startsWith(x)))) continue; // tin do bot gửi
    const mid = Math.random().toString(36).slice(2, 10); state.waMids = { ...(state.waMids || {}), [mid]: Date.now() }; await saveState();
    await STORE.write(`00-So-tong/CHAT/${Date.now()}-${mid}__hq__DIRECTOR.md`, `# Tin nhắn\n- Người gửi: Director (WhatsApp)\n\n${text}\n`);
    log('📱 WhatsApp → AI HQ:', text.slice(0, 80)); notify('test', '📥 AI HQ đã nhận, đang xử lý…'); if (IDLE) exitIdle('tin WhatsApp');
  }
  if (WA.seen.size > 400) WA.seen = new Set([...WA.seen].slice(-200));
}
async function waWebSend(phone, text) {
  if (!WA.page) await waStart(); for (let i = 0; i < 20 && WA.state !== 'ready'; i++) await sleep(1500);
  if (WA.state !== 'ready') throw new Error('Bot WhatsApp chưa đăng nhập — vào Setup › WhatsApp quét mã QR');
  const d = waDigitsE(phone); if (d.length < 9) throw new Error('số WhatsApp chưa đúng');
  WA.sending = true; WA.sent = (WA.sent || []).concat(waNorm(text)).slice(-60); WA.chatOpen = d;
  try {
    await WA.page.send('Page.navigate', { url: `https://web.whatsapp.com/send?phone=${d}&text=${encodeURIComponent(text)}` });
    let ok = false;
    for (let i = 0; i < 40 && !ok; i++) { await sleep(750); ok = await WA.page.eval(`(() => { const b = document.querySelector('footer [contenteditable="true"]'); return !!(b && b.textContent.trim().length); })()`).catch(() => false); }
    if (!ok) { const bad = await WA.page.eval(`document.body.innerText.slice(0, 400)`).catch(() => ''); throw new Error(/invalid|không hợp lệ/i.test(bad) ? 'số điện thoại không dùng WhatsApp' : 'không mở được khung chat'); }
    const sent = await WA.page.eval(`(() => { const b = document.querySelector('button[aria-label="Send"], button[aria-label="Gửi"], [data-icon="send"], [data-icon="wds-ic-send-filled"]'); if (!b) return false; (b.closest('button') || b).click(); return true; })()`);
    if (!sent) { await WA.page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); await WA.page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); }
    await sleep(2500);
  } finally { WA.sending = false; }
}
async function waStop(wipe) {
  clearInterval(WA.loop); try { WA.page && WA.page.close(); } catch { } try { WA.proc && WA.proc.kill(); } catch { }
  WA.page = null; WA.proc = null; WA.state = 'off'; WA.qr = ''; WA.me = ''; WA.chatOpen = ''; WA.seen = null;
  if (wipe) { await sleep(1500); try { fs.rmSync(path.join(HOME, 'profiles', 'whatsapp'), { recursive: true, force: true }); } catch { } log('📱 Đã ngắt bot WhatsApp và xoá phiên đăng nhập'); }
}
function waDailyReport() { // báo cáo cuối ngày về WhatsApp
  const w = waCfgE(); if ((!w.auto && !TG.owner) || !w.events.report) return; const now = new Date(), day = now.toDateString();
  if (now.getHours() < w.reportHour || state.waDaily === day) return; state.waDaily = day; saveState();
  const since = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(), T = Object.entries(state.tasks || {});
  const done = T.filter(([, r]) => r.stage === 'reported' && (r.stepAt || 0) >= since), wait = T.filter(([, r]) => r.stage === 'needs-hq'), err = T.filter(([, r]) => r.error && (r.stepAt || 0) >= since && !['reported', 'cancelled'].includes(r.stage));
  const line = ([id, r]) => `• ${r.title || id}`;
  notify('report', [`📊 Báo cáo ngày ${now.toLocaleDateString('vi-VN')}`, `✅ Xong: ${done.length}`, ...done.slice(0, 8).map(line), `⏳ Chờ anh quyết: ${wait.length}`, ...wait.slice(0, 6).map(line), err.length ? `⚠ Lỗi: ${err.length}` : '', `Đang chạy: ${running.size} việc`].filter(Boolean).join('\n'));
}
function handleWaTest() { const t = APP && APP.waTest; if (t && t > (state.waTestHandled || 0)) { state.waTestHandled = t; saveState(); notify('test', 'Tin thử từ AI Corp Engine — WhatsApp đã nối. Từ giờ việc xong, việc cần anh quyết sẽ báo vào đây.'); } }


/* ---------- Telegram bot (Bot API chính thức): AI CORP chat với Director + group. Token lưu ~/.aicorp-engine/telegram.json (chmod 600) ---------- */
const TG = { token: '', me: null, owner: 0, ownerName: '', group: 0, groupTitle: '', pair: '', off: 0, err: '', state: 'off', loop: false, loaded: false };
const TG_FILE = path.join(HOME, 'telegram.json');
function tgLoad() { const j = readJSON(TG_FILE, {}) || {}; Object.assign(TG, { token: j.token || '', owner: j.owner || 0, ownerName: j.ownerName || '', group: j.group || 0, groupTitle: j.groupTitle || '', pair: j.pair || '' }); TG.loaded = true; }
function tgSave() { try { fs.writeFileSync(TG_FILE, JSON.stringify({ token: TG.token, owner: TG.owner, ownerName: TG.ownerName, group: TG.group, groupTitle: TG.groupTitle, pair: TG.pair }, null, 2), { mode: 0o600 }); fs.chmodSync(TG_FILE, 0o600); } catch (e) { log('✈️ không lưu được cấu hình Telegram:', e.message); } }
async function tgApi(method, body, ms = 40000) {
  const r = await fetch(`https://api.telegram.org/bot${TG.token}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(ms) });
  const j = await r.json().catch(() => ({})); if (!j.ok) throw new Error(j.description || ('Telegram HTTP ' + r.status)); return j.result;
}
async function tgSend(chat, text, replyTo) {
  if (!TG.token || !chat) return; const t = String(text || '').trim() || '…';
  for (let i = 0; i < t.length; i += 3900) { try { await tgApi('sendMessage', { chat_id: chat, text: t.slice(i, i + 3900), disable_web_page_preview: true, ...(replyTo && i === 0 ? { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } } : {}) }, 20000); } catch (e) { TG.err = e.message; log('✈️ Telegram gửi lỗi:', e.message); break; } }
}
function tgNotify(kind, text) { // báo cáo: vào group nếu đã thêm bot, không thì nhắn riêng anh
  if (!TG.loop || !TG.owner) return; const ev = waCfgE().events; if (kind !== 'test' && !ev[kind]) return;
  tgSend(TG.group || TG.owner, `${(APP && APP.office && APP.office.name) || 'A.I CORP'} · ${text}`).catch(() => { });
}
async function tgSendFile(chat, file, caption, replyTo) { // gửi thẳng video/ảnh vào Telegram để xem ngay (Bot API giới hạn 50MB)
  const st = fs.statSync(file), ext = path.extname(file).slice(1).toLowerCase();
  const kind = /^(mp4|mov|m4v|webm)$/.test(ext) ? 'video' : /^(jpe?g|png|webp)$/.test(ext) && st.size < 10e6 ? 'photo' : /^(mp3|m4a|wav)$/.test(ext) ? 'audio' : 'document';
  if (st.size > 49e6) return tgSend(chat, `${caption}\n(file ${(st.size / 1e6).toFixed(0)}MB quá 50MB — xem trong thư mục việc trên Drive)`, replyTo);
  const fd = new FormData(); fd.append('chat_id', String(chat)); fd.append('caption', String(caption || '').slice(0, 1000)); if (kind === 'video') fd.append('supports_streaming', 'true');
  if (replyTo) fd.append('reply_parameters', JSON.stringify({ message_id: replyTo, allow_sending_without_reply: true }));
  fd.append(kind, new Blob([await fsp.readFile(file)]), path.basename(file));
  const method = { video: 'sendVideo', photo: 'sendPhoto', audio: 'sendAudio', document: 'sendDocument' }[kind];
  const r = await fetch(`https://api.telegram.org/bot${TG.token}/${method}`, { method: 'POST', body: fd, signal: AbortSignal.timeout(180000) }); const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(j.description || 'HTTP ' + r.status);
}
async function tgSendDeliverables(d, task, rec, label = '✅ Xong', force) {
  if (!TG.loop || !TG.owner) return; const ev = waCfgE().events; if (!force && !ev.approved) return;
  const L = (rec.mediaLocal || []).filter(m => m.file && fs.existsSync(m.file) && /^(video|image)$/.test(m.kind));
  const vids = L.filter(m => m.kind === 'video'), imgs = L.filter(m => m.kind === 'image');
  const pick = (vids.length ? vids.slice(-2) : imgs.slice(0, 4)); if (!pick.length) return;
  const tgm = Object.values(state.tgMids || {}).find(v => v.task === task.id);
  const chat = TG.group || TG.owner;
  for (const [i, m] of pick.entries()) await tgSendFile(chat, m.file, i ? '' : `${label} · ${d.name}: ${task.title}`, tgm && tgm.chat === chat ? tgm.msg : 0);
  log(`✈️ Đã gửi ${pick.length} file thành phẩm “${task.title}” vào Telegram`);
}
async function tgAskDecision(d, task, rec) { // gửi video + nút Duyệt / Sửa / Bỏ cho Director
  if (!TG.loop || !TG.owner) return; const chat = TG.group || TG.owner;
  try { await tgSendDeliverables(d, task, rec, '⏳ Chờ anh duyệt', true); } catch (e) { log('✈️ gửi file lỗi:', e.message); }
  const qc = (section(rec.qcText || '', 'LÝ DO') || '').split('\n').filter(Boolean).slice(0, 2).join(' · ').slice(0, 240);
  const m = await tgApi('sendMessage', { chat_id: chat, text: `⏳ ${d.name}: “${task.title}”\n${rec.qcPassed ? '✔ QC đã duyệt' : '⚠ QC chưa đạt'}${qc ? ' — ' + qc : ''}\nMã: ${task.id}\n\nAnh chọn bên dưới, hoặc trả lời tin này: "duyệt" / "sửa: …"`,
    reply_markup: { inline_keyboard: [[{ text: '✅ Duyệt', callback_data: 'a:' + task.id }, { text: '✏️ Sửa', callback_data: 'r:' + task.id }, { text: '✖ Bỏ', callback_data: 'c:' + task.id }]] } }, 20000);
  state.tgTaskMsgs = Object.fromEntries(Object.entries(state.tgTaskMsgs || {}).slice(-200)); state.tgTaskMsgs[m.message_id] = task.id; await saveState();
}
async function tgDecide(id, kind, note, chat, msgId) {
  const rec = state.tasks[id]; if (!rec) return tgSend(chat, `Không tìm thấy việc ${id}.`, msgId);
  if (kind === 'APPROVE' && rec.stage === 'approved') return tgSend(chat, `“${rec.title || id}” đã duyệt rồi.`, msgId);
  await STORE.write(`00-So-tong/DECISIONS/${id}__${kind}-${Date.now()}.md`, `# Quyết định Director (Telegram)\n\n${note || (kind === 'APPROVE' ? 'Director duyệt qua Telegram.' : kind === 'CANCEL' ? 'Director bỏ việc qua Telegram.' : '')}\n`);
  await tgSend(chat, kind === 'APPROVE' ? `✅ Đã duyệt “${rec.title || id}” — đang ghi báo cáo.` : kind === 'CANCEL' ? `✖ Đã bỏ việc “${rec.title || id}”.` : `✏️ Đã chuyển yêu cầu sửa cho phòng — “${rec.title || id}”. Bản mới sẽ gửi lại đây.`, msgId);
  log(`✈️ Director ${kind === 'APPROVE' ? 'duyệt' : kind === 'CANCEL' ? 'bỏ' : 'trả sửa'} “${rec.title || id}” qua Telegram`); if (IDLE) exitIdle('quyết định Telegram'); statusSoon();
}
function tgStatusText() {
  const T = Object.values(state.tasks || {}), since = new Date(new Date().toDateString()).getTime();
  const run = T.filter(r => running.has(r.id) || ['working', 'qc', 'revise', 'render'].includes(r.stage)), wait = T.filter(r => r.stage === 'needs-hq'), done = T.filter(r => r.stage === 'reported' && (r.stepAt || 0) >= since);
  const acc = [...accounts.values()], on = acc.filter(a => a.loggedIn).length;
  return [`📊 ${APP.office.name} — ${new Date().toLocaleString('vi-VN')}`, `⚙️ Đang chạy: ${running.size} việc${IDLE ? ' (Engine đang nghỉ)' : ''}`, ...run.slice(0, 8).map(r => `• ${r.title || r.id} — ${r.step || r.stage}`), `⏳ Chờ anh quyết: ${wait.length}`, ...wait.slice(0, 6).map(r => `• ${r.title || r.id}`), `✅ Xong hôm nay: ${done.length}`, `👤 Tài khoản Muse: ${on}/${acc.length} đang đăng nhập`].join('\n');
}
const TG_HELP = `Cách dùng AI CORP trên Telegram:
• Nhắn bình thường để giao việc / hỏi tiến độ — AI HQ trả lời và tự tạo việc, dự án.
• Nhắc tên phòng bằng @ (vd @TVC) để hỏi thẳng phòng đó.
• /status — tình hình văn phòng.
• /drive — đổi tài khoản Google Drive cho Engine (Mac mở trình duyệt để chọn tài khoản).
• Việc chờ duyệt: bấm ✅ Duyệt / ✏️ Sửa / ✖ Bỏ, hoặc trả lời tin "duyệt" / "sửa: …".
• /duyetcuoi bat | tat — bật/tắt chế độ anh duyệt cuối.
• Trong group: nhắc @tên_bot hoặc trả lời tin của bot. Chỉ anh giao việc được.`;
async function tgHandle(u) {
  if (u.callback_query) {
    const q = u.callback_query, chat = q.message && q.message.chat.id, mid = q.message && q.message.message_id; tgApi('answerCallbackQuery', { callback_query_id: q.id }, 10000).catch(() => { });
    if (!q.from || q.from.id !== TG.owner) return; const [k, id] = String(q.data || '').split(':'); if (!id) return;
    tgApi('editMessageReplyMarkup', { chat_id: chat, message_id: mid, reply_markup: { inline_keyboard: [] } }, 10000).catch(() => { });
    if (k === 'a') return tgDecide(id, 'APPROVE', '', chat, mid);
    if (k === 'c') return tgDecide(id, 'CANCEL', '', chat, mid);
    if (k === 'r') { TG.await = { id, chat, until: Date.now() + 15 * 60000 }; const rec = state.tasks[id] || {}; return tgApi('sendMessage', { chat_id: chat, text: `✏️ Anh nhắn cần sửa gì cho “${rec.title || id}”?`, reply_markup: { force_reply: true, selective: true } }, 20000); }
    return;
  }
  if (u.my_chat_member) {
    const x = u.my_chat_member, c = x.chat, st = x.new_chat_member && x.new_chat_member.status; if (c.type === 'private') return;
    if (['member', 'administrator'].includes(st) && x.from && x.from.id === TG.owner) { TG.group = c.id; TG.groupTitle = c.title || ''; tgSave(); log('✈️ Telegram: đã vào group', TG.groupTitle); statusSoon(); await tgSend(c.id, `👋 AI CORP (${APP.office.name}) đã vào nhóm. Báo cáo sẽ gửi vào đây. Anh nhắc @${TG.me.username} hoặc trả lời tin của em để giao việc.`); }
    else if (['left', 'kicked'].includes(st) && c.id === TG.group) { TG.group = 0; TG.groupTitle = ''; tgSave(); log('✈️ Telegram: bot đã rời group'); statusSoon(); }
    return;
  }
  const m = u.message; if (!m || !m.chat) return; const from = m.from || {}, chat = m.chat, priv = chat.type === 'private';
  let text = String(m.text || m.caption || '').trim(); if (!text) return;
  const sm = text.match(/^\/start(?:@\w+)?\s*(\S*)/i);
  if (priv && sm) {
    if (!TG.owner && sm[1] && TG.pair && sm[1] === TG.pair) { TG.owner = from.id; TG.ownerName = [from.first_name, from.last_name].filter(Boolean).join(' ') || from.username || 'Director'; TG.pair = ''; tgSave(); log('✈️ Telegram đã nối với Director', TG.ownerName); statusSoon(); return tgSend(chat.id, `✅ Chào anh ${TG.ownerName}! Em là AI HQ của ${APP.office.name}.\n\n${TG_HELP}\n\nMuốn báo cáo vào nhóm: thêm em vào group là xong.`); }
    if (from.id === TG.owner) return tgSend(chat.id, 'Em đây anh. ' + TG_HELP);
    return tgSend(chat.id, 'Đây là bot riêng của A.I CORP — tài khoản này chưa được cấp quyền.');
  }
  if (!TG.owner || from.id !== TG.owner) return; // chỉ Director giao việc
  if (!priv) {
    const un = (TG.me && TG.me.username) || '', ment = un && text.toLowerCase().includes('@' + un.toLowerCase()), rep = m.reply_to_message && m.reply_to_message.from && TG.me && m.reply_to_message.from.id === TG.me.id;
    if (!ment && !rep && !text.startsWith('/')) return;
    if (chat.id !== TG.group) { TG.group = chat.id; TG.groupTitle = chat.title || ''; tgSave(); statusSoon(); }
    if (un) text = text.replace(new RegExp('@' + un, 'ig'), '').trim(); if (!text) return;
  }
  { // quyết định duyệt / sửa: trả lời tin của bot, hoặc ngay sau khi bấm "Sửa"
    const repId = m.reply_to_message && (state.tgTaskMsgs || {})[m.reply_to_message.message_id];
    const aw = TG.await && TG.await.chat === chat.id && Date.now() < TG.await.until ? TG.await.id : '';
    const tid = repId || (aw && !text.startsWith('/') ? aw : '');
    if (tid) { TG.await = null;
      if (/^(duyệt|duyet|ok|đạt|approve)\b/i.test(text)) return tgDecide(tid, 'APPROVE', '', chat.id, m.message_id);
      if (/^(bỏ|huỷ|hủy|cancel)\b/i.test(text)) return tgDecide(tid, 'CANCEL', text, chat.id, m.message_id);
      return tgDecide(tid, 'RETURN', text.replace(/^(sửa|sua|làm lại)\s*:?\s*/i, '') || text, chat.id, m.message_id); }
    const dm = text.match(/^(duyệt|sửa|bỏ)\s+([a-z0-9]{6,})\s*:?\s*([\s\S]*)$/i);
    if (dm) return tgDecide(dm[2], /^duyệt/i.test(dm[1]) ? 'APPROVE' : /^bỏ/i.test(dm[1]) ? 'CANCEL' : 'RETURN', dm[3], chat.id, m.message_id);
  }
  if (/^\/(duyetcuoi|duyệt cuối)/i.test(text)) { const on = !/tắt|tat|off/i.test(text); state.directorFinal = on; await saveState(); statusSoon(); return tgSend(chat.id, on ? '✔ Bật: mọi việc qua QC sẽ gửi anh duyệt cuối tại đây (AI HQ không tự duyệt).' : '✔ Tắt: AI HQ duyệt như cũ.', m.message_id); }
  if (/^\/drive\b/i.test(text)) { // nối lại Google Drive cho Engine bằng tài khoản khác: mở trình duyệt trên Mac để chọn tài khoản
    const SCd = storageCfg(); const bin0 = STORE && STORE.kind === 'rclone' ? STORE.bin : findRclone(); if (!bin0) return tgSend(chat.id, 'Engine chưa có rclone — không đổi tài khoản từ đây được.', m.message_id);
    if (TG.reauth) return tgSend(chat.id, 'Đang chờ anh đăng nhập trên Mac…', m.message_id);
    const name = SCd.mode === 'local' ? (SCd.clouds[/onedrive/i.test(text) ? 'onedrive' : 'gdrive'] || {}).remote : STORE.remote.split(':')[0]; TG.reauth = true;
    await tgSend(chat.id, `🔐 Mac đang mở trình duyệt đăng nhập Google. Anh (hoặc ai đang ở máy) chọn tài khoản Google muốn dùng và bấm Cho phép. Xong em báo lại.`, m.message_id);
    log('🔐 Nối lại Google Drive cho Engine — mở trình duyệt trên Mac');
    const p = spawn(bin0, ['config', 'reconnect', name + ':', '--auto-confirm'], { stdio: 'ignore' });
    const to = setTimeout(() => { try { p.kill(); } catch { } }, 10 * 60000);
    p.on('exit', async code => { clearTimeout(to); TG.reauth = false;
      if (code === 0) { try { fs.rmSync(path.join(HOME, 'cache'), { recursive: true, force: true }); } catch { } log('🔐 Đã nối lại Google Drive cho Engine'); await tgSend(chat.id, '✅ Engine đã nối Google Drive bằng tài khoản vừa chọn. Nhớ bấm Kết nối Drive trong app bằng CÙNG tài khoản đó.'); }
      else { log('🔐 Nối lại Google Drive thất bại (mã ' + code + ')'); await tgSend(chat.id, '⚠ Chưa nối lại được Google Drive (hết giờ hoặc bị huỷ). Gõ /drive để thử lại.'); } });
    return;
  }
  if (/^\/status/i.test(text)) return tgSend(chat.id, tgStatusText(), m.message_id);
  if (/^\/(help|start)/i.test(text)) return tgSend(chat.id, TG_HELP, m.message_id);
  const mid = Math.random().toString(36).slice(2, 10), now = Date.now();
  const mids = Object.fromEntries(Object.entries(state.tgMids || {}).filter(([, v]) => now - (v.at || 0) < 3 * 864e5)); mids[mid] = { chat: chat.id, msg: m.message_id, at: now }; state.tgMids = mids; await saveState();
  await STORE.write(`00-So-tong/CHAT/${now}-${mid}__hq__DIRECTOR.md`, `# Tin nhắn\n- Người gửi: Director (Telegram${priv ? '' : ' · ' + (chat.title || 'group')})\n\n${text}\n`);
  log('✈️ Telegram → AI HQ:', text.slice(0, 80)); tgApi('sendChatAction', { chat_id: chat.id, action: 'typing' }, 10000).catch(() => { });
  await tgSend(chat.id, '📥 Đã nhận, AI HQ đang xử lý…', m.message_id); if (IDLE) exitIdle('tin Telegram'); statusSoon();
}
async function tgStart() {
  if (TG.loop || !TG.token) return; TG.loop = true;
  try {
    TG.me = await tgApi('getMe', {}, 15000); TG.state = 'on'; TG.err = '';
    if (!TG.owner && !TG.pair) { TG.pair = String(Math.floor(100000 + Math.random() * 900000)); tgSave(); }
    log(`✈️ Telegram bot @${TG.me.username} đang chạy` + (TG.owner ? ` · Director: ${TG.ownerName}${TG.groupTitle ? ' · group: ' + TG.groupTitle : ''}` : ` — chờ nối: https://t.me/${TG.me.username}?start=${TG.pair}`));
    tgApi('setMyCommands', { commands: [{ command: 'status', description: 'Tình hình văn phòng' }, { command: 'duyetcuoi', description: 'Bật/tắt anh duyệt cuối' }, { command: 'drive', description: 'Đổi tài khoản Google Drive cho Engine' }, { command: 'help', description: 'Cách dùng' }] }, 15000).catch(() => { }); statusSoon();
  } catch (e) { TG.state = 'error'; TG.err = e.message; TG.errAt = Date.now(); TG.loop = false; log('✈️ Telegram lỗi:', e.message); statusSoon(); return; }
  (async () => {
    while (TG.loop && TG.token) {
      try { const ups = await tgApi('getUpdates', { offset: TG.off, timeout: 25, allowed_updates: ['message', 'my_chat_member', 'callback_query'] }); for (const u of ups) { TG.off = u.update_id + 1; await tgHandle(u).catch(e => log('✈️ Telegram xử lý lỗi:', e.message)); } TG.err = ''; }
      catch (e) { TG.err = e.message; if (/Unauthorized|Not Found/i.test(e.message)) { TG.state = 'error'; TG.errAt = Date.now(); TG.loop = false; log('✈️ Token Telegram không hợp lệ'); statusSoon(); break; } if (/Conflict/i.test(e.message)) await sleep(15000); else await sleep(5000); }
    }
  })();
}
function tgStop(wipe) { TG.loop = false; TG.state = 'off'; TG.me = null; if (wipe) { Object.assign(TG, { token: '', owner: 0, ownerName: '', group: 0, groupTitle: '', pair: '' }); try { fs.rmSync(TG_FILE, { force: true }); } catch { } log('✈️ Đã ngắt Telegram và xoá token trên máy'); } statusSoon(); }
async function tgImports() { // app gửi token qua 00-So-tong/POOL-IMPORT/telegram-<ts>.json → lưu máy, xoá khỏi Drive
  const list = (FILES || []).filter(f => /^00-So-tong\/POOL-IMPORT\/telegram-\d+\.json$/.test(f.path)); if (!list.length) return;
  for (const f of list) {
    try { const j = JSON.parse(await STORE.read(f)); const tok = String(j.token || '').trim();
      if (/^\d{6,12}:[\w-]{30,}$/.test(tok)) { if (tok !== TG.token) { tgStop(false); Object.assign(TG, { token: tok, owner: 0, ownerName: '', group: 0, groupTitle: '', pair: '' }); tgSave(); TG.state = 'off'; log('✈️ Đã nhận token Telegram mới'); } }
      else log('✈️ Token Telegram sai định dạng — bỏ qua');
    } catch (e) { log('✈️ đọc token Telegram lỗi:', e.message); }
    try { await STORE.remove(f); } catch { }
  }
}
function tgTick() { if (!TG.loaded) tgLoad(); if (TG.token && !TG.loop && (TG.state !== 'error' || Date.now() - (TG.errAt || 0) > 5 * 60000)) tgStart(); }
/* ---------- Nhạc YouTube: mở bằng trình duyệt mặc định của Mac (đúng tài khoản YouTube đang đăng nhập) ---------- */
async function handleMusic() {
  const f = FILES.find(f => f.path === '00-So-tong/music-request.json'); if (!f || f.mod === state.musicHandled) return;
  state.musicHandled = f.mod; await saveState();
  let j = {}; try { j = JSON.parse(await cachedRead(f)); } catch { return; }
  if (!j.url || !/^https:\/\/([\w-]+\.)?(youtube\.com|youtu\.be)\//.test(j.url)) return; // chỉ YouTube
  const key = String(j.key || '').replace(/[^\w-]/g, '');
  const closeTabs = async (k) => {
    if (process.platform !== 'darwin' || !k) return;
    for (const app of ['Google Chrome', 'Safari', 'Microsoft Edge', 'Brave Browser', 'Arc']) {
      const scr = `if application "${app}" is running then\ntell application "${app}"\nrepeat with w in windows\nclose (every tab of w whose URL contains "${k}")\nend repeat\nend tell\nend if`;
      try { await run('osascript', ['-e', scr]); } catch (e) { }
    }
  };
  if (j.action === 'stop') { await closeTabs(key || (state.music && state.music.key)); state.music = null; log('⏹ Dừng nhạc YouTube'); }
  else {
    if (state.music && state.music.key && state.music.key !== key) await closeTabs(state.music.key);
    try { await run(process.platform === 'darwin' ? 'open' : 'xdg-open', [j.url]); state.music = { playing: j.url, key, at: Date.now() }; log('🎵 Phát YouTube:', j.url); }
    catch (e) { state.music = { error: String(e.message || e), at: Date.now() }; }
  }
  await saveState(); statusSoon();
}

/* ---------- Cài MCP vào Claude / Antigravity / ChatGPT (Codex) ---------- */
const MCP_NAME = 'aicorp';
function mcpEntry() { return { command: process.execPath, args: [ENGINE_PATH, 'mcp'] }; }
async function backup(file) { try { if (fs.existsSync(file) && !fs.existsSync(file + '.bak-aicorp')) await fsp.copyFile(file, file + '.bak-aicorp'); } catch { } }
async function mergeJsonServers(file, key = 'mcpServers', entry = mcpEntry()) {
  let j = {}; if (fs.existsSync(file)) { const raw = fs.readFileSync(file, 'utf8').trim(); if (raw) j = JSON.parse(raw); }
  await backup(file); j[key] = { ...(j[key] || {}), [MCP_NAME]: entry };
  await writeAtomic(file, JSON.stringify(j, null, 2)); return file;
}
function tomlStr(v) { return JSON.stringify(v); }
async function mergeCodexToml(file) {
  let t = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  await backup(file);
  const lines = t.split('\n'), out = []; let skip = false;
  for (const l of lines) { const h = l.match(/^\s*\[([^\]]+)\]\s*$/); if (h) skip = h[1] === `mcp_servers.${MCP_NAME}` || h[1].startsWith(`mcp_servers.${MCP_NAME}.`); if (!skip) out.push(l); }
  const e = mcpEntry();
  const block = `\n[mcp_servers.${MCP_NAME}]\ncommand = ${tomlStr(e.command)}\nargs = [${e.args.map(tomlStr).join(', ')}]\nstartup_timeout_sec = 30\ntool_timeout_sec = 300\n`;
  await writeAtomic(file, out.join('\n').replace(/\n+$/, '') + '\n' + block); return file;
}
const H = (...p) => path.join(os.homedir(), ...p);
const MCP_TARGETS = {
  'claude-desktop': { name: 'Claude Desktop', detect: () => fs.existsSync('/Applications/Claude.app') || fs.existsSync(H('Library/Application Support/Claude')), install: () => mergeJsonServers(process.platform === 'darwin' ? H('Library/Application Support/Claude/claude_desktop_config.json') : process.platform === 'win32' ? path.join(process.env.APPDATA || H('AppData/Roaming'), 'Claude/claude_desktop_config.json') : H('.config/Claude/claude_desktop_config.json')), after: 'Thoát hẳn Claude (⌘Q) rồi mở lại' },
  'claude-code': { name: 'Claude Code', detect: () => fs.existsSync(H('.claude.json')) || fs.existsSync(H('.claude')), install: async () => {
    const bins = [H('.local/bin/claude'), H('.claude/local/claude'), '/opt/homebrew/bin/claude', '/usr/local/bin/claude'].filter(f => fs.existsSync(f));
    if (bins[0]) { try { await run(bins[0], ['mcp', 'remove', '-s', 'user', MCP_NAME]).catch(() => { }); await run(bins[0], ['mcp', 'add', '-s', 'user', MCP_NAME, '--', process.execPath, ENGINE_PATH, 'mcp']); return bins[0] + ' mcp add -s user'; } catch (e) { } }
    return mergeJsonServers(H('.claude.json'), 'mcpServers', { type: 'stdio', ...mcpEntry() });
  }, after: 'Mở phiên Claude Code mới, gõ /mcp để kiểm tra' },
  'antigravity': { name: 'Antigravity', detect: () => fs.existsSync('/Applications/Antigravity.app') || fs.existsSync(H('.gemini')), install: async () => {
    const files = [H('.gemini/config/mcp_config.json')]; if (fs.existsSync(H('.gemini/antigravity'))) files.push(H('.gemini/antigravity/mcp_config.json'));
    for (const f of files) await mergeJsonServers(f); return files.join(' + ');
  }, after: 'Antigravity › Customizations › MCP Servers › Refresh' },
  'codex': { name: 'ChatGPT / Codex', detect: () => fs.existsSync('/Applications/ChatGPT.app') || fs.existsSync('/Applications/Codex.app') || fs.existsSync(H('.codex')), install: () => mergeCodexToml(H('.codex/config.toml')), after: 'ChatGPT desktop › Settings › MCP servers › Restart (dùng chung cấu hình Codex)' },
};
async function installMcp(targets) {
  const list = (!targets || targets === 'all' || targets.includes?.('all')) ? Object.keys(MCP_TARGETS) : [].concat(targets);
  state.mcp = state.mcp || {};
  for (const k of list) {
    const t = MCP_TARGETS[k]; if (!t) continue;
    try { const where = await t.install(); state.mcp[k] = { ok: true, at: Date.now(), where, detected: t.detect(), after: t.after }; log(`🔌 Đã cài MCP vào ${t.name}: ${where}`); }
    catch (e) { state.mcp[k] = { ok: false, at: Date.now(), error: String(e.message || e), detected: t.detect() }; log(`✖ Cài MCP ${t.name}:`, e.message); }
  }
  await saveState(); return state.mcp;
}
async function handleMcpRequest() {
  const f = FILES.find(f => f.path === '00-So-tong/mcp-install-request.json'); if (!f || f.mod === state.mcpReqHandled) return;
  state.mcpReqHandled = f.mod; let j = {}; try { j = JSON.parse((await cachedRead(f)).replace(/\\([\[\]_*`#~>|{}()!+.-])/g, '$1')); } catch { }
  await installMcp(j.targets || 'all');
}
function mcpDetect() { return Object.fromEntries(Object.entries(MCP_TARGETS).map(([k, t]) => [k, t.detect()])); }

/* ---------- Máy chủ MCP (stdio) — cho Claude / Antigravity / ChatGPT điều phối ---------- */
async function mcpServer() {
  let client = 'AI ngoài';
  const ensure = async () => { STORE = STORE || await openStore(); if (!STORE) throw new Error('Engine chưa nối Google Drive (chạy setup.command).'); FILES = await STORE.list(); APP = await loadAppConfig(FILES); if (!APP) throw new Error('Chưa có cấu hình app trên Drive.'); return APP; };
  const readJ = async (rel) => { const f = FILES.find(f => f.path === rel); if (!f) return null; try { return JSON.parse((await STORE.read(f)).replace(/\\([\[\]_*`#~>|{}()!+.-])/g, '$1')); } catch { return null; } };
  const S = { type: 'string' };
  const TOOLS = [
    { name: 'aicorp_status', description: 'Tổng quan văn phòng A.I CORP: engine có chạy không, tài khoản Muse, các việc đang làm và bước hiện tại (nhân viên làm / QC / AI HQ / xong).', inputSchema: { type: 'object', properties: {} } },
    { name: 'aicorp_list_departments', description: 'Danh sách 8 phòng ban, nhân sự (4 nhân viên + Trưởng phòng QC), skill và số việc.', inputSchema: { type: 'object', properties: {} } },
    { name: 'aicorp_assign_task', description: 'Giao việc cho 1 phòng. Engine sẽ cho nhân viên làm trên Muse → QC → AI HQ duyệt → report vào OUTBOX.', inputSchema: { type: 'object', properties: { department: { ...S, description: 'Tên hoặc mã phòng' }, title: S, brief: { ...S, description: 'Brief đầy đủ' }, staff: { ...S, description: 'Tên nhân viên (tuỳ chọn)' }, project: { ...S, description: 'Tên dự án để theo dõi (tuỳ chọn)' } }, required: ['department', 'title', 'brief'] } },
    { name: 'aicorp_task_status', description: 'Trạng thái 1 việc (hoặc mọi việc gần đây nếu bỏ trống).', inputSchema: { type: 'object', properties: { id: S } } },
    { name: 'aicorp_list_reports', description: 'Liệt kê report đã duyệt trong OUTBOX (theo phòng nếu có).', inputSchema: { type: 'object', properties: { department: S, limit: { type: 'number' } } } },
    { name: 'aicorp_read_report', description: 'Đọc nội dung report theo mã việc hoặc đường dẫn file.', inputSchema: { type: 'object', properties: { id: S, path: S }, } },
    { name: 'aicorp_chat', description: 'Nhắn vào room chat: "hq" (Director·HQ·mọi phòng, @tên phòng để gọi phòng) hoặc tên/mã phòng. Chờ trả lời tối đa wait_seconds.', inputSchema: { type: 'object', properties: { room: S, message: S, wait_seconds: { type: 'number' } }, required: ['room', 'message'] } },
    { name: 'aicorp_chat_history', description: 'Đọc lịch sử 1 room chat.', inputSchema: { type: 'object', properties: { room: S, limit: { type: 'number' } }, required: ['room'] } },
    { name: 'aicorp_decide', description: 'Director quyết định việc đang chờ: approve (chốt duyệt) hoặc return (trả về làm lại kèm ghi chú).', inputSchema: { type: 'object', properties: { id: S, decision: { type: 'string', enum: ['approve', 'return'] }, note: S }, required: ['id', 'decision'] } },
  ];
  const STEP = { working: 'Nhân viên đang làm', revising: 'Nhân viên đang sửa', render: 'Render HTML → MP4', qc: 'QC đang duyệt', hq: 'AI HQ duyệt cuối', revise: 'Chờ sửa', director: 'Chờ Director', done: 'Đã xong' };
  const roomOf = (r) => { const k = String(r || 'hq').toLowerCase(); if (['hq', 'director', 'all', 'chung'].includes(k)) return 'hq'; const d = findDept(r); if (!d) throw new Error('Không thấy room/phòng: ' + r); return d.id; };
  const call = async (name, a = {}) => {
    await ensure(); const st = (await readJ('00-So-tong/engine-status.json')) || {};
    const alive = st.heartbeat && Date.now() - st.heartbeat < 5 * 60000;
    if (name === 'aicorp_status') {
      const tasks = Object.entries(st.tasks || {}).sort((x, y) => (y[1].at || 0) - (x[1].at || 0)).slice(0, 25).map(([id, t]) => `- ${id} · ${t.title || ''} · ${(APP.depts.find(d => d.id === t.dept) || {}).name || ''} · ${STEP[t.step] || t.stage}${t.error ? ' · lỗi: ' + t.error : ''}`);
      return `Văn phòng: ${APP.office.name}\nEngine: ${alive ? 'đang chạy' : 'KHÔNG chạy (mở start.command)'} · AI HQ tự duyệt: ${hqCfg().auto ? 'bật' : 'tắt'}${directorFinal() ? ' · Director duyệt cuối qua Telegram: bật' : ''}\nTài khoản Muse:\n${Object.values(st.accounts || {}).map(x => `- ${x.label}: ${x.loggedIn ? 'đăng nhập' : 'chưa đăng nhập'}${x.busy ? ' · bận: ' + (x.doing || '') + (x.activity ? ' (' + x.activity + ')' : '') : ' · rảnh'}`).join('\n') || '(chưa có)'}\nViệc gần đây:\n${tasks.join('\n') || '(chưa có)'}`;
    }
    if (name === 'aicorp_list_departments') return APP.depts.map(d => `## ${d.name} (mã ${d.id})\n- Nhân viên: ${d.staff.map(s => `${s.name} – ${s.role}`).join('; ')}\n- Trưởng phòng QC: ${d.qc.name}\n- Skill: ${(d.skills || []).join(', ') || '—'}\n- Tài khoản Muse: ${(d.accounts || []).length}`).join('\n\n');
    if (name === 'aicorp_assign_task') { const d = findDept(a.department); if (!d) throw new Error('Không thấy phòng ' + a.department); const r = await createInboxTask(d, a.title, a.brief, { staff: a.staff, project: a.project, source: 'MCP · ' + client }); return `Đã giao “${a.title}” cho ${r.dept} — người làm ${r.staff}, mã việc ${r.id}.${alive ? '' : '\nLưu ý: engine đang tắt, việc sẽ chạy khi mở start.command.'}`; }
    if (name === 'aicorp_task_status') {
      const all = st.tasks || {}; if (a.id) { const t = all[a.id]; const ib = (st.inbox || []).find(x => x.id === a.id); if (!t && !ib) return 'Chưa thấy việc ' + a.id + ' (engine chưa nhận hoặc sai mã).'; return JSON.stringify({ id: a.id, title: (t && t.title) || (ib && ib.title), bước: t ? (STEP[t.step] || t.stage) : 'Trong INBOX, chờ tài khoản rảnh', lầnTrảVề: t && t.round, hq: t && t.hq && { ok: t.hq.ok, by: t.hq.by, summary: t.hq.summary }, lỗi: t && t.error }, null, 1); }
      return Object.entries(all).slice(-30).map(([id, t]) => `${id}: ${t.title || ''} — ${STEP[t.step] || t.stage}`).join('\n') || '(chưa có)';
    }
    if (name === 'aicorp_list_reports') { const d = a.department ? findDept(a.department) : null; const fs2 = FILES.filter(f => /OUTBOX-bao-cao\/.*\.md$/.test(f.path) && (!d || f.path.startsWith(d.folder + '/'))).sort((x, y) => y.mod - x.mod).slice(0, a.limit || 20); return fs2.map(f => `- ${f.path} (${new Date(f.mod).toLocaleString('vi-VN')})`).join('\n') || '(chưa có report)'; }
    if (name === 'aicorp_read_report') { const f = FILES.find(f => (a.path && f.path === a.path) || (a.id && /OUTBOX-bao-cao\//.test(f.path) && f.name.includes(a.id))); if (!f) return 'Chưa có report cho ' + (a.id || a.path); return (await STORE.read(f)).slice(0, 60000); }
    if (name === 'aicorp_chat') {
      const room = roomOf(a.room), mid = Math.random().toString(36).slice(2, 10), ts = Date.now();
      await STORE.write(`00-So-tong/CHAT/${ts}-${mid}__${room}__DIRECTOR.md`, `# Tin nhắn\n- Người gửi: Director (qua ${client})\n\n${a.message}\n`);
      const until = Date.now() + Math.min(Math.max(a.wait_seconds ?? 150, 0), 280) * 1000;
      while (Date.now() < until) { await sleep(8000); FILES = await STORE.list(); const rs = FILES.filter(f => f.path.startsWith('00-So-tong/CHAT/') && f.name.includes(`-${mid}__`) && /__REPLY/.test(f.name)); if (rs.length) { const out = []; for (const f of rs) out.push((await STORE.read(f)).replace(/^# .*\n/, '')); return out.join('\n---\n'); } }
      return `Đã gửi (mã tin ${mid}). ${alive ? 'Muse đang trả lời — gọi aicorp_chat_history sau ít phút.' : 'Engine đang tắt — tin sẽ được trả lời khi engine chạy.'}`;
    }
    if (name === 'aicorp_chat_history') { const room = roomOf(a.room); const log2 = (await readJ('00-So-tong/chat-log.json')) || { rooms: {} }; return ((log2.rooms || {})[room] || []).slice(-(a.limit || 20)).map(m => `[${new Date(m.ts).toLocaleString('vi-VN')}] ${m.kind === 'DIRECTOR' ? 'Director' : m.by}: ${m.text}`).join('\n\n') || '(room trống)'; }
    if (name === 'aicorp_decide') { const kind = a.decision === 'approve' ? 'APPROVE' : 'RETURN'; await STORE.write(`00-So-tong/DECISIONS/${a.id}__${kind}-${Date.now()}.md`, `# Quyết định Director (qua ${client})\n${a.note || ''}\n`); return `Đã ghi quyết định ${a.decision === 'approve' ? 'DUYỆT' : 'TRẢ VỀ'} cho ${a.id}. Engine áp dụng ở vòng kế tiếp.`; }
    throw new Error('Không có tool ' + name);
  };
  const send = (o) => process.stdout.write(JSON.stringify(o) + '\n');
  let buf = '', pending = 0, ended = false;
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', async (chunk) => {
    buf += chunk; let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue;
      let m; try { m = JSON.parse(line); } catch { continue; }
      const { id, method, params = {} } = m;
      if (id === undefined || id === null) continue; // notification
      pending++;
      try {
        if (method === 'initialize') { client = (params.clientInfo && params.clientInfo.name) || client; send({ jsonrpc: '2.0', id, result: { protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'aicorp', title: 'A.I CORP', version: VERSION }, instructions: 'A.I CORP — văn phòng AI 8 phòng ban chạy trên Muse. Dùng aicorp_status để xem tiến độ, aicorp_assign_task để giao việc (engine tự chạy nhân viên → QC → AI HQ duyệt), aicorp_chat để trao đổi với HQ/phòng ban, aicorp_read_report để đọc kết quả.' } }); }
        else if (method === 'ping') send({ jsonrpc: '2.0', id, result: {} });
        else if (method === 'tools/list') send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
        else if (method === 'tools/call') { try { const text = await call(params.name, params.arguments || {}); send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: String(text) }] } }); } catch (e) { send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: 'Lỗi: ' + (e.message || e) }], isError: true } }); } }
        else if (method === 'resources/list') send({ jsonrpc: '2.0', id, result: { resources: [] } });
        else if (method === 'prompts/list') send({ jsonrpc: '2.0', id, result: { prompts: [] } });
        else send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found: ' + method } });
      } catch (e) { send({ jsonrpc: '2.0', id, error: { code: -32000, message: String(e.message || e) } }); }
      finally { pending--; if (ended && !pending) process.exit(0); }
    }
  });
  process.stdin.on('end', () => { ended = true; if (!pending) process.exit(0); });
}

/* ---------- lệnh ---------- */
async function doctor() {
  const nodeOk = typeof WebSocket === 'function';
  const st = await openStore();
  console.log(`AI CORP ENGINE ${VERSION}\n- Runtime: ${process.versions.bun ? 'bun ' + process.versions.bun : 'node ' + process.version} ${nodeOk ? '✓' : '✗ cần Node ≥ 22'}\n- Chrome: ${findChrome() || '✗ không thấy'}\n- Drive: ${st ? `✓ ${st.kind} · ${st.where}` : '✗ chưa nối (chạy setup.command)'}`);
  if (st) { STORE = st; try { const files = await st.list(); const c = await loadAppConfig(files); console.log(`- Thư mục AI-AGENCY-HQ: ${files.length} file`); console.log(`- Cấu hình app: ${c ? `✓ ${c.office.name} · ${c.depts.length} phòng · ${c.pool.length} tài khoản` : '✗ chưa có — mở app > Setup > Google Drive > Kết nối & tạo'}`); } catch (e) { console.log('- Đọc Drive lỗi:', e.message); } }
}
async function dumpDom(acc) {
  const p = await acc.attach();
  return p.eval(`(() => {
    const info = { url: location.href, ta: document.querySelectorAll('textarea').length, ce: document.querySelectorAll('[contenteditable=true]').length };
    info.buttons = [...document.querySelectorAll('button,[role=button]')].filter(b => b.offsetParent).slice(0, 40).map(b => ({ al: b.getAttribute('aria-label') || '', tid: b.getAttribute('data-testid') || '', t: (b.innerText || '').slice(0, 20) })).filter(x => x.al || x.tid || x.t);
    const cands = [...document.querySelectorAll('[class*=bubble],[class*=message],[class*=msg],[class*=assistant],[class*=agent],[class*=markdown],[class*=prose]')];
    const seen = new Set(); info.nodes = [];
    for (const el of cands.slice(-25)) { const cls = el.className && el.className.toString ? el.className.toString() : ''; const key = cls.slice(0, 40); if (seen.has(key)) continue; seen.add(key); info.nodes.push({ tag: el.tagName.toLowerCase(), cls: cls.slice(0, 160), attrs: [...el.attributes].map(a => a.name).filter(n => n.startsWith('data-')).join(','), text: (el.innerText || '').slice(0, 60) }); }
    info.bodyTail = (document.body ? document.body.innerText.slice(-500) : '');
    return info;
  })()`);
}
async function runProbe(acc, prompt) {
  let sess0 = {}; try { sess0 = await acc.sessionInfo(); } catch (e) { sess0 = { err: String(e.message || e) }; }
  try { await acc.wakeVM(); } catch (e) { }
  try { await acc.open(NEW_THREAD); } catch (e) { }
  let wake1 = []; try { wake1 = await acc.clickWake(); } catch (e) { }
  await sleep(1500);
  if (prompt) { try { await acc.send(prompt); } catch (e) { } }
  try { await acc.clickWake(); } catch (e) { }
  const vmStates = [];
  for (let k = 0; k < 24; k++) {
    await sleep(6000);
    if (k % 2 === 0) { try { await acc.clickWake(); } catch (e) { } }
    let vm = '?'; try { const s = await acc.sessionInfo(); vm = (s.body && (s.body.vm_state || s.body.vmState)) || '?'; } catch (e) { }
    vmStates.push(now().slice(11, 19) + '=' + vm);
    let d = {}; try { d = await dumpDom(acc); } catch (e) { d = { dumpErr: String(e.message || e) }; }
    const out = `# PROBE ${acc.label} @ ${now()}\n## wakeButtons\n` + JSON.stringify(wake1) + `\n## vmStates\n` + JSON.stringify(vmStates) + `\n## session0.vm_state\n` + JSON.stringify(sess0 && sess0.body && sess0.body.vm_state) + `\n## dom[${k + 1}]\n` + JSON.stringify(d, null, 1);
    try { fs.writeFileSync(path.join(HOME, 'probe.txt'), out); } catch (e) { }
    try { if (STORE) await STORE.write('00-So-tong/probe.txt', out); } catch (e) { }
  }
}
async function probeCmd(label, prompt) {
  STORE = await openStore(); const c = STORE && await loadAppConfig(await STORE.list());
  const pool = [...(((c && c.pool) || [])), ...loadLocalAccounts()];
  const i = pool.findIndex(a => a.label === label || a.id === label);
  if (i < 0) { console.log('Không thấy tài khoản', label, '— có:', pool.map(a => a.label).join(', ')); process.exit(1); }
  const acc = new MuseAccount({ ...pool[i], cookies: (loadLocalAccounts().find(a => a.id === pool[i].id) || {}).cookies }, i);
  await acc.attach(); try { await acc.injectCookies(); } catch (e) { console.log('cookie lỗi:', e.message); }
  await runProbe(acc, prompt); console.log('Đã ghi probe.txt'); process.exit(0);
}
async function loginCmd(name) {
  STORE = await openStore(); const c = STORE && await loadAppConfig(await STORE.list());
  const pool = (c && c.pool) || []; const i = pool.findIndex(a => a.label === name || a.id === name);
  const acc = new MuseAccount(i >= 0 ? pool[i] : { id: slugify(name).toLowerCase(), label: name }, i >= 0 ? i : 90);
  await acc.launch(true); log(`Mở Chrome hồ sơ “${acc.label}”. Đăng nhập muse.ai trong cửa sổ đó…`);
  for (let k = 0; k < 600; k++) { if (await acc.checkLogin()) { log('✓ Đã đăng nhập. Engine sẽ dùng hồ sơ này.'); process.exit(0); } await sleep(2000); }
}

if (typeof WebSocket !== 'function') { console.error('Cần Node >= 22 (có WebSocket). Windows: cài tại https://nodejs.org ; macOS: brew install node'); process.exit(1); }
const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'doctor') await doctor();
else if (cmd === 'probe') await probeCmd(rest[0], rest.slice(1).join(' ') || 'Viết 1 câu chào ngắn bằng tiếng Việt.');
else if (cmd === 'login') await loginCmd(rest.join(' '));
else if (cmd === 'mcp') await mcpServer();
else if (cmd === 'install-mcp') { const r = await installMcp(rest.length ? rest : 'all'); for (const [k, v] of Object.entries(r)) console.log(`${v.ok ? '✓' : '✖'} ${MCP_TARGETS[k].name}: ${v.ok ? v.where + (v.detected ? '' : ' (chưa thấy app — cấu hình sẵn)') + '\n   → ' + v.after : v.error}`); try { STORE = await openStore(); if (STORE) await writeStatus(); } catch { } process.exit(0); }
else {
  log(`AI CORP ENGINE ${VERSION} — đang chạy. Ctrl+C để dừng.`); await doctor();
  try { startPublicServer(); } catch (e) { log('server asset lỗi:', e.message); }
  try { await writeHelpers(); } catch { }
  const stop = () => shutdown('Ctrl+C / stop.command', false);
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
  let backoff = 0;
  while (true) {
    try { await tick(); backoff = Math.max(0, backoff - 1); }
    catch (e) { lastErr = String(e.message || e); log('lỗi:', lastErr); backoff = Math.min(backoff + 2, 10); }
    if (/rate ?limit|quota|userRateLimit|Không đọc được Drive/i.test(lastErr)) backoff = Math.min(backoff + 3, 12);
    const wait = CFG.pollSeconds * 1000 * (1 + backoff) * (IDLE ? 3 : 1); // 20s → tối đa ~4.3 phút khi bị giới hạn
    await sleep(wait);
  }
}
