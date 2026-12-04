import { test } from 'node:test';
import assert from 'node:assert/strict';
import { credMatches, DEFAULT_POLICY, eligibility, nextTrust, rankCandidates, slaCheck, type AgentView, type TaskView } from '../src/policy';
import { compilePack, formatCheck, outfitConflict, packHash, validateForProduction, type DnaRecord } from '../src/dna';
import { dedupeKey, trendSignal, validateTags } from '../src/knowledge';
import { hamming64, vnDate, vnTime } from '../src/util';

const agent = (over: Partial<AgentView> = {}): AgentView => ({
  id: 'a1', trust_tier: 'member', status: 'active', availability: 'available', max_concurrent: 3, active_count: 0,
  caps: { 'produce.image': { declared: 0.8, quality: 0.8, on_time: 0.8, tasks_done: 0 } }, creds: ['fb:page:*'], ...over,
});
const task = (over: Partial<TaskView> = {}): TaskView => ({
  id: 't1', type: 'visual.image', state: 'NEW', risk_tier: 'T1', required_caps: ['produce.image'], required_creds: [], inputs: {}, ...over,
});

test('credential wildcard', () => {
  assert.equal(credMatches('fb:page:*', 'fb:page:tuanh:admin'), true);
  assert.equal(credMatches('fb:page:tuanh:admin', 'fb:page:khavy:admin'), false);
  assert.equal(credMatches('drive:hub:rw', 'drive:hub:rw'), true);
});

test('eligibility: thiếu quyền Page thì không được nhận (case Tú Anh)', () => {
  const anti = agent({ id: 'antigravity', creds: ['drive:hub:rw'] });
  const r = eligibility(anti, task({ required_creds: ['fb:page:tuanh:admin'] }), DEFAULT_POLICY);
  assert.equal(r.ok, false);
  assert.ok(r.reasons.includes('missing_credential:fb:page:tuanh:admin'));
});

test('eligibility: probation không nhận T1, separation of duties, hết quota', () => {
  assert.ok(eligibility(agent({ trust_tier: 'probation' }), task(), DEFAULT_POLICY).reasons.includes('trust_below:member'));
  assert.ok(eligibility(agent(), task({ inputs: { exclude_agents: ['a1'] } }), DEFAULT_POLICY).reasons.includes('separation_of_duties'));
  assert.ok(eligibility(agent({ availability: 'resting' }), task(), DEFAULT_POLICY).reasons.includes('agent_resting'));
  assert.ok(eligibility(agent({ active_count: 3 }), task(), DEFAULT_POLICY).reasons.includes('at_capacity'));
  assert.ok(eligibility(agent({ trials_pending: 1 }), task({ risk_tier: 'T0' }), DEFAULT_POLICY).reasons.includes('trial_pending'));
  assert.equal(eligibility(agent({ trials_pending: 1, trust_tier: 'probation' }), task({ risk_tier: 'T0', type: 'trial.produce.image' }), DEFAULT_POLICY).ok, true);
});

test('xếp hạng: agent rảnh và điểm cao đứng đầu', () => {
  const busy = agent({ id: 'busy', active_count: 2 });
  const free = agent({ id: 'free' });
  const weak = agent({ id: 'weak', caps: { 'produce.image': { declared: 0.4, quality: 0.4, on_time: 0.4, tasks_done: 20 } } });
  assert.deepEqual(rankCandidates([weak, busy, free], task(), DEFAULT_POLICY).map((x) => x.id), ['free', 'busy', 'weak']);
});

test('SLA: nhắc giữa chừng, báo quá hạn một lần', () => {
  const base = { state: 'CLAIMED' as const, sla_start: 0, deliver_by: 100, last_progress_at: 10, nudged_at: null, overdue_alerted: 0 };
  assert.equal(slaCheck(base, 40, 0.5), 'none');
  assert.equal(slaCheck(base, 60, 0.5), 'nudge');
  assert.equal(slaCheck({ ...base, last_progress_at: 55 }, 60, 0.5), 'none');
  assert.equal(slaCheck(base, 120, 0.5), 'overdue');
  assert.equal(slaCheck({ ...base, overdue_alerted: 1 }, 120, 0.5), 'none');
  assert.equal(slaCheck({ ...base, state: 'DELIVERED' as any }, 120, 0.5), 'none');
});

test('thăng hạng và hạ hạng', () => {
  assert.equal(nextTrust('probation', { tasks_done: 20, quality: 0.9, on_time: 0.95, incidents: 0 }, DEFAULT_POLICY), 'member');
  assert.equal(nextTrust('probation', { tasks_done: 20, quality: 0.8, on_time: 0.95, incidents: 0 }, DEFAULT_POLICY), 'probation');
  assert.equal(nextTrust('member', { tasks_done: 60, quality: 0.9, on_time: 0.9, incidents: 0 }, DEFAULT_POLICY), 'trusted');
  assert.equal(nextTrust('trusted', { tasks_done: 10, quality: 0.6, on_time: 0.9, incidents: 0 }, DEFAULT_POLICY), 'member');
  assert.equal(nextTrust('founder', { tasks_done: 0, quality: 0, on_time: 0, incidents: 9 }, DEFAULT_POLICY), 'founder');
});

const rec = (kind: DnaRecord['kind'], id: string, spec: Record<string, unknown>, status: DnaRecord['status'] = 'LOCKED'): DnaRecord =>
  ({ id, version: '1.0.0', kind, status, spec, refs: [`AST-${id.slice(0, 4).toLowerCase()}0000`] });

test('DNA: gói đồng nhất, chặn DNA chưa khóa, hash ổn định', async () => {
  const inp = {
    style: rec('style', 'STY-PHOTO-LIFE-01', { prompt_core: 'ảnh đời thường, ánh sáng tự nhiên', negative: ['da nhựa'], palette: ['#F2E3D5'] }),
    character: rec('character', 'CHR-KOL-MAU', { style_default: 'STY-PHOTO-LIFE-01', identity: { age_range: '24-27', signature: ['tóc ngang vai'] }, must_not: ['kính râm'], qc: { face_similarity_min: 0.82 } }),
    recipe: rec('recipe', 'RCP-FEED-PORTRAIT', { format: 'FMT-FB-FEED-45', shot: 'chân dung nửa người' }),
    format: rec('format', 'FMT-FB-FEED-45', { aspect: '4:5', size: '1080x1350', text_overlay: 'none', caption: { framework: 'K-39', max_chars: 220 } }),
    look: rec('look', 'LOOK-0042', { tags: ['áo len', 'màu kem'], scope: ['CHR-KOL-MAU'] }),
  };
  assert.deepEqual(validateForProduction(inp, false), []);
  const p1 = compilePack(inp);
  const p2 = compilePack({ ...inp });
  assert.equal(await packHash(p1), await packHash(p2));
  assert.match(p1.prompt, /tóc ngang vai/);
  assert.deepEqual(p1.negative, ['da nhựa', 'kính râm']);
  assert.ok(p1.qc_checklist.some((c) => c.check === 'face_similarity' && c.min === 0.82));
  assert.ok(p1.qc_checklist.some((c) => c.check === 'caption'));
  const draft = { ...inp, look: rec('look', 'LOOK-0099', { tags: ['váy'] }, 'DRAFT') };
  assert.ok(validateForProduction(draft, false).some((e) => e.startsWith('look_not_locked')));
  assert.deepEqual(validateForProduction(draft, true), []);
  const otherStyle = { ...inp, style: rec('style', 'STY-CINE-AD-01', {}) };
  assert.ok(validateForProduction(otherStyle, false).some((e) => e.startsWith('style_not_allowed')));
});

test('luật 7 ngày không lặp trang phục', () => {
  const u = [{ look_id: 'LOOK-1', used_on: '2026-11-26' }];
  assert.equal(outfitConflict(u, 'LOOK-1', '2026-12-02', 7).conflict, true);
  assert.equal(outfitConflict(u, 'LOOK-1', '2026-12-03', 7).conflict, false);
  assert.equal(outfitConflict(u, 'LOOK-2', '2026-12-02', 7).conflict, false);
});

test('kiểm tra khuôn đăng theo kích thước file', () => {
  assert.deepEqual(formatCheck({ aspect: '4:5', size: '1080x1350' }, 3584, 4480), { aspect_ok: true, size_ok: true });
  assert.deepEqual(formatCheck({ aspect: '4:5', size: '1080x1350' }, 3024, 5376), { aspect_ok: false, size_ok: true });
});

test('tri thức: gộp trùng, từ điển nhãn, tín hiệu uptrend', () => {
  assert.equal(dedupeKey({ domain: 'ai-kol', niche: 'fitness-nu', kind: 'trend', title: 'Hook câu hỏi mở đầu' }), 'ai-kol|fitness-nu|trend|hook-cau-hoi-mo-dau');
  const vocab = { domain: ['ai-kol'], hook: ['H1', 'H2'] };
  assert.deepEqual(validateTags({ hook: 'H2' }, 'ai-kol', vocab), []);
  assert.equal(validateTags({ hook: 'H7' }, 'trading-x', vocab).length, 2);
  const D = 86_400_000;
  const now = 30 * D;
  const items = [
    ...[1, 2, 3].map((d) => ({ tags: { hook: 'H2', format: 'reel' }, created_at: now - d * D, confidence: 1 })),
    { tags: { hook: 'H5' }, created_at: now - 9 * D, confidence: 1 },
    { tags: { hook: 'H5' }, created_at: now - 10 * D, confidence: 1 },
    { tags: { hook: 'H5' }, created_at: now - 2 * D, confidence: 0.5 },
  ];
  const rows = trendSignal(items, now, 7);
  const h2 = rows.find((r) => r.key === 'hook:H2')!;
  const h5 = rows.find((r) => r.key === 'hook:H5')!;
  assert.equal(h2.uptrend, true);
  assert.equal(h5.uptrend, false);
  assert.ok(h5.delta < 0);
});

test('tiện ích giờ Việt Nam và hamming', () => {
  const t = Date.parse('2026-12-01T15:30:00Z');
  assert.equal(vnDate(t), '2026-12-01');
  assert.equal(vnTime(t), '22:30');
  assert.equal(vnDate(Date.parse('2026-12-01T17:30:00Z')), '2026-12-02');
  assert.equal(hamming64('ffffffffffffffff', 'fffffffffffffff0'), 4);
});
