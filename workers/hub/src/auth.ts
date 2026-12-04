import type { Env } from './env';
import type { Trust } from './policy';
import { sha256Hex, timingSafeEqual } from './util';

export interface Actor {
  id: string;
  trust_tier: Trust;
  isFounder: boolean;
  /** Nhãn token đã dùng (agent_tokens.label) hoặc 'primary' cho token chính trong bảng agents. */
  token_label?: string;
}

/** Client tự khai danh tính (header X-Agent-Id) mà khác token → từ chối, để không ai dùng chung token mà không biết. */
export function claimedIdMismatch(req: Request, actor: Actor): string | null {
  const claimed = (req.headers.get('x-agent-id') ?? '').trim().toLowerCase();
  if (!claimed || actor.isFounder) return null;
  return claimed === actor.id ? null : claimed;
}

export async function authenticate(req: Request, env: Env, pathToken?: string): Promise<Actor | null> {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.get('authorization') ?? '');
  const token = (m?.[1] ?? pathToken ?? '').trim();
  if (!token) return null;
  if (env.ADMIN_TOKEN && timingSafeEqual(token, env.ADMIN_TOKEN)) return { id: 'founder', trust_tier: 'founder', isFounder: true };
  const hash = await sha256Hex(token);
  const row = await env.DB.prepare("SELECT id, trust_tier FROM agents WHERE token_hash = ? AND status = 'active'")
    .bind(hash).first<{ id: string; trust_tier: Trust }>();
  if (row) return { id: row.id, trust_tier: row.trust_tier, isFounder: row.trust_tier === 'founder', token_label: 'primary' };
  // Token phụ (mỗi agent/máy một token có nhãn). Bảng có thể chưa tồn tại nếu migration 0002 chưa chạy.
  const extra = await env.DB.prepare(
    `SELECT a.id, a.trust_tier, t.label FROM agent_tokens t JOIN agents a ON a.id = t.agent_id
     WHERE t.token_hash = ? AND t.revoked_at IS NULL AND a.status = 'active'`,
  ).bind(hash).first<{ id: string; trust_tier: Trust; label: string }>().catch(() => null);
  if (!extra) return null;
  const now = Date.now();
  await env.DB.prepare('UPDATE agent_tokens SET last_used_at = ? WHERE token_hash = ? AND (last_used_at IS NULL OR last_used_at < ?)')
    .bind(now, hash, now - 5 * 60_000).run().catch(() => null);
  return { id: extra.id, trust_tier: extra.trust_tier, isFounder: extra.trust_tier === 'founder', token_label: extra.label };
}

export function readKeyOk(req: Request, env: Env): boolean {
  if (!env.READ_KEY) return false;
  const url = new URL(req.url);
  const key = url.searchParams.get('key') ?? req.headers.get('x-read-key') ?? '';
  return timingSafeEqual(key, env.READ_KEY);
}

export async function hasCapability(env: Env, agentId: string, caps: string[]): Promise<boolean> {
  if (!caps.length) return true;
  const marks = caps.map(() => '?').join(',');
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM agent_capabilities WHERE agent_id = ? AND capability_id IN (${marks})`)
    .bind(agentId, ...caps).first<{ n: number }>();
  return (r?.n ?? 0) > 0;
}
