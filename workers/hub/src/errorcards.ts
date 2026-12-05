// v0.2.20: thẻ BÀI HỌC LỖI, đếm lỗi lặp → đề xuất luật cho CEO, gợi ý chỗ cất tri thức,
// lưu trữ thẻ 30 ngày không ai trích dẫn, giới hạn số thẻ mỗi ô, KNOWLEDGE-MAP máy sinh.
// Task 20261201-the-tri-thuc-script-02 (Huynh 01/12: tự cập nhật tri thức khi sửa lỗi và khi có nguồn mới).
import type { Env } from './env';
import type { Policy } from './policy';
import { ev } from './db';
import { createDecision } from './workflow';
import { normalizeOptions } from './options';
import { DAY, parseJSON, slugify, vnStamp } from './util';

export const MAY_SINH = 'MÁY SINH - KHÔNG SỬA TAY';

/** 5 trường bắt buộc của thẻ lỗi (R-27: miss việc = BUG, phải nộp bài học). */
export const ERROR_FIELDS = ['trieu_chung', 'nguyen_nhan_goc', 'cach_sua', 'dau_hieu_som', 'bang_chung'] as const;
export const ERROR_FIELD_VI: Record<(typeof ERROR_FIELDS)[number], string> = {
  trieu_chung: 'triệu chứng', nguyen_nhan_goc: 'nguyên nhân gốc', cach_sua: 'cách sửa', dau_hieu_som: 'dấu hiệu sớm', bang_chung: 'bằng chứng',
};

const ERROR_TITLE_RE = /^\s*(BUG|L[ỖO]I|BAI[- ]HOC[- ]LOI|BÀI HỌC LỖI)\s*[:\-–]/i;

export interface KnCfg {
  repeat_window_days: number;
  repeat_min_cards: number;
  repeat_min_agents: number;
  archive_after_days: number;
  /** Số thẻ canonical tối đa mỗi ô (domain, ngách, loại). Vượt → thẻ ít được trích nhất chuyển LƯU TRỮ (stale). */
  caps: Record<string, number>;
  /** Loại thẻ không tự lưu trữ (luật, playbook). Thẻ có tags.pin = true hoặc tags.luat_nha = 1 cũng giữ. */
  archive_exempt_kinds: string[];
  redo_gate: boolean;
}

export const DEFAULT_KN_CFG: KnCfg = {
  repeat_window_days: 7,
  repeat_min_cards: 2,
  repeat_min_agents: 2,
  archive_after_days: 30,
  caps: { lesson: 200, fact: 200, trend: 60, lookalike: 60, handoff: 100, playbook_patch: 200 },
  archive_exempt_kinds: ['playbook_patch'],
  redo_gate: true,
};

export function knCfg(p: Policy): KnCfg {
  const o = ((p as unknown as Record<string, unknown>).knowledge_lifecycle ?? {}) as Partial<KnCfg>;
  return { ...DEFAULT_KN_CFG, ...o, caps: { ...DEFAULT_KN_CFG.caps, ...(o.caps ?? {}) } };
}

export function isErrorCard(a: Record<string, any>, title: string): boolean {
  const tags = (a.tags && typeof a.tags === 'object') ? a.tags : {};
  return a.loai === 'loi' || tags.loai === 'loi' || (a.loi && typeof a.loi === 'object') || ERROR_TITLE_RE.test(title);
}

/** Lấy 5 trường thẻ lỗi từ a.loi hoặc từ tham số rời. Trả danh sách trường thiếu (tiếng Việt). */
export function readErrorFields(a: Record<string, any>): { fields: Record<string, string>; missing: string[] } {
  const src = (a.loi && typeof a.loi === 'object') ? a.loi : a;
  const fields: Record<string, string> = {};
  const missing: string[] = [];
  for (const f of ERROR_FIELDS) {
    const v = typeof src[f] === 'string' ? src[f].trim() : Array.isArray(src[f]) ? src[f].join(', ') : '';
    if (v.length < 5) missing.push(ERROR_FIELD_VI[f]);
    else fields[f] = v.slice(0, 1000);
  }
  return { fields, missing };
}

/** Chữ ký lỗi để đếm lặp: ma_loi do agent đặt, nếu không có thì rút từ nguyên nhân gốc. */
export function errorSignature(a: Record<string, any>, fields: Record<string, string>): string {
  const raw = typeof a.ma_loi === 'string' && a.ma_loi.trim() ? a.ma_loi
    : typeof a.loi?.ma_loi === 'string' && a.loi.ma_loi.trim() ? a.loi.ma_loi
    : typeof a.tags?.ma_loi === 'string' && a.tags.ma_loi.trim() ? a.tags.ma_loi
    : fields.nguyen_nhan_goc ?? '';
  return slugify(raw, 50) || 'khong-ro';
}

/** Gợi ý loại + phạm vi + file đích theo LUAT-PHAN-LUONG-THU-MUC dòng 9 (vùng nhỏ nhất trước). */
export function suggestPlacement(o: { kind: string; title: string; domain: string | null; niche: string | null; tags: Record<string, any>; error: boolean }): { loai: string; pham_vi: string; file_dich: string; ly_do: string } {
  const t = o.title.toLowerCase();
  let loai = o.kind;
  if (o.error) loai = 'lesson (thẻ lỗi)';
  else if (/^\s*trend\b/i.test(o.title) && o.kind !== 'trend') loai = 'trend';
  else if (/\br-\d{2}\b|luật|playbook|quy trình/.test(t) && o.kind === 'lesson') loai = 'playbook_patch';
  else if (/bàn giao|handoff/.test(t) && o.kind !== 'handoff') loai = 'handoff';
  const phong = typeof o.tags.phong === 'string' && o.tags.phong.trim() ? o.tags.phong.trim() : null;
  if (o.niche) {
    return { loai, pham_vi: `ngách ${o.niche}`, file_dich: `Phong-PULSE/NGACH/${o.niche}/_DE-XUAT-TRI-THUC/`, ly_do: 'Có ngách → cất ở vùng nhỏ nhất (luật phân luồng dòng 9)' };
  }
  if (phong) {
    return { loai, pham_vi: `phòng ${phong}`, file_dich: `${phong}/_DE-XUAT-TRI-THUC/`, ly_do: 'Không có ngách, có phòng → cất ở phòng' };
  }
  if (loai === 'playbook_patch') {
    return { loai, pham_vi: 'toàn công ty', file_dich: '01-SOP-chung/_DE-XUAT-TRI-THUC/', ly_do: 'Luật/quy trình chung — đổi luật cần CEO duyệt, luật mới lên Founder' };
  }
  return { loai, pham_vi: o.domain ? `lĩnh vực ${o.domain}` : 'toàn công ty', file_dich: '01-SOP-chung/_DE-XUAT-TRI-THUC/', ly_do: 'Không có ngách/phòng → SOP chung' };
}

/** Sau khi nộp thẻ lỗi: đếm thẻ cùng chữ ký trong cửa sổ; đủ ngưỡng → 1 thẻ quyết định cho CEO (mỗi chữ ký 1 lần/cửa sổ). */
export async function checkRepeatError(env: Env, p: Policy, sig: string, cardId: string, now: number): Promise<{ count: number; agents: number; decision_id: string | null }> {
  const c = knCfg(p);
  const since = now - c.repeat_window_days * DAY;
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n, COUNT(DISTINCT submitted_by) AS a, GROUP_CONCAT(id) AS ids FROM knowledge
      WHERE json_extract(tags, '$.loai') = 'loi' AND json_extract(tags, '$.ma_loi') = ? AND created_at >= ? AND status NOT IN ('rejected','merged')`,
  ).bind(sig, since).first<{ n: number; a: number; ids: string | null }>();
  const count = r?.n ?? 0;
  const agents = r?.a ?? 0;
  if (count < c.repeat_min_cards && agents < c.repeat_min_agents) return { count, agents, decision_id: null };
  const already = await env.DB.prepare(
    "SELECT id FROM events WHERE type = 'KNOWLEDGE_REPEAT_ERROR' AND ts >= ? AND json_extract(payload, '$.ma_loi') = ? LIMIT 1",
  ).bind(since, sig).first();
  if (already) return { count, agents, decision_id: null };
  const ids = (r?.ids ?? cardId).split(',').slice(0, 8).join(', ');
  const decision_id = await createDecision(env, {
    requested_by: 'kernel', route: 'ceo', tier: 'T1',
    question: `Lỗi lặp "${sig}": ${count} thẻ lỗi / ${agents} agent trong ${c.repeat_window_days} ngày (${ids}). Đề xuất ra luật R-xx chặn lỗi này?`,
    options: normalizeOptions([
      { label: 'Soạn luật R-xx', consequence: 'CEO soạn luật từ các thẻ, trình Founder duyệt (đổi luật là việc của Founder)' },
      { label: 'Chặn bằng máy', consequence: 'Thêm kiểm tra tự động (linter/hub) thay cho luật chữ' },
      { label: 'Theo dõi thêm', consequence: 'Chưa ra luật, xem thêm 1 cửa sổ nữa' },
    ]),
    recommended: 'A',
    recommendation: 'Lỗi đã lặp qua nhiều lượt/agent; luật chữ + pattern chặn giúp không tái phạm.',
  }, now);
  await env.DB.batch([ev(env, now, 'kernel', 'KNOWLEDGE_REPEAT_ERROR', null, { ma_loi: sig, count, agents, cards: ids, decision_id })]);
  return { count, agents, decision_id };
}

/** Ghi nhận thẻ được trích dẫn (dùng cho lưu trữ 30 ngày). */
export async function markCited(env: Env, ids: string[], now: number): Promise<void> {
  const uniq = [...new Set(ids.filter((x) => /^KN-\d{8}-[A-Za-z0-9]{4,8}$/.test(x)))].slice(0, 50);
  if (!uniq.length) return;
  await env.DB.batch(uniq.map((id) => env.DB.prepare(
    'INSERT INTO knowledge_citations (knowledge_id, last_cited_at) VALUES (?, ?) ON CONFLICT(knowledge_id) DO UPDATE SET last_cited_at = excluded.last_cited_at, cite_count = cite_count + 1',
  ).bind(id, now)));
}

export function knIdsIn(text: string): string[] {
  return [...String(text ?? '').matchAll(/KN-\d{8}-[A-Za-z0-9]{4,8}/g)].map((m) => m[0]);
}

/** REDO: việc làm lại (QC trả về, hoặc id/tiêu đề có "redo", hoặc inputs.redo) chỉ nộp được khi đã có thẻ lỗi gắn task. */
export function isRedo(t: { id: string; row: { title: string; revisions: number }; inputs: Record<string, unknown> }): boolean {
  return t.row.revisions >= 1 || t.inputs.redo === true || /(^|[-_\s])redo([-_\s]|$)/i.test(t.id) || /\bredo\b/i.test(t.row.title);
}

export async function hasErrorCardFor(env: Env, taskIds: string[]): Promise<boolean> {
  const ids = [...new Set(taskIds.filter(Boolean))];
  if (!ids.length) return false;
  const r = await env.DB.prepare(
    `SELECT id FROM knowledge WHERE json_extract(tags, '$.loai') = 'loi' AND status NOT IN ('rejected','merged') AND task_id IN (${ids.map(() => '?').join(',')}) LIMIT 1`,
  ).bind(...ids).first();
  return Boolean(r);
}

/** Cron mỗi ngày: thẻ canonical không ai trích trong N ngày → stale (LƯU TRỮ); ô nào vượt trần → thẻ ít trích nhất → stale. */
export async function archiveKnowledge(env: Env, p: Policy, now: number): Promise<{ archived: string[]; capped: string[] }> {
  const c = knCfg(p);
  const exempt = c.archive_exempt_kinds;
  const cutoff = now - c.archive_after_days * DAY;
  const { results: old } = await env.DB.prepare(
    `SELECT k.id FROM knowledge k LEFT JOIN knowledge_citations c ON c.knowledge_id = k.id WHERE k.status = 'canonical'
       AND kind NOT IN (${exempt.map(() => '?').join(',') || "''"})
       AND COALESCE(json_extract(tags, '$.pin'), 0) NOT IN (1, 'true')
       AND COALESCE(json_extract(tags, '$.luat_nha'), 0) <> 1
       AND COALESCE(last_cited_at, reviewed_at, created_at) < ? LIMIT 500`,
  ).bind(...exempt, cutoff).all<{ id: string }>();
  const archived = old.map((r) => r.id);
  const capped: string[] = [];
  for (const [kind, cap] of Object.entries(c.caps)) {
    const { results: cells } = await env.DB.prepare(
      `SELECT COALESCE(domain,'') AS d, COALESCE(niche,'') AS n, COUNT(*) AS c FROM knowledge WHERE status = 'canonical' AND kind = ? GROUP BY 1, 2 HAVING c > ?`,
    ).bind(kind, cap).all<{ d: string; n: string; c: number }>();
    for (const cell of cells) {
      const { results: extra } = await env.DB.prepare(
        `SELECT k.id FROM knowledge k LEFT JOIN knowledge_citations c ON c.knowledge_id = k.id WHERE k.status = 'canonical' AND kind = ? AND COALESCE(domain,'') = ? AND COALESCE(niche,'') = ?
           AND COALESCE(json_extract(tags, '$.pin'), 0) NOT IN (1, 'true') AND COALESCE(json_extract(tags, '$.luat_nha'), 0) <> 1
         ORDER BY COALESCE(last_cited_at, reviewed_at, created_at) ASC LIMIT ?`,
      ).bind(kind, cell.d, cell.n, cell.c - cap).all<{ id: string }>();
      capped.push(...extra.map((r) => r.id).filter((id) => !archived.includes(id)));
    }
  }
  const all = [...archived, ...capped];
  for (let i = 0; i < all.length; i += 50) {
    const chunk = all.slice(i, i + 50);
    await env.DB.prepare(`UPDATE knowledge SET status = 'stale' WHERE status = 'canonical' AND id IN (${chunk.map(() => '?').join(',')})`).bind(...chunk).run();
  }
  if (all.length) await env.DB.batch([ev(env, now, 'kernel', 'KNOWLEDGE_ARCHIVED', null, { uncited: archived.length, over_cap: capped.length, ids: all.slice(0, 30) })]);
  return { archived, capped };
}

const KIND_VI: Record<string, string> = { lesson: 'Bài học', trend: 'Trend', lookalike: 'Mẫu tham khảo', playbook_patch: 'Luật/Playbook', fact: 'Sự thật', handoff: 'Bàn giao' };
const cell = (s: unknown, n = 90) => String(s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '/').slice(0, n);

/** KNOWLEDGE-MAP.md: LEARNED = chỉ thẻ đã duyệt (canonical); ĐỀ XUẤT = thẻ nháp chờ QC vùng, kèm file đích gợi ý. */
export async function knowledgeMapMd(env: Env, p: Policy, now: number): Promise<string> {
  const c = knCfg(p);
  const { results: learned } = await env.DB.prepare(
    `SELECT k.id, kind, title, domain, niche, tags, submitted_by, reviewed_at, c.last_cited_at, created_at FROM knowledge k
      LEFT JOIN knowledge_citations c ON c.knowledge_id = k.id WHERE status = 'canonical' ORDER BY COALESCE(domain,'~'), COALESCE(niche,'~'), kind, created_at DESC LIMIT 2000`,
  ).all<any>();
  const { results: drafts } = await env.DB.prepare(
    `SELECT id, kind, title, domain, niche, tags, evidence, submitted_by, created_at FROM knowledge WHERE status = 'draft' ORDER BY created_at DESC LIMIT 300`,
  ).all<any>();
  const { results: repeats } = await env.DB.prepare(
    `SELECT json_extract(tags, '$.ma_loi') AS sig, COUNT(*) AS n, COUNT(DISTINCT submitted_by) AS a FROM knowledge
      WHERE json_extract(tags, '$.loai') = 'loi' AND created_at >= ? AND status NOT IN ('rejected','merged') GROUP BY 1 HAVING n >= 2 OR a >= 2 ORDER BY n DESC LIMIT 30`,
  ).bind(now - c.repeat_window_days * DAY).all<any>();
  const stale = await env.DB.prepare("SELECT COUNT(*) AS n FROM knowledge WHERE status = 'stale'").first<{ n: number }>();

  const out: string[] = [
    '# KNOWLEDGE-MAP — BẢN ĐỒ TRI THỨC AI CORP',
    '',
    `> **${MAY_SINH}** · Sinh từ hub lúc ${vnStamp(now)} · Nguồn sự thật: hub (bảng knowledge). Muốn sửa thẻ → knowledge_submit / knowledge_review, không sửa file này.`,
    `> LEARNED = ${learned.length} thẻ đã duyệt · ĐỀ XUẤT chờ QC = ${drafts.length} · LƯU TRỮ = ${stale?.n ?? 0} · Lưu trữ tự động khi ${c.archive_after_days} ngày không ai trích dẫn; trend hết hạn sau ${p.trend_ttl_days} ngày.`,
    '',
    '## 1. LEARNED — tri thức chuẩn (đã QC vùng duyệt)',
  ];
  let group = '';
  for (const k of learned) {
    const g = `${k.domain ?? 'chung'} / ${k.niche ?? 'mọi ngách'}`;
    if (g !== group) {
      group = g;
      out.push('', `### ${g}`, '', '| Mã | Loại | Tiêu đề | Người nộp | Trích gần nhất |', '|---|---|---|---|---|');
    }
    const tags = parseJSON<Record<string, any>>(k.tags, {});
    const loai = tags.loai === 'loi' ? 'Thẻ lỗi' : KIND_VI[k.kind] ?? k.kind;
    out.push(`| ${k.id} | ${loai} | ${cell(k.title)} | ${k.submitted_by} | ${k.last_cited_at ? vnStamp(k.last_cited_at) : '-'} |`);
  }
  out.push('', '## 2. ĐỀ XUẤT — chờ QC vùng (chưa phải LEARNED)', '', '| Mã | Loại | Tiêu đề | Người nộp | File đích gợi ý |', '|---|---|---|---|---|');
  for (const d of drafts) {
    const ev = parseJSON<Record<string, any>>(d.evidence, {});
    const tags = parseJSON<Record<string, any>>(d.tags, {});
    const place = ev.placement ?? suggestPlacement({ kind: d.kind, title: d.title, domain: d.domain, niche: d.niche, tags, error: tags.loai === 'loi' });
    out.push(`| ${d.id} | ${tags.loai === 'loi' ? 'Thẻ lỗi' : KIND_VI[d.kind] ?? d.kind} | ${cell(d.title)} | ${d.submitted_by} | \`${place.file_dich}\` |`);
  }
  out.push('', `## 3. LỖI LẶP (${c.repeat_window_days} ngày)`, '');
  if (!repeats.length) out.push('Chưa có lỗi lặp.');
  else {
    out.push('| Mã lỗi | Số thẻ | Số agent |', '|---|---:|---:|');
    for (const r of repeats) out.push(`| ${cell(r.sig, 60)} | ${r.n} | ${r.a} |`);
  }
  out.push('');
  return out.join('\n');
}
