#!/usr/bin/env node
/**
 * mod-manifest.mjs — MOD-MANIFEST v2.1 (MOD-PHOI-HOP v1 + PIPELINE V2)
 * Quy chuẩn sau QC 29/11:
 *   - Đọc pixel + ratio THẬT từ file ảnh (không hardcode ratio)
 *   - Antigravity chỉ ghi status = DELIVERED, qc.muse = PENDING_QC (KHÔNG tự ghi ĐẠT QC)
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const PULSE_DIR = path.join(HQ_ROOT, 'Phong-PULSE');
const SO_TONG = path.join(HQ_ROOT, '00-So-tong');

const PAGE_ID_MAP = {
  tramanh: 'PENDING_PAGE_ID',
  khavy: 'PENDING_PAGE_ID',
  khanhlinh: '1494713677055605',
};

function getTodayStr() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

export function readImageDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  let width = 0;
  let height = 0;
  // PNG IHDR
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    width = buf.readUInt32BE(16);
    height = buf.readUInt32BE(20);
  } else if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    // JPEG SOF0/SOF1/SOF2
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        height = buf.readUInt16BE(i + 5);
        width = buf.readUInt16BE(i + 7);
        break;
      }
      const len = buf.readUInt16BE(i + 2);
      i += 2 + len;
    }
  }
  let ratioActual = 'unknown';
  if (width > 0 && height > 0) {
    const r = width / height;
    if (Math.abs(r - 0.8) < 0.05) ratioActual = '4:5';
    else if (Math.abs(r - 9 / 16) < 0.05) ratioActual = '9:16';
    else if (Math.abs(r - 1) < 0.05) ratioActual = '1:1';
    else if (Math.abs(r - 16 / 9) < 0.08) ratioActual = '16:9';
    else if (Math.abs(r - 1.91) < 0.1) ratioActual = '1.91:1';
    else ratioActual = `${width}:${height}`;
  }
  return { width, height, pixel: `${width}x${height}`, ratioActual };
}

export function buildManifest({ dateStr, itemsOverride = null } = {}) {
  const today = dateStr || getTodayStr();
  let sourcePosts = itemsOverride;
  if (!sourcePosts) {
    const orderPath = path.join(PULSE_DIR, `daily-order-${today}.json`);
    if (!fs.existsSync(orderPath)) {
      throw new Error(`Chưa có daily-order-${today}.json`);
    }
    sourcePosts = readJson(orderPath).posts || [];
  }

  const deliveredPosts = [];
  for (const post of sourcePosts) {
    const imgList = Array.isArray(post.local_files) && post.local_files.length
      ? post.local_files
      : (post.generatedImagePath ? [post.generatedImagePath] : []);
    const driveList = Array.isArray(post.drive_ids) && post.drive_ids.length
      ? post.drive_ids
      : (post.driveId ? [post.driveId] : []);

    if (imgList.length === 0 || !fs.existsSync(imgList[0])) continue;
    const stats = imgList.map((fp) => ({
      file: path.basename(fp),
      size_bytes: fs.statSync(fp).size,
      ...readImageDimensions(fp),
    }));

    deliveredPosts.push({
      code: post.code || post.id,
      kol: post.kol || post.kolName,
      kol_id: post.kolId,
      page_id: post.pageId || PAGE_ID_MAP[post.kolId] || null,
      slot: post.slot || post.goldenHour,
      format: post.format || 'single',
      ratio_requested: post.ratio || '4:5',
      ratio_actual: stats[0].ratioActual,
      pixel: stats[0].pixel,
      size_bytes: stats.reduce((s, x) => s + x.size_bytes, 0),
      render_rounds: post.renderRound || 1,
      cost_meter: {
        render_rounds: post.renderRound || 1,
        estimated_credits_per_image: post.res === '1K' ? 1 : 2,
        total_estimated_credits: (post.renderRound || 1) * (post.res === '1K' ? 1 : 2) * stats.length,
      },
      status: 'DELIVERED',
      images: driveList.length ? driveList : stats.map((s) => s.file),
      image_details: stats,
      meta_cleaned: Boolean(post.metaCleaned),
      caption_final: post.caption || post.caption_final || '',
      first_comment: post.firstComment || '',
      outfit_formula: post.outfitFormula || null,
      qc: {
        antigravity_tech: post.captionQc?.status || 'PASS',
        muse: post.museVerdict || 'PENDING_QC',
      },
    });
  }

  const manifest = {
    version: 2.1,
    date: today,
    generatedAt: new Date().toISOString(),
    deliveredCount: deliveredPosts.length,
    posts: deliveredPosts,
  };

  const outJson = path.join(PULSE_DIR, `manifest-${today}.json`);
  const outLatestJson = path.join(SO_TONG, 'MANIFEST.json');
  const outMd = path.join(SO_TONG, 'MANIFEST-LATEST.md');
  fs.writeFileSync(outJson, JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(outLatestJson, JSON.stringify(manifest, null, 2), 'utf8');

  const md = [
    `# MOD-MANIFEST v2.1 — ${today} (${deliveredPosts.length} bài DELIVERED — Chờ Muse QC)`,
    '',
    '| Mã bài | KOL | Định dạng | Pixel thật | Ratio thật | Dung lượng | Trạng thái QC Muse | Drive ID |',
    '|---|---|---|---|---|---|---|---|',
    ...deliveredPosts.map((it) => `| \`${it.code}\` | ${it.kol} | ${it.format} | \`${it.pixel}\` | \`${it.ratio_actual}\` | ${Math.round(it.size_bytes / 1024)} KB | ${it.qc.muse} | \`${it.images[0]}\` |`),
    '',
  ].join('\n');
  fs.writeFileSync(outMd, md, 'utf8');

  return { ok: true, outJson, outLatestJson, outMd, deliveredCount: deliveredPosts.length };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  console.log(JSON.stringify(buildManifest(), null, 2));
}
