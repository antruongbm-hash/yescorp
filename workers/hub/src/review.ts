// Founder duyệt ảnh trên Telegram: Duyệt / Bỏ / Sửa lại (kèm góp ý → việc sửa cho bên làm ảnh).
import type { Env } from './env';
import { ev, getTask } from './db';
import { DAY, parseJSON } from './util';
import { loadPolicy } from './db';
import { createDecision } from './workflow';
import { normalizeOptions } from './options';
import { createTask } from './workflow';
import { closeAfterFounderApprove } from './selfheal';

export type AssetVerdict = 'ok' | 'no' | 'fix';

export async function founderAssetVerdict(env: Env, assetId: string, verdict: AssetVerdict, now: number, note?: string): Promise<{ changed: boolean; task_id?: string; reason?: string }> {
  const a = await env.DB.prepare('SELECT id, task_id, created_by, status, qc FROM assets WHERE id = ?').bind(assetId).first<any>();
  if (!a) return { changed: false, reason: 'Không có ảnh này' };
  const qc = parseJSON<Record<string, any>>(a.qc, {});
  if (qc.founder && qc.founder !== 'revise_pending') return { changed: false, reason: `Ảnh đã được xử lý (${qc.founder})` };
  if (verdict === 'fix' && !note) {
    await env.DB.prepare("UPDATE assets SET qc = json_set(qc, '$.founder', 'revise_pending') WHERE id = ?").bind(assetId).run();
    return { changed: true };
  }
  // v0.2.3: ghi kết luận có điều kiện — hai lần bấm/trả lời trùng chỉ một lần có tác dụng.
  const guard = await env.DB.prepare(
    "UPDATE assets SET qc = json_set(qc, '$.founder_lock', ?) WHERE id = ? AND (json_extract(qc, '$.founder') IS NULL OR json_extract(qc, '$.founder') = 'revise_pending') AND json_extract(qc, '$.founder_lock') IS NULL",
  ).bind(now, assetId).run();
  if (guard.meta.changes !== 1) return { changed: false, reason: 'Ảnh đã được xử lý' };
  const status = verdict === 'ok' ? (a.status === 'published' ? 'published' : 'qc_pass') : verdict === 'no' ? 'retired' : 'qc_fail';
  const label = verdict === 'ok' ? 'approved' : verdict === 'no' ? 'rejected' : 'revise';
  await env.DB.batch([
    env.DB.prepare("UPDATE assets SET status = ?, qc = json_set(qc, '$.founder', ?, '$.founder_at', ?, '$.founder_note', ?) WHERE id = ?")
      .bind(status, label, now, note ?? null, assetId),
    ev(env, now, 'founder', 'ASSET_FOUNDER_VERDICT', a.task_id ?? null, { asset: assetId, verdict: label, note: note ?? null }),
  ]);
  if (verdict === 'ok') await closeAfterFounderApprove(env, a.task_id ?? null, now).catch(() => []);
  if (verdict !== 'fix') return { changed: true };
  const src = a.task_id ? await getTask(env, a.task_id) : null;
  // v0.2.3: trần số vòng sửa cho một ảnh gốc (luật tối đa 5 lần). Tới trần → xin quyết định thay vì giao sửa tiếp.
  const round = Number(src?.inputs.revise_round ?? 0) + 1;
  const rootAsset = String(src?.inputs.root_asset ?? assetId);
  const maxRounds = (await loadPolicy(env)).revise_max_rounds ?? 5;
  if (round > maxRounds) {
    const dec = await createDecision(env, {
      task_id: a.task_id ?? null, tier: 'T1', requested_by: 'kernel',
      question: `Ảnh gốc ${rootAsset} đã sửa ${maxRounds} lần vẫn chưa đạt. Góp ý mới: ${String(note).slice(0, 200)}`,
      options: normalizeOptions([
        { label: 'Làm lại từ đầu', consequence: 'Bỏ chuỗi sửa, tạo brief mới cho ảnh này' },
        { label: 'Sửa thêm 1 lần', consequence: 'Giao thêm một vòng sửa theo góp ý vừa gõ' },
        { label: 'Bỏ hẳn', consequence: 'Bỏ ảnh, không làm tiếp' },
      ]),
      recommended: 'A',
      recommendation: 'Sửa vá nhiều vòng thường không hội tụ; làm lại từ brief nhanh hơn.',
    }, now).catch(() => null);
    return { changed: true, reason: `Đã quá ${maxRounds} vòng sửa, đã gửi thẻ quyết định${dec ? ` ${dec}` : ''}` };
  }
  const known = await env.DB.prepare("SELECT id FROM agents WHERE id = ? AND status = 'active'").bind(a.created_by).first();
  const task_id = await createTask(env, {
    type: 'produce.revise',
    title: `Sửa lại ảnh ${assetId}: ${String(note).replace(/\s+/g, ' ').slice(0, 90)}`,
    project: src?.row.project ?? null,
    required_caps: src?.required_caps ?? [],
    inputs: { kind: 'revise', asset_id: assetId, root_asset: rootAsset, revise_round: round, source_task: a.task_id ?? null, founder_feedback: note, ...(known ? { assignee: a.created_by } : {}) },
    acceptance: ['Sửa đúng góp ý của Founder', 'asset_register ảnh mới và gửi lại asset_review_request'],
    evidence_required: ['asset'],
    verifier_cap: src?.row.verifier_cap ?? null,
    deliver_by: now + DAY,
    parent_id: null,
  }, 'founder', now);
  return { changed: true, task_id };
}
