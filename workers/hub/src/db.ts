import type { Env } from './env';
import { DEFAULT_POLICY, type AgentView, type CapStat, type Policy, type TaskState, type TaskView, type Risk, type Trust } from './policy';
import { parseJSON } from './util';

export async function loadPolicy(env: Env): Promise<Policy> {
  const { results } = await env.DB.prepare('SELECT key, value FROM policies').all<{ key: string; value: string }>();
  const p: Record<string, unknown> = { ...DEFAULT_POLICY };
  for (const r of results) p[r.key] = parseJSON(r.value, p[r.key]);
  return p as unknown as Policy;
}

export function ev(env: Env, ts: number, actor: string, type: string, taskId: string | null, payload: unknown = {}): D1PreparedStatement {
  return env.DB.prepare('INSERT INTO events (ts, actor, type, task_id, payload) VALUES (?, ?, ?, ?, ?)').bind(
    ts, actor, type, taskId, JSON.stringify(payload ?? {}),
  );
}

export interface TaskRow {
  id: string;
  type: string;
  title: string;
  project: string | null;
  state: TaskState;
  risk_tier: Risk;
  exec_tier: string;
  model_lane: string;
  required_caps: string;
  required_creds: string;
  inputs: string;
  acceptance: string;
  evidence_required: string;
  verifier_cap: string | null;
  producer_id: string | null;
  owner_id: string | null;
  lease_until: number | null;
  sla_start: number;
  deliver_by: number | null;
  nudged_at: number | null;
  overdue_alerted: number;
  revisions: number;
  reclaims: number;
  block_code: string | null;
  block_note: string | null;
  parent_id: string | null;
  depends_on: string;
  last_progress_at: number | null;
  handoff_note: string | null;
  created_by: string;
  created_at: number;
  updated_at: number;
}

export interface Task extends TaskView {
  row: TaskRow;
  acceptance: string[];
  evidence_required: string[];
  depends_on: string[];
}

export function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    type: row.type,
    state: row.state,
    risk_tier: row.risk_tier,
    required_caps: parseJSON<string[]>(row.required_caps, []),
    required_creds: parseJSON<string[]>(row.required_creds, []),
    inputs: parseJSON<Record<string, unknown>>(row.inputs, {}),
    acceptance: parseJSON<string[]>(row.acceptance, []),
    evidence_required: parseJSON<string[]>(row.evidence_required, []),
    depends_on: parseJSON<string[]>(row.depends_on, []),
    row,
  };
}

export async function getTask(env: Env, id: string): Promise<Task | null> {
  const row = await env.DB.prepare('SELECT * FROM tasks WHERE id = ?').bind(id).first<TaskRow>();
  return row ? toTask(row) : null;
}

export async function depsDone(env: Env, deps: string[]): Promise<boolean> {
  if (!deps.length) return true;
  const marks = deps.map(() => '?').join(',');
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM tasks WHERE state = 'DONE' AND id IN (${marks})`).bind(...deps).first<{ n: number }>();
  return (r?.n ?? 0) === deps.length;
}

interface AgentRow {
  id: string;
  trust_tier: Trust;
  status: string;
  availability: string;
  max_concurrent: number;
}

async function buildViews(env: Env, agents: AgentRow[]): Promise<AgentView[]> {
  if (!agents.length) return [];
  const ids = agents.map((a) => a.id);
  const marks = ids.map(() => '?').join(',');
  // v0.2.20: task coordinate (giấy tờ/điều phối, báo đã đọc) không chiếm sức chứa — sức chứa chỉ giữ cho việc sản xuất/QC.
  const [caps, creds, active, trials] = await Promise.all([
    env.DB.prepare(`SELECT agent_id, capability_id, declared, quality, on_time, tasks_done FROM agent_capabilities WHERE agent_id IN (${marks})`)
      .bind(...ids).all<{ agent_id: string; capability_id: string } & CapStat>(),
    env.DB.prepare(`SELECT agent_id, credential FROM agent_credentials WHERE agent_id IN (${marks})`)
      .bind(...ids).all<{ agent_id: string; credential: string }>(),
    env.DB.prepare(`SELECT owner_id, COUNT(*) AS n FROM tasks WHERE state = 'CLAIMED' AND type <> 'coordinate' AND owner_id IN (${marks}) GROUP BY owner_id`)
      .bind(...ids).all<{ owner_id: string; n: number }>(),
    env.DB.prepare(`SELECT substr(id, 7, length(id) - 6) AS rest, state FROM tasks WHERE id LIKE 'TRIAL-%' AND state NOT IN ('DONE','CANCELLED')`)
      .all<{ rest: string; state: string }>(),
  ]);
  return agents.map((a) => ({
    id: a.id,
    trust_tier: a.trust_tier,
    status: a.status,
    availability: a.availability,
    max_concurrent: a.max_concurrent,
    active_count: active.results.find((r) => r.owner_id === a.id)?.n ?? 0,
    trials_pending: trials.results.filter((r) => r.rest.startsWith(`${a.id}-`)).length,
    caps: Object.fromEntries(
      caps.results.filter((c) => c.agent_id === a.id).map((c) => [c.capability_id, { declared: c.declared, quality: c.quality, on_time: c.on_time, tasks_done: c.tasks_done }]),
    ),
    creds: creds.results.filter((c) => c.agent_id === a.id).map((c) => c.credential),
  }));
}

export async function loadAgentView(env: Env, id: string): Promise<AgentView | null> {
  const a = await env.DB.prepare('SELECT id, trust_tier, status, availability, max_concurrent FROM agents WHERE id = ?').bind(id).first<AgentRow>();
  if (!a) return null;
  return (await buildViews(env, [a]))[0];
}

export async function loadAgentViews(env: Env): Promise<AgentView[]> {
  const { results } = await env.DB.prepare(
    "SELECT id, trust_tier, status, availability, max_concurrent FROM agents WHERE status = 'active' AND trust_tier <> 'founder'",
  ).all<AgentRow>();
  return buildViews(env, results);
}

/** Cập nhật điểm EMA của agent cho mọi năng lực mà task yêu cầu. */
export function capScoreStmts(env: Env, agentId: string, caps: string[], field: 'quality' | 'on_time', outcome: number, countDone: boolean): D1PreparedStatement[] {
  return caps.map((cap) =>
    env.DB.prepare(
      `UPDATE agent_capabilities SET ${field} = ROUND(${field} * 0.8 + ? * 0.2, 4)${countDone ? ', tasks_done = tasks_done + 1' : ''}
       WHERE agent_id = ? AND capability_id = ?`,
    ).bind(outcome, agentId, cap),
  );
}
