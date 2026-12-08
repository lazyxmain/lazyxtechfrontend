#!/usr/bin/env node
/**
 * Preview-first posting gate (Tarun, 8 Dec 2026): every post is made and hosted ~1 hour before its
 * posting time, the preview link goes to Tarun, then it is published at the audience's best time
 * unless he puts it on hold.
 *
 *   node gate.mjs reel|post        -> GITHUB_OUTPUT mode=skip|make|publish, folder=<to publish>, target=HH:MM IST
 *   node gate.mjs made reel|post <folder>   -> records the made folder as waiting (postAt = today's target)
 *   node gate.mjs done reel|post <folder>   -> records it as posted
 * State: instapost/data/pending.json { "<YYYY-MM-DD>|<kind>": { folder, postAt "HH:MM" UTC, status waiting|posted|hold, preview } }
 * Set status "hold" by hand (commit) to stop a waiting post.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { backend } from './backend.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = path.join(ROOT, 'data', 'pending.json');
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; } };
const save = (s) => fs.writeFileSync(FILE, JSON.stringify(s, null, 2) + '\n');
const out = (k, v) => { console.log(`[gate] ${k}=${v}`); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const ist = (m) => hhmm((m + 330) % 1440);
const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

const FALLBACK = 13 * 60 + 30, MIN = 150, MAX = 17 * 60 + 30, LAST_RUN = 17 * 60;
const PREVIEW = 60; // minutes between the preview link and the post
const now = new Date();
const day = now.toISOString().slice(0, 10);
const nowMin = now.getUTCHours() * 60 + now.getUTCMinutes();

async function target() {
  try {
    const r = await backend('/api/automation/insta-best-time', {});
    const h = r.byWeekday?.[String(now.getUTCDay())] ?? r.overall;
    if (h !== null && h !== undefined) return { t: Math.min(MAX, Math.max(MIN, h * 60)), src: r.source };
  } catch (e) { console.log('[gate] best time not available:', e.message); }
  return { t: FALLBACK, src: 'fallback' };
}

const [a1, a2, a3] = process.argv.slice(2);
const s = read();
if (a1 === 'made' || a1 === 'done') {
  const key = `${day}|${a2}`;
  if (a1 === 'made') {
    const { t } = await target();
    const postAt = Math.max(t, nowMin + PREVIEW);
    s[key] = { folder: a3, postAt: hhmm(Math.min(postAt, LAST_RUN + 20)), status: 'waiting', preview: a2 === 'reel' ? `https://www.lazyx.in/insta/${a3}/reel.mp4` : `https://www.lazyx.in/insta/${a3}/` };
  } else s[key] = { ...(s[key] || {}), folder: a3, status: 'posted', postedAt: hhmm(nowMin) };
  save(s);
  console.log('[gate]', key, JSON.stringify(s[key]));
} else {
  const kind = a1 || 'post';
  const e = s[`${day}|${kind}`];
  const LEAD = (kind === 'reel' ? 50 : 20) + PREVIEW;
  if (e?.status === 'posted' || e?.status === 'hold') out('mode', 'skip');
  else if (e?.status === 'waiting') {
    const go = nowMin >= toMin(e.postAt) - 10 || nowMin >= LAST_RUN;
    out('mode', go ? 'publish' : 'skip'); out('folder', e.folder); out('target', `${ist(toMin(e.postAt))} IST`);
  } else {
    const { t, src } = await target();
    const go = process.env.FORCE === '1' || nowMin >= t - LEAD || nowMin >= LAST_RUN - 60;
    console.log(`[gate] ${kind}: target ${hhmm(t)} UTC (${ist(t)} IST) from ${src}; make now? ${go}`);
    out('mode', go ? 'make' : 'skip'); out('target', `${ist(t)} IST`);
  }
}
