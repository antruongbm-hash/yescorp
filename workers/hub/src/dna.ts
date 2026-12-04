// Biên dịch gói DNA (logic thuần). Bên sinh ảnh và bên QC nhận CÙNG một gói → format đồng nhất.
import { canonicalJSON, sha256Hex, asStringArray } from './util';

export type DnaKind = 'style' | 'character' | 'look' | 'scene' | 'format' | 'recipe';
export interface DnaRecord {
  id: string;
  version: string;
  kind: DnaKind;
  status: 'DRAFT' | 'CANDIDATE' | 'LOCKED' | 'RETIRED';
  spec: Record<string, any>;
  refs: string[];
}
export interface PackInput {
  style: DnaRecord;
  character: DnaRecord;
  recipe: DnaRecord;
  format: DnaRecord;
  look?: DnaRecord | null;
  scene?: DnaRecord | null;
  mood?: string | null;
}
export interface QcCheck {
  check: string;
  [key: string]: unknown;
}
export interface Pack {
  prompt: string;
  negative: string[];
  refs: { face: string[]; style: string[]; look: string[]; scene: string[] };
  format: Record<string, unknown>;
  qc_checklist: QcCheck[];
  versions: Record<string, string>;
  mood: string | null;
}

/** Sản xuất thật chỉ dùng DNA LOCKED; task lab được dùng DRAFT/CANDIDATE. */
export function validateForProduction(inp: PackInput, lab: boolean): string[] {
  const errors: string[] = [];
  const expect: [keyof PackInput, DnaKind][] = [
    ['style', 'style'], ['character', 'character'], ['recipe', 'recipe'], ['format', 'format'], ['look', 'look'], ['scene', 'scene'],
  ];
  for (const [key, kind] of expect) {
    const r = inp[key] as DnaRecord | null | undefined;
    if (!r) continue;
    if (r.kind !== kind) errors.push(`${key}_wrong_kind:${r.id}`);
    if (r.status === 'RETIRED') errors.push(`${key}_retired:${r.id}@${r.version}`);
    if (!lab && r.status !== 'LOCKED') errors.push(`${key}_not_locked:${r.id}@${r.version}`);
  }
  const allowed = [inp.character.spec.style_default, ...asStringArray(inp.character.spec.styles_allowed)].filter(Boolean);
  if (allowed.length && !allowed.includes(inp.style.id)) errors.push(`style_not_allowed_for_character:${inp.style.id}`);
  const scope = asStringArray(inp.look?.spec.scope);
  if (inp.look && scope.length && !scope.includes(inp.character.id)) errors.push(`look_not_in_character_scope:${inp.look.id}`);
  return errors;
}

function identityLine(c: DnaRecord): string {
  const id = c.spec.identity ?? {};
  const parts = [c.spec.name ?? c.id];
  if (id.age_range) parts.push(`tuổi ${id.age_range}`);
  for (const s of asStringArray(id.signature)) parts.push(s);
  return parts.join(', ');
}

export function compilePack(inp: PackInput): Pack {
  const { style, character, recipe, format, look, scene } = inp;
  const mood = inp.mood ?? null;
  const prompt = [
    style.spec.prompt_core,
    identityLine(character),
    look?.spec.description ?? (look ? asStringArray(look.spec.tags).join(', ') : null),
    scene?.spec.description ?? (scene ? asStringArray(scene.spec.tags).join(', ') : null),
    recipe.spec.shot,
    style.spec.render ? Object.values(style.spec.render).join(', ') : null,
    mood ? `mood: ${mood}` : null,
  ]
    .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    .join(' | ');

  const negative = [
    ...new Set([...asStringArray(style.spec.negative), ...asStringArray(character.spec.must_not), ...asStringArray(recipe.spec.negative)]),
  ];

  const qc = character.spec.qc ?? {};
  const checklist: QcCheck[] = [];
  if (format.spec.aspect) checklist.push({ check: 'aspect', expect: format.spec.aspect });
  if (format.spec.size) checklist.push({ check: 'size', expect: format.spec.size });
  checklist.push({ check: 'face_similarity', min: qc.face_similarity_min ?? 0.8, refs: character.refs });
  if (look) checklist.push({ check: 'outfit_repeat', look: look.id, days: qc.outfit_repeat_days ?? 7 });
  if (Array.isArray(style.spec.palette)) {
    checklist.push({ check: 'palette', palette: style.spec.palette, tolerance: style.spec.qc?.palette_tolerance ?? 0.15 });
  }
  checklist.push({ check: 'duplicate_phash', max_hamming: 6 });
  if (format.spec.text_overlay !== undefined) checklist.push({ check: 'text_overlay', expect: format.spec.text_overlay });
  if (format.spec.caption) checklist.push({ check: 'caption', ...format.spec.caption });

  const versions: Record<string, string> = {
    style: `${style.id}@${style.version}`,
    character: `${character.id}@${character.version}`,
    recipe: `${recipe.id}@${recipe.version}`,
    format: `${format.id}@${format.version}`,
  };
  if (look) versions.look = `${look.id}@${look.version}`;
  if (scene) versions.scene = `${scene.id}@${scene.version}`;

  return {
    prompt,
    negative,
    refs: { face: character.refs, style: style.refs, look: look?.refs ?? [], scene: scene?.refs ?? [] },
    format: { id: format.id, ...format.spec },
    qc_checklist: checklist,
    versions,
    mood,
  };
}

export async function packHash(pack: Pack): Promise<string> {
  return (await sha256Hex(canonicalJSON(pack))).slice(0, 16);
}

/** Luật không lặp trang phục: look đã dùng cho nhân vật trong `days` ngày gần nhất thì chặn. */
export function outfitConflict(usages: { look_id: string; used_on: string }[], lookId: string, today: string, days: number) {
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  const hits = usages
    .filter((u) => u.look_id === lookId)
    .filter((u) => (todayMs - Date.parse(`${u.used_on}T00:00:00Z`)) / 86_400_000 < days)
    .map((u) => u.used_on)
    .sort();
  return { conflict: hits.length > 0, last_used: hits.length ? hits[hits.length - 1] : null };
}

/** Kiểm tra kích thước file sinh ra so với khuôn đăng. */
export function formatCheck(format: Record<string, unknown>, width?: number | null, height?: number | null) {
  const out: { aspect_ok: boolean | null; size_ok: boolean | null } = { aspect_ok: null, size_ok: null };
  if (!width || !height) return out;
  const aspect = typeof format.aspect === 'string' ? format.aspect.split(':').map(Number) : null;
  if (aspect && aspect.length === 2 && aspect[0] > 0 && aspect[1] > 0) {
    out.aspect_ok = Math.abs(width / height - aspect[0] / aspect[1]) / (aspect[0] / aspect[1]) <= 0.01;
  }
  const size = typeof format.size === 'string' ? format.size.split('x').map(Number) : null;
  if (size && size.length === 2) out.size_ok = width >= size[0] && height >= size[1];
  return out;
}
