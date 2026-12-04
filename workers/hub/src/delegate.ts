// v0.2.11 · Duyệt thay khi CEO offline (Founder chọn 02/12 17:33: "Áp dụng, CEO im 2 giờ").
//  - Theo VAI/NĂNG LỰC, không theo tên: agent trusted có một năng lực trong delegate_caps được duyệt thay việc của CEO
//    khi CEO im quá delegate_after_min (mặc định 120 phút).
//  - Không ai duyệt việc mình đề xuất. Việc thuộc Founder (6 loại + khóa gương mặt nhân vật) vẫn chờ Founder.
//  - Mỗi lần duyệt thay ghi event DELEGATED_APPROVAL để CEO soát lại.
//  - Người duyệt DNA được hub tự chọn: khác người đề xuất, có art.direct; không có ai thì về CEO.
//  - dna_get_pack: nhân vật chưa có DNA LOCKED mà task có prompt (hoặc policy sheet_fallback) → gói "sheet_exception" hợp lệ.
import type { Env } from './env';
import { hasCapability } from './auth';
import type { Policy } from './policy';
import { MIN } from './util';

export const DELEGATE_DEFAULTS = {
  delegate_after_min: 120,
  delegate_caps: ['coordinate', 'art.direct', 'knowledge.curate', 'qc.visual', 'qc.text'],
  /** kol_id → { prompt, negative?, refs? } lấy từ CHARACTER-SHEETS-KOL.md, dùng khi nhân vật chưa có DNA LOCKED. */
  sheet_fallback: {} as Record<string, { prompt: string; negative?: string[] | string; refs?: string[] }>,
};

function dcfg<K extends keyof typeof DELEGATE_DEFAULTS>(p: Policy, k: K): (typeof DELEGATE_DEFAULTS)[K] {
  const v = (p as unknown as Record<string, unknown>)[k];
  return (v === undefined || v === null ? DELEGATE_DEFAULTS[k] : v) as (typeof DELEGATE_DEFAULTS)[K];
}
export const delegateCfg = dcfg;

export function ceoIds(p: Policy): string[] {
  return [...new Set([...(p.ceo_agents ?? []), p.ceo_decider].filter((x): x is string => !!x))];
}

/** Lần cuối CEO có mặt: heartbeat hoặc bất kỳ event nào do CEO tạo. */
export async function ceoLastActive(env: Env, p: Policy): Promise<number | null> {
  const ids = ceoIds(p);
  if (!ids.length) return null;
  const marks = ids.map(() => '?').join(',');
  const hb = await env.DB.prepare(`SELECT MAX(last_heartbeat) AS t FROM agents WHERE id IN (${marks})`).bind(...ids).first<{ t: number | null }>();
  const evr = await env.DB.prepare(`SELECT MAX(ts) AS t FROM events WHERE actor IN (${marks})`).bind(...ids).first<{ t: number | null }>();
  const t = Math.max(Number(hb?.t ?? 0), Number(evr?.t ?? 0));
  return t > 0 ? t : null;
}

export interface DelegateCheck { allowed: boolean; ceo_silent_min: number | null; reason?: string }

/** Actor có được duyệt thay CEO lúc này không. */
export async function canActForCeo(env: Env, p: Policy, actor: { id: string; trust_tier: string; isFounder?: boolean }, now: number): Promise<DelegateCheck> {
  if (actor.isFounder) return { allowed: true, ceo_silent_min: null };
  if (ceoIds(p).includes(actor.id)) return { allowed: true, ceo_silent_min: 0 };
  const last = await ceoLastActive(env, p);
  const silent = last === null ? null : Math.floor((now - last) / MIN);
  if (actor.trust_tier !== 'trusted') return { allowed: false, ceo_silent_min: silent, reason: 'Chỉ agent trusted được duyệt thay CEO' };
  if (!(await hasCapability(env, actor.id, dcfg(p, 'delegate_caps')))) {
    return { allowed: false, ceo_silent_min: silent, reason: `Cần một năng lực duyệt: ${dcfg(p, 'delegate_caps').join(', ')}` };
  }
  const need = Number(dcfg(p, 'delegate_after_min'));
  if (silent !== null && silent < need) {
    return { allowed: false, ceo_silent_min: silent, reason: `CEO mới im ${silent} phút; được duyệt thay sau ${need} phút` };
  }
  return { allowed: true, ceo_silent_min: silent };
}

/** Chọn người duyệt: agent active trusted có năng lực, khác người bị loại; ưu tiên ai heartbeat gần nhất. Không có ai → CEO. */
export async function pickReviewer(env: Env, p: Policy, caps: string[], exclude: string[]): Promise<{ id: string; has_caps: boolean }> {
  const marks = caps.map(() => '?').join(',');
  const { results } = await env.DB.prepare(
    `SELECT a.id FROM agents a WHERE a.status = 'active' AND a.trust_tier IN ('trusted','member')
       AND EXISTS (SELECT 1 FROM agent_capabilities c WHERE c.agent_id = a.id AND c.capability_id IN (${marks}))
     ORDER BY CASE a.trust_tier WHEN 'trusted' THEN 0 ELSE 1 END, COALESCE(a.last_heartbeat, 0) DESC`,
  ).bind(...caps).all<{ id: string }>();
  const pick = results.find((r) => !exclude.includes(r.id));
  if (pick) return { id: pick.id, has_caps: true };
  const ceo = ceoIds(p).find((id) => !exclude.includes(id)) ?? p.ceo_decider;
  return { id: ceo, has_caps: false };
}

/** Gói prompt khi nhân vật chưa có DNA LOCKED (ngoại lệ CEO duyệt, ghi rõ nguồn). */
export function sheetPack(characterId: string, src: { prompt: string; negative?: unknown; refs?: unknown }, origin: 'task' | 'policy') {
  const neg = Array.isArray(src.negative)
    ? src.negative.map(String)
    : typeof src.negative === 'string' ? src.negative.split(',').map((s) => s.trim()).filter(Boolean) : [];
  const refs = Array.isArray(src.refs) ? src.refs.map(String) : [];
  return {
    prompt: src.prompt,
    negative: neg,
    refs: { face: refs, style: [], look: [], scene: [] },
    format: { id: 'sheet-4x5', aspect: '4:5' },
    qc_checklist: [
      { check: 'aspect', expect: '4:5' },
      { check: 'face_similarity', min: 0.8, refs, note: 'so với character sheet' },
      { check: 'duplicate_phash', max_hamming: 6 },
      { check: 'text_overlay', expect: false },
    ],
    versions: { character: `${characterId}@sheet-exception` },
    mood: null,
    source: `sheet_exception:${origin}`,
  };
}
