// Logic thuần (không I/O): vòng đời task, ai được nhận việc, chấm điểm, SLA, thăng hạng.
import { asStringArray } from './util';

export type TaskState =
  | 'NEW' | 'CLAIMED' | 'DELIVERED' | 'QC_PASS' | 'QC_FAIL' | 'APPROVED'
  | 'PUBLISHED' | 'DONE' | 'BLOCKED' | 'ESCALATED' | 'CANCELLED';
export type Trust = 'probation' | 'member' | 'trusted' | 'founder' | 'system';
export type Risk = 'T0' | 'T1' | 'T2' | 'T3';

export const TRUST_RANK: Record<Trust, number> = { probation: 0, member: 1, trusted: 2, founder: 3, system: 3 };

export interface CapStat {
  declared: number;
  quality: number;
  on_time: number;
  tasks_done: number;
}
export interface AgentView {
  id: string;
  trust_tier: Trust;
  status: string;
  availability: string;
  max_concurrent: number;
  active_count: number;
  /** Số bài thử năng lực chưa xong; còn bài thử thì chưa được nhận việc thật. */
  trials_pending?: number;
  caps: Record<string, CapStat>;
  creds: string[];
}
export interface TaskView {
  id: string;
  type: string;
  state: TaskState;
  risk_tier: Risk;
  required_caps: string[];
  required_creds: string[];
  inputs: Record<string, unknown>;
}

export interface Policy {
  lease_minutes: number;
  qc_sla_minutes: number;
  nudge_ratio: number;
  max_revisions: number;
  max_reclaims: number;
  heartbeat_stale_min: number;
  risk_min_trust: Record<Risk, Trust>;
  score_weights: { skill: number; on_time: number; quality: number; load: number; cost: number };
  outfit_repeat_days: number;
  daily_target_usd: number;
  digest_time_vn: string;
  coverage_time_vn: string;
  promotion: { member: { tasks: number; quality: number; on_time: number }; trusted: { tasks: number; incidents: number } };
  max_subtasks: number;
  trend_ttl_days: number;
  radar_cadence_days: number;
  knowledge_vocab: Record<string, string[]>;
  onboarding_trials_per_cap: number;
  /** Ai giữ năng lực order.content được tạo task gốc có type bắt đầu bằng các tiền tố này… */
  order_type_prefixes: string[];
  /** …và chỉ giao cho các agent này (ví dụ Muse lên order cho Antigravity sản xuất). */
  order_assignees: string[];
  /** Agent nào được gọi ceo_digest. */
  ceo_agents: string[];
  /** Luật Huynh 01/12: agent build chính còn dưới N% quota → việc build chuyển sang agent dự phòng, giữ quota cho media. */
  build_routing: { primary: string; backup: string; below_pct: number; caps: string[]; type_prefixes: string[] };
  /** Agent im quá số phút này (heartbeat) thì báo khẩn. */
  silent_alert_min: number;
  /** v0.2.3: tên trong ngoặc vuông đầu tiêu đề → agent nhận. Ví dụ "[Muse] …", "[CEO → FORGE] …". */
  assignee_aliases: Record<string, string>;
  /** v0.2.3: tối đa số task NEW đang chờ một agent. Vượt thì task_create từ chối (force=true để ép). */
  backlog_cap_per_agent: number;
  /** v0.2.3: số vòng Founder bấm "Sửa lại" tối đa cho một ảnh gốc; tới ngưỡng thì xin quyết định thay vì giao sửa tiếp. */
  revise_max_rounds: number;
  /** v0.2.5: luật nhà ngắn, trả trong whoami + context_packet để mọi agent đều thấy (đổi = deploy/migration, tức Founder duyệt). */
  house_rules: string[];
  /** v0.2.5: decision_request chỉ lên Founder khi category thuộc danh sách này; còn lại về CEO (ceo_decider) duyệt. */
  founder_decision_categories: string[];
  ceo_decider: string;
  /** v0.2.6: bật thì cron tự nối webhook bot về hub khi chưa trỏ đúng (Founder duyệt 01/12). */
  tg_webhook_autoset: boolean;
  /** v0.2.12: việc CLAIMED quá số giờ này không có task_progress thì thu hồi về bảng (heartbeat không tính là tiến độ). 0 = tắt. */
  stale_progress_hours: number;
}

export const DEFAULT_POLICY: Policy = {
  // v0.2.3: 30 → 90 phút; heartbeat cũng gia hạn lease nên agent còn sống không bị thu hồi việc.
  lease_minutes: 90,
  qc_sla_minutes: 120,
  nudge_ratio: 0.5,
  max_revisions: 2,
  max_reclaims: 2,
  heartbeat_stale_min: 15,
  risk_min_trust: { T0: 'probation', T1: 'member', T2: 'member', T3: 'trusted' },
  score_weights: { skill: 0.4, on_time: 0.25, quality: 0.2, load: 0.1, cost: 0.05 },
  outfit_repeat_days: 7,
  daily_target_usd: 2950,
  digest_time_vn: '21:57',
  coverage_time_vn: '06:00',
  promotion: { member: { tasks: 20, quality: 0.85, on_time: 0.9 }, trusted: { tasks: 60, incidents: 0 } },
  max_subtasks: 8,
  trend_ttl_days: 14,
  radar_cadence_days: 1,
  knowledge_vocab: {},
  onboarding_trials_per_cap: 1,
  order_type_prefixes: ['content.', 'produce.', 'order.', 'visual.', 'video.', 'media.'],
  order_assignees: ['antigravity'],
  ceo_agents: ['claude'],
  silent_alert_min: 30,
  assignee_aliases: {
    antigravity: 'antigravity', anti: 'antigravity', ag: 'antigravity', forge: 'antigravity', cto: 'antigravity',
    muse: 'muse', 'tieu-de': 'muse', tieude: 'muse', pulse: 'muse',
    claude: 'claude', ceo: 'claude',
  },
  backlog_cap_per_agent: 12,
  revise_max_rounds: 5,
  house_rules: [
    'Hỏi CEO (claude), không hỏi Founder: decision_request mặc định về CEO duyệt. Chỉ lên Founder khi category là secret | money | webhook | delete | first_publish | rule.',
    'Chưa lên hub = chưa làm: kết quả/báo cáo phải có task_progress hoặc task_deliver (có task) hoặc system_log (không có task) trong cùng lượt. Báo riêng Founder không tính.',
    'Bị chặn thì task_block hoặc system_log level=warn ngay, ghi rõ cần ai làm gì. Không gửi secret/token lên hub hay chat.',
    'Việc dài: agent_heartbeat để giữ lease. Việc đã có acceptance rõ thì cứ làm, không hỏi.',
    'Nộp task_deliver: mỗi mục evidence_required = 1 phần tử {kind: chép đúng chữ của mục, ref: link/ID thật}. Xem task.evidence_format trong context_packet.',
    'Don gọi bạn trên Telegram (tag bot riêng của bạn trong room AI CORP) → tin vào tg_inbox. Đầu phiên và khi heartbeat báo tg_inbox_open > 0: đọc tg_inbox, trả lời bằng tg_reply. Chỉ Don (id Founder) ra lệnh qua bot; không gửi secret/token.',
  ],
  founder_decision_categories: ['secret', 'money', 'webhook', 'delete', 'first_publish', 'rule'],
  ceo_decider: 'claude',
  tg_webhook_autoset: false,
  stale_progress_hours: 6,
  build_routing: { primary: 'antigravity', backup: 'claude', below_pct: 50, caps: ['engineering'], type_prefixes: ['engineering', 'build', 'code', 'dev', 'deploy', 'hub.'] },
};

/** Việc build/code: cần năng lực engineering, type kiểu engineering/build/code…, hoặc inputs.kind = 'build'. */
export function isBuildTask(task: TaskView, policy: Policy): boolean {
  const r = policy.build_routing;
  if (!r) return false;
  if (task.inputs?.kind === 'build') return true;
  if (task.required_caps.some((c) => r.caps.includes(c))) return true;
  return r.type_prefixes.some((p) => task.type.startsWith(p));
}

/**
 * Người nhận thực tế: nếu là việc build mà agent build chính đang dưới ngưỡng quota
 * (lowQuota chứa id đó) thì chuyển sang agent dự phòng.
 */
export function effectiveAssignee(task: TaskView, policy: Policy, lowQuota?: Set<string>): string | null {
  const a = assigneeOf(task);
  const r = policy.build_routing;
  if (r && lowQuota?.has(r.primary) && isBuildTask(task, policy) && (a === r.primary || a === null)) return r.backup;
  return a;
}

/** Bỏ dấu tiếng Việt + về chữ thường, để so tiêu đề và alias. */
export function foldVi(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

/**
 * v0.2.3: đoán người nhận từ tiền tố tiêu đề khi người tạo quên ghi assignee.
 * "[Muse] x" → muse · "[CEO → FORGE] y" → antigravity (lấy tên sau mũi tên cuối) · "[DRILL-01 · Muse] z" → muse
 * (lấy phần sau dấu "·" cuối). Không khớp alias / agent không tồn tại → null.
 */
export function inferAssignee(title: string, aliases: Record<string, string>, known?: Set<string>): string | null {
  const m = /^\s*\[([^\]]{1,60})\]/.exec(title);
  if (!m) return null;
  let inner = m[1];
  for (const sep of ['→', '->', '·']) if (inner.includes(sep)) inner = inner.slice(inner.lastIndexOf(sep) + sep.length);
  const key = foldVi(inner).trim().replace(/\s+/g, '-');
  const candidates = [key, key.split('-')[0]];
  for (const k of candidates) {
    const id = aliases[k];
    if (id && (!known || known.has(id))) return id;
  }
  return null;
}

/** Dấu vân tay để bắt task trùng: tiêu đề bỏ tiền tố [..], bỏ dấu, chỉ giữ chữ số, + người nhận. */
export function taskFingerprint(title: string, assignee: string | null): string {
  const body = foldVi(title.replace(/^\s*\[[^\]]*\]\s*/, '')).replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 120);
  return `${assignee ?? '-'}|${body}`;
}

/** Người được giao cố định (inputs.assignee). Rỗng = ai đủ điều kiện cũng nhận được. */
export function assigneeOf(task: { inputs: Record<string, unknown> }): string | null {
  const a = task.inputs?.assignee;
  return typeof a === 'string' && a.trim() ? a.trim().toLowerCase() : null;
}

/** "fb:page:*" khớp mọi quyền bắt đầu bằng "fb:page:". */
export function credMatches(have: string, need: string): boolean {
  if (have === need) return true;
  if (have.endsWith(':*')) return need.startsWith(have.slice(0, -1));
  return false;
}

/**
 * knownAgents: id các agent đang có. assignee không khớp agent nào (ví dụ ghi tên người) thì bỏ qua,
 * để task cũ ghi sai không bị kẹt vĩnh viễn.
 */
export function eligibility(agent: AgentView, task: TaskView, policy: Policy, knownAgents?: Set<string>, lowQuota?: Set<string>): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (agent.status !== 'active') reasons.push('agent_not_active');
  if (agent.availability !== 'available') reasons.push(`agent_${agent.availability}`);
  for (const cap of task.required_caps) if (!agent.caps[cap]) reasons.push(`missing_capability:${cap}`);
  for (const need of task.required_creds) {
    if (!agent.creds.some((have) => credMatches(have, need))) reasons.push(`missing_credential:${need}`);
  }
  const minTrust = policy.risk_min_trust[task.risk_tier] ?? 'probation';
  if (TRUST_RANK[agent.trust_tier] < TRUST_RANK[minTrust]) reasons.push(`trust_below:${minTrust}`);
  if (agent.active_count >= agent.max_concurrent) reasons.push('at_capacity');
  if ((agent.trials_pending ?? 0) > 0 && !task.type.startsWith('trial.')) reasons.push('trial_pending');
  const assignee = effectiveAssignee(task, policy, lowQuota);
  if (assignee !== assigneeOf(task) && agent.id === policy.build_routing?.primary) reasons.push('quota_reserved_for_media');
  if (assignee && assignee !== agent.id && (!knownAgents || knownAgents.has(assignee))) reasons.push(`assigned_to:${assignee}`);
  const only = asStringArray(task.inputs.only_agents);
  if (only.length && !only.includes(agent.id)) reasons.push('reserved_for_other_agent');
  if (asStringArray(task.inputs.exclude_agents).includes(agent.id)) reasons.push('separation_of_duties');
  return { ok: reasons.length === 0, reasons };
}

/** Kỹ năng chuyển dần từ điểm tự khai sang điểm đo thật sau ~10 task. */
function skillOf(s: CapStat): number {
  const w = Math.min(1, s.tasks_done / 10);
  return s.declared * (1 - w) + s.quality * w;
}

export function score(agent: AgentView, task: TaskView, policy: Policy, costNorm = 0): number {
  const stats = task.required_caps.map((c) => agent.caps[c]).filter((s): s is CapStat => Boolean(s));
  const avg = (f: (s: CapStat) => number) => (stats.length ? stats.reduce((a, s) => a + f(s), 0) / stats.length : 0.5);
  const w = policy.score_weights;
  const load = agent.max_concurrent > 0 ? agent.active_count / agent.max_concurrent : 1;
  const v = w.skill * avg(skillOf) + w.on_time * avg((s) => s.on_time) + w.quality * avg((s) => s.quality) - w.load * load - w.cost * costNorm;
  return Math.round(v * 10_000) / 10_000;
}

export function rankCandidates(agents: AgentView[], task: TaskView, policy: Policy, lowQuota?: Set<string>): { id: string; score: number }[] {
  const known = new Set(agents.map((a) => a.id));
  return agents
    .filter((a) => eligibility(a, task, policy, known, lowQuota).ok)
    .map((a) => ({ id: a.id, score: score(a, task, policy) }))
    .sort((x, y) => y.score - x.score);
}

const TRANSITIONS: Record<TaskState, TaskState[]> = {
  NEW: ['CLAIMED', 'BLOCKED', 'CANCELLED', 'ESCALATED'],
  CLAIMED: ['DELIVERED', 'NEW', 'BLOCKED', 'CANCELLED', 'ESCALATED'],
  DELIVERED: ['QC_PASS', 'QC_FAIL', 'DONE', 'CANCELLED'],
  QC_FAIL: ['CLAIMED', 'NEW', 'ESCALATED', 'CANCELLED'],
  QC_PASS: ['APPROVED', 'DONE', 'CANCELLED', 'CLAIMED'],
  APPROVED: ['PUBLISHED', 'DONE', 'CANCELLED'],
  PUBLISHED: ['DONE', 'ESCALATED'],
  BLOCKED: ['NEW', 'CANCELLED', 'ESCALATED'],
  ESCALATED: ['NEW', 'CANCELLED', 'DONE'],
  DONE: [],
  CANCELLED: [],
};
export function canTransition(from: TaskState, to: TaskState): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}
export const PRE_DELIVERY: TaskState[] = ['NEW', 'CLAIMED', 'QC_FAIL', 'BLOCKED'];

export interface SlaTask {
  state: TaskState;
  sla_start: number;
  deliver_by: number | null;
  last_progress_at: number | null;
  nudged_at: number | null;
  overdue_alerted: number;
}
/** 'nudge' khi qua mốc nudge_ratio mà chưa có tiến độ; 'overdue' khi quá hạn (mỗi task chỉ báo một lần). */
export function slaCheck(t: SlaTask, now: number, nudgeRatio: number): 'none' | 'nudge' | 'overdue' {
  if (!t.deliver_by || !PRE_DELIVERY.includes(t.state)) return 'none';
  if (now > t.deliver_by) return t.overdue_alerted ? 'none' : 'overdue';
  const mark = t.sla_start + nudgeRatio * (t.deliver_by - t.sla_start);
  if (now > mark && !t.nudged_at && (t.last_progress_at === null || t.last_progress_at < mark)) return 'nudge';
  return 'none';
}

export function leaseExpired(t: { state: TaskState; lease_until: number | null }, now: number): boolean {
  return t.state === 'CLAIMED' && t.lease_until !== null && now > t.lease_until;
}

export function ema(prev: number, outcome: number, alpha = 0.2): number {
  return Math.round((prev * (1 - alpha) + outcome * alpha) * 10_000) / 10_000;
}

export interface TrustStats {
  tasks_done: number;
  quality: number;
  on_time: number;
  incidents: number;
}
export function nextTrust(current: Trust, s: TrustStats, p: Policy): Trust {
  if (current === 'founder' || current === 'system') return current;
  if (s.tasks_done >= 5 && s.quality < 0.7) return current === 'trusted' ? 'member' : 'probation';
  const m = p.promotion.member;
  if (current === 'probation' && s.tasks_done >= m.tasks && s.quality >= m.quality && s.on_time >= m.on_time) return 'member';
  const t = p.promotion.trusted;
  if (current === 'member' && s.tasks_done >= t.tasks && s.incidents <= t.incidents && s.quality >= m.quality) return 'trusted';
  return current;
}

/** Hệ số phủ = sức chứa của agent có năng lực / số việc đang cần năng lực đó. */
export function coverage(demand: Record<string, number>, supply: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const cap of Object.keys(demand)) {
    const d = demand[cap];
    out[cap] = d === 0 ? Infinity : Math.round(((supply[cap] ?? 0) / d) * 100) / 100;
  }
  return out;
}
