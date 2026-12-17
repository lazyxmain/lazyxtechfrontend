#!/usr/bin/env node
/**
 * Weekly Instagram content for the LazyXTech agency account.
 *   KIND=post  -> 5-7 slide branded carousel (JPEG)
 *   KIND=reel  -> ~22s vertical reel: 5 scenes, stock video (Pexels, optional) + branded captions
 * Words come from Gemini through our backend (GitHub OIDC, so no keys in GitHub except Pexels).
 * Writes public/insta/<folder>/ and manifest.json; the workflow commits it and publish.mjs posts it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { cover, point, cta, reelScene, reelBg } from './templates.mjs';
import { renderAll } from './render.mjs';
import { backend } from './api.mjs';
import { makeProReel } from './reel.mjs';
import { setTheme } from './templates.mjs';
import { pickTheme } from './themes.mjs';
const SITE = decodeURIComponent(new URL('../../../frontend/', import.meta.url).pathname); // website folder (public/insta lives there)

const KIND = process.env.KIND === 'reel' ? 'reel' : 'post';
const log = (...a) => console.log('[insta]', ...a);

/** Gemini from the runner when GEMINI_API_KEY is set (some server regions are blocked), else from the backend. */
async function writeAI() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return backend('/api/automation/insta-content', { kind: KIND });
  const { prompt, configured } = await backend('/api/automation/insta-content', { kind: KIND, promptOnly: true });
  const errors = [];
  for (const model of [process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash'].filter(Boolean)) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, responseMimeType: 'application/json', maxOutputTokens: 12000 } }),
      signal: AbortSignal.timeout(150000),
    });
    const j = await r.json().catch(() => ({}));
    const text = (j.candidates?.[0]?.content?.parts || []).map((x) => x.text || '').join('');
    if (r.ok && text) return { configured, content: JSON.parse(text.replace(/^```(?:json)?\s*|```\s*$/g, '')) };
    errors.push(`${model}: ${j.error?.message || r.status}`);
  }
  throw new Error('Gemini failed: ' + errors.join(' | '));
}

/** Ready-made content, used when the AI writer is down, so posting never stops. Picks one not used before. */
async function writeContent() {
  try { return await writeAI(); } catch (e) {
    log('AI writing failed, using a ready-made topic instead:', e.message);
    const bank = JSON.parse(fs.readFileSync(new URL('./fallback.json', import.meta.url), 'utf8'))[KIND];
    const used = new Set(usedTopics());
    const content = bank.find((x) => !used.has(x.topic));
    if (!content) throw e;
    const { configured } = await backend('/api/automation/insta-content', { kind: KIND, promptOnly: true });
    return { configured, content };
  }
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

async function pexelsClip(query, file) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return false;
  try {
    const r = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=8`, { headers: { Authorization: key }, signal: AbortSignal.timeout(20000) });
    const j = await r.json();
    for (const v of j.videos || []) {
      const f = (v.video_files || []).filter((x) => x.height > x.width && x.width >= 720 && x.width <= 1440 && /mp4/.test(x.file_type)).sort((a, b) => Math.abs(a.width - 1080) - Math.abs(b.width - 1080))[0];
      if (!f || v.duration < 5) continue;
      const d = await fetch(f.link, { signal: AbortSignal.timeout(120000) });
      if (!d.ok) continue;
      fs.writeFileSync(file, Buffer.from(await d.arrayBuffer()));
      return true;
    }
  } catch (e) { log('pexels failed:', e.message); }
  return false;
}

function ffmpeg(args) { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' }); }

async function makePost(c, dir) {
  const pts = (c.points || []).slice(0, 5);
  const total = pts.length + 2;
  const slides = [
    cover({ kicker: c.kicker || 'Founder tip', title: c.title, sub: c.subtitle, page: 1, total }),
    ...pts.map((p, i) => point({ n: i + 1, title: p.title, body: p.body, page: i + 2, total })),
    cta({ title: c.ctaTitle, body: c.ctaBody, page: total, total }),
  ];
  const files = slides.map((_, i) => `slide-${i + 1}.jpg`);
  await renderAll(slides.map((html, i) => ({ html, size: [1080, 1350], out: path.join(dir, files[i]) })));
  return { files };
}

async function makeReel(c, dir) {
  const scenes = (c.scenes || []).slice(0, 5);
  const tmp = fs.mkdtempSync('/tmp/reel-');
  await renderAll([
    ...scenes.map((s, i) => ({ html: reelScene({ title: s.title, body: s.body, step: i + 1, total: scenes.length }), size: [1080, 1920], out: path.join(tmp, `o${i}.png`), transparent: true })),
    ...scenes.map((_, i) => ({ html: reelBg(i), size: [1080, 1920], out: path.join(tmp, `bg${i}.png`) })),
  ]);
  const D = 4.6;
  const parts = [];
  for (let i = 0; i < scenes.length; i++) {
    const clip = path.join(tmp, `c${i}.mp4`);
    const has = await pexelsClip(scenes[i].video || 'technology office', clip);
    const out = path.join(tmp, `s${i}.mp4`);
    const bg = has
      ? ['-ss', '0.5', '-t', String(D), '-i', clip]
      : ['-loop', '1', '-framerate', '30', '-t', String(D), '-i', path.join(tmp, `bg${i}.png`)];
    const zoom = has
      ? `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30`
      : `scale=1296:2304,zoompan=z='min(1+on*0.0012,1.2)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1`;
    ffmpeg([...bg, '-i', path.join(tmp, `o${i}.png`), '-filter_complex',
      `[0:v]${zoom}[b];[b][1:v]overlay=0:0,fade=t=in:st=0:d=0.35,fade=t=out:st=${D - 0.35}:d=0.35,format=yuv420p[v]`,
      '-map', '[v]', '-t', String(D), '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-r', '30', out]);
    parts.push(out);
  }
  fs.writeFileSync(path.join(tmp, 'list.txt'), parts.map((p) => `file '${p}'`).join('\n'));
  const reel = 'reel.mp4';
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', path.join(dir, reel)]);
  ffmpeg(['-ss', '1.2', '-i', path.join(dir, reel), '-frames:v', '1', '-q:v', '3', path.join(dir, 'cover.jpg')]);
  return { files: [reel], cover: 'cover.jpg' };
}

const date = new Date().toISOString().slice(0, 10);
const READY = path.join(SITE, 'public', 'insta-ready', KIND);
if (process.env.SCHEDULED && fs.existsSync(path.join(SITE, 'public', 'insta')) && fs.readdirSync(path.join(SITE, 'public', 'insta')).some((d) => d.startsWith(`${date}-`))) {
  log('already posted today, skipping this backup run');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'skip=1\n');
  process.exit(0);
}
const usedTopics = () => {
  const out = [];
  for (const root of [path.join(SITE, 'public', 'insta'), READY]) for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) {
    try { out.push(JSON.parse(fs.readFileSync(path.join(root, d, 'manifest.json'), 'utf8')).topic); } catch {}
  }
  return out;
};

// 1) An item made earlier and previewed (public/insta-ready/<kind>/) is posted first, so the preview is exactly what goes live.
const ready = !process.env.MAKE_READY && fs.existsSync(READY) ? fs.readdirSync(READY).sort() : [];
if (ready.length) {
  const src = path.join(READY, ready[0]);
  const m = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
  const folder = `${date}-${KIND}-${slug(m.topic)}`;
  const dir = path.join(SITE, 'public', 'insta', folder);
  fs.mkdirSync(path.dirname(dir), { recursive: true });
  fs.renameSync(src, dir);
  const base = `https://www.lazyx.in/insta/${folder}/`;
  const files = m.mediaUrls.map((u) => u.split('/').pop());
  Object.assign(m, { folder, mediaUrls: files.map((f) => base + f), coverUrl: m.coverUrl ? base + m.coverUrl.split('/').pop() : undefined });
  if (!process.env.INSTA_CONTENT_FILE) { try { m.igConfigured = (await backend('/api/automation/insta-content', { kind: KIND, promptOnly: true })).configured; } catch (e) { log('config check failed', e.message); } }
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(m, null, 2));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `folder=${folder}\ntopic=${String(m.topic).replace(/\n/g, ' ')}\n`);
  log('using ready', KIND, m.topic, 'theme', m.theme);
  process.exit(0);
}

// 2) Otherwise make a new one. MAKE_READY=1 puts it in the ready queue (for a preview) instead of posting it now.
// INSTA_CONTENT_FILE lets you test rendering locally without the backend.
const { content: c, configured } = process.env.INSTA_CONTENT_FILE
  ? { content: JSON.parse(fs.readFileSync(process.env.INSTA_CONTENT_FILE, 'utf8')), configured: false }
  : await writeContent();
log(KIND, 'topic:', c.topic);
const folder = process.env.MAKE_READY ? `${Date.now()}-${slug(c.topic)}` : `${date}-${KIND}-${slug(c.topic)}`;
const dir = process.env.MAKE_READY ? path.join(READY, folder) : path.join(SITE, 'public', 'insta', folder);
fs.mkdirSync(dir, { recursive: true });
const usedCount = usedTopics().length - 0;
const theme = pickTheme(KIND, usedCount);
setTheme(theme);
log('theme', theme.name);
const made = KIND === 'reel' ? await makeProReel(c, dir, theme) : await makePost(c, dir);
const base = process.env.MAKE_READY ? `https://www.lazyx.in/insta-ready/${KIND}/${folder}/` : `https://www.lazyx.in/insta/${folder}/`;
const manifest = { kind: KIND, theme: theme.name, topic: c.topic, caption: c.caption, folder, igConfigured: configured,
  mediaUrls: made.files.map((f) => base + f), coverUrl: made.cover ? base + made.cover : undefined, content: c };
fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `folder=${folder}\ntopic=${String(c.topic).replace(/\n/g, ' ')}\npreview=${base}\n`);
log('written', dir, made.files.length, 'file(s)');
