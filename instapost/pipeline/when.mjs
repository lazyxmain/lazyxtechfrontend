#!/usr/bin/env node
/**
 * Dynamic posting time. Workflows run every hour on posting days; this decides if now is the time.
 * Best hour comes from real Instagram data (follower activity, else past post engagement), per weekday.
 * No data -> fallback 13:30 UTC (7:00 PM IST). Window 01:30-17:30 UTC (7 AM-11 PM IST); the last run of the day always posts.
 * Usage: node when.mjs reel|post   -> writes go=1|0 and target=HH:MM to GITHUB_OUTPUT
 */
import fs from 'node:fs';
import { backend } from './backend.mjs';

const kind = process.argv[2] || 'post';
const LEAD = kind === 'reel' ? 50 : 20; // minutes needed to make the media before the target time
const FALLBACK = 13 * 60 + 30, MIN = 90, MAX = 17 * 60 + 30, LAST_RUN = 17 * 60;
const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const ist = (m) => hhmm((m + 330) % 1440);

const now = new Date();
const nowMin = now.getUTCHours() * 60 + now.getUTCMinutes();
let target = FALLBACK, source = 'fallback (no audience data yet)';
try {
  const r = await backend('/api/automation/insta-best-time', {});
  const h = r.byWeekday?.[String(now.getUTCDay())] ?? r.overall;
  if (h !== null && h !== undefined) { target = Math.min(MAX, Math.max(MIN, h * 60)); source = r.source; }
  for (const n of r.notes || []) console.log('[when] note:', n);
} catch (e) { console.log('[when] best time not available:', e.message); }

const go = process.env.FORCE === '1' || nowMin >= target - LEAD || nowMin >= LAST_RUN;
console.log(`[when] ${kind}: target ${hhmm(target)} UTC (${ist(target)} IST) from ${source}; now ${hhmm(nowMin)} UTC -> ${go ? 'GO' : 'wait'}`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Posting time today: **${ist(target)} IST** (${hhmm(target)} UTC), from ${source}. Now ${ist(nowMin)} IST: ${go ? 'posting' : 'waiting'}.\n`);
out('go', go ? '1' : '0');
out('target', `${ist(target)} IST`);
