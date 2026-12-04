// Tri thức tự học (logic thuần): khóa gộp trùng, kiểm từ điển nhãn, tín hiệu uptrend.
import { slugify } from './util';

export function dedupeKey(k: { domain?: string | null; niche?: string | null; kind: string; title: string }): string {
  return [k.domain ?? '-', k.niche ?? '-', k.kind, slugify(k.title, 60)].join('|');
}

/** Nhãn nào có trong từ điển thì giá trị phải nằm trong danh sách cho phép. */
export function validateTags(tags: Record<string, unknown>, domain: string | null | undefined, vocab: Record<string, string[]>): string[] {
  const errors: string[] = [];
  if (domain && vocab.domain && !vocab.domain.includes(domain)) errors.push(`domain_not_in_vocab:${domain}`);
  for (const [key, value] of Object.entries(tags)) {
    const allowed = vocab[key];
    if (!allowed || value === null || value === undefined) continue;
    const values = Array.isArray(value) ? value : [value];
    for (const v of values) if (typeof v !== 'string' || !allowed.includes(v)) errors.push(`${key}_not_in_vocab:${String(v)}`);
  }
  return errors;
}

export interface TrendItem {
  tags: Record<string, unknown>;
  created_at: number;
  confidence: number;
}
export interface TrendRow {
  key: string;
  current: number;
  previous: number;
  delta: number;
  uptrend: boolean;
}

/**
 * Đếm (có trọng số độ tin cậy) mỗi giá trị hook/format/style trong cửa sổ hiện tại so với cửa sổ liền trước.
 * Uptrend khi cửa sổ hiện tại ≥ 2 điểm và ≥ 1,5 lần cửa sổ trước.
 */
export function trendSignal(items: TrendItem[], now: number, windowDays = 7, dims = ['hook', 'format', 'style']): TrendRow[] {
  const w = windowDays * 86_400_000;
  const acc = new Map<string, { current: number; previous: number }>();
  for (const it of items) {
    const age = now - it.created_at;
    if (age < 0 || age >= 2 * w) continue;
    const bucket = age < w ? 'current' : 'previous';
    for (const dim of dims) {
      const raw = it.tags[dim];
      const values = Array.isArray(raw) ? raw : raw === undefined || raw === null ? [] : [raw];
      for (const v of values) {
        const key = `${dim}:${String(v)}`;
        const row = acc.get(key) ?? { current: 0, previous: 0 };
        row[bucket] += it.confidence;
        acc.set(key, row);
      }
    }
  }
  return [...acc.entries()]
    .map(([key, r]) => {
      const current = Math.round(r.current * 100) / 100;
      const previous = Math.round(r.previous * 100) / 100;
      return { key, current, previous, delta: Math.round((current - previous) * 100) / 100, uptrend: current >= 2 && current >= 1.5 * previous };
    })
    .sort((a, b) => b.delta - a.delta);
}
