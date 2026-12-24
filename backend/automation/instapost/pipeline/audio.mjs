/**
 * Original sound design for the reels, synthesised in code (no samples, no licences):
 * music.wav (tension -> uplifting drop -> brand outro) and sfx.wav (impacts, whooshes, risers, pops).
 * Usage: node audio.mjs <outDir> [seconds=20] [seed=1]
 * Timeline is the same as the video: 120 BPM, bars on 60-frame lines (30 fps).
 */
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const out = process.argv[2] || '.';
fs.mkdirSync(out, { recursive: true });
const DUR = Number(process.argv[3] || 20);
let seed = Number(process.argv[4] || 1) * 9301 + 49297;
// real timings of this reel (seconds): hook words and pain cards, so hits land exactly on the visuals
const CUE = (() => { try { return JSON.parse(process.argv[5] || '{}'); } catch { return {}; } })();
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280) * 2 - 1;
const N = Math.floor(DUR * SR);
const mk = () => [new Float32Array(N), new Float32Array(N)];
const BEAT = 0.5;
const TAU = Math.PI * 2;
// each visual format gets its own musical colour: key, groove and extra layers
const STYLE = CUE.format || 'story';
const TR = { story: 0, type: 3, phone: -2, paper: 5 }[STYLE] ?? 0;
const midi = (m) => 440 * Math.pow(2, (m + TR - 69) / 12);

/** Adds a mono sample generator f(t, i) to the stereo buffer at `start`, length `len`, pan -1..1. */
function add(buf, start, len, gain, pan, f) {
  const s0 = Math.floor(start * SR), n = Math.floor(len * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4), gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < n && s0 + i < N; i++) {
    if (s0 + i < 0) continue;
    const v = f(i / SR, i);
    buf[0][s0 + i] += v * gl; buf[1][s0 + i] += v * gr;
  }
}
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
const lp1 = () => { let y = 0; return (x, c) => { const a = 1 - Math.exp((-TAU * c) / SR); y += a * (x - y); return y; }; };
const hp1 = () => { const l = lp1(); return (x, c) => x - l(x, c); };

function kick(b, t0, g = 0.9, tail = 0.35, f0 = 150, f1 = 42) {
  let ph = 0;
  add(b, t0, tail + 0.05, g, 0, (t) => { const f = f1 + (f0 - f1) * Math.exp(-t * 28); ph += (TAU * f) / SR; return Math.tanh(Math.sin(ph) * 1.6) * env(t, 0.002, tail / 3.2); });
}
function clap(b, t0, g = 0.35) {
  const hp = hp1(), lp = lp1();
  add(b, t0, 0.3, g, 0.05, (t) => { const burst = [0, 0.012, 0.024].reduce((s, o) => s + (t > o ? Math.exp(-(t - o) * 90) : 0), 0) * 0.5 + Math.exp(-t * 14) * 0.6; return lp(hp(rnd(), 1200), 6500) * burst; });
}
function hat(b, t0, g = 0.14, open = false, pan = 0.2) {
  const hp = hp1();
  add(b, t0, open ? 0.25 : 0.06, g, pan, (t) => hp(rnd(), 7000) * Math.exp(-t * (open ? 18 : 70)));
}
function bass(b, t0, len, note, g = 0.35) {
  const l = lp1(); let ph = 0;
  add(b, t0, len, g, 0, (t) => { ph += (TAU * midi(note)) / SR; const x = Math.sin(ph) + 0.35 * (((ph / TAU) % 1) * 2 - 1); return l(x, 260 + 900 * Math.exp(-t * 14)) * env(t, 0.004, len * 0.7) * Math.min(1, (len - t) * 40); });
}
function pad(b, t0, len, notes, g = 0.1, bright = 1500) {
  notes.forEach((n, k) => {
    const l = lp1(); let ph = 0, ph2 = 0;
    add(b, t0, len, g, (k - 1) * 0.35, (t) => {
      ph += (TAU * midi(n)) / SR; ph2 += (TAU * midi(n) * 1.004) / SR;
      const x = (((ph / TAU) % 1) * 2 - 1 + (((ph2 / TAU) % 1) * 2 - 1)) * 0.5;
      return l(x, bright) * Math.min(1, t / 0.5) * Math.min(1, (len - t) / 0.5);
    });
  });
}
function pluck(b, t0, note, g = 0.12, pan = 0, tone = 3200) {
  const l = lp1(); let ph = 0;
  add(b, t0, 0.3, g, pan, (t) => { ph += (TAU * midi(note)) / SR; const x = (((ph / TAU) % 1) * 2 - 1) * 0.7 + Math.sin(ph * 2) * 0.3; return l(x, tone * Math.exp(-t * 6) + 400) * Math.exp(-t * 11); });
}
function bell(b, t0, note, g = 0.16, pan = 0, len = 2.4) {
  add(b, t0, len, g, pan, (t) => (Math.sin(TAU * midi(note) * t) + 0.45 * Math.sin(TAU * midi(note) * 2.76 * t) * Math.exp(-t * 4) + 0.25 * Math.sin(TAU * midi(note) * 5.4 * t) * Math.exp(-t * 9)) * env(t, 0.003, len / 4));
}
function boom(b, t0, g = 1, len = 1.6) {
  let ph = 0; const lp = lp1();
  add(b, t0, len, g, 0, (t) => { const f = 32 + 90 * Math.exp(-t * 9); ph += (TAU * f) / SR; return (Math.tanh(Math.sin(ph) * 2) * Math.exp(-t * 2.2) + lp(rnd(), 900) * Math.exp(-t * 7) * 0.8) ; });
}
function whoosh(b, t0, len = 0.7, g = 0.5, up = true) {
  const bp = lp1(), hp = hp1();
  add(b, t0, len, g, 0, (t) => { const k = up ? t / len : 1 - t / len; const c = 300 + 6500 * k * k; return hp(bp(rnd(), c), 200) * Math.sin(Math.PI * Math.min(1, t / len)) ; });
}
function riser(b, t0, len, g = 0.5) {
  const hp = hp1(), lp = lp1(); let ph = 0;
  add(b, t0, len, g, 0, (t) => { const k = t / len; ph += (TAU * (180 + 1800 * k * k)) / SR; return (hp(lp(rnd(), 600 + 9000 * k), 300) * 0.8 + Math.sin(ph) * 0.25) * k * k * Math.min(1, (len - t) * 60); });
}
function pop(b, t0, f = 700, g = 0.3, pan = 0) {
  let ph = 0;
  add(b, t0, 0.14, g, pan, (t) => { ph += (TAU * (f + 900 * t * 5)) / SR; return Math.sin(ph) * Math.exp(-t * 30); });
}
function glitchZap(b, t0, g = 0.3) {
  const hp = hp1(); let hold = 0;
  add(b, t0, 0.22, g, 0, (t, i) => { if (i % 40 === 0) hold = rnd(); return Math.sign(hold) * 0.5 * hp(rnd(), 1500) * (Math.floor(t * 38) % 2 ? 1 : 0.2) * Math.exp(-t * 14); });
}
function sparkle(b, t0, len = 0.9, g = 0.2) {
  const hp = hp1();
  add(b, t0, len, g, 0, (t) => hp(rnd(), 6000) * Math.exp(-t * 6) * (0.4 + 0.6 * Math.abs(Math.sin(t * 90))));
}
function reverb(b, wet = 0.25) {
  const dl = [1557, 1617, 1491, 1422].map((d) => Math.floor((d * SR) / 44100));
  const out = [new Float32Array(N), new Float32Array(N)];
  for (let ch = 0; ch < 2; ch++) {
    for (const d0 of dl) {
      const d = d0 + ch * 23; const buf = new Float32Array(d); let p = 0, y = 0;
      for (let i = 0; i < N; i++) { const o = buf[p]; y += 0.35 * (o - y); buf[p] = b[ch][i] * 0.5 + y * 0.82; p = (p + 1) % d; out[ch][i] += o * 0.28; }
    }
  }
  for (let ch = 0; ch < 2; ch++) for (let i = 0; i < N; i++) b[ch][i] += out[ch][i] * wet * 3;
}
function write(file, b, peak = 0.9) {
  let m = 0; for (let ch = 0; ch < 2; ch++) for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(b[ch][i]));
  const k = m > 0 ? peak / m : 1;
  const data = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) { data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(b[0][i] * k * 32767))), i * 4); data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(b[1][i] * k * 32767))), i * 4 + 2); }
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

// ---------------- DOT (minimal Swiss motion design: airy, clean, precise clicks) ----------------
if (STYLE === 'dot') {
  const M = mk(), S = mk();
  // soft major-7 chords, muted plucks on 8ths, light kick + rim, no heavy drums: design-studio calm with pace
  const prog = [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [62, 65, 69, 72]];
  for (let t = 0, k = 0; t < DUR; t += 2, k++) {
    const ch = prog[k % prog.length];
    pad(M, t, 2.05, ch.map((n) => n - 12), 0.045, 1800);
    bass(M, t, 0.9, ch[0] - 24, 0.16); bass(M, t + 1, 0.7, ch[0] - 24, 0.12);
    [0, 1].forEach((o) => kick(M, t + o, 0.32, 0.22, 120, 48));
    [0.5, 1.5].forEach((o) => hat(M, t + o, 0.05, false, 0.1));
    for (let j = 0; j < 8; j++) pluck(M, t + j * 0.25, ch[(j * 3 + k) % 4] + (j % 2 ? 12 : 0), 0.03, j % 2 ? 0.45 : -0.45, 2600);
  }
  reverb(M, 0.3);
  for (let i = Math.floor(Math.max(0, DUR - 1.5) * SR); i < N; i++) { const q = 1 - (i - Math.floor((DUR - 1.5) * SR)) / (1.5 * SR); M[0][i] *= q; M[1][i] *= q; }
  write(path.join(out, 'music.wav'), M, 0.8);
  // sfx: a clean pop + soft whoosh as the dot flies to every new scene, ticks for UI, sparkle on the CTA
  pop(S, 0.05, 520, 0.35, 0); bell(S, 0.05, 76, 0.1, 0, 1.6);
  (CUE.cuts || []).forEach((t, i) => { whoosh(S, t - 0.05, 0.32, 0.22); pop(S, t + 0.36, 650 + (i % 4) * 110, 0.28, i % 2 ? 0.25 : -0.25); });
  if (CUE.cta) { [0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5].forEach((o, j) => tick(S, CUE.cta + o * 0.6, 0.1, j % 2 ? 0.2 : -0.2)); sparkle(S, CUE.cta + 1.5, 0.9, 0.18); bell(S, CUE.cta + 1.5, 84, 0.1, 0, 1.4); }
  reverb(S, 0.14);
  write(path.join(out, 'sfx.wav'), S, 0.7);
  console.log('audio written to', out);
  process.exit(0);
}

// ---------------- GLOWUP (cinematic before -> after: dark tension, then a bright drop on the reveal) ----------------
if (STYLE === 'glowup') {
  const M = mk(), S = mk();
  const R = CUE.reveal ?? DUR * 0.35;
  // before the reveal: low drone + heartbeat kick + ticking hats (tension); after: bright major groove
  const dark = [[45, 48, 52], [44, 48, 51]], bright = [[53, 57, 60, 64], [55, 59, 62, 65], [57, 60, 64, 67], [52, 55, 59, 64]];
  for (let t = 0, k = 0; t < R - 0.05; t += 2, k++) {
    const len = Math.min(2.05, R - t);
    const ch = dark[k % 2];
    pad(M, t, len, ch, 0.06, 700);
    bass(M, t, Math.min(1.8, len), ch[0] - 24, 0.22);
    [0, 0.3, 1, 1.3].forEach((o) => { if (t + o < R - 0.1) kick(M, t + o, o % 1 ? 0.28 : 0.42, 0.25, 110, 38); });
    for (let j = 0; j < 8; j++) if (t + j * 0.25 < R - 0.1) hat(M, t + j * 0.25, 0.025, false, j % 2 ? 0.35 : -0.35);
  }
  for (let t = R, k = 0; t < DUR; t += 2, k++) {
    const ch = bright[k % bright.length];
    pad(M, t, 2.05, ch, 0.055, 2200);
    for (let j = 0; j < 4; j++) bass(M, t + j * 0.5, 0.42, ch[0] - 24, 0.2);
    [0, 0.5, 1, 1.5].forEach((o, j) => { kick(M, t + o, 0.5, 0.28, 150, 44); if (j % 2) clap(M, t + o, 0.14); });
    for (let j = 0; j < 8; j++) hat(M, t + j * 0.25 + 0.125, j % 2 ? 0.05 : 0.03, j % 4 === 3, j % 2 ? 0.3 : -0.3);
    [0, 0.5, 0.75, 1.25, 1.5].forEach((o, j) => pluck(M, t + o, ch[(j + k) % 4] + 12, 0.04, j % 2 ? 0.4 : -0.4, 3400));
  }
  // trailer "braam": detuned low brass-like saw stack, filter opening then closing
  const braam = (b, t0, g = 0.5, len = 2.2) => [33, 40, 45, 52].forEach((n, k) => [1, 1.006, 0.994].forEach((dt) => {
    const l = lp1(); let ph = 0;
    add(b, t0, len, g * (k ? 0.5 : 0.8) / 3, (k - 1.5) * 0.3, (t) => { ph += (TAU * midi(n) * dt) / SR; const x = ((ph / TAU) % 1) * 2 - 1; return Math.tanh(l(x, 180 + 1400 * Math.exp(-t * 2.2) * Math.min(1, t * 30)) * 2.2) * env(t, 0.02, len / 3); });
  }));
  braam(M, 0.0, 0.55); braam(M, R + 0.22, 0.7, 2.6);
  // silence for the black title card before the reveal, so the drop hits harder
  { const a = Math.floor((R - 0.47) * SR), z = Math.floor((R + 0.2) * SR); for (let i = Math.max(0, a); i < Math.min(N, z); i++) { const q = Math.min(1, Math.max(0, (a + 600 - i) / 600)); M[0][i] *= q; M[1][i] *= q; } }
  reverb(M, 0.22);
  for (let i = Math.floor(Math.max(0, DUR - 1.4) * SR); i < N; i++) { const q = 1 - (i - Math.floor((DUR - 1.4) * SR)) / (1.4 * SR); M[0][i] *= q; M[1][i] *= q; }
  write(path.join(out, 'music.wav'), M, 0.8);
  // sfx: hook punch on frame 1, a hit on every problem punch-in, riser -> boom + sparkle on the reveal,
  // pops for feature labels and result chips, whoosh into the outro, sparkle on the CTA
  impact(S, 0.0, 1.0); boom(S, 0.0, 0.6, 1.2);
  (CUE.punch || []).forEach((t, i) => { whoosh(S, t - 0.2, 0.25, 0.3); impact(S, t, i === 0 ? 0.7 : 0.55); });
  riser(S, R - 1.6, 1.6, 0.45); whoosh(S, R, 0.5, 0.55, true);
  impact(S, R + 0.22, 1.0); boom(S, R + 0.22, 0.8, 1.6); sparkle(S, R + 0.25, 1.4, 0.3); bell(S, R + 0.3, 79, 0.12, 0, 2.2);
  (CUE.ticks || []).forEach((t, i) => pop(S, t, 900 + (i % 3) * 180, 0.22, i % 2 ? 0.35 : -0.35));
  if (CUE.outro) { whoosh(S, CUE.outro - 0.3, 0.4, 0.4); impact(S, CUE.outro, 0.5); }
  if (CUE.cta) { riser(S, CUE.cta - 1.0, 1.0, 0.3); impact(S, CUE.cta, 0.7); sparkle(S, CUE.cta + 0.1, 1.0, 0.22); }
  reverb(S, 0.12);
  write(path.join(out, 'sfx.wav'), S, 0.75);
  console.log('audio written to', out);
  process.exit(0);
}

// ---------------- QUICK (no voice, so the beat carries it: bouncy, bright, a hit on every cut) ----------------
if (STYLE === 'quick') {
  const M = mk(), S = mk();
  const prog = [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]];
  for (let t = 0, k = 0; t < DUR; t += 2, k++) {
    const ch = prog[k % prog.length];
    pad(M, t, 2.05, ch, 0.05, 1700);
    [0, 0.375, 0.75, 1, 1.375, 1.75].forEach((o, j) => bass(M, t + o, 0.22, ch[0] - 24 + (j === 5 ? 12 : 0), 0.24));
    [0, 0.75, 1, 1.75].forEach((o, j) => kick(M, t + o, j % 2 ? 0.45 : 0.75, 0.3, 150, 44));
    [0.5, 1.5].forEach((o) => clap(M, t + o, 0.26));
    for (let j = 0; j < 16; j++) hat(M, t + j * 0.125, j % 4 === 2 ? 0.08 : 0.035, j % 8 === 6, j % 2 ? 0.3 : -0.3);
    [0, 0.375, 0.75, 1.25, 1.5].forEach((o, j) => pluck(M, t + o, ch[(j * 2 + k) % 3] + 12 + (j === 3 ? 12 : 0), 0.08, j % 2 ? 0.4 : -0.4, 4200));
  }
  reverb(M, 0.16);
  for (let i = Math.floor((DUR - 0.3) * SR); i < N; i++) { const q = 1 - (i - Math.floor((DUR - 0.3) * SR)) / (0.3 * SR); M[0][i] *= q; M[1][i] *= q; }
  write(path.join(out, 'music.wav'), M, 0.8);
  impact(S, 0, 0.8);
  (CUE.cuts || []).forEach((t) => { whoosh(S, t - 0.2, 0.28, 0.35); impact(S, t, 0.55); });
  (CUE.pops || []).forEach((t, i) => { pop(S, t, 760 + (i % 2) * 240, 0.4, i % 2 ? 0.25 : -0.25); });
  (CUE.ticks || []).forEach((t) => tick(S, t, 0.4));
  reverb(S, 0.1);
  write(path.join(out, 'sfx.wav'), S, 0.75);
  console.log('audio written to', out);
  process.exit(0);
}

// ---------------- NEON (dark cinematic electronic, voice-first, any length) ----------------
if (STYLE === 'neon') {
  const M = mk(), S = mk();
  // dark minor pulse: sub bass 8ths, heavy kick on 1+3, tight hats, cinematic pad; 120 bpm
  const prog = [[45, 48, 52], [41, 45, 48], [43, 47, 50], [40, 43, 47]];
  for (let t = 0, k = 0; t < DUR; t += 2, k++) {
    const ch = prog[k % prog.length];
    pad(M, t, 2.05, ch.map((n) => n + 12), 0.05, 900);
    for (let j = 0; j < 8; j++) bass(M, t + j * 0.25, 0.2, ch[0] - 12, j % 2 ? 0.13 : 0.2);
    [0, 1].forEach((o) => kick(M, t + o, 0.55, 0.3, 140, 40));
    [0.5, 1.5].forEach((o) => clap(M, t + o, 0.12));
    for (let j = 0; j < 8; j++) hat(M, t + j * 0.25 + 0.125, j % 4 === 3 ? 0.06 : 0.035, j % 4 === 3, j % 2 ? 0.3 : -0.3);
    if (k % 2 === 1) pluck(M, t + 1.75, ch[2] + 24, 0.04, 0.3, 2600);
  }
  reverb(M, 0.2);
  for (let i = Math.floor(Math.max(0, DUR - 1.5) * SR); i < N; i++) { const q = 1 - (i - Math.floor((DUR - 1.5) * SR)) / (1.5 * SR); M[0][i] *= q; M[1][i] *= q; }
  write(path.join(out, 'music.wav'), M, 0.8);
  // sfx: impact at the open, glitch + whoosh on every cut, sub drop on the red X, riser into the CTA
  impact(S, 0.02, 0.9); whoosh(S, 0.05, 0.6, 0.4);
  (CUE.cuts || []).forEach((t) => { whoosh(S, t - 0.3, 0.35, 0.4); glitchZap(S, t, 0.28); tick(S, t + 0.05, 0.2); });
  (CUE.beats || []).forEach((t) => [0.4, 0.65, 0.9].forEach((o, j) => pop(S, t + o, 1300 + j * 150, 0.07, j % 2 ? 0.4 : -0.4)));
  (CUE.problemX || []).forEach((t) => { impact(S, t, 0.9); crack(S, t + 0.33, 0.35); });
  if (CUE.cta) { riser(S, CUE.cta - 1.4, 1.4, 0.4); impact(S, CUE.cta, 0.8); sparkle(S, CUE.cta + 0.1, 1.0, 0.22); }
  reverb(S, 0.12);
  write(path.join(out, 'sfx.wav'), S, 0.75);
  console.log('audio written to', out);
  process.exit(0);
}

// ---------------- EXPLAINER (voice-first, any length) ----------------
if (STYLE === 'explainer') {
  const M = mk(), S = mk();
  // warm lo-fi bed: soft chords every 2 s, gentle kick/snap, swung shaker; quiet so the voice leads
  const prog = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
  for (let t = 0, k = 0; t < DUR; t += 2, k++) {
    const ch = prog[k % prog.length];
    pad(M, t, 2.05, ch, 0.06, 1400);
    bass(M, t, 0.5, ch[0] - 24, 0.18); bass(M, t + 1, 0.4, ch[0] - 24, 0.12);
    [0, 0.5, 1, 1.5].forEach((o, j) => { if (j % 2 === 0) kick(M, t + o, 0.32, 0.3, 120, 45); else clap(M, t + o, 0.12); hat(M, t + o + 0.28, 0.03, false, 0.3); });
    [0, 0.75, 1.25].forEach((o, j) => pluck(M, t + o, ch[(j + k) % 4] + 12, 0.035, j % 2 ? 0.4 : -0.4, 2200));
  }
  reverb(M, 0.25);
  for (let i = Math.floor(Math.max(0, DUR - 1.2) * SR); i < N; i++) { const q = 1 - (i - Math.floor((DUR - 1.2) * SR)) / (1.2 * SR); M[0][i] *= q; M[1][i] *= q; }
  write(path.join(out, 'music.wav'), M, 0.8);
  // sfx: whoosh + pop on every step, small ticks when UI items appear, sparkle on the CTA
  (CUE.beats || []).forEach((t, i) => { whoosh(S, t - 0.25, 0.35, 0.35); pop(S, t, 700 + (i % 3) * 150, 0.3, 0); [0.45, 0.7, 0.95, 1.2].forEach((o, j) => pop(S, t + o, 1200 + j * 120, 0.08, j % 2 ? 0.4 : -0.4)); });
  if (CUE.cta) { whoosh(S, CUE.cta - 0.3, 0.4, 0.4); sparkle(S, CUE.cta, 1.0, 0.25); bell(S, CUE.cta + 0.1, 84, 0.12, 0, 1.6); }
  pop(S, 0.15, 600, 0.3, 0); sparkle(S, 0.15, 0.6, 0.15);
  reverb(S, 0.1);
  write(path.join(out, 'sfx.wav'), S, 0.7);
  console.log('audio written to', out);
  process.exit(0);
}

// ---------------- MUSIC ----------------
const M = mk();
const bars = (a, b2) => { const r = []; for (let t = a; t < b2 - 1e-6; t += BEAT) r.push(t); return r; };
if (STYLE !== 'hero') {
// hook 0-4: dark driving pulse
pad(M, 0, 10, [45, 52, 57], 0.16, 380);              // A1 drone + fifth
pad(M, 0, 10, [57, 60, 64], 0.05, 700);              // Am pad, quiet
bars(0, 4).forEach((t, i) => { kick(M, t, 0.7 + (i % 4 === 0 ? 0.15 : 0)); hat(M, t + BEAT / 2, 0.09); });
bars(0, 4).forEach((t, i) => bass(M, t + BEAT / 2, 0.22, i % 8 < 4 ? 33 : 36, 0.28));
// problem 4-10: sparse heartbeat, tension
bars(4, 9).forEach((t, i) => { if (i % 2 === 0) kick(M, t, 0.6, 0.4, 110, 40); if (i % 4 === 3) kick(M, t + BEAT * 0.75, 0.35, 0.3, 100, 40); hat(M, t + BEAT / 2, 0.06, false, -0.2); });
[4, 6, 8].forEach((t) => { pluck(M, t + 0.0, 57, 0.1, -0.3, 900); pluck(M, t + 1.0, 60, 0.08, 0.3, 900); });
riser(M, 8.9, 1.1, 0.55);
// drop 10-16: bright, four on the floor
const prog = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48], [48, 52, 55], [43, 47, 50]];
prog.forEach((ch, k) => {
  const t0 = 10 + k * 1.0;
  pad(M, t0, 1.05, ch.map((n) => n + 12), 0.09, 2400);
  [0, 0.25, 0.5, 0.75].forEach((o, j) => { const n = ch[0] - 12; bass(M, t0 + o, 0.2, j % 2 ? n + 12 : n, 0.3); });
  for (let j = 0; j < 8; j++) pluck(M, t0 + j * 0.125, ch[j % 3] + 24, 0.065, (j % 2 ? 0.35 : -0.35), 4200);
});
bars(10, 16).forEach((t, i) => { kick(M, t, 0.85); if (i % 2 === 1) clap(M, t, 0.32); hat(M, t + BEAT / 2, 0.12, i % 4 === 3, 0.25); hat(M, t + BEAT / 4, 0.05, false, -0.3); });
// brand 16-20
pad(M, 16, 4, [48, 55, 60, 64, 67], 0.12, 2800);
kick(M, 16, 0.9, 0.6, 160, 38);
[0.5, 1.0, 1.5, 2.0, 2.5].forEach((o, i) => bell(M, 16 + o, [72, 76, 79, 83, 84][i], 0.14, i % 2 ? 0.4 : -0.4, 2.2));
bars(16.5, 18).forEach((t, i) => { hat(M, t, 0.06, false, 0.2); });
if (STYLE === 'type') {
  // trap-style energy: rolling 16th hats, claps on every beat in the drop, 808 stabs in the hook
  bars(0, 16).forEach((t, i) => { for (let k = 0; k < 4; k++) hat(M, t + k * BEAT / 4, k % 2 ? 0.035 : 0.06, false, k % 2 ? 0.3 : -0.3); });
  bars(10, 16).forEach((t) => clap(M, t + BEAT / 2, 0.22));
  [0, 1, 2, 3].forEach((b) => kick(M, b + 0.75, 0.5, 0.7, 120, 36));
}
if (STYLE === 'phone') {
  // synthwave: arpeggio through the whole reel, bright pad in the drop
  const arp = [57, 60, 64, 67, 64, 60];
  for (let t = 0; t < 16; t += 0.125) pluck(M, t, arp[Math.round(t * 8) % arp.length] + (t >= 10 ? 12 : 0), t < 4 ? 0.035 : 0.05, Math.sin(t * 3) * 0.5, t >= 10 ? 5200 : 1800);
  pad(M, 10, 6, [60, 64, 67, 71], 0.07, 3600);
}
if (STYLE === 'paper') {
  // warm lo-fi feel: soft bell melody and swung shaker on top
  [[0.5, 72], [1.5, 76], [2.5, 79], [3.5, 76], [10.5, 79], [11.5, 81], [12.5, 84], [13.5, 79]].forEach(([t, n]) => bell(M, t, n, 0.08, 0.2, 1.8));
  bars(0, 16).forEach((t) => { hat(M, t + BEAT * 0.33, 0.04, false, 0.4); hat(M, t + BEAT * 0.83, 0.03, false, -0.4); });
}
} else {
  // ORIGINAL cinematic trailer score: low brass "braams", string ostinato, taiko-style drums, choir pad
  const braam = (t0, len, notes, g = 0.2) => notes.forEach((n, k) => {
    const l = lp1(); let ph = 0, ph2 = 0;
    add(M, t0, len, g, (k - 1) * 0.3, (t) => { const f = midi(n); ph += (TAU * f) / SR; ph2 += (TAU * f * 1.006) / SR; const x = ((ph / TAU) % 1) * 2 - 1 + (((ph2 / TAU) % 1) * 2 - 1); return Math.tanh(l(x, 300 + 1400 * Math.exp(-t * 1.5)) * 1.8) * Math.min(1, t / 0.04) * Math.min(1, (len - t) / 0.6); });
  });
  const taiko = (t0, g = 0.9) => { boom(M, t0, g, 1.1); kick(M, t0, g * 0.7, 0.5, 120, 40); };
  // hook: braam on 0 and 2, ticking ostinato
  braam(0, 2.0, [33, 40, 45], 0.22); braam(2, 2.0, [33, 41, 45], 0.22);
  for (let t = 0; t < 4; t += 0.125) pluck(M, t, [45, 45, 52, 45, 48, 45, 52, 47][Math.round(t * 8) % 8], 0.07, (Math.round(t * 8) % 2 ? 0.3 : -0.3), 1400);
  [0, 1, 2, 2.75, 3, 3.5].forEach((t) => taiko(t, 0.55));
  // problem: darker, sparse taikos, rising tension strings
  pad(M, 4, 6, [33, 40, 44], 0.13, 500);
  for (let t = 4; t < 10; t += 0.25) pluck(M, t, [45, 46, 45, 48][Math.round(t * 4) % 4], 0.05 + (t - 4) * 0.008, 0, 900 + (t - 4) * 300);
  [4, 5, 6, 6.5, 7, 8, 8.5, 9, 9.25, 9.5, 9.75].forEach((t, i) => taiko(t, 0.45 + i * 0.03));
  riser(M, 8.4, 1.6, 0.55);
  // hero arrives: major lift, choir, big drums every beat
  braam(10, 3, [36, 43, 48, 52], 0.2); braam(13, 3, [41, 48, 53, 57], 0.2);
  pad(M, 10, 6, [60, 64, 67, 72], 0.1, 2600);
  for (let t = 10; t < 16; t += 0.125) pluck(M, t, [60, 64, 67, 72, 67, 64][Math.round(t * 8) % 6], 0.06, Math.sin(t * 4) * 0.4, 3200);
  bars(10, 16).forEach((t, i) => { taiko(t, i % 2 ? 0.55 : 0.75); hat(M, t + BEAT / 2, 0.05, false, 0.2); });
  // end title: one huge hit and a ringing chord
  braam(16, 4, [36, 43, 48, 55], 0.24); taiko(16, 1.0);
  [0.4, 0.9, 1.4].forEach((o, i) => bell(M, 16 + o, [72, 76, 79][i], 0.12, (i - 1) * 0.4, 2.4));
}
reverb(M, STYLE === 'paper' ? 0.32 : 0.22);
// gentle fade at the very end
for (let i = Math.floor((DUR - 0.8) * SR); i < N; i++) { const k = 1 - (i - Math.floor((DUR - 0.8) * SR)) / (0.8 * SR); M[0][i] *= k; M[1][i] *= k; }
write(path.join(out, 'music.wav'), M, 0.85);

function subDrop(b, t0, g = 0.9, len = 1.1) {
  let ph = 0;
  add(b, t0, len, g, 0, (t) => { const f = 70 * Math.exp(-t * 2.2) + 28; ph += (TAU * f) / SR; return Math.tanh(Math.sin(ph) * 2.4) * Math.min(1, t / 0.01) * Math.exp(-t * 2.4); });
}
function crack(b, t0, g = 0.4, pan = 0) {
  const hp = hp1();
  add(b, t0, 0.18, g, pan, (t) => hp(rnd(), 2500) * Math.exp(-t * 32));
}
// layered trailer-style hit: kick + crack + sub
function impact(b, t0, g = 1) { kick(b, t0, 0.8 * g, 0.45, 170, 38); crack(b, t0, 0.45 * g); subDrop(b, t0, 0.7 * g, 0.9); }
function tick(b, t0, g = 0.25, pan = 0) { pop(b, t0, 1400, g, pan); crack(b, t0, 0.12, pan); }

// ---------------- SFX ----------------
const S = mk();
impact(S, 0, 1.0); glitchZap(S, 0.02, 0.35); whoosh(S, -0.1, 0.35, 0.35);
// every hook word lands with a hit, the biggest on the last word
const hookAt = (CUE.hookAt && CUE.hookAt.length ? CUE.hookAt : [0.3, 0.87, 1.4, 2.2]).filter((t) => t > 0.15 && t < 3.9);
hookAt.forEach((t, i) => { const last = i === hookAt.length - 1; if (last) { impact(S, t, 0.85); glitchZap(S, t, 0.25); } else tick(S, t, 0.22, (i % 2 ? 0.3 : -0.3)); });
// into the problem: reverse swell, then a heavy hit on the cut
riser(S, 3.2, 0.8, 0.45); whoosh(S, 3.6, 0.5, 0.6); impact(S, 4.0, 1.0); glitchZap(S, 4.0, 0.4);
(CUE.painAt && CUE.painAt.length ? CUE.painAt : [148 / 30, 192 / 30, 236 / 30]).forEach((t, i) => { whoosh(S, t - 0.22, 0.25, 0.35); impact(S, t, 0.55 + i * 0.1); glitchZap(S, t, 0.3); });
riser(S, 8.4, 1.6, 0.6);
// the drop
whoosh(S, 9.6, 0.5, 0.7); impact(S, 10.0, 1.1); boom(S, 10.0, 0.8, 1.8); sparkle(S, 10.0, 1.4, 0.3); whoosh(S, 10.0, 0.9, 0.5, false);
[0, 0.12, 0.22].forEach((o, i) => bell(S, 10.05 + o, [84, 88, 91][i], 0.12, (i - 1) * 0.5, 1.4));
for (let i = 0; i < 6; i++) pop(S, 10.2 + i * 0.07, 400 + 200 * i, 0.14, (i % 2 ? 0.5 : -0.5));
[384, 400, 416].forEach((f, i) => { pop(S, f / 30, 640 + i * 180, 0.32, (i - 1) * 0.4); sparkle(S, f / 30, 0.35, 0.12); });
// brand reveal
riser(S, 15.2, 0.8, 0.45); whoosh(S, 15.5, 0.5, 0.65); impact(S, 16.0, 1.1); boom(S, 16.0, 0.8, 2.0); sparkle(S, 16.0, 1.0, 0.3); whoosh(S, 16.0, 0.8, 0.45, false);
sparkle(S, 16.6, 0.9, 0.24);
pop(S, 18.25, 900, 0.3, 0); sparkle(S, 18.25, 0.5, 0.18); // CTA button lands
[17.3, 17.75].forEach((t, i) => bell(S, t, [88, 91][i], 0.12, 0.2, 1.6));
bell(S, 18.1, 96, 0.18, 0, 2.0); pop(S, 18.1, 900, 0.22);
reverb(S, 0.12);
write(path.join(out, 'sfx.wav'), S, 0.9);
console.log('audio written to', out);
