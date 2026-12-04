// Đo mức dùng Cloudflare free tier trong ngày (UTC, như Cloudflare): số request Worker, số dòng D1 đọc/ghi.
// Không gọi API ngoài: cộng từ meta.rows_read / rows_written mà D1 trả về sau mỗi câu lệnh.
import type { Env } from './env';
/** Cloudflare reset giới hạn free lúc 00:00 UTC nên khóa theo ngày UTC. */
export const utcDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export interface UsageAcc { reads: number; writes: number }
export const FREE_TIER = { requests: 100_000, d1_rows_read: 5_000_000, d1_rows_written: 100_000 };

function count(acc: UsageAcc, r: any) {
  const m = r?.meta ?? {};
  acc.reads += Number(m.rows_read ?? 0) || 0;
  acc.writes += Number(m.rows_written ?? 0) || 0;
}

class MeteredStmt {
  constructor(public inner: D1PreparedStatement, private acc: UsageAcc) {}
  bind(...v: unknown[]): D1PreparedStatement { return new MeteredStmt(this.inner.bind(...v), this.acc) as unknown as D1PreparedStatement; }
  async first<T>(col?: string): Promise<T | null> { this.acc.reads += 1; return this.inner.first<T>(col); }
  async all<T>() { const r = await this.inner.all<T>(); count(this.acc, r); return r; }
  async run() { const r = await this.inner.run(); count(this.acc, r); return r; }
}

/** Bọc env.DB để đếm dòng đọc/ghi. first() không có meta nên tính tạm 1 dòng. */
export function meteredEnv(env: Env, acc: UsageAcc): Env {
  const db = env.DB;
  const DB = {
    prepare: (q: string) => new MeteredStmt(db.prepare(q), acc) as unknown as D1PreparedStatement,
    async batch(stmts: D1PreparedStatement[]) {
      const out = await db.batch(stmts.map((s) => ((s as unknown as MeteredStmt).inner ?? s)));
      out.forEach((r) => count(acc, r));
      return out;
    },
  } as D1Database;
  return { ...env, DB };
}

/** Ghi cộng dồn vào usage_daily (1 lệnh ghi / request). Lỗi thì bỏ qua: đo đếm không được làm hỏng việc chính. */
export async function flushUsage(env: Env, now: number, acc: UsageAcc, requests: number) {
  await env.DB.prepare(
    `INSERT INTO usage_daily (date, requests, rows_read, rows_written) VALUES (?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET requests = requests + excluded.requests, rows_read = rows_read + excluded.rows_read, rows_written = rows_written + excluded.rows_written`,
  ).bind(utcDate(now), requests, acc.reads, acc.writes + 1).run().catch(() => null);
}

export async function usageOf(env: Env, date: string) {
  const r = await env.DB.prepare('SELECT requests, rows_read, rows_written FROM usage_daily WHERE date = ?').bind(date).first<{ requests: number; rows_read: number; rows_written: number }>().catch(() => null);
  const u = { requests: r?.requests ?? 0, d1_rows_read: r?.rows_read ?? 0, d1_rows_written: r?.rows_written ?? 0 };
  const pct = (k: keyof typeof FREE_TIER) => Math.round((u[k] / FREE_TIER[k]) * 1000) / 10;
  return { ...u, limits: FREE_TIER, pct: { requests: pct('requests'), d1_rows_read: pct('d1_rows_read'), d1_rows_written: pct('d1_rows_written') }, note: 'Ước tính từ meta D1; số chuẩn ở Cloudflare dashboard. Reset 07:00 giờ VN (00:00 UTC).' };
}
