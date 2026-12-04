#!/usr/bin/env node
/**
 * caption-qc.mjs — Tổ Soi Lòng QC Tool (học từ ig-human + ig-caption + viral-hooks)
 * Chức năng:
 *   1. Xóa ký tự Unicode tàng hình (zero-width, BOM, word joiner, soft hyphen...)
 *   2. Chuẩn hóa dấu câu kiểu AI (em-dash — -> dấu phẩy, ngoặc cong -> thẳng)
 *   3. Bắt từ vựng "AI Slop" & câu mở đầu sáo rỗng (Tiếng Việt + Tiếng Anh)
 *   4. Hiển thị khung xem trước 125 ký tự đầu trên Feed ("... xem thêm")
 *   5. Kiểm tra số lượng hashtag (chuẩn <= 5 hashtag)
 */

import fs from 'node:fs';
import path from 'node:path';

const INVISIBLE_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u00A0\u202F]/g;

const SLOP_PATTERNS = [
  { re: /\b(delve|leverage|robust|seamless|seamlessly|tapestry|testament to|game[- ]changer|unlock your potential)\b/gi, label: 'EN AI-slop word' },
  { re: /\b(stop scrolling|in today's video|follow for more|tag someone who|double tap if|run don't walk)\b/gi, label: 'Hook/CTA sáo rỗng (EN)' },
  { re: /(trong thế giới hiện đại|không thể phủ nhận rằng|hãy cùng khám phá|từ khóa thành công|chìa khóa vàng|bạn đã sẵn sàng chưa)/gi, label: 'Văn phong AI sáo rỗng (VN)' },
  { re: /(ngừng lướt ngay|đừng bỏ lỡ cơ hội|follow để xem thêm|tag ngay người bạn|comment ngay bên dưới|bấm tim nếu bạn thấy đúng)/gi, label: 'CTA câu tương tác lộ liễu (VN)' },
  { re: /(không chỉ .* mà còn|không đơn thuần là .* mà là)/gi, label: 'Cấu trúc AI "Không chỉ X mà còn Y"' },
];

export function qcCaption(rawText) {
  const raw = String(rawText || '');
  const invisibleMatches = raw.match(INVISIBLE_RE) || [];
  const emDashCount = (raw.match(/—/g) || []).length;

  let cleaned = raw
    .replace(INVISIBLE_RE, '')
    .replace(/\s*—\s*/g, ', ')
    .replace(/–/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/\s+,/g, ',')
    .replace(/,\s*\./g, '.')
    .trim();

  const lines = cleaned.split(/\r?\n/);
  const firstLine = (lines[0] || '').trim();
  const feedWindow = cleaned.slice(0, 125);
  const hashtags = cleaned.match(/#[\p{L}\p{N}_]+/gu) || [];

  const warnings = [];
  let score = 100;

  if (invisibleMatches.length > 0) {
    warnings.push(`Đã xóa ${invisibleMatches.length} ký tự Unicode tàng hình.`);
    score -= 10;
  }
  if (emDashCount > 0) {
    warnings.push(`Đã chuyển ${emDashCount} dấu em-dash (—) sang dấu phẩy.`);
    score -= 8;
  }
  if (firstLine.length > 125) {
    warnings.push(`Dòng đầu dài ${firstLine.length} ký tự (>125) — sẽ bị cắt ngang trước nút "... xem thêm".`);
    score -= 10;
  }
  if (firstLine.length === 0) {
    warnings.push('Caption trống.');
    score = 0;
  }
  if (hashtags.length > 5) {
    warnings.push(`Có ${hashtags.length} hashtags (vượt mức chuẩn <= 5 hashtags).`);
    score -= 12;
  }

  const slopHits = [];
  for (const { re, label } of SLOP_PATTERNS) {
    const m = cleaned.match(re);
    if (m && m.length > 0) {
      slopHits.push({ label, matches: [...new Set(m)] });
      score -= 10 * m.length;
    }
  }
  if (slopHits.length > 0) {
    for (const hit of slopHits) {
      warnings.push(`${hit.label}: ${hit.matches.join(', ')}`);
    }
  }

  const emojiBulletLines = lines.filter((l) => /^\s*[\p{Extended_Pictographic}]/u.test(l)).length;
  if (emojiBulletLines >= 3) {
    warnings.push(`Phát hiện ${emojiBulletLines} dòng mở đầu bằng emoji (dễ mang cảm giác danh sách AI).`);
    score -= 10;
  }

  score = Math.max(0, Math.min(100, score));
  const status = score >= 80 ? 'PASS' : score >= 60 ? 'REVIEW' : 'FAIL';

  return {
    status,
    score,
    charCount: cleaned.length,
    firstLineLength: firstLine.length,
    hashtagCount: hashtags.length,
    hashtags,
    feedWindow,
    warnings,
    cleaned,
  };
}

function printReport(res) {
  console.log('=== TỔ SOI LÒNG · CAPTION QC ===');
  console.log(`Status : ${res.status} (${res.score}/100)`);
  console.log(`Length : ${res.charCount} chars | First line: ${res.firstLineLength} chars | Hashtags: ${res.hashtagCount}/5`);
  console.log('');
  console.log('WHAT THE FEED SHOWS (125 chars):');
  console.log('+------------------------------------------------------+');
  console.log(`| ${res.feedWindow.replace(/\r?\n/g, ' ')} ... more`);
  console.log('+------------------------------------------------------+');
  if (res.warnings.length > 0) {
    console.log('');
    console.log('WARNINGS:');
    for (const w of res.warnings) console.log(`  - ${w}`);
  } else {
    console.log('\nClean! Không phát hiện mùi AI hay lỗi hiển thị.');
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  const arg = process.argv[2];
  if (!arg) {
    console.error('Usage: node engine/caption-qc.mjs <caption-file-or-text>');
    process.exit(1);
  }
  const input = fs.existsSync(arg) ? fs.readFileSync(arg, 'utf8') : arg;
  const res = qcCaption(input);
  printReport(res);
}
