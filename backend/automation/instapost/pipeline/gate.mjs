#!/usr/bin/env node
/**
 * Preview-first posting gate (Tarun, 8 Dec 2026): every post is made and hosted ~1 hour before its
 * posting time, the preview link goes to Tarun, then it is published at the audience's best time
 * unless he puts it on hold.
 *
 *   node gate.mjs reel|post        -> GITHUB_OUTPUT mode=skip|make|publish, folder=<to publish>, target=HH:MM IST
 *   node gate.mjs made reel|post <folder>   -> records the made folder as waiting (postAt = today's target)
 *   node gate.mjs done reel|post <folder>   -> records it as posted
 * State: backend/automation/instapost/data/pending.json { "<YYYY-MM-DD>|<kind>": { folder, postAt "HH:MM" UTC, status waiting|posted|hold, preview } }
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (a1 === 'made' || a1 === 'done') {
  const key = `${day}|${a2}`;
  if (a1 === 'made') {
    const { t } = await target();
    const postAt = Math.max(t, nowMin + PREVIEW);
    s[key] = { folder: a3, postAt: hhmm(Math.min(postAt, LAST_RUN + 20)), status: 'waiting', preview: a2 === 'reel' ? `https://www.lazyx.in/insta/${a3}/reel.mp4` : `https://www.lazyx.in/insta/${a3}/` };
  } else s[key] = { ...(s[key] || {}), folder: a3, status: 'posted', postedAt: hhmm(nowMin) };
  save(s);
  console.log('[gate]', key, JSON.stringify(s[key]));
} else if (a1 === 'wait') {
  // Same job waits for the posting time (GitHub cron is too unreliable to count on a second run).
  // Re-reads origin/main every minute so a "hold" set after the preview stops the post.
  const key = `${day}|${a2}`;
  const { execSync } = await import('node:child_process');
  for (let i = 0; i < 300; i++) {
    let e = read()[key];
    try { execSync('git fetch -q origin main', { stdio: 'ignore' }); e = JSON.parse(execSync('git show origin/main:backend/automation/instapost/data/pending.json').toString())[key] || e; } catch {}
    if (!e) { out('hold', '1'); console.log('[gate] no entry for', key); break; }
    if (e.status === 'hold' || e.status === 'posted') { out('hold', '1'); console.log('[gate]', key, 'is', e.status, '-> not posting'); break; }
    const n = new Date(); const m = n.getUTCHours() * 60 + n.getUTCMinutes();
    if (m >= toMin(e.postAt)) { console.log('[gate] posting time', e.postAt, 'UTC reached'); break; }
    if (i % 10 === 0) console.log(`[gate] waiting for ${e.postAt} UTC (${ist(toMin(e.postAt))} IST), now ${hhmm(m)} UTC`);
    await sleep(60000);
  }
} else {
  const kind = a1 || 'post';
  // anything left waiting on an earlier day was missed: it can be reused on the next day of its kind
  for (const [k, v] of Object.entries(s)) if (k < day && v.status === 'waiting') v.status = 'missed';
  const e = s[`${day}|${kind}`];
  const LEAD = (kind === 'reel' ? 50 : 20) + PREVIEW;
  if (e?.status === 'posted' || e?.status === 'hold' || e?.status === 'expired') out('mode', 'skip');
  // the job waits for the posting time itself, but a job may only run ~6 h: too early = leave it to a later hourly run
  else if (e?.status === 'waiting' && toMin(e.postAt) - nowMin > 320) { out('mode', 'skip'); out('target', `${ist(toMin(e.postAt))} IST`); }
  else if (e?.status === 'waiting') { out('mode', 'publish'); out('folder', e.folder); out('target', `${ist(toMin(e.postAt))} IST`); }
  else {
    const { t, src } = await target();
    const go = process.env.FORCE === '1' || nowMin >= t - LEAD || nowMin >= LAST_RUN - 60;
    console.log(`[gate] ${kind}: target ${hhmm(t)} UTC (${ist(t)} IST) from ${src}; start now? ${go}`);
    const missed = Object.entries(s).filter(([k, v]) => k.endsWith('|' + kind) && v.status === 'missed' && v.folder).sort()[0];
    if (go && missed) {
      // reuse an already-made, never-posted one instead of making a new one
      missed[1].status = 'reused';
      const postAt = Math.min(Math.max(t, nowMin + PREVIEW), LAST_RUN + 20);
      s[`${day}|${kind}`] = { folder: missed[1].folder, postAt: hhmm(postAt), status: 'waiting', preview: missed[1].preview, note: `reused from ${missed[0]}` };
      save(s);
      out('mode', 'publish'); out('folder', missed[1].folder); out('reused', '1'); out('target', `${ist(postAt)} IST`);
    } else { save(s); out('mode', go ? 'make' : 'skip'); out('target', `${ist(t)} IST`); }
  }
}
