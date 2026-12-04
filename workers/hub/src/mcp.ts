// MCP qua Streamable HTTP (JSON-RPC 2.0, trả JSON). Không cần thư viện ngoài.
import type { Env } from './env';
import type { Actor } from './auth';
import { loadPolicy } from './db';
import { TOOLS } from './tools';
import { json, ToolError } from './util';

const SUPPORTED = ['2025-11-25', '2025-06-18', '2025-03-26'];
const INSTRUCTIONS =
  'AI CORP OS hub. Vòng làm việc: task_list_eligible → task_claim → context_packet → làm → task_deliver (kèm bằng chứng). ' +
  'Hết quota: agent_quota(exhausted) kèm ghi chú bàn giao. Học được gì: knowledge_submit. Ảnh: dna_get_pack trước khi sinh, asset_register sau khi sinh.';

interface RpcMsg {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: any;
}

async function handleOne(msg: RpcMsg, env: Env, actor: Actor, now: number): Promise<object | null> {
  const isNotification = msg.id === undefined || msg.id === null;
  const reply = (result: unknown) => ({ jsonrpc: '2.0', id: msg.id, result });
  const fail = (code: number, message: string, data?: unknown) => ({ jsonrpc: '2.0', id: msg.id ?? null, error: { code, message, data } });

  if (msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return isNotification ? null : fail(-32600, 'Invalid Request');
  if (isNotification) return null; // notifications/initialized, notifications/cancelled ...

  switch (msg.method) {
    case 'initialize': {
      const asked = msg.params?.protocolVersion;
      return reply({
        protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[1],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'aicorp-hub', version: '0.2.2' },
        instructions: `${INSTRUCTIONS} Bạn đang đăng nhập là: ${actor.id} (${actor.trust_tier}).`,
      });
    }
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === msg.params?.name);
      if (!tool) return fail(-32602, `Unknown tool: ${String(msg.params?.name)}`);
      try {
        const policy = await loadPolicy(env);
        const result = await tool.handler({ env, actor, now, policy }, msg.params?.arguments ?? {});
        return reply({ content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], structuredContent: result });
      } catch (e) {
        if (e instanceof ToolError) {
          return reply({ isError: true, content: [{ type: 'text', text: JSON.stringify({ error: e.code, message: e.message, detail: e.detail ?? null }) }] });
        }
        console.error('tool_crash', tool.name, e);
        return reply({ isError: true, content: [{ type: 'text', text: JSON.stringify({ error: 'internal', message: 'Lỗi hệ thống, đã ghi log.' }) }] });
      }
    }
    default:
      return fail(-32601, `Method not found: ${msg.method}`);
  }
}

export async function handleMcp(req: Request, env: Env, actor: Actor, now: number): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { allow: 'POST' } });
  const body = (await req.json().catch(() => undefined)) as RpcMsg | RpcMsg[] | undefined;
  if (body === undefined) return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map((m) => handleOne(m, env, actor, now)))).filter(Boolean);
    return out.length ? json(out) : new Response(null, { status: 202 });
  }
  const out = await handleOne(body, env, actor, now);
  return out ? json(out) : new Response(null, { status: 202 });
}
