// AI CORP OS hub — Cloudflare Worker. Code điều phối, AI phán đoán, Founder đặt luật.
import type { Env } from './env';
import { authenticate, claimedIdMismatch, readKeyOk } from './auth';
import { runSweep } from './cron';
import { flushUsage, meteredEnv, type UsageAcc } from './usage';
import { ev, loadPolicy } from './db';
import { knowledgeMapMd } from './errorcards';
import { handleMcp } from './mcp';
import { bantinMd, currentStateMd, ledgerCsv, stateJson } from './projections';
import { sheetCsv } from './sheets';
import { handleTelegram } from './telegram';
import { handleAgentBot } from './agentbots';
import { hubHookUrl, tgRaw, tgWebhookInfo, WEBHOOK_SECRET_RE } from './tg';
import { HttpError, json, randomToken, sha256Hex, text } from './util';

async function admin(req: Request, env: Env, path: string, now: number): Promise<Response> {
  const actor = await authenticate(req, env);
  if (!actor?.isFounder) throw new HttpError(401, 'Cần ADMIN_TOKEN');
  const body = req.method === 'POST' ? ((await req.json().catch(() => ({}))) as Record<string, any>) : {};

  // Cấp lại token cho agent (token cũ mất hiệu lực ngay)
  let m = /^\/api\/admin\/agents\/([a-z0-9-]+)\/token$/.exec(path);
  if (m && req.method === 'POST') {
    const token = randomToken();
    const r = await env.DB.prepare('UPDATE agents SET token_hash = ? WHERE id = ?').bind(await sha256Hex(token), m[1]).run();
    if (r.meta.changes !== 1) throw new HttpError(404, 'Không có agent');
    await env.DB.batch([ev(env, now, 'founder', 'TOKEN_ISSUED', null, { agent: m[1] })]);
    return json({ agent_id: m[1], token, note: 'Token chỉ hiện một lần. Đặt vào cấu hình MCP của agent.' });
  }
  // Cấp thêm token có nhãn (KHÔNG thu hồi token cũ) — dùng để tách danh tính từng agent/máy
  m = /^\/api\/admin\/agents\/([a-z0-9-]+)\/tokens$/.exec(path);
  if (m && req.method === 'POST') {
    const exists = await env.DB.prepare('SELECT id FROM agents WHERE id = ?').bind(m[1]).first();
    if (!exists) throw new HttpError(404, 'Không có agent');
    const label = String(body.label ?? 'default').replace(/[^\w.-]/g, '').slice(0, 40) || 'default';
    const token = randomToken();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO agent_tokens (token_hash, agent_id, label, created_at) VALUES (?, ?, ?, ?)').bind(await sha256Hex(token), m[1], label, now),
      ev(env, now, 'founder', 'TOKEN_ISSUED', null, { agent: m[1], label, kind: 'extra' }),
    ]);
    return json({ agent_id: m[1], label, token, note: 'Token chỉ hiện một lần. Đặt vào cấu hình MCP của đúng agent này.' });
  }
  if (m && req.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT label, created_at, last_used_at, revoked_at FROM agent_tokens WHERE agent_id = ? ORDER BY created_at').bind(m[1]).all();
    return json({ agent_id: m[1], tokens: results });
  }
  m = /^\/api\/admin\/agents\/([a-z0-9-]+)\/tokens\/revoke$/.exec(path);
  if (m && req.method === 'POST') {
    const label = String(body.label ?? '');
    if (!label) throw new HttpError(400, 'Thiếu label');
    await env.DB.batch([
      env.DB.prepare('UPDATE agent_tokens SET revoked_at = ? WHERE agent_id = ? AND label = ? AND revoked_at IS NULL').bind(now, m[1], label),
      ev(env, now, 'founder', 'TOKEN_REVOKED', null, { agent: m[1], label }),
    ]);
    return json({ ok: true });
  }
  // Telegram webhook của bot sự kiện (TG_BOT_TOKEN): chỉ Founder, gọi từ trong worker, không trả token.
  if (path === '/api/admin/tg/webhook-info' && req.method === 'GET') return json(await tgWebhookInfo(env));
  if (path === '/api/admin/tg/set-webhook' && req.method === 'POST') {
    if (!env.TG_BOT_TOKEN) throw new HttpError(400, 'Chưa có secret TG_BOT_TOKEN');
    if (!env.TG_WEBHOOK_SECRET || !WEBHOOK_SECRET_RE.test(env.TG_WEBHOOK_SECRET)) {
      throw new HttpError(400, 'Cần đặt secret TG_WEBHOOK_SECRET (chuỗi ngẫu nhiên ≥16 ký tự, chỉ A-Z a-z 0-9 _ -) trước, nếu không hub sẽ từ chối mọi update.');
    }
    // v0.2.3: luôn trỏ về hub (HUB_PUBLIC_URL), kể cả khi gọi qua worker đứng trước.
    const hookUrl = hubHookUrl(env, req.url);
    const set = await tgRaw(env, 'setWebhook', {
      url: hookUrl,
      secret_token: env.TG_WEBHOOK_SECRET,
      allowed_updates: ['message', 'callback_query', 'message_reaction'],
      // v0.2.3: bỏ các lần bấm cũ dồn lại lúc chuyển từ polling; một kết nối để không xử lý song song.
      drop_pending_updates: body.drop_pending_updates !== false,
      max_connections: 1,
    });
    await env.DB.batch([ev(env, now, 'founder', 'TG_WEBHOOK_SET', null, { url: hookUrl, ok: set.ok, description: set.description ?? null })]);
    return json({ set: { ok: set.ok, description: set.description ?? null }, info: await tgWebhookInfo(env) });
  }
  if (path === '/api/admin/tg/delete-webhook' && req.method === 'POST') {
    const del = await tgRaw(env, 'deleteWebhook', { drop_pending_updates: false });
    await env.DB.batch([ev(env, now, 'founder', 'TG_WEBHOOK_DELETED', null, { ok: del.ok })]);
    return json({ deleted: { ok: del.ok, description: del.description ?? null }, info: await tgWebhookInfo(env) });
  }
  // Báo deploy lỗi/thành công (script deploy gọi) → cảnh báo khẩn
  if (path === '/api/admin/deploy_report' && req.method === 'POST') {
    const status = body.status === 'ok' ? 'ok' : 'failed';
    await env.DB.batch([ev(env, now, 'founder', status === 'ok' ? 'DEPLOY_OK' : 'DEPLOY_FAILED', null, { target: String(body.target ?? 'aicorp-hub').slice(0, 60), note: String(body.note ?? '').slice(0, 300) })]);
    return json({ ok: true });
  }
  // Cấp / thu quyền truy cập
  m = /^\/api\/admin\/agents\/([a-z0-9-]+)\/credentials$/.exec(path);
  if (m && req.method === 'POST') {
    const cred = String(body.credential ?? '');
    if (!cred) throw new HttpError(400, 'Thiếu credential');
    const sql = body.revoke
      ? 'DELETE FROM agent_credentials WHERE agent_id = ? AND credential = ?'
      : 'INSERT OR IGNORE INTO agent_credentials (agent_id, credential) VALUES (?, ?)';
    await env.DB.batch([env.DB.prepare(sql).bind(m[1], cred), ev(env, now, 'founder', body.revoke ? 'CREDENTIAL_REVOKED' : 'CREDENTIAL_GRANTED', null, { agent: m[1], credential: cred })]);
    return json({ ok: true });
  }
  // Sửa luật (hiến pháp dạng máy đọc)
  if (path === '/api/admin/policies' && req.method === 'POST') {
    const key = String(body.key ?? '');
    if (!key || body.value === undefined) throw new HttpError(400, 'Cần key và value');
    await env.DB.batch([
      env.DB.prepare('INSERT INTO policies (key, value, updated_by, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at')
        .bind(key, JSON.stringify(body.value), 'founder', now),
      ev(env, now, 'founder', 'POLICY_CHANGED', null, { key, value: body.value }),
    ]);
    return json({ ok: true });
  }
  // Đình chỉ / kích hoạt agent
  m = /^\/api\/admin\/agents\/([a-z0-9-]+)\/status$/.exec(path);
  if (m && req.method === 'POST') {
    const status = String(body.status ?? '');
    if (!['active', 'suspended', 'retired'].includes(status)) throw new HttpError(400, 'status không hợp lệ');
    await env.DB.batch([env.DB.prepare('UPDATE agents SET status = ? WHERE id = ?').bind(status, m[1]), ev(env, now, 'founder', 'AGENT_STATUS', null, { agent: m[1], status })]);
    return json({ ok: true });
  }
  // Chạy cron ngay (để kiểm thử)
  if (path === '/api/admin/sweep' && req.method === 'POST') return json(await runSweep(env, now));
  throw new HttpError(404, 'Không có endpoint admin này');
}

export default {
  async fetch(req: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const now = Date.now();
    const acc: UsageAcc = { reads: 0, writes: 0 };
    try {
      return await handle(req, meteredEnv(env, acc), now);
    } finally {
      const p = flushUsage(env, now, acc, 1);
      if (ctx) ctx.waitUntil(p); else await p;
    }
  },

  async scheduled(_c: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const now = Date.now();
    const acc: UsageAcc = { reads: 0, writes: 0 };
    ctx.waitUntil(runSweep(meteredEnv(env, acc), now).finally(() => flushUsage(env, now, acc, 1)));
  },
};

async function handle(req: Request, env: Env, now: number): Promise<Response> {
  {
    const url = new URL(req.url);
    const path = url.pathname;
    try {
      if (path === '/' || path === '/health') return json({ ok: true, service: 'aicorp-hub', version: '0.2.21', time: new Date(now).toISOString() });
      // /mcp dùng header Authorization: Bearer <token>. /mcp/t/<token> cho client không đặt được header (giữ URL như mật khẩu).
      const mcpPath = /^\/mcp(?:\/t\/([A-Za-z0-9_-]{20,}))?$/.exec(path);
      if (mcpPath) {
        const actor = await authenticate(req, env, mcpPath[1]);
        if (!actor) return json({ error: 'unauthorized' }, 401, { 'www-authenticate': 'Bearer' });
        const claimed = claimedIdMismatch(req, actor);
        if (claimed) {
          await env.DB.batch([ev(env, now, actor.id, 'IDENTITY_MISMATCH', null, { claimed, token_label: actor.token_label ?? null })]);
          return json({ error: 'identity_mismatch', message: `Token này thuộc '${actor.id}', không phải '${claimed}'. Xin token riêng.` }, 403);
        }
        return await handleMcp(req, env, actor, now);
      }
      if (path === '/telegram/webhook' && req.method === 'POST') return await handleTelegram(req, env, now);
      const agentHook = /^\/api\/tg\/agent\/([a-z0-9-]{1,41})$/.exec(path);
      if (agentHook && req.method === 'POST') return await handleAgentBot(req, env, agentHook[1], now);
      if (path.startsWith('/api/admin/')) return await admin(req, env, path, now);
      if (path.startsWith('/api/')) {
        if (!readKeyOk(req, env)) return json({ error: 'cần key chỉ-đọc' }, 401);
        if (path === '/api/state.json') return json(await stateJson(env, now), 200, { 'access-control-allow-origin': '*' });
        if (path === '/api/ledger.csv') return text(await ledgerCsv(env), 200, 'text/csv; charset=utf-8');
        if (path === '/api/bantin.md') return text(await bantinMd(env, now, Number(url.searchParams.get('days') ?? 3)), 200, 'text/markdown; charset=utf-8');
        const sheet = /^\/api\/sheet\/([a-z_]+)\.csv$/.exec(path);
        if (sheet) {
          const body = await sheetCsv(env, now, sheet[1]);
          return body === null ? json({ error: 'not_found' }, 404) : text(body, 200, 'text/csv; charset=utf-8');
        }
        if (path === '/api/current_state.md') return text(await currentStateMd(env, now), 200, 'text/markdown; charset=utf-8');
        if (path === '/api/knowledge-map.md') return text(await knowledgeMapMd(env, await loadPolicy(env), now), 200, 'text/markdown; charset=utf-8');
      }
      return json({ error: 'not_found' }, 404);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error('unhandled', e);
      return json({ error: 'internal' }, 500);
    }
  }
}
