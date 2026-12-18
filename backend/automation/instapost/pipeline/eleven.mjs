/**
 * ElevenLabs voiceover (natural Indian voice) through our backend, same output as tts.py:
 * line-<i>.mp3 per line + words.json = [[{w, s, e}], ...] (seconds inside each line).
 * Usage: node eleven.mjs <in.json> <out_dir>   in.json = {lines:[...], gender?: 'male'|'female', speed?: 0.7-1.2}
 * Fails (exit 1) when the key is not set in Render, so the caller falls back to edge-tts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { backend } from './backend.mjs';

const [cfgFile, out] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
fs.mkdirSync(out, { recursive: true });
// ElevenLabs tops out at speed 1.2; a light extra tempo makes it talk like a quick reel creator without sounding sped up
const TEMPO = Number(process.env.VOICE_TEMPO || cfg.tempo || 1.08);

function words(al) {
  const ch = al.characters, st = al.character_start_times_seconds, en = al.character_end_times_seconds;
  const res = []; let cur = null;
  for (let i = 0; i < ch.length; i++) {
    if (/\s/.test(ch[i])) { if (cur) res.push(cur); cur = null; continue; }
    if (!cur) cur = { w: '', s: st[i], e: en[i] };
    cur.w += ch[i]; cur.e = en[i];
  }
  if (cur) res.push(cur);
  return res.map((w) => ({ w: w.w, s: +(w.s / TEMPO).toFixed(3), e: +(w.e / TEMPO).toFixed(3) }));
}

const all = [];
let voiceId = null;
for (const [i, text] of cfg.lines.entries()) {
  let r, err;
  for (let a = 0; a < 3 && !r; a++) {
    try { r = await backend('/api/automation/tts', { text, gender: cfg.gender || 'male', speed: cfg.speed || 1.2, voice_id: voiceId || undefined }); }
    catch (e) { err = e; if (/not set|503/.test(String(e.message))) break; await new Promise((s) => setTimeout(s, 4000)); }
  }
  if (!r) { console.error('[eleven] failed:', err?.message); process.exit(1); }
  voiceId = r.voice.voice_id; // same voice for every line
  const raw = path.join(out, `raw-${i}.mp3`);
  fs.writeFileSync(raw, Buffer.from(r.audio_base64, 'base64'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `atempo=${TEMPO}`, '-b:a', '192k', path.join(out, `line-${i}.mp3`)]);
  all.push(words(r.alignment));
  console.log(`[eleven] line ${i + 1}/${cfg.lines.length} ok (voice ${r.voice.name || voiceId})`);
}
fs.writeFileSync(path.join(out, 'words.json'), JSON.stringify(all));
