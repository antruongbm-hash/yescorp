// Phương án A/B/C cho thẻ quyết định Telegram: mỗi phương án có chữ cái, 1 dòng hệ quả, đánh dấu khuyến nghị.
import { ToolError } from './util';

export type DecisionStatus = 'approved' | 'changes' | 'rejected';
export interface DecisionOption {
  key: string;            // A, B, C…
  label: string;
  consequence: string;    // 1 dòng: chọn cái này thì điều gì xảy ra
  status?: DecisionStatus; // với thẻ có action (cấp quyền, khóa DNA…): phương án này tương ứng duyệt/loại/sửa
}
export const LETTERS = 'ABCDEF';
export const MAX_OPTIONS = 6;

const one = (s: unknown, n: number) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

/** Chuẩn hóa từ dữ liệu cũ (mảng chuỗi) hoặc mới (mảng object). Chuỗi "Nhãn — hệ quả" / "Nhãn | hệ quả" cũng được. */
export function normalizeOptions(raw: unknown): DecisionOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_OPTIONS).map((o, i) => {
    const key = LETTERS[i];
    if (o && typeof o === 'object') {
      const x = o as Record<string, unknown>;
      const st = ['approved', 'changes', 'rejected'].includes(String(x.status)) ? (x.status as DecisionStatus) : undefined;
      return { key, label: one(x.label, 80), consequence: one(x.consequence, 160), ...(st ? { status: st } : {}) };
    }
    const [label, ...rest] = String(o ?? '').split(/\s+(?:—|–|\||->|=>)\s+/);
    return { key, label: one(label, 80), consequence: one(rest.join(' '), 160) };
  }).filter((o) => o.label);
}

/** Kiểm đầu vào decision_request: tối thiểu 2 phương án, mỗi phương án có hệ quả, khuyến nghị là chữ cái hợp lệ. */
export function validateOptions(raw: unknown, recommended: unknown): { options: DecisionOption[]; recommended: string | null } {
  const options = normalizeOptions(raw);
  if (options.length < 2) {
    throw new ToolError('bad_input', 'Cần ít nhất 2 phương án. Dạng: options: [{label, consequence}, …] hoặc ["Nhãn — hệ quả", …]; recommended: "A".');
  }
  const missing = options.filter((o) => !o.consequence).map((o) => o.key);
  if (missing.length) throw new ToolError('bad_input', `Phương án ${missing.join(', ')} thiếu hệ quả (1 dòng: chọn thì điều gì xảy ra).`);
  let rec: string | null = null;
  if (recommended !== undefined && recommended !== null && recommended !== '') {
    const r = typeof recommended === 'number' ? LETTERS[recommended] : String(recommended).trim().toUpperCase().slice(0, 1);
    if (!r || !options.some((o) => o.key === r)) throw new ToolError('bad_input', `recommended phải là một trong ${options.map((o) => o.key).join(', ')}`);
    rec = r;
  }
  return { options, recommended: rec };
}

export function optionLines(options: DecisionOption[], recommended: string | null): string[] {
  return options.map((o) => `${o.key}. ${o.label}${o.consequence ? ` — ${o.consequence}` : ''}${o.key === recommended ? ' ⭐ khuyến nghị' : ''}`);
}

/** Nút bấm: mỗi phương án một nút mang chữ cái, thêm nút "Ý khác" mở ô góp ý. */
export function optionKeyboard(decisionId: string, options: DecisionOption[], recommended: string | null) {
  const btn = options.map((o) => ({ text: `${o.key === recommended ? '⭐ ' : ''}${o.key}. ${o.label}`.slice(0, 40), callback_data: `d:${decisionId}:o:${o.key}` }));
  const rows: { text: string; callback_data: string }[][] = [];
  for (let i = 0; i < btn.length; i += 2) rows.push(btn.slice(i, i + 2));
  rows.push([{ text: '✏️ Ý khác / sửa', callback_data: `d:${decisionId}:changes` }]);
  return { inline_keyboard: rows };
}

/** Phương án mặc định cho thẻ hệ thống (có action). */
export const SYSTEM_OPTIONS: Record<string, DecisionOption[]> = {
  grant: [
    { key: 'A', label: 'Cấp quyền', consequence: 'Agent được cấp quyền, task tự mở lại để làm tiếp', status: 'approved' },
    { key: 'B', label: 'Không cấp', consequence: 'Task giữ BLOCKED, agent không có quyền', status: 'rejected' },
  ],
  dna_lock: [
    { key: 'A', label: 'Khóa DNA', consequence: 'Gương mặt/nhân vật thành bản chính, mọi ảnh sau dùng bản này', status: 'approved' },
    { key: 'B', label: 'Không khóa', consequence: 'Bản đề xuất bị loại, giữ bản đang khóa', status: 'rejected' },
  ],
  task_approve: [
    { key: 'A', label: 'Duyệt', consequence: 'Task được duyệt và chuyển bước đăng/hoàn tất', status: 'approved' },
    { key: 'B', label: 'Trả về sửa', consequence: 'Trả bên sản xuất sửa thêm 1 vòng', status: 'changes' },
    { key: 'C', label: 'Loại', consequence: 'Hủy task, không đăng', status: 'rejected' },
  ],
};
