// v0.2.20 · R-30 (Founder duyệt 05/12/2026 12:00): khối Muse duyệt chéo / tự duyệt quyết định route=ceo
// khi CEO chưa quyết sau after_min (mặc định 90 phút).
//  - Ưu tiên duyệt chéo: ghế R-30 khác (trusted/member, heartbeat trong alone_after_min) còn hoạt động → người xin không tự chốt.
//  - Chỉ còn 1 ghế hoạt động → người xin được tự chốt.
//  - Bắt buộc note ≥ 20 ký tự nêu 4 điều kiện (đảo ngược được · không thuộc 6 loại/Đoan Môn · không tốn tiền · đạt cổng QC chung).
//  - Quyết định route=founder không bao giờ qua đường này. Mỗi lần ghi event R30_APPROVAL để CEO soát (bác trong 24 giờ).
import type { Env } from './env';
import type { Policy } from './policy';
import { MIN } from './util';

export const R30_DEFAULTS = { enabled: true, after_min: 90, alone_after_min: 30, agents: ['muse', 'muse-2'] as string[] };

export function r30Cfg(p: Policy) {
  const v = (p as unknown as Record<string, unknown>).r30 as Partial<typeof R30_DEFAULTS> | undefined;
  return { ...R30_DEFAULTS, ...(v && typeof v === 'object' ? v : {}) };
}

export interface R30Check { allowed: boolean; mode?: 'cross' | 'self'; reason?: string; age_min?: number }

export async function r30Check(
  env: Env, p: Policy,
  actor: { id: string; trust_tier: string },
  d: { requested_by: string; created_at: number },
  note: unknown, now: number,
): Promise<R30Check> {
  const cfg = r30Cfg(p);
  if (!cfg.enabled || !cfg.agents.includes(actor.id)) return { allowed: false, reason: 'Không thuộc ghế R-30' };
  if (actor.trust_tier !== 'trusted' && actor.trust_tier !== 'member') return { allowed: false, reason: 'R-30: ghế probation chưa được chốt quyết định' };
  const age = Math.floor((now - Number(d.created_at)) / MIN);
  if (age < cfg.after_min) return { allowed: false, age_min: age, reason: `R-30: quyết định mới ${age} phút; được chốt sau ${cfg.after_min} phút` };
  if (typeof note !== 'string' || note.trim().length < 20) {
    return { allowed: false, age_min: age, reason: 'R-30: note bắt buộc (≥20 ký tự) nêu 4 điều kiện: đảo ngược được · không thuộc 6 loại/Đoan Môn · không tốn tiền · đạt cổng QC chung' };
  }
  if (d.requested_by !== actor.id) return { allowed: true, mode: 'cross', age_min: age };
  const others = cfg.agents.filter((x) => x !== actor.id);
  if (others.length) {
    const marks = others.map(() => '?').join(',');
    const row = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM agents WHERE id IN (${marks}) AND status = 'active' AND trust_tier IN ('trusted','member') AND COALESCE(last_heartbeat, 0) >= ?`,
    ).bind(...others, now - cfg.alone_after_min * MIN).first<{ n: number }>();
    if (Number(row?.n ?? 0) > 0) return { allowed: false, age_min: age, reason: 'R-30: còn ghế muse khác đang hoạt động → nhờ ghế đó duyệt chéo' };
  }
  return { allowed: true, mode: 'self', age_min: age };
}
