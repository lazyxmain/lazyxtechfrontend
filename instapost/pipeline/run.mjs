#!/usr/bin/env node
/**
 * LazyXTech reel pipeline:
 *   research -> idea -> script -> storyboard -> voice -> music/SFX -> Remotion render -> mix -> (preview | publish)
 *
 *   node pipeline/run.mjs make              makes instapost/reels/<date>-<idea>/ (reel.mp4, cover.jpg, script, storyboard, props)
 *   node pipeline/run.mjs host <folder>     copies the reel to public/insta/<folder>/ so Instagram can fetch it from www.lazyx.in
 *   node pipeline/run.mjs publish <folder>  publishes through our backend, verifies the permalink, writes the publishing record
 *
 * Env: RECIPE=<id> (force an idea), REQUIRE_VOICE=1, CHROME_PATH, REMOTION_GL (default angle), SKIP_RESEARCH=1
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { research } from './research.mjs';
import { RECIPES, LOOKS } from './recipes.mjs';
import { backend } from './backend.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const REPO = path.resolve(ROOT, '..');
const FPS = 30;
const log = (...a) => console.log('[instapost]', ...a);
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeJson = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n'); };
const HISTORY = path.join(ROOT, 'data', 'history.json');
const PUBLISHED = path.join(ROOT, 'data', 'published.json');
const out = (k, v) => process.env.GITHUB_OUTPUT && fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);

// Voice lines start on the scene cuts (seconds) and must end before the next one.
const VO_START = [0.3, 4.2, 10.3, 16.45];
const VO_MAX = [3.6, 5.8, 5.5, 3.3];

function voice(lines, dir) {
  const tmp = path.join(dir, '.voice');
  fs.mkdirSync(tmp, { recursive: true });
  const cfg = path.join(tmp, 'tts.json');
  fs.writeFileSync(cfg, JSON.stringify({ voice: process.env.REEL_VOICE || 'en-IN-PrabhatNeural', rate: '+12%', pitch: '+6Hz', volume: '+20%', lines }));
  try {
    execFileSync('python3', [path.join(ROOT, 'pipeline', 'tts.py'), cfg, tmp], { stdio: 'inherit' });
    const words = JSON.parse(fs.readFileSync(path.join(tmp, 'words.json'), 'utf8'));
    const parts = lines.map((_, i) => {
      const src = path.join(tmp, `line-${i}.mp3`);
      const d = probe(src);
      const k = Math.min(1.3, Math.max(1, d / VO_MAX[i]));
      const fit = path.join(tmp, `fit-${i}.wav`);
      ff(['-i', src, '-af', `atempo=${k.toFixed(3)},aresample=48000`, '-ac', '2', fit]);
      return { file: fit, start: VO_START[i], dur: d / k, words: words[i].map((w) => ({ w: w.w, s: VO_START[i] + w.s / k, e: VO_START[i] + w.e / k })) };
    });
    const vo = path.join(dir, '.voice', 'vo.wav');
    const ins = parts.flatMap((p) => ['-i', p.file]);
    const fl = parts.map((p, i) => `[${i}:a]adelay=${Math.round(p.start * 1000)}|${Math.round(p.start * 1000)},apad=whole_dur=20[v${i}]`).join(';');
    ff([...ins, '-filter_complex', `${fl};${parts.map((_, i) => `[v${i}]`).join('')}amix=inputs=${parts.length}:normalize=0,atrim=0:20[a]`, '-map', '[a]', '-ar', '48000', vo]);
    return { file: vo, parts, ok: true };
  } catch (e) {
    if (process.env.REQUIRE_VOICE) throw new Error('Voice generation failed: ' + e.message);
    log('voice not available, using estimated timings:', e.message);
    const parts = lines.map((l, i) => { let t = VO_START[i]; return { start: VO_START[i], words: l.split(/\s+/).map((w) => { const d = 0.14 + w.length * 0.05; const o = { w, s: t, e: t + d }; t += d + 0.05; return o; }) }; });
    return { file: null, parts, ok: false };
  }
}

const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

function timings(recipe, vo) {
  const f = (s) => Math.round(s * FPS);
  // hook words appear as they are spoken
  const hookTokens = recipe.hook.lines.join(' ').split(/\s+/);
  const vw = vo.parts[0].words;
  let j = 0;
  const hookAt = hookTokens.map((tk, i) => {
    const k = vw.findIndex((w, idx) => idx >= j && norm(w.w) === norm(tk));
    if (k >= 0) { j = k + 1; return f(vw[k].s); }
    const a = vw[0]?.s ?? 0.3, b = vw[vw.length - 1]?.e ?? 3;
    return f(a + ((b - a) * i) / Math.max(1, hookTokens.length - 1));
  });
  for (let i = 1; i < hookAt.length; i++) hookAt[i] = Math.max(hookAt[i], hookAt[i - 1] + 3);
  // pain cards pop on the matching spoken word (else evenly through the line)
  const pw = vo.parts[1].words;
  const painAt = recipe.pains.map((p, i) => {
    const key = norm(p.label.split(' ')[0]);
    const m = pw.find((w) => norm(w.w) === key);
    const t = m ? m.s : vo.parts[1].start + 0.2 + i * 1.3;
    return Math.max(4, f(t) - 120);
  });
  // captions for the story lines (hook and CTA are already big on screen)
  const captions = [];
  for (const li of [1, 2]) {
    const ws = vo.parts[li].words;
    // which spoken words end a sentence or clause, from the script text
    const toks = recipe.vo[li].split(/\s+/);
    let t = 0;
    const ends = ws.map((w) => { const k = toks.findIndex((x, idx) => idx >= t && norm(x) === norm(w.w)); if (k < 0) return false; t = k + 1; return /[.,!?…]$/.test(toks[k]); });
    const groups = [];
    let cur = [];
    ws.forEach((w, i) => { cur.push(w); if (ends[i] || cur.length === 3) { groups.push(cur); cur = []; } });
    if (cur.length) groups.push(cur);
    for (let g = 1; g < groups.length; g++) if (groups[g].length === 1 && groups[g - 1].length < 4 && !ends[ws.indexOf(groups[g - 1].at(-1))]) { groups[g - 1].push(...groups[g]); groups.splice(g--, 1); }
    groups.forEach((ch, gi) => {
      const next = groups[gi + 1]?.[0];
      captions.push({ text: ch.map((w) => w.w).join(' '), from: f(ch[0].s), to: next ? f(next.s) : f(ch[ch.length - 1].e + 0.25) });
    });
  }
  return { hookAt, painAt, captions };
}

function storyboard(recipe, props, why) {
  return `# Storyboard: ${recipe.id}

Visual format: ${props.format} (the scene notes below describe the base story; each format restyles it)
Format: Instagram Reel, 1080x1920 (9:16), 30 fps, 20 s, 120 BPM (cuts on the beat).
Why this idea: ${why}

| Time | Scene | Visual | Sound |
|---|---|---|---|
| 0.0-4.0 s | Hook | Dark red cinematic world, neon floor, website window stuck loading, a "Visitors" line falling, 3D visitors walking away. Kinetic 3D headline slams in word by word: "${recipe.hook.lines.join(' ')}" | Bass impact, glitch zaps on key words, driving pulse. VO: "${recipe.vo[0]}" |
| 4.0-10.0 s | Problem | 3D avatar at a desk, confused -> frustrated (sweat) -> sad (tear). Monitor shows the site stuck, then an error. Pain cards glitch in: ${recipe.pains.map((p) => p.label).join(', ')}. Camera dollies in, then speed-ramps onto the face. | Heartbeat kick, thud + glitch per pain, riser into the drop. VO: "${recipe.vo[1]}" |
| 10.0-16.0 s | Solution | White flash + light streaks, grade flips to bright teal. Happy avatar cheering, confetti, 3D growth bars, a clean fast website with a "New enquiry" toast. Headline: "${recipe.solution.headline}". Chips: ${recipe.solution.chips.join(', ')}. | Drop: four-on-the-floor beat, bass, arps, pops on chips. VO: "${recipe.vo[2]}" |
| 16.0-20.0 s | Brand | LazyXTech logo assembles, light sweep, shockwave rings and sparks, wordmark letter by letter, "WEBSITES · APPS · SOFTWARE", pulsing CTA "${recipe.cta.button}", ${recipe.cta.site}. | Big impact, sub drop, bells, final chime. VO: "${recipe.vo[3]}" |

Avatar look: ${JSON.stringify(props.look)}
`;
}

async function make() {
  const date = process.env.REEL_DATE || new Date().toISOString().slice(0, 10);
  const history = readJson(HISTORY, []);
  let rs = null;
  if (!process.env.SKIP_RESEARCH) { try { rs = await research({ date, history }); } catch (e) { log('research failed:', e.message); } }
  const pick = process.env.RECIPE || rs?.recipeScores?.[0]?.id || RECIPES.find((r) => !history.slice(-4).some((h) => h.recipe === r.id))?.id || RECIPES[0].id;
  const recipe = RECIPES.find((r) => r.id === pick) || RECIPES[0];
  const top = rs?.recipeScores?.find((s) => s.id === recipe.id);
  const why = process.env.RECIPE ? 'chosen by hand.' : top && top.matches ? `${top.matches} related discussions this week (e.g. "${top.examples[0]?.title}"), not used in our last reels.` : 'not used in our last reels (no strong signal in this week\'s research).';

  const look = LOOKS[history.length % LOOKS.length];
  // visual format: never the same look as the last 2 reels (FORMAT=<id> forces one)
  const FORMATS = ['story', 'type', 'phone', 'paper'];
  const recentF = history.slice(-2).map((h) => h.format || 'story');
  const order = FORMATS.map((_, i) => FORMATS[(history.length + i) % FORMATS.length]);
  const format = process.env.FORMAT || order.find((f) => !recentF.includes(f)) || 'story';
  const folder = fs.existsSync(path.join(ROOT, 'reels', `${date}-${recipe.id}`)) ? `${date}-${recipe.id}-${format}` : `${date}-${recipe.id}`;
  log('format:', format);
  const dir = path.join(ROOT, 'reels', folder);
  fs.mkdirSync(dir, { recursive: true });
  log('idea:', recipe.id, '|', why);
  const vo = voice(recipe.vo, dir);
  const tm = timings(recipe, vo);
  const props = { seed: history.length + 1, format, hook: recipe.hook, pains: recipe.pains, solution: recipe.solution, cta: recipe.cta, look, world: 'window', ...tm };
  writeJson(path.join(dir, 'props.json'), props);
  fs.writeFileSync(path.join(dir, 'script.md'), `# Script: ${recipe.id}\n\n## Voiceover (Indian English, ${process.env.REEL_VOICE || 'en-IN-PrabhatNeural'})\n${recipe.vo.map((l, i) => `${i + 1}. [${VO_START[i]}s] ${l}`).join('\n')}\n\n## On-screen text\n- Hook: ${recipe.hook.lines.join(' ')}\n- Pains: ${recipe.pains.map((p) => p.label).join(' / ')}\n- Solution: ${recipe.solution.headline} (${recipe.solution.chips.join(', ')})\n- CTA: ${recipe.cta.top} ${recipe.cta.button} ${recipe.cta.site}\n\n## Caption\n${recipe.caption}\n\n${recipe.tags}\n`);
  fs.writeFileSync(path.join(dir, 'storyboard.md'), storyboard(recipe, props, why));
  fs.writeFileSync(path.join(dir, 'caption.txt'), `${recipe.caption}\n\n${recipe.tags}`);

  // music + sound effects (original, generated)
  const tmp = path.join(dir, '.audio');
  execFileSync('node', [path.join(ROOT, 'pipeline', 'audio.mjs'), tmp, '20', String(props.seed), JSON.stringify({ format, hookAt: tm.hookAt.map((x) => x / FPS), painAt: tm.painAt.map((x) => (x + 120) / FPS) })], { stdio: 'inherit' });

  // video
  const { bundle } = await import('@remotion/bundler');
  const { renderMedia, selectComposition } = await import('@remotion/renderer');
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.ts') });
  const chromiumOptions = { gl: process.env.REMOTION_GL || 'angle' };
  const comp = await selectComposition({ serveUrl, id: 'Reel', inputProps: props, browserExecutable: process.env.CHROME_PATH || null, chromiumOptions });
  const silent = path.join(dir, '.video.mp4');
  let last = -1;
  await renderMedia({
    composition: comp, serveUrl, codec: 'h264', outputLocation: silent, inputProps: props, crf: 16, x264Preset: 'slow', pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 95,
    browserExecutable: process.env.CHROME_PATH || null, chromiumOptions, concurrency: Number(process.env.RENDER_CONCURRENCY) || null, muted: true, enforceAudioTrack: false,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; log(`render ${p * 10}%`); } },
  });

  // mix: music ducks under the voice, then loudness for Instagram (-14 LUFS)
  const reel = path.join(dir, 'reel.mp4');
  const ins = ['-i', silent, '-i', path.join(tmp, 'music.wav'), '-i', path.join(tmp, 'sfx.wav'), ...(vo.file ? ['-i', vo.file] : [])];
  const fc = vo.file
    ? '[1:a]aresample=48000,volume=0.62[m];[3:a]aresample=48000,highpass=f=90,equalizer=f=280:t=q:w=1.2:g=-3,equalizer=f=3200:t=q:w=1.4:g=4,equalizer=f=9000:t=h:w=2000:g=2,acompressor=threshold=-24dB:ratio=4:attack=3:release=60:makeup=3,alimiter=limit=0.9,volume=2.3,asplit=2[v][vk];[m][vk]sidechaincompress=threshold=0.03:ratio=8:attack=10:release=250[md];[2:a]aresample=48000,volume=1.05[s];[md][s][v]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]'
    : '[1:a]aresample=48000,volume=0.8[m];[2:a]aresample=48000,volume=0.85[s];[m][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]';
  ff([...ins, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', reel]);
  ff(['-ss', '2.6', '-i', reel, '-frames:v', '1', '-q:v', '2', path.join(dir, 'cover.jpg')]);
  fs.rmSync(silent, { force: true });
  fs.rmSync(path.join(dir, '.audio'), { recursive: true, force: true });
  fs.rmSync(path.join(dir, '.voice'), { recursive: true, force: true });
  const meta = { folder, recipe: recipe.id, format, date, voice: vo.ok, seconds: probe(reel), sizeMB: Number((fs.statSync(reel).size / 1048576).toFixed(1)), research: rs ? `research/${date}.md` : null, why };
  writeJson(path.join(dir, 'meta.json'), meta);
  out('folder', folder);
  log('done', JSON.stringify(meta));
  return meta;
}

/** Instagram fetches media from a public URL, so the reel is also served from www.lazyx.in/insta/<folder>/. */
function host(folder) {
  const src = path.join(ROOT, 'reels', folder);
  const dst = path.join(REPO, 'public', 'insta', folder);
  fs.mkdirSync(dst, { recursive: true });
  for (const f of ['reel.mp4', 'cover.jpg']) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  const base = `https://www.lazyx.in/insta/${folder}/`;
  writeJson(path.join(dst, 'manifest.json'), { kind: 'reel', topic: readJson(path.join(src, 'meta.json'), {}).recipe, folder, source: `instapost/reels/${folder}`, mediaUrls: [base + 'reel.mp4'], coverUrl: base + 'cover.jpg' });
  log('hosted at', base);
}

async function publish(folder) {
  const src = path.join(ROOT, 'reels', folder);
  const meta = readJson(path.join(src, 'meta.json'), {});
  const caption = fs.readFileSync(path.join(src, 'caption.txt'), 'utf8');
  const base = `https://www.lazyx.in/insta/${folder}/`;
  const urls = [base + 'reel.mp4', base + 'cover.jpg'];
  for (let i = 0; i < 60; i++) {
    const ok = await Promise.all(urls.map((u) => fetch(u, { method: 'HEAD' }).then((r) => r.ok).catch(() => false)));
    if (ok.every(Boolean)) break;
    if (i === 59) throw new Error('The reel did not go live on www.lazyx.in in time.');
    log(`waiting for the site to deploy the reel (${ok.filter(Boolean).length}/2)`);
    await new Promise((r) => setTimeout(r, 15000));
  }
  const rec = { date: new Date().toISOString(), folder, recipe: meta.recipe, kind: 'reel', status: 'failed', permalink: null, mediaId: null, error: null };
  try {
    const r = await backend('/api/automation/insta-publish', { kind: 'reel', caption, mediaUrls: [urls[0]], coverUrl: urls[1], topic: `instapost: ${meta.recipe}` });
    if (!r.id) throw new Error('Instagram did not return a media id.');
    Object.assign(rec, { status: 'published', mediaId: r.id, permalink: r.permalink || null });
  } catch (e) { rec.error = String(e.message || e); }
  const pubs = readJson(PUBLISHED, []); pubs.push(rec); writeJson(PUBLISHED, pubs);
  if (rec.status === 'published') { const h = readJson(HISTORY, []); h.push({ date: rec.date.slice(0, 10), recipe: meta.recipe, format: meta.format || 'story', folder, permalink: rec.permalink }); writeJson(HISTORY, h); }
  writeJson(path.join(src, 'meta.json'), { ...meta, publish: rec });
  log(rec.status, rec.permalink || rec.error || '');
  out('permalink', rec.permalink || '');
  if (rec.status !== 'published') throw new Error('Publishing failed: ' + rec.error);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'make') await make();
else if (cmd === 'host') host(arg);
else if (cmd === 'publish') await publish(arg);
else { console.log('usage: run.mjs make | host <folder> | publish <folder>'); process.exit(1); }
