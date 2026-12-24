#!/usr/bin/env node
/**
 * LazyXTech reel pipeline:
 *   research -> idea -> script -> storyboard -> voice -> music/SFX -> Remotion render -> mix -> (preview | publish)
 *
 *   node pipeline/run.mjs make              makes instapost/reels/<date>-<idea>/ (reel.mp4, cover.jpg, script, storyboard, props)
 *   node pipeline/run.mjs research          only the research files (our numbers, competitors, trends); makes and posts nothing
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
import { EXPLAINERS, CASTS } from './explainers.mjs';
import { NEON } from './neonplans.mjs';
import { GLOW } from './glowplans.mjs';
import { DOT } from './dotplans.mjs';
import { QUICK, ADS } from './quickplans.mjs';
import { backend } from './backend.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const REPO = path.resolve(ROOT, '..', '..', '..'); // repo root
const SITE = path.join(REPO, 'frontend');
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

// ElevenLabs (natural Indian voice, key in Render) first, edge-tts as the free fallback
function speak(cfg, tmp) {
  if (process.env.VOICE_ENGINE !== 'edge') {
    try { execFileSync('node', [path.join(ROOT, 'pipeline', 'eleven.mjs'), cfg, tmp], { stdio: 'inherit' }); log('voice: ElevenLabs'); return; }
    catch { log('ElevenLabs not available, using edge-tts'); }
  }
  execFileSync('python3', [path.join(ROOT, 'pipeline', 'tts.py'), cfg, tmp], { stdio: 'inherit' });
}

function voice(lines, dir, display = null) {
  const tmp = path.join(dir, '.voice');
  fs.mkdirSync(tmp, { recursive: true });
  const cfg = path.join(tmp, 'tts.json');
  fs.writeFileSync(cfg, JSON.stringify({ voice: process.env.REEL_VOICE || (display ? 'hi-IN-MadhurNeural' : 'en-IN-PrabhatNeural'), fallbacks: display ? ['hi-IN-MadhurNeural', 'hi-IN-SwaraNeural'] : undefined, rate: display ? '+38%' : '+32%', pitch: display ? '+0Hz' : '+6Hz', volume: '+20%', lines }));
  try {
    speak(cfg, tmp);
    const words = JSON.parse(fs.readFileSync(path.join(tmp, 'words.json'), 'utf8'));
    // Hindi script is spoken, Roman Hinglish is shown: swap each spoken word for its Roman twin (same word count)
    if (display) words.forEach((ws, i) => { const r = display[i].split(/\s+/); ws.forEach((w, k) => { w.w = r[Math.min(r.length - 1, Math.round((k * (r.length - 1)) / Math.max(1, ws.length - 1)))]; }); if (ws.length === r.length) ws.forEach((w, k) => { w.w = r[k]; }); });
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
  // voice in every other reel only (Tarun, 24 Dec): the ones between are "quick" text + music reels
  if (process.env.FORMAT === 'quick' || process.env.FORMAT === 'ad' || (!process.env.FORMAT && !process.env.RECIPE && !process.env.PLAN && history.length && history[history.length - 1].format !== 'quick')) return makeQuick(date, history, rs, process.env.FORMAT === 'ad');
  // every other reel is a value-first Hinglish explainer (Tarun's reference style); FORMAT=<id> forces a look
  const voiced = history.filter((h) => h.format !== 'quick');
  const lastF = voiced.length ? voiced[voiced.length - 1].format || 'story' : 'none';
  // every other reel is a value "plan" reel; the plan looks (explainer, neon) take turns
  const PLANF = ['dot', 'glowup', 'neon']; // 2D explainer retired from rotation (Tarun, 15 Dec: too repetitive); FORMAT=explainer still works
  if (process.env.FORMAT === 'explainer') return makeExplainer(date, history, rs, 'explainer');
  if (PLANF.includes(process.env.FORMAT) || (!process.env.FORMAT && !PLANF.includes(lastF))) {
    const lastP = (x) => history.map((h) => h.format).lastIndexOf(x);
    return makeExplainer(date, history, rs, process.env.FORMAT || [...PLANF].sort((a, b) => lastP(a) - lastP(b))[0]);
  }
  const pick = process.env.RECIPE || rs?.recipeScores?.[0]?.id || RECIPES.find((r) => !history.slice(-4).some((h) => h.recipe === r.id))?.id || RECIPES[0].id;
  const recipe = RECIPES.find((r) => r.id === pick) || RECIPES[0];
  const top = rs?.recipeScores?.find((s) => s.id === recipe.id);
  const why = process.env.RECIPE ? 'chosen by hand.' : top && top.matches ? `${top.matches} related discussions this week (e.g. "${top.examples[0]?.title}"), not used in our last reels.` : 'not used in our last reels (no strong signal in this week\'s research).';

  const look = LOOKS[history.length % LOOKS.length];
  // visual format: the least recently used look (never repeats the last ones); FORMAT=<id> forces one
  const FORMATS = ['hero', 'type', 'paper', 'phone', 'story']; // cinematic looks between explainers
  const lastUse = (f) => history.map((h) => h.format || 'story').lastIndexOf(f);
  const format = process.env.FORMAT || [...FORMATS].sort((a, b) => lastUse(a) - lastUse(b))[0];
  const folder = fs.existsSync(path.join(ROOT, 'reels', `${date}-${recipe.id}`)) ? `${date}-${recipe.id}-${format}` : `${date}-${recipe.id}`;
  log('format:', format);
  const dir = path.join(ROOT, 'reels', folder);
  fs.mkdirSync(dir, { recursive: true });
  log('idea:', recipe.id, '|', why);
  const vo = voice(recipe.voHi || recipe.vo, dir, recipe.voHi ? recipe.vo : null);
  const tm = timings(recipe, vo);
  const props = { seed: history.length + 1, format, hook: recipe.hook, pains: recipe.pains, solution: recipe.solution, cta: recipe.cta, look, world: 'window', ...tm };
  writeJson(path.join(dir, 'props.json'), props);
  fs.writeFileSync(path.join(dir, 'script.md'), `# Script: ${recipe.id}\n\n## Voiceover (${recipe.voHi ? 'Hinglish, hi-IN voice' : 'Indian English'})\n${recipe.vo.map((l, i) => `${i + 1}. [${VO_START[i]}s] ${l}`).join('\n')}\n\n## On-screen text\n- Hook: ${recipe.hook.lines.join(' ')}\n- Pains: ${recipe.pains.map((p) => p.label).join(' / ')}\n- Solution: ${recipe.solution.headline} (${recipe.solution.chips.join(', ')})\n- CTA: ${recipe.cta.top} ${recipe.cta.button} ${recipe.cta.site}\n\n## Caption\n${recipe.caption}\n\n${recipe.tags}\n`);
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

/** Explainer reel: Hinglish website plan for one business, length follows the voice. */
// sound cues of the GlowUp camera: problem punch-ins, feature label pops, result chips (seconds)
function glowCues(beats) {
  const punch = [], ticks = [];
  beats.forEach((b) => {
    const len = b.to - b.from;
    if (b.kind === 'problem') { const seg = Math.max(1, Math.floor(len / 3)); for (let i = 0; i < 3; i++) punch.push((b.from + i * seg) / FPS); }
    if (b.kind === 'feature') (b.labels || []).forEach((_, i) => ticks.push((b.from + 6 + i * Math.max(8, Math.floor(len / 4))) / FPS));
    if (b.kind === 'result') [0, 1, 2].forEach((i) => ticks.push((b.from + 4 + i * 6) / FPS));
  });
  return { punch, ticks, outro: (beats.find((b) => b.kind === 'outro') || {}).from / FPS };
}

async function makeExplainer(date, history, rs, kind = 'explainer') {
  const glow = kind === 'glowup';
  const dot = kind === 'dot';
  const neon = kind === 'neon' || glow || dot; // neon + glowup share the fast voice, word-pop captions and CTA
  const LIST = dot ? DOT : glow ? GLOW : kind === 'neon' ? NEON : EXPLAINERS;
  const used = (id) => history.map((h) => h.plan).lastIndexOf(id);
  const plan = LIST.find((e) => e.id === process.env.PLAN) || [...LIST].sort((a, b) => used(a.id) - used(b.id))[0];
  const folder = fs.existsSync(path.join(ROOT, 'reels', `${date}-${plan.id}`)) ? `${date}-${plan.id}-${Date.now() % 1000}` : `${date}-${plan.id}`;
  const dir = path.join(ROOT, 'reels', folder);
  fs.mkdirSync(dir, { recursive: true });
  log('format:', kind, '| plan:', plan.id);

  // voice: Hindi neural voice reads Devanagari + English words naturally
  const tmp = path.join(dir, '.voice');
  fs.mkdirSync(tmp, { recursive: true });
  const voiceName = process.env.REEL_VOICE || (neon ? 'hi-IN-MadhurNeural' : history.filter((h) => h.format === 'explainer').length % 2 ? 'hi-IN-SwaraNeural' : 'hi-IN-MadhurNeural');
  fs.writeFileSync(path.join(tmp, 'tts.json'), JSON.stringify({ voice: voiceName, fallbacks: ['hi-IN-MadhurNeural', 'hi-IN-SwaraNeural'], rate: '+40%', gender: /Swara/.test(voiceName) ? 'female' : 'male', pitch: neon ? '-2Hz' : '+0Hz', volume: '+10%', lines: plan.lines.map((l) => l.vo) }));
  let words = null;
  try { speak(path.join(tmp, 'tts.json'), tmp); words = JSON.parse(fs.readFileSync(path.join(tmp, 'words.json'), 'utf8')); }
  catch (e) { if (process.env.REQUIRE_VOICE) throw new Error('Voice generation failed: ' + e.message); log('voice not available, using estimated timings'); }

  const f = (x) => Math.round(x * FPS);
  let cur = 0.25;
  const parts = plan.lines.map((l, i) => {
    const src = path.join(tmp, `line-${i}.mp3`);
    // spoken length = end of the last word (the mp3 has trailing silence), so lines follow each other like a person talking
    const lw = words?.[i]?.[words[i].length - 1];
    const d = words ? (lw ? Math.min(probe(src), lw.e + 0.08) : probe(src)) : 1.0 + l.cap.split(' ').length * 0.27;
    const p = { i, start: cur, dur: d, file: words ? src : null, words: words ? words[i].map((w) => ({ s: cur + w.s, e: cur + w.e })) : [{ s: cur, e: cur + d }] };
    cur += d + (i === 0 ? 0.16 : 0.08);
    return p;
  });
  const outroStart = parts[parts.length - 1].start;
  const total = dot ? Math.max(parts[parts.length - 1].start + parts[parts.length - 1].dur + 2.4, outroStart + 5) : Math.max(parts[parts.length - 1].start + parts[parts.length - 1].dur + (neon ? 4.2 : 2.4), outroStart + 7.5);
  const durationInFrames = f(total);
  const beats = plan.lines.map((l, i) => {
    const from = i === 0 ? 0 : f(parts[i].start - 0.15);
    const to = i === plan.lines.length - 1 ? durationInFrames : f(parts[i + 1].start - 0.15);
    if (i === 0) return { kind: 'hook', from, to, title: '', t1: l.t1, t2: l.t2, t3: l.t3 };
    if (dot && i === plan.lines.length - 1) return { kind: 'outro', from, to, t1: l.t1, t2: l.t2, t3: l.t3 };
    if (i === plan.lines.length - 1) return { kind: 'outro', from, to, title: l.title };
    if (glow) return { kind: l.kind, from, to, issues: l.issues, labels: l.labels };
    if (dot) return { kind: l.kind, from, to, t1: l.t1, t2: l.t2, t3: l.t3, words: l.words, at: l.words && words ? l.words.map((x) => { const w = words[i].find((y) => y.w.toLowerCase().replace(/[^a-z]/g, '') === x); return w ? f(parts[i].start + w.s) : null; }).filter((x) => x != null) : undefined };
    if (l.kind === 'problem') return { kind: 'problem', from, to, title: l.title, items: l.items };
    const step = plan.lines.slice(0, i + 1).filter((x, j) => j > 0 && x.kind !== 'problem').length;
    return { kind: 'step', from, to, step, title: l.title, widget: l.widget, data: l.data };
  });
  // captions: Roman Hinglish, 3-5 words at a time, spread over each spoken line by length
  const captions = [];
  parts.forEach((p) => {
    const w = plan.lines[p.i].cap.split(/\s+/);
    const chunks = [];
    const per = neon ? 3 : 4;
    for (let k = 0; k < w.length; k += per) chunks.push(w.slice(k, k + per).join(' '));
    if (chunks.length > 1 && chunks[chunks.length - 1].split(' ').length === 1) chunks[chunks.length - 2] += ' ' + chunks.pop();
    const totalLen = chunks.reduce((a, c) => a + c.length, 0);
    let t = p.start;
    chunks.forEach((c) => { const d = (p.dur * c.length) / totalLen; captions.push({ text: c, from: f(t), to: f(t + d) }); t += d; });
  });
  const talk = parts.flatMap((p) => p.words.map((w) => [f(w.s), f(w.e) + 2]));
  const props = dot
    ? { beats, captions, ctaWord: plan.cta || 'WEBSITE', handle: '@lazyxtech1', brand: 'LazyXTech', durationInFrames }
    : glow
    ? { beats, captions, site: plan.site, hookText: plan.hookText, ctaWord: 'WEBSITE', handle: '@lazyxtech1', durationInFrames }
    : neon
    ? { beats, captions, keyword: plan.keyword, accent: plan.accent, ctaWord: plan.cta, handle: '@lazyxtech1', durationInFrames }
    : { set: plan.set, cast: CASTS[history.length % CASTS.length], beats, captions, talk, hookLines: plan.hook, cta: { button: 'DM “PROJECT”', site: 'lazyx.in' }, durationInFrames };
  writeJson(path.join(dir, 'props.json'), props);
  fs.writeFileSync(path.join(dir, 'script.md'), `# Script: ${plan.business} website plan (explainer)\n\nVoice: ${voiceName}\n\n${plan.lines.map((l, i) => `${i}. ${l.cap}`).join('\n')}\n\n## Caption\n${plan.caption}\n\n${plan.tags}\n`);
  fs.writeFileSync(path.join(dir, 'storyboard.md'), `# Storyboard: ${plan.business} (explainer, ${total.toFixed(1)} s)\n\n${neon ? 'Neon cinematic motion graphics: tunnel hook, problem with red X + pixel shatter, floating 3D UI per step, comment CTA.' : `Set: illustrated ${plan.set}. Talking narrator + reacting customers (full-body 2D).`}\n\n| Time | Beat | On screen |\n|---|---|---|\n${beats.map((b) => `| ${(b.from / FPS).toFixed(1)}-${(b.to / FPS).toFixed(1)} s | ${b.kind}${b.step ? ' ' + b.step : ''} | ${b.kind === 'hook' ? (plan.hook || [plan.lines[0].cap]).join(' ') : b.title}${b.widget ? ' (' + b.widget + ' mockup)' : ''} |`).join('\n')}\n`);
  fs.writeFileSync(path.join(dir, 'caption.txt'), `${plan.caption}\n\n${plan.tags}`);

  // voice track
  let vo = null;
  if (words) {
    vo = path.join(tmp, 'vo.wav');
    const ins = parts.flatMap((p) => ['-i', p.file]);
    const fl = parts.map((p, i) => `[${i}:a]aresample=48000,adelay=${Math.round(p.start * 1000)}|${Math.round(p.start * 1000)},apad=whole_dur=${total}[v${i}]`).join(';');
    ff([...ins, '-filter_complex', `${fl};${parts.map((_, i) => `[v${i}]`).join('')}amix=inputs=${parts.length}:normalize=0,atrim=0:${total}[a]`, '-map', '[a]', '-ac', '2', '-ar', '48000', vo]);
  }
  const atmp = path.join(dir, '.audio');
  execFileSync('node', [path.join(ROOT, 'pipeline', 'audio.mjs'), atmp, String(Math.ceil(total)), String(history.length + 1), JSON.stringify({ format: kind, beats: beats.filter((b) => b.kind === 'step').map((b) => b.from / FPS), cuts: beats.slice(1).map((b) => b.from / FPS), problemX: beats.filter((b) => b.kind === 'problem').map((b) => (b.from + Math.max(30, Math.round((b.to - b.from) * 0.55))) / FPS), cta: (durationInFrames - (glow ? 105 : neon ? 120 : 105)) / FPS, reveal: glow ? beats.find((b) => b.kind === 'reveal').from / FPS : null, ...(glow ? glowCues(beats) : {}) })], { stdio: 'inherit' });

  const { bundle } = await import('@remotion/bundler');
  const { renderMedia, selectComposition } = await import('@remotion/renderer');
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.ts') });
  const chromiumOptions = { gl: process.env.REMOTION_GL || 'angle' };
  const comp = await selectComposition({ serveUrl, id: dot ? 'Dot' : glow ? 'GlowUp' : neon ? 'Neon' : 'Explainer', inputProps: props, browserExecutable: process.env.CHROME_PATH || null, chromiumOptions });
  const silent = path.join(dir, '.video.mp4');
  let last = -1;
  await renderMedia({ composition: comp, serveUrl, codec: 'h264', outputLocation: silent, inputProps: props, crf: 18, x264Preset: 'medium', pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 92, browserExecutable: process.env.CHROME_PATH || null, chromiumOptions, concurrency: Number(process.env.RENDER_CONCURRENCY) || null, muted: true, enforceAudioTrack: false,
    onProgress: ({ progress }) => { const q = Math.floor(progress * 10); if (q !== last) { last = q; log(`render ${q * 10}%`); } } });

  const reel = path.join(dir, 'reel.mp4');
  const ins = ['-i', silent, '-i', path.join(atmp, 'music.wav'), '-i', path.join(atmp, 'sfx.wav'), ...(vo ? ['-i', vo] : [])];
  const fc = vo
    ? '[1:a]aresample=48000,volume=0.5[m];[3:a]aresample=48000,highpass=f=80,equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=1.4:g=3,acompressor=threshold=-22dB:ratio=3.5:attack=4:release=70:makeup=3,volume=2.2,asplit=2[v][vk];[m][vk]sidechaincompress=threshold=0.03:ratio=8:attack=10:release=300[md];[2:a]aresample=48000,volume=0.7[s];[md][s][v]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]'
    : '[1:a]aresample=48000,volume=0.8[m];[2:a]aresample=48000,volume=0.8[s];[m][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]';
  ff([...ins, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', reel]);
  ff(['-ss', '1.6', '-i', reel, '-frames:v', '1', '-q:v', '2', path.join(dir, 'cover.jpg')]);
  fs.rmSync(silent, { force: true }); fs.rmSync(atmp, { recursive: true, force: true }); fs.rmSync(tmp, { recursive: true, force: true });
  const meta = { folder, recipe: `plan-${plan.id}`, plan: plan.id, format: kind, date, voice: !!words, voiceName, seconds: probe(reel), sizeMB: Number((fs.statSync(reel).size / 1048576).toFixed(1)), research: rs ? `research/${date}.md` : null, why: `${kind} (plan reel every other time); ${plan.business} plan not used recently` };
  writeJson(path.join(dir, 'meta.json'), meta);
  out('folder', folder);
  log('done', JSON.stringify(meta));
  return meta;
}

/** Text + music reel (or ad reel) without a voice. Also writes reel-sfx.mp4 (effects only), which gets a track from Instagram's library when posted. */
async function makeQuick(date, history, rs, ad = false) {
  const LIST = ad ? ADS : QUICK;
  const used = (id) => history.map((h) => h.plan).lastIndexOf(id);
  const plan = LIST.find((p) => p.id === process.env.PLAN) || [...LIST].sort((a, b) => used(a.id) - used(b.id))[0];
  const folder = fs.existsSync(path.join(ROOT, 'reels', `${date}-${plan.id}`)) ? `${date}-${plan.id}-${Date.now() % 1000}` : `${date}-${plan.id}`;
  const dir = path.join(ROOT, 'reels', folder), tmp = path.join(dir, '.audio');
  fs.mkdirSync(tmp, { recursive: true });
  log('format:', ad ? 'ad' : 'quick', '| plan:', plan.id);

  const f = (x) => Math.round(x * FPS);
  let cur = 0;
  const pops = [], ticks = [];
  const scenes = plan.scenes.map(({ s: sec, ...sc }) => {
    const from = cur, len = f(sec); cur += len;
    const o = { ...sc, from, to: cur };
    if (sc.msgs) { o.msgs = sc.msgs.map((m) => ({ ...m, at: f(m.at) })); o.msgs.forEach((m) => m.at && pops.push((from + m.at) / FPS)); }
    if (sc.kind === 'list') { const step = Math.min(24, Math.floor((len - 24) / sc.items.length)); o.at = sc.items.map((_, i) => 10 + i * step); o.at.forEach((a) => pops.push((from + a) / FPS)); }
    if (sc.kind === 'count') sc.items.forEach((_, i) => i && ticks.push((from + (i * len) / sc.items.length) / FPS));
    return o;
  });
  const total = cur / FPS;
  const props = { scenes, handle: '@lazyxtech1', durationInFrames: cur };
  writeJson(path.join(dir, 'props.json'), props);
  fs.writeFileSync(path.join(dir, 'script.md'), `# Script: ${plan.id} (${ad ? 'ad' : 'text + music'}, ${total} s, goal: ${plan.goal})\n\n${plan.scenes.map((x, i) => `${i + 1}. [${scenes[i].from / FPS}s] ${x.kind}: ${[...(x.lines || []), ...(x.msgs || []).map((m) => (m.me ? '> ' : '< ') + m.t), ...(x.items || []), x.sub, x.button].filter(Boolean).join(' / ').replace(/\*/g, '')}`).join('\n')}\n\n## Caption\n${plan.caption}\n\n${plan.tags}\n`);
  fs.writeFileSync(path.join(dir, 'caption.txt'), `${plan.caption}\n\n${plan.tags}`.trim());

  execFileSync('node', [path.join(ROOT, 'pipeline', 'audio.mjs'), tmp, String(total), String(history.length + 1), JSON.stringify({ format: 'quick', cuts: scenes.slice(1).map((x) => x.from / FPS), pops, ticks })], { stdio: 'inherit' });
  const { bundle } = await import('@remotion/bundler');
  const { renderMedia, selectComposition } = await import('@remotion/renderer');
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public') });
  const opts = { serveUrl, inputProps: props, browserExecutable: process.env.CHROME_PATH || null, chromiumOptions: { gl: process.env.REMOTION_GL || 'angle' } };
  const comp = await selectComposition({ ...opts, id: 'Quick' });
  const silent = path.join(dir, '.video.mp4');
  await renderMedia({ ...opts, composition: comp, codec: 'h264', outputLocation: silent, crf: 18, x264Preset: 'medium', pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 92, concurrency: Number(process.env.RENDER_CONCURRENCY) || null, muted: true, enforceAudioTrack: false });

  const reel = path.join(dir, 'reel.mp4');
  const tail = ['-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart'];
  ff(['-i', silent, '-i', path.join(tmp, 'music.wav'), '-i', path.join(tmp, 'sfx.wav'), '-filter_complex', '[1:a]volume=0.8[m];[2:a]volume=0.7[s];[m][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]', '-map', '0:v', '-map', '[a]', ...tail, reel]);
  if (!ad) ff(['-i', silent, '-i', path.join(tmp, 'sfx.wav'), '-map', '0:v', '-map', '1:a', ...tail, path.join(dir, 'reel-sfx.mp4')]);
  ff(['-ss', '1.6', '-i', reel, '-frames:v', '1', '-q:v', '2', path.join(dir, 'cover.jpg')]);
  fs.rmSync(silent, { force: true }); fs.rmSync(tmp, { recursive: true, force: true });
  const meta = { folder, recipe: `plan-${plan.id}`, plan: plan.id, format: ad ? 'ad' : 'quick', date, voice: false, musicQuery: plan.music, goal: plan.goal, seconds: probe(reel), sizeMB: Number((fs.statSync(reel).size / 1048576).toFixed(1)), research: rs ? `research/${date}.md` : null, why: ad ? 'ad reel, for Ads Manager only' : 'text + music reel between two voice reels' };
  writeJson(path.join(dir, 'meta.json'), meta);
  out('folder', folder);
  log('done', JSON.stringify(meta));
  return meta;
}

/** Instagram fetches media from a public URL, so the reel is also served from www.lazyx.in/insta/<folder>/. */
function host(folder) {
  const src = path.join(ROOT, 'reels', folder);
  const dst = path.join(SITE, 'public', 'insta', folder);
  fs.mkdirSync(dst, { recursive: true });
  for (const f of ['reel.mp4', 'cover.jpg', 'reel-sfx.mp4']) if (f !== 'reel-sfx.mp4' || fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  const base = `https://www.lazyx.in/insta/${folder}/`;
  writeJson(path.join(dst, 'manifest.json'), { kind: 'reel', topic: readJson(path.join(src, 'meta.json'), {}).recipe, folder, source: `backend/automation/instapost/reels/${folder}`, mediaUrls: [base + 'reel.mp4'], coverUrl: base + 'cover.jpg' });
  log('hosted at', base);
}

async function publish(folder) {
  const src = path.join(ROOT, 'reels', folder);
  const meta = readJson(path.join(src, 'meta.json'), {});
  if (meta.format === 'ad') throw new Error('Ad reels are for Ads Manager, they are not posted to the profile.');
  const caption = fs.readFileSync(path.join(src, 'caption.txt'), 'utf8');
  const base = `https://www.lazyx.in/insta/${folder}/`;
  const sfx = fs.existsSync(path.join(src, 'reel-sfx.mp4')) ? base + 'reel-sfx.mp4' : null;
  const urls = [base + 'reel.mp4', base + 'cover.jpg', ...(sfx ? [sfx] : [])];
  for (let i = 0; i < 60; i++) {
    const ok = await Promise.all(urls.map((u) => fetch(u, { method: 'HEAD' }).then((r) => r.ok).catch(() => false)));
    if (ok.every(Boolean)) break;
    if (i === 59) throw new Error('The reel did not go live on www.lazyx.in in time.');
    log(`waiting for the site to deploy the reel (${ok.filter(Boolean).length}/${urls.length})`);
    await new Promise((r) => setTimeout(r, 15000));
  }
  const rec = { date: new Date().toISOString(), folder, recipe: meta.recipe, kind: 'reel', status: 'failed', permalink: null, mediaId: null, error: null };
  try {
    const r = await backend('/api/automation/insta-publish', { kind: 'reel', caption, mediaUrls: [urls[0]], coverUrl: urls[1], topic: `instapost: ${meta.recipe}`, ...(sfx ? { music: { videoUrl: sfx, query: meta.musicQuery, seconds: Math.ceil(meta.seconds || 10) } } : {}) });
    if (!r.id) throw new Error('Instagram did not return a media id.');
    Object.assign(rec, { status: 'published', mediaId: r.id, permalink: r.permalink || null, ...(sfx ? { music: r.music ? `${r.music.title}${r.music.artist ? ' - ' + r.music.artist : ''}${r.music.trending ? ' (trending)' : ''}` : `own track (${r.musicNote || 'library not used'})` } : {}) });
  } catch (e) { rec.error = String(e.message || e); }
  const pubs = readJson(PUBLISHED, []); pubs.push(rec); writeJson(PUBLISHED, pubs);
  if (rec.status === 'published') { const h = readJson(HISTORY, []); h.push({ date: rec.date.slice(0, 10), recipe: meta.recipe, format: meta.format || 'story', plan: meta.plan, folder, permalink: rec.permalink }); writeJson(HISTORY, h); }
  writeJson(path.join(src, 'meta.json'), { ...meta, publish: rec });
  log(rec.status, rec.permalink || rec.error || '');
  out('permalink', rec.permalink || '');
  if (rec.status !== 'published') throw new Error('Publishing failed: ' + rec.error);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'make') await make();
else if (cmd === 'research') await research({ history: readJson(HISTORY, []) });
else if (cmd === 'host') host(arg);
else if (cmd === 'publish') await publish(arg);
else { console.log('usage: run.mjs make | research | host <folder> | publish <folder>'); process.exit(1); }
