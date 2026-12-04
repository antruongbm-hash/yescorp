// v0.2.10: link file thành phẩm. Rút link bấm được từ bằng chứng (task_evidence.ref) và asset (assets.uri) của task.
// Nhận: URL http(s), drive:<id>, id Drive trần, AST-xxxxxxxx (tra assets.uri). Đường dẫn máy local (C:/…) không tính là link.
import type { Env } from './env';

const URL_RE = /https?:\/\/[^\s|,;()<>"']+/gi;
const DRIVE_PREFIX_RE = /\bdrive(?:_file)?:\s*([A-Za-z0-9_-]{20,})/gi;
const BARE_DRIVE_RE = /(?<![A-Za-z0-9_\/=.-])(1[A-Za-z0-9_-]{24,43})(?![A-Za-z0-9_-])/g;
const ASSET_RE = /\bAST-[0-9a-f]{8}\b/gi;
const LOCAL_RE = /(?:^|\s|:)(?:[A-Za-z]:[\\/]|\\\\|~\/|\/Users\/|\/home\/)/;

/** Id Drive: có chữ hoa, không phải UUID. */
const isDriveId = (s: string) => /[A-Z]/.test(s) && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(s);

export const driveUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;

/** Chuẩn hoá một uri asset (drive:<id>, r2:..., URL) thành link xem được, hoặc null. */
export function uriToLink(uri: string | null | undefined): string | null {
  if (!uri) return null;
  const u = uri.trim();
  if (/^https?:\/\//i.test(u)) return u;
  const d = /^drive(?:_file)?:\s*([A-Za-z0-9_-]{20,})/i.exec(u);
  if (d) return driveUrl(d[1]);
  if (/^1[A-Za-z0-9_-]{24,43}$/.test(u) && isDriveId(u)) return driveUrl(u);
  return null;
}

/** Mọi link trong một chuỗi bằng chứng. assets: map AST-id → uri. */
export function extractLinks(text: string | null | undefined, assets?: Map<string, string>): string[] {
  if (!text) return [];
  const out: string[] = [];
  const add = (l: string | null) => { if (l && !out.includes(l)) out.push(l); };
  let rest = String(text);
  for (const m of rest.match(URL_RE) ?? []) add(m.replace(/[.\]]+$/, ''));
  rest = rest.replace(URL_RE, ' ');
  rest = rest.replace(DRIVE_PREFIX_RE, (_, id: string) => { add(driveUrl(id)); return ' '; });
  for (const m of rest.matchAll(BARE_DRIVE_RE)) if (isDriveId(m[1])) add(driveUrl(m[1]));
  if (assets) for (const m of rest.match(ASSET_RE) ?? []) add(uriToLink(assets.get('AST-' + m.slice(4).toLowerCase())));
  return out;
}

export const looksLocalPath = (text: string | null | undefined) => Boolean(text && LOCAL_RE.test(String(text)));

export interface TaskLinks { links: string[]; localOnly: boolean }

/** Link thành phẩm theo task: asset đăng ký kèm task_id trước, rồi link trong bằng chứng (mới nhất trước). */
export async function linksByTask(env: Env, taskIds?: string[]): Promise<Map<string, TaskLinks>> {
  const assetRows = (await env.DB.prepare('SELECT id, uri, task_id FROM assets').all<{ id: string; uri: string; task_id: string | null }>()).results;
  const assets = new Map(assetRows.map((a) => [a.id, a.uri]));
  const filter = taskIds && taskIds.length ? taskIds : null;
  const want = filter ? new Set(filter) : null;
  const ev = (await env.DB.prepare('SELECT task_id, kind, ref FROM task_evidence ORDER BY id DESC').all<{ task_id: string; kind: string; ref: string }>()).results;
  const out = new Map<string, TaskLinks>();
  const get = (id: string) => { let v = out.get(id); if (!v) { v = { links: [], localOnly: false }; out.set(id, v); } return v; };
  const local = new Set<string>();
  for (const e of ev) {
    if (want && !want.has(e.task_id)) continue;
    const v = get(e.task_id);
    for (const l of extractLinks(e.ref, assets)) if (!v.links.includes(l)) v.links.push(l);
    if (looksLocalPath(e.ref)) local.add(e.task_id);
  }
  for (const a of assetRows) {
    if (!a.task_id || (want && !want.has(a.task_id))) continue;
    const l = uriToLink(a.uri);
    const v = get(a.task_id);
    if (l && !v.links.includes(l)) v.links.push(l);
  }
  for (const id of local) { const v = out.get(id)!; v.localOnly = v.links.length === 0; }
  return out;
}

/** Bằng chứng có ít nhất một link xem được (URL, Drive, asset đã có uri)? */
export async function evidenceHasLink(env: Env, evidence: { ref: string }[], taskId?: string): Promise<boolean> {
  const refs = evidence.map((e) => e.ref).join(' \n ');
  if (extractLinks(refs).length) return true;
  if (taskId) {
    // Asset đã asset_register kèm task_id của việc này cũng tính là link thành phẩm.
    const own = (await env.DB.prepare('SELECT uri FROM assets WHERE task_id = ?').bind(taskId).all<{ uri: string }>()).results;
    if (own.some((r) => uriToLink(r.uri))) return true;
  }
  const ids = [...new Set((refs.match(ASSET_RE) ?? []).map((s) => 'AST-' + s.slice(4).toLowerCase()))];
  if (!ids.length) return false;
  const rows = (await env.DB.prepare(`SELECT id, uri FROM assets WHERE id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all<{ id: string; uri: string }>()).results;
  return rows.some((r) => uriToLink(r.uri));
}
