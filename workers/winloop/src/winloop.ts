// Vòng học WIN (AI CORP) — chạy đêm trên cùng D1 với aicorp-hub.
// Đo → chấm → rút → thăng hạng → hạ hạng → xếp hạng tuần.
// Tri thức chỉ lên canonical khi có số: thắng ≥ promote_min_wins lần trên ≥ promote_min_pages page.

export interface WinPolicy {
  enabled: boolean;
  metric_kinds: string[];          // kind trong bảng metrics được coi là reach 24h của 1 bài
  window_days: number;             // cửa sổ tính trung vị của page
  min_baseline_posts: number;      // ít hơn số bài này thì chưa chấm (baseline mỏng)
  win_multiple: number;            // WIN khi reach ≥ win_multiple × trung vị
  lose_multiple: number;           // LOSE khi reach ≤ lose_multiple × trung vị
  promote_min_wins: number;
  promote_min_pages: number;
  demote_consecutive_losses: number;
  stale_after_days: number;        // thẻ đã được dùng mà quá N ngày không thắng → stale
  auto_lesson: boolean;            // bài WIN tự tạo thẻ lesson nháp
  content_domains: string[];       // domain áp dụng gắn cờ "canonical chưa chứng minh"
  manual_canonical_mode: 'flag' | 'off';
  default_market: string;
  page_market: Record<string, string>;
  actor: string;
}

export const DEFAULT_WIN_POLICY: WinPolicy = {
  enabled: true,
  metric_kinds: ['post_reach_24h', 'reach_24h'],
  window_days: 14,
  min_baseline_posts: 5,
  win_multiple: 2,
  lose_multiple: 0.5,
  promote_min_wins: 3,
  promote_min_pages: 2,
  demote_consecutive_losses: 3,
  stale_after_days: 30,
  auto_lesson: true,
  content_domains: ['ai-kol', 'kol-dong-vat', 'k31', 'doan-mon'],
  manual_canonical_mode: 'flag',
  default_market: 'vn',
  page_market: {},
  actor: 'winloop',
};

const DAY = 86_400_000;

export type Verdict = 'WIN' | 'LOSE' | 'NEUTRAL' | 'THIN';

export interface PostMetric {
  post_id: string;
  page: string;
  ts: number;          // thời điểm đăng (payload.posted_at) hoặc thời điểm đo
  reach: number;
  market: string;
  niche: string | null;
  format: string | null;
  hook: string | null;
  formula: string | null;
  knowledge_ids: string[];
  caption_hook: string | null;
}

export function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Chấm 1 bài so với các bài khác của chính page đó trong window_days trước nó. */
export function scorePost(p: PostMetric, all: PostMetric[], pol: WinPolicy): { verdict: Verdict; baseline: number; ratio: number | null; n: number } {
  const from = p.ts - pol.window_days * DAY;
  const base = all.filter((x) => x.page === p.page && x.post_id !== p.post_id && x.ts >= from && x.ts <= p.ts).map((x) => x.reach);
  if (base.length < pol.min_baseline_posts) return { verdict: 'THIN', baseline: median(base), ratio: null, n: base.length };
  const b = median(base);
  if (b <= 0) return { verdict: p.reach > 0 ? 'WIN' : 'NEUTRAL', baseline: 0, ratio: null, n: base.length };
  const ratio = Math.round((p.reach / b) * 100) / 100;
  const verdict: Verdict = ratio >= pol.win_multiple ? 'WIN' : ratio <= pol.lose_multiple ? 'LOSE' : 'NEUTRAL';
  return { verdict, baseline: b, ratio, n: base.length };
}

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);
const parse = (s: unknown): any => { try { return typeof s === 'string' ? JSON.parse(s) : s ?? {}; } catch { return {}; } };

export function toPostMetric(row: { ts: number; subject: string; value: number; payload: string }, pol: WinPolicy): PostMetric {
  const p = parse(row.payload);
  const page = str(p.page) ?? str(p.kol_id) ?? str(p.page_id) ?? 'unknown';
  const posted = Number(p.posted_at);
  const ids = Array.isArray(p.knowledge_ids) ? p.knowledge_ids : typeof p.knowledge_ids === 'string' ? p.knowledge_ids.split(/[,\s]+/) : [];
  return {
    post_id: row.subject,
    page,
    ts: Number.isFinite(posted) && posted > 0 ? (posted < 1e12 ? posted * 1000 : posted) : row.ts,
    reach: Number(row.value),
    market: (str(p.market) ?? pol.page_market[page] ?? pol.default_market).toLowerCase(),
    niche: str(p.niche),
    format: str(p.format),
    hook: str(p.hook),
    formula: str(p.formula),
    knowledge_ids: ids.map(String).map((s: string) => s.trim()).filter((s: string) => /^KN-/.test(s)),
    caption_hook: str(p.caption_hook) ?? str(p.hook_text),
  };
}

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS win_scores (
    post_id TEXT PRIMARY KEY, page TEXT NOT NULL, market TEXT NOT NULL, niche TEXT, format TEXT, hook TEXT, formula TEXT,
    reach REAL NOT NULL, baseline REAL, ratio REAL, baseline_n INTEGER NOT NULL, verdict TEXT NOT NULL,
    knowledge_ids TEXT NOT NULL DEFAULT '[]', lesson_id TEXT, posted_at INTEGER NOT NULL, scored_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_win_scores_page ON win_scores(page, posted_at)`,
  `CREATE TABLE IF NOT EXISTS knowledge_wins (
    knowledge_id TEXT PRIMARY KEY, wins INTEGER NOT NULL DEFAULT 0, losses INTEGER NOT NULL DEFAULT 0, neutrals INTEGER NOT NULL DEFAULT 0,
    win_pages TEXT NOT NULL DEFAULT '[]', win_markets TEXT NOT NULL DEFAULT '[]', consecutive_losses INTEGER NOT NULL DEFAULT 0,
    first_used_at INTEGER, last_used_at INTEGER, last_win_at INTEGER, updated_at INTEGER NOT NULL)`,
];

export async function loadWinPolicy(db: D1Database): Promise<WinPolicy> {
  const row = await db.prepare("SELECT value FROM policies WHERE key = 'win_loop'").first<{ value: string }>();
  return { ...DEFAULT_WIN_POLICY, ...(row ? parse(row.value) : {}) };
}

function ev(db: D1Database, ts: number, actor: string, type: string, payload: unknown) {
  return db.prepare('INSERT INTO events (ts, actor, type, task_id, payload) VALUES (?, ?, ?, NULL, ?)').bind(ts, actor, type, JSON.stringify(payload));
}

function rid(now: number): string {
  const d = new Date(now + 7 * 3600_000).toISOString().slice(0, 10).replace(/-/g, '');
  return `KN-${d}-${Math.random().toString(36).slice(2, 8).padEnd(6, '0')}`;
}

export interface RunReport {
  at: number;
  scored: number;
  wins: number;
  losses: number;
  neutral: number;
  thin: number;
  lessons_created: string[];
  promoted: string[];
  demoted: { id: string; reason: string }[];
  flagged_unproven: string[];
  measured_posts_24h: number;
}

/** Một vòng chạy đêm. Idempotent: bài đã chấm không chấm lại. */
export async function runWinLoop(db: D1Database, now: number, polOverride?: Partial<WinPolicy>): Promise<RunReport> {
  for (const sql of SCHEMA) await db.prepare(sql).run();
  const pol = { ...(await loadWinPolicy(db)), ...(polOverride ?? {}) };
  const rep: RunReport = { at: now, scored: 0, wins: 0, losses: 0, neutral: 0, thin: 0, lessons_created: [], promoted: [], demoted: [], flagged_unproven: [], measured_posts_24h: 0 };
  if (!pol.enabled) return rep;

  // 1 ĐO: lấy số reach 24h; mỗi bài giữ số đo mới nhất.
  const kinds = pol.metric_kinds.length ? pol.metric_kinds : DEFAULT_WIN_POLICY.metric_kinds;
  const since = now - (pol.window_days * 2 + 7) * DAY;
  const { results } = await db.prepare(
    `SELECT ts, subject, value, payload FROM metrics WHERE kind IN (${kinds.map(() => '?').join(',')}) AND ts >= ? ORDER BY ts`,
  ).bind(...kinds, since).all<{ ts: number; subject: string; value: number; payload: string }>();
  const latest = new Map<string, PostMetric>();
  for (const r of results) latest.set(r.subject, toPostMetric(r, pol));
  const posts = [...latest.values()];
  rep.measured_posts_24h = results.filter((r) => r.ts >= now - DAY).length;

  const done = new Set((await db.prepare('SELECT post_id FROM win_scores').all<{ post_id: string }>()).results.map((r) => r.post_id));

  // 2 CHẤM + 3 RÚT
  const stmts: D1PreparedStatement[] = [];
  const touched = new Map<string, { v: Verdict; page: string; market: string; ts: number }[]>();
  for (const p of posts.sort((a, b) => a.ts - b.ts)) {
    if (done.has(p.post_id)) continue;
    const s = scorePost(p, posts, pol);
    if (s.verdict === 'THIN') { rep.thin++; continue; } // chờ đủ baseline, lần sau chấm lại
    rep.scored++;
    if (s.verdict === 'WIN') rep.wins++; else if (s.verdict === 'LOSE') rep.losses++; else rep.neutral++;
    let lessonId: string | null = null;
    if (s.verdict === 'WIN' && pol.auto_lesson) {
      lessonId = rid(now);
      const what = [p.format && `format ${p.format}`, p.hook && `hook ${p.hook}`, p.formula && `công thức ${p.formula}`].filter(Boolean).join(' · ') || 'chưa gắn format/hook';
      const title = `WIN ${p.page} (${p.market}): ${what} — ${s.ratio ?? '∞'}× trung vị`;
      const body = [
        `Bài ${p.post_id} trên page ${p.page} (thị trường ${p.market}${p.niche ? `, ngách ${p.niche}` : ''}) đạt reach 24h ${p.reach}, bằng ${s.ratio ?? '∞'} lần trung vị ${s.baseline} của ${s.n} bài trước đó trong ${pol.window_days} ngày.`,
        `Mẫu: ${what}.${p.caption_hook ? ` Câu mở: "${p.caption_hook.slice(0, 160)}".` : ''}`,
        p.knowledge_ids.length ? `Bài dùng thẻ: ${p.knowledge_ids.join(', ')}.` : 'Bài chưa ghi thẻ tri thức đã dùng.',
        `Thẻ này là GIẢ THUYẾT do hub tự rút. Muốn thành chuẩn: lặp lại mẫu trên page khác và ghi KN-id này vào knowledge_ids của bài; thắng ≥${pol.promote_min_wins} lần trên ≥${pol.promote_min_pages} page thì hub tự lên canonical.`,
      ].join('\n');
      const tags = { win_loop: 'auto', market: p.market, page: p.page, post_id: p.post_id, ...(p.format ? { format_raw: p.format } : {}), ...(p.hook ? { hook_raw: p.hook } : {}), ...(p.formula ? { formula: p.formula } : {}) };
      stmts.push(db.prepare(
        `INSERT INTO knowledge (id, kind, title, body, domain, niche, tags, source_type, source_url, evidence, confidence, status, dedupe_key, submitted_by, created_at)
         VALUES (?, 'lesson', ?, ?, 'ai-kol', ?, ?, 'own_metrics', NULL, ?, 0.5, 'draft', ?, ?, ?)`,
      ).bind(lessonId, title.slice(0, 200), body, p.niche, JSON.stringify(tags),
        JSON.stringify({ post_id: p.post_id, reach_24h: p.reach, baseline: s.baseline, ratio: s.ratio, baseline_n: s.n, win_loop: { wins: 1, losses: 0, pages: [p.page], markets: [p.market] } }),
        `winloop|${p.post_id}`, pol.actor, now));
      stmts.push(ev(db, now, pol.actor, 'KNOWLEDGE_SUBMITTED', { id: lessonId, kind: 'lesson', auto: true, post_id: p.post_id }));
      rep.lessons_created.push(lessonId);
    }
    stmts.push(db.prepare(
      `INSERT OR IGNORE INTO win_scores (post_id, page, market, niche, format, hook, formula, reach, baseline, ratio, baseline_n, verdict, knowledge_ids, lesson_id, posted_at, scored_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(p.post_id, p.page, p.market, p.niche, p.format, p.hook, p.formula, p.reach, s.baseline, s.ratio, s.n, s.verdict, JSON.stringify(p.knowledge_ids), lessonId, p.ts, now));
    const ids = lessonId ? [...p.knowledge_ids, lessonId] : p.knowledge_ids;
    for (const k of ids) {
      const arr = touched.get(k) ?? [];
      arr.push({ v: s.verdict, page: p.page, market: p.market, ts: p.ts });
      touched.set(k, arr);
    }
  }
  if (stmts.length) await db.batch(stmts);

  // Cộng điểm cho thẻ đã dùng (lesson tự tạo đã có sẵn 1 thắng trong evidence; đếm ở đây luôn để thống nhất).
  const upd: D1PreparedStatement[] = [];
  for (const [kid, hits] of touched) {
    const exists = await db.prepare('SELECT id FROM knowledge WHERE id = ?').bind(kid).first();
    if (!exists) continue;
    const cur = await db.prepare('SELECT * FROM knowledge_wins WHERE knowledge_id = ?').bind(kid).first<any>();
    let wins = Number(cur?.wins ?? 0), losses = Number(cur?.losses ?? 0), neutrals = Number(cur?.neutrals ?? 0), cons = Number(cur?.consecutive_losses ?? 0);
    const pages = new Set<string>(parse(cur?.win_pages ?? '[]'));
    const markets = new Set<string>(parse(cur?.win_markets ?? '[]'));
    let first = cur?.first_used_at ?? null, last = cur?.last_used_at ?? null, lastWin = cur?.last_win_at ?? null;
    for (const h of hits.sort((a, b) => a.ts - b.ts)) {
      first = first === null ? h.ts : Math.min(first, h.ts);
      last = last === null ? h.ts : Math.max(last, h.ts);
      if (h.v === 'WIN') { wins++; cons = 0; pages.add(h.page); markets.add(h.market); lastWin = Math.max(lastWin ?? 0, h.ts); }
      else if (h.v === 'LOSE') { losses++; cons++; }
      else neutrals++;
    }
    upd.push(db.prepare(
      `INSERT INTO knowledge_wins (knowledge_id, wins, losses, neutrals, win_pages, win_markets, consecutive_losses, first_used_at, last_used_at, last_win_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(knowledge_id) DO UPDATE SET wins=excluded.wins, losses=excluded.losses, neutrals=excluded.neutrals, win_pages=excluded.win_pages,
         win_markets=excluded.win_markets, consecutive_losses=excluded.consecutive_losses, first_used_at=excluded.first_used_at,
         last_used_at=excluded.last_used_at, last_win_at=excluded.last_win_at, updated_at=excluded.updated_at`,
    ).bind(kid, wins, losses, neutrals, JSON.stringify([...pages]), JSON.stringify([...markets]), cons, first, last, lastWin, now));
    // Ghi tóm tắt vào evidence của thẻ để knowledge_search thấy ngay.
    upd.push(db.prepare(
      "UPDATE knowledge SET evidence = json_set(CASE WHEN json_valid(evidence) THEN evidence ELSE '{}' END, '$.win_loop', json(?)) WHERE id = ?",
    ).bind(JSON.stringify({ wins, losses, neutrals, pages: [...pages], markets: [...markets], consecutive_losses: cons, updated: now }), kid));
  }
  if (upd.length) await db.batch(upd);

  // 4 THĂNG HẠNG: draft/stale → canonical khi đủ thắng trên đủ page.
  const { results: cands } = await db.prepare(
    `SELECT w.knowledge_id, w.wins, w.win_pages, k.status FROM knowledge_wins w JOIN knowledge k ON k.id = w.knowledge_id
     WHERE k.status IN ('draft','stale') AND w.wins >= ?`,
  ).bind(pol.promote_min_wins).all<any>();
  const promo: D1PreparedStatement[] = [];
  for (const c of cands) {
    const pages = parse(c.win_pages) as string[];
    if (pages.length < pol.promote_min_pages) continue;
    promo.push(db.prepare("UPDATE knowledge SET status = 'canonical', reviewed_by = ?, reviewed_at = ? WHERE id = ?").bind(pol.actor, now, c.knowledge_id));
    promo.push(ev(db, now, pol.actor, 'KNOWLEDGE_PROMOTED', { id: c.knowledge_id, wins: c.wins, pages, from: c.status }));
    rep.promoted.push(c.knowledge_id);
  }

  // 5 HẠ HẠNG: canonical đã dùng mà thua liên tiếp, hoặc lâu không thắng → stale. Thẻ chưa từng dùng không bị đụng.
  const { results: used } = await db.prepare(
    `SELECT w.*, k.status FROM knowledge_wins w JOIN knowledge k ON k.id = w.knowledge_id WHERE k.status = 'canonical'`,
  ).all<any>();
  for (const u of used) {
    if (rep.promoted.includes(u.knowledge_id)) continue;
    let reason: string | null = null;
    if (Number(u.consecutive_losses) >= pol.demote_consecutive_losses) reason = `thua ${u.consecutive_losses} lần liên tiếp`;
    else {
      const ref = u.last_win_at ?? u.first_used_at;
      if (ref && now - Number(ref) > pol.stale_after_days * DAY && Number(u.last_used_at ?? 0) > Number(u.last_win_at ?? 0)) reason = `${pol.stale_after_days} ngày được dùng mà không thắng`;
    }
    if (!reason) continue;
    promo.push(db.prepare("UPDATE knowledge SET status = 'stale', reviewed_by = ?, reviewed_at = ? WHERE id = ?").bind(pol.actor, now, u.knowledge_id));
    promo.push(ev(db, now, pol.actor, 'KNOWLEDGE_DEMOTED', { id: u.knowledge_id, reason, wins: u.wins, losses: u.losses }));
    rep.demoted.push({ id: u.knowledge_id, reason });
  }
  if (promo.length) await db.batch(promo);

  // Gắn cờ: thẻ content lên canonical bằng tay mà chưa có số thắng (không hạ, chỉ báo).
  if (pol.manual_canonical_mode === 'flag' && pol.content_domains.length) {
    const { results: unproven } = await db.prepare(
      `SELECT k.id FROM knowledge k LEFT JOIN knowledge_wins w ON w.knowledge_id = k.id
       WHERE k.status = 'canonical' AND k.kind IN ('lesson','trend','lookalike','playbook_patch')
         AND k.domain IN (${pol.content_domains.map(() => '?').join(',')})
         AND COALESCE(json_extract(k.tags, '$.luat_nha'), 0) = 0 AND COALESCE(w.wins, 0) = 0`,
    ).bind(...pol.content_domains).all<{ id: string }>();
    rep.flagged_unproven = unproven.map((r) => r.id);
  }

  await db.batch([ev(db, now, pol.actor, 'WIN_LOOP_RUN', rep)]);
  return rep;
}

export interface RankRow { dim: string; value: string; market: string; posts: number; wins: number; losses: number; win_rate: number; median_ratio: number }

export function rank(rows: { market: string; niche: string | null; format: string | null; hook: string | null; formula: string | null; page: string; verdict: string; ratio: number | null }[]): RankRow[] {
  const acc = new Map<string, { posts: number; wins: number; losses: number; ratios: number[] }>();
  for (const r of rows) {
    for (const dim of ['niche', 'format', 'hook', 'formula', 'page'] as const) {
      const v = r[dim];
      if (!v) continue;
      const key = `${dim}|${v}|${r.market}`;
      const a = acc.get(key) ?? { posts: 0, wins: 0, losses: 0, ratios: [] };
      a.posts++;
      if (r.verdict === 'WIN') a.wins++;
      if (r.verdict === 'LOSE') a.losses++;
      if (r.ratio !== null) a.ratios.push(r.ratio);
      acc.set(key, a);
    }
  }
  return [...acc.entries()].map(([k, a]) => {
    const [dim, value, market] = k.split('|');
    return { dim, value, market, posts: a.posts, wins: a.wins, losses: a.losses, win_rate: Math.round((a.wins / a.posts) * 100) / 100, median_ratio: Math.round(median(a.ratios) * 100) / 100 };
  }).sort((x, y) => y.win_rate - x.win_rate || y.median_ratio - x.median_ratio);
}

/** Xếp hạng tuần (28 ngày): ghi 1 thẻ fact canonical, thẻ tuần trước chuyển merged. */
export async function weeklyRanking(db: D1Database, now: number): Promise<{ id: string | null; rows: number }> {
  for (const sql of SCHEMA) await db.prepare(sql).run();
  const pol = await loadWinPolicy(db);
  const { results } = await db.prepare('SELECT market, niche, format, hook, formula, page, verdict, ratio FROM win_scores WHERE posted_at >= ?').bind(now - 28 * DAY).all<any>();
  const rows = rank(results).filter((r) => r.posts >= 3);
  if (!rows.length) {
    await db.batch([ev(db, now, pol.actor, 'WIN_LOOP_WEEKLY', { rows: 0, note: 'Chưa đủ bài đã chấm (cần ≥3 bài mỗi nhóm trong 28 ngày)' })]);
    return { id: null, rows: 0 };
  }
  const label: Record<string, string> = { niche: 'Ngách', format: 'Format', hook: 'Hook', formula: 'Công thức', page: 'Page' };
  const lines: string[] = [];
  for (const dim of ['niche', 'format', 'hook', 'formula', 'page']) {
    const top = rows.filter((r) => r.dim === dim).slice(0, 5);
    if (!top.length) continue;
    lines.push(`${label[dim]}: ` + top.map((r) => `${r.value} [${r.market}] thắng ${r.wins}/${r.posts}, trung vị ${r.median_ratio}×`).join(' · '));
    const worst = rows.filter((r) => r.dim === dim && r.losses >= 3 && r.wins === 0).slice(0, 3);
    if (worst.length) lines.push(`  ↳ thua nhiều: ` + worst.map((r) => `${r.value} [${r.market}] thua ${r.losses}/${r.posts}`).join(' · '));
  }
  const id = rid(now);
  const d = new Date(now + 7 * 3600_000).toISOString().slice(0, 10);
  const old = await db.prepare("SELECT id FROM knowledge WHERE submitted_by = ? AND json_extract(tags, '$.win_loop') = 'ranking' AND status = 'canonical'").bind(pol.actor).all<{ id: string }>();
  const stmts = [
    db.prepare(
      `INSERT INTO knowledge (id, kind, title, body, domain, niche, tags, source_type, evidence, confidence, status, dedupe_key, submitted_by, reviewed_by, reviewed_at, created_at)
       VALUES (?, 'fact', ?, ?, 'ai-kol', 'all', ?, 'own_metrics', ?, 0.8, 'canonical', ?, ?, ?, ?, ?)`,
    ).bind(id, `BẢNG XẾP HẠNG WIN 28 ngày (cập nhật ${d})`, `Hub tự tính từ bài đã chấm (WIN khi reach 24h ≥ ${pol.win_multiple}× trung vị page). Ưu tiên lên kế hoạch theo nhóm đứng đầu; bỏ nhóm thua nhiều.\n${lines.join('\n')}`,
      JSON.stringify({ win_loop: 'ranking' }), JSON.stringify({ rows: rows.slice(0, 40) }), `winloop|ranking|${d}`, pol.actor, pol.actor, now, now),
    ...old.results.map((o) => db.prepare("UPDATE knowledge SET status = 'merged', merged_into = ? WHERE id = ?").bind(id, o.id)),
    ev(db, now, pol.actor, 'WIN_LOOP_WEEKLY', { id, rows: rows.length }),
  ];
  await db.batch(stmts);
  return { id, rows: rows.length };
}
