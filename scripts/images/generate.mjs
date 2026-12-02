#!/usr/bin/env node
// Generates site images with Pollinations (free, no key) into public/images/gen/<name>.jpg.
// Only missing files are generated; delete a file to regenerate it. Usage: node scripts/images/generate.mjs [name...]
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'public', 'images', 'gen');
const prompts = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scripts', 'images', 'prompts.json'), 'utf8'));
const only = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });

for (const [name, prompt] of Object.entries(prompts)) {
  if (only.length && !only.includes(name)) continue;
  const file = path.join(OUT, `${name}.jpg`);
  if (fs.existsSync(file) && !only.includes(name)) continue;
  const full = `${prompt}, high quality, realistic, no text, no watermark, no logo`;
  let ok = false;
  for (let attempt = 1; attempt <= 4 && !ok; attempt++) {
    try {
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}?width=1280&height=800&nologo=true&seed=${1000 + attempt * 7}`;
      const r = await fetch(url, { signal: AbortSignal.timeout(180000) });
      const type = r.headers.get('content-type') || '';
      if (!r.ok || !type.startsWith('image/')) throw new Error(`${r.status} ${type}`);
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 20000) throw new Error('too small');
      fs.writeFileSync(file, buf);
      console.log('ok', name, Math.round(buf.length / 1024) + 'KB');
      ok = true;
    } catch (e) {
      console.log('retry', name, attempt, e.message);
      await new Promise((res) => setTimeout(res, 30000 * attempt)); // free tier is rate limited
    }
  }
  if (!ok) console.log('FAILED', name);
  await new Promise((res) => setTimeout(res, 20000));
}
