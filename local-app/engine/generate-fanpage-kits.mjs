import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const HQ_ROOT = path.join(os.homedir(), 'AI-CORP', 'AI-AGENCY-HQ');
const SNAPGEN = path.join(os.homedir(), 'AI-CORP', 'AI-CORP-Ver1-Clean', 'engine', 'snapgen-kol.mjs');
const KIT_DIR = path.join(HQ_ROOT, 'Phong-AURA-Studio', 'OUTBOX', 'fanpage-kits');

const TARGETS = [
  {
    kol: 'tramanh',
    ref: 'C:\\Users\\andyv\\OneDrive\\Máy tính\\IDEA\\KOL KEY\\SPORTY NGĂM ĐEN.jpeg',
    avatarPrompt: 'medium close-up portrait avatar from chest up, eye level, radiant warm smile looking straight at camera, tight pastel olive athletic top showing curves, bright natural Hanoi balcony light, clean blurred background',
    coverPrompt: 'wide 16:9 facebook cover photo, full body yoga stretching S-curve pose in sunlit Hanoi balcony studio with green plants, tight athletic sportswear, confident radiant expression, light and airy aesthetic',
  },
  {
    kol: 'khavy',
    ref: 'C:\\Users\\andyv\\OneDrive\\Máy tính\\IDEA\\KOL KEY\\MAT XINh.png',
    avatarPrompt: 'medium close-up portrait avatar from chest up, eye level, pretty radiant smile looking at camera, fitted pastel sage activewear, natural hair half up, bright clean Saigon studio light',
    coverPrompt: 'wide 16:9 facebook cover photo, graceful flexible girl stretching backbend pose on yoga mat in sunlit modern Saigon apartment, sleek pastel activewear highlighting curves, bright natural daylight',
  },
  {
    kol: 'khanhlinh',
    ref: 'C:\\Users\\andyv\\OneDrive\\Máy tính\\IDEA\\KOL KEY\\TƯƠI THÂN THIỆN.png',
    avatarPrompt: 'medium close-up portrait avatar from chest up, eye level, gentle warm smile holding ceramic tea cup, fitted cream V-neck knit sweater, soft Da Lat morning light, calm cozy background',
    coverPrompt: 'wide 16:9 facebook cover photo, serene Da Lat wooden tea house veranda overlooking misty pine forest at sunrise, relaxing graceful posture in cream knitwear, soft natural light',
  },
  {
    kol: 'minhthu',
    ref: 'C:\\Users\\andyv\\OneDrive\\Máy tính\\IDEA\\KOL KEY\\SANG CHANH.png',
    avatarPrompt: 'medium close-up portrait avatar from chest up, eye level, poised confident smile, fitted white silk blouse and ivory blazer, modern minimalist Hanoi cafe, crisp natural daylight',
    coverPrompt: 'wide 16:9 facebook cover photo, elegant stylish businesswoman sitting gracefully with S-curve posture at sunlit minimalist Hanoi cafe with black coffee and laptop, tailored ivory outfit',
  },
  {
    kol: 'tuanh',
    ref: 'C:\\Users\\andyv\\OneDrive\\Máy tính\\IDEA\\KOL KEY\\TÓC XOĂN THU HÚT.png',
    avatarPrompt: 'medium close-up portrait avatar from chest up, eye level, charming dimple smile, voluminous curly dark hair, cream knit sweater, bright natural daylight',
    coverPrompt: 'wide 16:9 facebook cover photo, charming Vietnamese woman with curly hair enjoying local street cafe in Hue ancient town, elegant summer outfit, warm golden hour light',
  },
];

fs.mkdirSync(KIT_DIR, { recursive: true });

async function runJob(job) {
  const outDir = path.join(KIT_DIR, job.kol);
  fs.mkdirSync(outDir, { recursive: true });
  const finalPath = path.join(outDir, `${job.kind}.jpg`);
  if (fs.existsSync(finalPath)) {
    return { kol: job.kol, kind: job.kind, file: finalPath, skipped: true };
  }

  const { stdout } = await execFileAsync(
    'node',
    [SNAPGEN, 'generate', '--kol', job.kol, '--ratio', job.ratio, '--res', '4K', '--prompt', job.prompt, '--ref', job.ref],
    { encoding: 'utf8', maxBuffer: 1024 * 1024 }
  );
  const res = JSON.parse(stdout);
  fs.copyFileSync(res.outFile, finalPath);
  return { kol: job.kol, kind: job.kind, file: finalPath };
}

const jobs = [];
for (const t of TARGETS) {
  jobs.push({ kol: t.kol, kind: 'avatar', ratio: '1:1', prompt: t.avatarPrompt, ref: t.ref });
  jobs.push({ kol: t.kol, kind: 'cover', ratio: '16:9', prompt: t.coverPrompt, ref: t.ref });
}

const results = [];
for (let i = 0; i < jobs.length; i += 2) {
  const batch = jobs.slice(i, i + 2);
  const done = await Promise.all(batch.map(runJob));
  results.push(...done);
  console.log('BATCH_DONE:', JSON.stringify(done));
}

console.log('ALL_KITS_DONE:', JSON.stringify(results, null, 2));
