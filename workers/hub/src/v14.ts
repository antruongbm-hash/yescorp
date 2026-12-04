// v0.2.14 — 4 điểm tối ưu do Muse đề xuất, CEO duyệt 03/12:
// (1) kiểm tra dữ liệu lúc tạo/sửa task, (2) người tạo được đọc/sửa task của mình,
// (3) người tạo được đưa lại bảng / huỷ (kèm superseded_by) task của mình, (4) system_log dài tự cắt + cổng bằng chứng dễ dùng.
import { ToolError } from './util';

const REF_KEYS = ['refs', 'ref', 'references', 'files', 'input_files', 'inputs_files', 'attachments'];
const LOCAL_PATH = /^(?:[a-zA-Z]:[\\/]|\/(?:Users|home|mnt|tmp|var)\/|~\/|file:\/\/)/;

/** Lấy Drive ID từ link Drive/Docs (…/d/<id>/…, ?id=<id>, /folders/<id>). */
export function driveIdFromUrl(url: string): string | null {
  const m = url.match(/\/(?:d|folders)\/([A-Za-z0-9_-]{15,})/) ?? url.match(/[?&]id=([A-Za-z0-9_-]{15,})/);
  return m ? m[1] : null;
}

function bad(msg: string): never {
  throw new ToolError('bad_input', msg);
}

/** Kiểm một ref: object {drive_id, url} hoặc chuỗi link Drive có ID. Trả về dạng chuẩn {drive_id, url, …}. */
function checkRef(r: unknown, where: string): Record<string, unknown> {
  if (typeof r === 'string') {
    const s = r.trim();
    if (LOCAL_PATH.test(s)) bad(`${where}: "${s.slice(0, 80)}" là đường dẫn trên máy, ghế khác không mở được. Tải lên Drive rồi ghi {"drive_id":"<id>","url":"https://drive.google.com/file/d/<id>/view"}.`);
    if (!/^https:\/\//.test(s)) bad(`${where}: "${s.slice(0, 80)}" không phải link. Mỗi ref cần {"drive_id":"<id>","url":"https://…"}.`);
    const id = driveIdFromUrl(s);
    if (!id) bad(`${where}: link "${s.slice(0, 80)}" không chứa Drive ID. Ghi dạng {"drive_id":"<id>","url":"${s.slice(0, 60)}"}.`);
    return { drive_id: id, url: s };
  }
  if (!r || typeof r !== 'object' || Array.isArray(r)) bad(`${where}: mỗi ref phải là object {"drive_id":"<id>","url":"https://…"}.`);
  const o = r as Record<string, unknown>;
  const url = typeof o.url === 'string' ? o.url.trim() : typeof o.link === 'string' ? o.link.trim() : '';
  let id = typeof o.drive_id === 'string' ? o.drive_id.trim() : typeof o.id === 'string' ? o.id.trim() : '';
  if (!url) bad(`${where}: thiếu "url" (link công khai https://…).`);
  if (LOCAL_PATH.test(url)) bad(`${where}: url "${url.slice(0, 80)}" là đường dẫn trên máy. Tải lên Drive rồi ghi link Drive.`);
  if (!/^https:\/\//.test(url)) bad(`${where}: url "${url.slice(0, 80)}" phải bắt đầu bằng https://.`);
  if (!id) id = driveIdFromUrl(url) ?? '';
  if (!id) bad(`${where}: thiếu "drive_id" (ID file Drive).`);
  return { ...o, drive_id: id, url };
}

/**
 * Kiểm dữ liệu đầu vào của task_create/task_update. Sai → ném bad_input kèm lý do rõ, ví dụ sửa.
 * Trả về inputs đã chuẩn hoá ref (chuỗi link Drive → {drive_id,url}).
 */
export function validateTaskSpec(a: Record<string, unknown>, opts: { partial?: boolean } = {}): Record<string, unknown> | undefined {
  if (a.inputs !== undefined && a.inputs !== null) {
    if (typeof a.inputs !== 'object' || Array.isArray(a.inputs)) {
      bad('inputs phải là object JSON, ví dụ {"kol_id":"tram-anh","refs":[{"drive_id":"<id>","url":"https://drive.google.com/file/d/<id>/view"}]}. Không ghi inputs dạng câu chữ.');
    }
  }
  for (const k of ['acceptance', 'evidence_required', 'required_caps', 'depends_on', 'required_creds']) {
    const v = a[k];
    if (v === undefined || v === null) continue;
    if (!Array.isArray(v)) bad(`${k} phải là mảng chuỗi, ví dụ ["tiêu chí 1","tiêu chí 2"]. Đang gửi ${typeof v}.`);
    const nonStr = (v as unknown[]).findIndex((x) => typeof x !== 'string' || !x.trim());
    if (nonStr >= 0) bad(`${k}[${nonStr}] phải là chuỗi không rỗng.`);
  }
  if (a.inputs === undefined || a.inputs === null) return opts.partial ? undefined : {};
  const inputs: Record<string, unknown> = { ...(a.inputs as Record<string, unknown>) };
  for (const key of REF_KEYS) {
    if (!(key in inputs)) continue;
    const v = inputs[key];
    const list = Array.isArray(v) ? v : [v];
    inputs[key] = list.map((r, i) => checkRef(r, `inputs.${key}${Array.isArray(v) ? `[${i}]` : ''}`));
  }
  for (const [k, v] of Object.entries(inputs)) {
    if (typeof v === 'string' && LOCAL_PATH.test(v.trim())) {
      bad(`inputs.${k} = "${v.slice(0, 80)}" là đường dẫn trên máy, ghế khác không mở được. Tải lên Drive rồi đưa vào inputs.refs dạng {"drive_id","url"}.`);
    }
  }
  return inputs;
}

/** Cắt dòng SYSTEM-LOG dài thành nhiều phần ≤ size ký tự, ưu tiên cắt ở xuống dòng/khoảng trắng. */
export function splitLog(line: string, size = 1500, maxParts = 6): string[] {
  const parts: string[] = [];
  let rest = line.trim();
  while (rest.length > 0 && parts.length < maxParts) {
    if (rest.length <= size) { parts.push(rest); rest = ''; break; }
    let cut = rest.lastIndexOf('\n', size);
    if (cut < size * 0.5) cut = rest.lastIndexOf(' ', size);
    if (cut < size * 0.5) cut = size;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest.length > 0) parts[parts.length - 1] += ' …(cắt bớt)';
  return parts.length > 1 ? parts.map((p, i) => `(${i + 1}/${parts.length}) ${p}`) : parts;
}

/**
 * Chuẩn hoá evidence agent gửi: chuỗi → {kind:'link', ref}; ref là mảng → nối dấu phẩy;
 * object thiếu ref nhưng có url/link/id/drive_id → lấy làm ref; thiếu kind → 'link'.
 */
export function normalizeEvidence(raw: unknown): { kind: string; ref: string; for?: unknown }[] {
  const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : typeof raw === 'string' ? [raw] : [];
  const out: { kind: string; ref: string; for?: unknown }[] = [];
  for (const e of list) {
    if (typeof e === 'string') { if (e.trim()) out.push({ kind: 'link', ref: e.trim() }); continue; }
    if (!e || typeof e !== 'object') continue;
    const o = e as Record<string, unknown>;
    let ref: unknown = o.ref ?? o.url ?? o.link ?? o.drive_id ?? o.id ?? o.value;
    if (Array.isArray(ref)) ref = ref.map(String).join(', ');
    if (typeof ref === 'number') ref = String(ref);
    if (typeof ref !== 'string' || !ref.trim()) continue;
    const kind = typeof o.kind === 'string' && o.kind.trim() ? o.kind : typeof o.for === 'string' ? o.for : 'link';
    out.push({ ...(o as object), kind, ref: ref.trim() } as { kind: string; ref: string; for?: unknown });
  }
  return out;
}
