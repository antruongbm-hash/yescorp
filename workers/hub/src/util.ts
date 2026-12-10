export const MIN = 60_000;
export const HOUR = 3_600_000;
export const DAY = 86_400_000;
const VN_OFFSET = 7 * HOUR; // Việt Nam không có giờ mùa hè

export function vnDate(ts: number): string {
  return new Date(ts + VN_OFFSET).toISOString().slice(0, 10);
}
export function vnTime(ts: number): string {
  return new Date(ts + VN_OFFSET).toISOString().slice(11, 16);
}
export function vnStamp(ts: number | null | undefined): string {
  return ts ? `${vnDate(ts)} ${vnTime(ts)}` : '';
}
/** Mốc 00:00 giờ Việt Nam của ngày chứa ts. */
export function vnDayStart(ts: number): number {
  return Date.parse(`${vnDate(ts)}T00:00:00+07:00`);
}

export function parseJSON<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : [];
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomToken(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  let bin = '';
  for (const b of buf) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function shortId(len = 6): string {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => alphabet[b % alphabet.length]).join('');
}

/** JSON với khóa sắp xếp ổn định — dùng để băm gói DNA. */
export function canonicalJSON(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJSON).join(',')}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalJSON(obj[k])}`)
    .join(',')}}`;
}

export function slugify(s: string, max = 40): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max);
}

/** Khoảng cách Hamming giữa hai hash hình ảnh 64-bit dạng hex. */
export function hamming64(a: string, b: string): number {
  if (!/^[0-9a-f]{16}$/i.test(a) || !/^[0-9a-f]{16}$/i.test(b)) return 64;
  let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let n = 0;
  while (x > 0n) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Nhận ISO string hoặc epoch ms; trả epoch ms hoặc null. */
export function toMs(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    // v0.2.17: chuỗi giờ không ghi múi giờ = giờ Việt Nam (+07:00), không phải UTC.
    // "2026-12-05 12:00" → 12:00 ICT; "2026-12-05" → 23:59 ICT (hết ngày); chuỗi có Z/±hh:mm giữ nguyên.
    let v = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) v += 'T23:59:00+07:00';
    else if (/^\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(v)) {
      const [d, tm] = v.split(/[ T]/);
      v = `${d}T${tm.length === 4 ? '0' + tm : tm}+07:00`;
    }
    const t = Date.parse(v);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}

/** v0.2.17: đọc lại mốc giờ dạng ISO kèm múi giờ VN, vd 2026-12-05T12:00:00+07:00. */
export function vnIso(ms: number | null | undefined): string | null {
  if (ms === null || ms === undefined) return null;
  return new Date(ms + 7 * 3600_000).toISOString().slice(0, 19) + '+07:00';
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Lỗi nghiệp vụ trả về cho agent (không phải lỗi hệ thống). */
export class ToolError extends Error {
  constructor(public code: string, message: string, public detail?: unknown) {
    super(message);
  }
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  });
}

export function text(body: string, status = 200, contentType = 'text/plain; charset=utf-8'): Response {
  return new Response(body, { status, headers: { 'content-type': contentType } });
}
