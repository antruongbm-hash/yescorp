import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeDb } from './d1-shim';
import { runWinLoop, weeklyRanking, scorePost, median, DEFAULT_WIN_POLICY, toPostMetric } from '../src/winloop';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1);

function addPost(D1: D1Database, id: string, page: string, reach: number, dayOff: number, extra: Record<string, unknown> = {}) {
  return D1.prepare('INSERT INTO metrics (ts, kind, subject, value, source, payload) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(T0 + dayOff * DAY + DAY, 'post_reach_24h', id, reach, 'manual', JSON.stringify({ page, posted_at: T0 + dayOff * DAY, market: 'vn', ...extra })).run();
}
async function kn(D1: D1Database, id: string, status = 'draft', domain = 'ai-kol', kind = 'playbook_patch') {
  await D1.prepare("INSERT INTO knowledge (id, kind, title, body, domain, tags, status, submitted_by, created_at) VALUES (?, ?, ?, 'b', ?, '{}', ?, 'claude', ?)")
    .bind(id, kind, 't ' + id, domain, status, T0).run();
}
const status = async (D1: D1Database, id: string) => (await D1.prepare('SELECT status FROM knowledge WHERE id = ?').bind(id).first<any>())?.status;

test('median + scorePost', () => {
  assert.equal(median([1, 3, 2]), 2);
  assert.equal(median([1, 2, 3, 4]), 2.5);
  const pol = DEFAULT_WIN_POLICY;
  const base = [1, 2, 3, 4, 5].map((d) => ({ post_id: 'b' + d, page: 'A', ts: T0 + d * DAY, reach: 100, market: 'vn', niche: null, format: null, hook: null, formula: null, knowledge_ids: [], caption_hook: null }));
  const win = { ...base[0], post_id: 'w', ts: T0 + 6 * DAY, reach: 250 };
  const lose = { ...base[0], post_id: 'l', ts: T0 + 6 * DAY, reach: 40 };
  const mid = { ...base[0], post_id: 'm', ts: T0 + 6 * DAY, reach: 150 };
  assert.equal(scorePost(win, [...base, win], pol).verdict, 'WIN');
  assert.equal(scorePost(lose, [...base, lose], pol).verdict, 'LOSE');
  assert.equal(scorePost(mid, [...base, mid], pol).verdict, 'NEUTRAL');
  assert.equal(scorePost(win, [base[0], win], pol).verdict, 'THIN');
});

test('toPostMetric đọc payload, knowledge_ids chuỗi hoặc mảng, posted_at giây', () => {
  const p = toPostMetric({ ts: 5, subject: 'P1', value: 10, payload: JSON.stringify({ kol_id: 'tramanh', knowledge_ids: 'KN-1, foo KN-2', posted_at: 1_700_000_000 }) }, DEFAULT_WIN_POLICY);
  assert.equal(p.page, 'tramanh');
  assert.deepEqual(p.knowledge_ids, ['KN-1', 'KN-2']);
  assert.equal(p.ts, 1_700_000_000_000);
  assert.equal(p.market, 'vn');
});

test('vòng đầy đủ: chấm, tự tạo lesson, cộng điểm thẻ, thăng hạng khi ≥3 thắng trên ≥2 page', async () => {
  const { D1 } = makeDb();
  await kn(D1, 'KN-HOOK');
  // baseline 5 bài reach 100 cho 2 page
  for (const page of ['A', 'B']) for (let d = 0; d < 5; d++) await addPost(D1, `${page}-b${d}`, page, 100, d);
  // 3 bài thắng dùng KN-HOOK: 2 trên A, 1 trên B
  await addPost(D1, 'A-w1', 'A', 300, 6, { knowledge_ids: ['KN-HOOK'], format: 'listicle', hook: 'H3', niche: 'fitness' });
  await addPost(D1, 'A-w2', 'A', 260, 7, { knowledge_ids: ['KN-HOOK'], format: 'listicle' });
  await addPost(D1, 'B-w1', 'B', 220, 6, { knowledge_ids: ['KN-HOOK'] });
  await addPost(D1, 'B-l1', 'B', 30, 7);
  const now = T0 + 9 * DAY;
  const r = await runWinLoop(D1, now);
  assert.equal(r.wins, 3);
  assert.equal(r.losses, 1);
  assert.equal(r.lessons_created.length, 3);
  assert.ok(r.promoted.includes('KN-HOOK'), JSON.stringify(r));
  assert.equal(await status(D1, 'KN-HOOK'), 'canonical');
  const k = await D1.prepare("SELECT json_extract(evidence, '$.win_loop.wins') AS w FROM knowledge WHERE id = 'KN-HOOK'").first<any>();
  assert.equal(k.w, 3);
  const ev = await D1.prepare("SELECT COUNT(*) AS n FROM events WHERE type = 'KNOWLEDGE_PROMOTED'").first<any>();
  assert.equal(ev.n, 1);
  // Lesson tự tạo là draft, nộp bởi winloop, có market
  const les = await D1.prepare("SELECT status, submitted_by, json_extract(tags,'$.market') AS m FROM knowledge WHERE id = ?").bind(r.lessons_created[0]).first<any>();
  assert.deepEqual([les.status, les.submitted_by, les.m], ['draft', 'winloop', 'vn']);
  // Idempotent: chạy lại không chấm lại
  const r2 = await runWinLoop(D1, now + 3600_000);
  assert.equal(r2.scored, 0);
  assert.equal(r2.lessons_created.length, 0);
});

test('3 thắng trên 1 page chưa đủ để lên canonical', async () => {
  const { D1 } = makeDb();
  await kn(D1, 'KN-X');
  for (let d = 0; d < 5; d++) await addPost(D1, `A-b${d}`, 'A', 100, d);
  for (let i = 0; i < 3; i++) await addPost(D1, `A-w${i}`, 'A', 400, 6 + i, { knowledge_ids: ['KN-X'] });
  const r = await runWinLoop(D1, T0 + 10 * DAY);
  assert.equal(r.promoted.length, 0);
  assert.equal(await status(D1, 'KN-X'), 'draft');
});

test('hạ canonical về stale khi thua 3 lần liên tiếp; thẻ chưa dùng không bị đụng', async () => {
  const { D1 } = makeDb();
  await kn(D1, 'KN-OLD', 'canonical');
  await kn(D1, 'KN-UNUSED', 'canonical');
  for (let d = 0; d < 5; d++) await addPost(D1, `A-b${d}`, 'A', 100, d);
  for (let i = 0; i < 3; i++) await addPost(D1, `A-l${i}`, 'A', 20, 6 + i, { knowledge_ids: ['KN-OLD'] });
  const r = await runWinLoop(D1, T0 + 10 * DAY);
  assert.deepEqual(r.demoted.map((d) => d.id), ['KN-OLD']);
  assert.equal(await status(D1, 'KN-OLD'), 'stale');
  assert.equal(await status(D1, 'KN-UNUSED'), 'canonical');
  assert.ok(r.flagged_unproven.includes('KN-UNUSED'));
});

test('baseline mỏng thì chờ, không chấm; policy trong bảng policies đổi được ngưỡng', async () => {
  const { D1 } = makeDb();
  await addPost(D1, 'A-b0', 'A', 100, 0);
  await addPost(D1, 'A-w', 'A', 500, 1);
  let r = await runWinLoop(D1, T0 + 3 * DAY);
  assert.equal(r.scored, 0);
  assert.equal(r.thin, 2);
  await D1.prepare("INSERT INTO policies (key, value, updated_by, updated_at) VALUES ('win_loop', ?, 'claude', 0)").bind(JSON.stringify({ min_baseline_posts: 1 })).run();
  r = await runWinLoop(D1, T0 + 3 * DAY);
  assert.equal(r.wins, 1);
});

test('tắt bằng policy enabled=false', async () => {
  const { D1 } = makeDb();
  await D1.prepare("INSERT INTO policies (key, value, updated_by, updated_at) VALUES ('win_loop', '{\"enabled\":false}', 'claude', 0)").run();
  for (let d = 0; d < 6; d++) await addPost(D1, `A-${d}`, 'A', d === 5 ? 900 : 100, d);
  const r = await runWinLoop(D1, T0 + 8 * DAY);
  assert.equal(r.scored, 0);
});

test('xếp hạng tuần tạo thẻ fact canonical, thẻ cũ chuyển merged', async () => {
  const { D1 } = makeDb();
  for (let d = 0; d < 5; d++) await addPost(D1, `A-b${d}`, 'A', 100, d, { format: 'listicle', niche: 'fitness' });
  for (let i = 0; i < 4; i++) await addPost(D1, `A-w${i}`, 'A', 400, 6 + i, { format: 'listicle', niche: 'fitness' });
  const now = T0 + 12 * DAY;
  await runWinLoop(D1, now);
  const w1 = await weeklyRanking(D1, now);
  assert.ok(w1.id && w1.rows > 0);
  const w2 = await weeklyRanking(D1, now + 7 * DAY);
  assert.equal(await status(D1, w1.id!), 'merged');
  assert.equal(await status(D1, w2.id!), 'canonical');
});
