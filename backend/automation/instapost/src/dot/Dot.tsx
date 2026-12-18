/**
 * Format "dot": minimal Swiss-style motion design at 60 fps (Tarun's reference, 18 Dec 2026).
 * Off-white page, black geometric type, one brand-teal dot that travels between scenes and turns into
 * each scene's detail (timer, touch point, full stop, toggle knob, cursor). Text enters through masks,
 * a dark-mode toggle flips the whole page with a circular wipe, a grid of designs zooms out, comment CTA.
 * Timings in props are in 30 fps units; the composition runs at 60 fps and reads frame / 2, so every move is twice as smooth.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from 'remotion';
import '@fontsource/jost/500.css';
import '@fontsource/jost/700.css';
import { CaptionChunk } from '../theme';

export type DotBeat = { kind: 'hook' | 'gone' | 'intro' | 'words' | 'ui' | 'grid' | 'outro'; from: number; to: number; words?: string[]; at?: number[]; t1?: string; t2?: string; t3?: string };
export type DotProps = { beats: DotBeat[]; captions: CaptionChunk[]; handle: string; ctaWord: string; brand: string; durationInFrames: number };

const jost = "'Jost', 'Futura', system-ui, sans-serif";
const TEAL = '#04CFA5', INK = '#111112', PAPER = '#EEEEEA', NIGHT = '#0B0B0C';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);
const io = (t: number, a: number, b: number, from = 0, to = 1, e = out) => interpolate(t, [a, b], [from, to], { ...clamp, easing: e });
const soft = (t: number, at: number) => (t < at ? 0 : spring({ frame: t - at, fps: 30, config: { damping: 200, stiffness: 120 } }));

/** A line of text that slides up out of a mask (and away again at `exit`). */
const Line: React.FC<{ t: number; at: number; exit?: number; size: number; color?: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, exit = 1e9, size, color = INK, weight = 700, children, style }) => {
  const y = io(t, at, at + 14, 105, 0) + io(t, exit, exit + 10, 0, -105, smooth);
  return (
    <div style={{ overflow: 'hidden', lineHeight: 1.08, paddingBottom: size * 0.08, ...style }}>
      <div style={{ fontFamily: jost, fontWeight: weight, fontSize: size, color, letterSpacing: '-0.02em', transform: `translateY(${y}%)`, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** A headline that wraps into short lines and shrinks to fit the width (each line slides in a beat later). */
const Big: React.FC<{ t: number; at: number; text: string; base: number; color?: string; center?: boolean; max?: number }> = ({ t, at, text, base, color = INK, center, max = 14 }) => {
  const lines: string[] = [];
  for (const w of text.split(' ')) { const l = lines[lines.length - 1]; if (l !== undefined && (l + ' ' + w).length <= max) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); }
  const size = Math.min(base, Math.floor(1650 / Math.max(...lines.map((l) => l.length))));
  return <>{lines.map((l, i) => <Line key={i} t={t} at={at + i * 3} size={size} color={color} style={center ? { display: 'flex', justifyContent: 'center' } : undefined}>{l}</Line>)}</>;
};

/** Anchor of the travelling dot in each scene (where its detail lives). */
const ANCHOR: Record<DotBeat['kind'], [number, number]> = {
  hook: [740, 760], gone: [540, 1180], intro: [905, 905], words: [540, 1250], ui: [742, 840], grid: [540, 960], outro: [540, 1270],
};
const DOT = 44;

const Teal: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - DOT / 2, top: y - DOT / 2, width: DOT, height: DOT, borderRadius: '50%', background: TEAL, transform: `scale(${s})`, opacity: o, boxShadow: `0 0 ${24 * s}px ${TEAL}66` }} />
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{ t: number; b: DotBeat }> = ({ t, b }) => {
  const len = b.to - b.from, lt = t - b.from;
  const level = io(lt, 6, len - 4, 1, 0, smooth); // the timer drains while the line is spoken
  const big = b.t2 ?? '3', long = big.length > 1;
  const R = long ? 110 : 150, cx = long ? 880 : 740, cy = long ? 380 : 760;
  const wave = (x: number) => Math.sin(x / 40 + lt / 5) * 10 * (0.3 + level);
  const surface = cy + R - 2 * R * level;
  const pts = Array.from({ length: 31 }, (_, i) => { const x = cx - R + (i * 2 * R) / 30; return `${x},${surface + wave(x)}`; }).join(' ');
  return (
    <>
      <div style={{ position: 'absolute', left: long ? 90 : 120, top: long ? 560 : 470 }}>
        <Line t={lt} at={0} size={long ? Math.min(400, Math.floor(1700 / big.length)) : 560} style={{ height: long ? 460 : 600 }}>{big}</Line>
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="tm"><circle cx={cx} cy={cy} r={R - 14} /></clipPath></defs>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={28} strokeDasharray={2 * Math.PI * R} strokeDashoffset={io(lt, 2, 16, 2 * Math.PI * R, 0, smooth)} transform={`rotate(-90 ${cx} ${cy})`} />
        <polygon clipPath="url(#tm)" points={`${cx - R},${cy + R} ${pts} ${cx + R},${cy + R}`} fill={TEAL} opacity={io(lt, 8, 14)} />
      </svg>
      <div style={{ position: 'absolute', left: 130, top: 1110 }}>
        <Line t={lt} at={6} size={92} weight={500}>{b.t1 ?? 'seconds.'}</Line>
        <Line t={lt} at={12} size={46} weight={500} color="#77777A">{b.t3 ?? 'bas itna time hai aapki website ke paas'}</Line>
      </div>
    </>
  );
};

const Gone: React.FC<{ t: number; b: DotBeat }> = ({ t, b }) => {
  const lt = t - b.from, len = b.to - b.from;
  const scroll = io(lt, 10, len - 6, 0, 1, smooth);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 300 }}>
        <Line t={lt} at={0} size={46} weight={500} color="#77777A">{b.t1 ?? 'uske baad customer ka next move'}</Line>
        <Big t={lt} at={4} base={210} text={b.t2 ?? 'scroll.'} />
      </div>
      {/* phone with a feed flying past */}
      <div style={{ position: 'absolute', left: 340, top: 700, width: 400, height: 760, borderRadius: 56, border: `10px solid ${INK}`, overflow: 'hidden', background: '#fff', transform: `translateY(${io(lt, 0, 16, 300, 0)}px)`, opacity: io(lt, 0, 10) }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 24, right: 24, top: 40 + i * 250 - scroll * 1700, height: 220, borderRadius: 22, background: i === 0 ? '#F4D5D5' : '#E7E7E2', padding: 20 }}>
            <div style={{ width: '60%', height: 18, borderRadius: 9, background: i === 0 ? '#C55' : '#BDBDB6' }} />
            <div style={{ width: '85%', height: 12, borderRadius: 6, background: '#CFCFC8', marginTop: 16 }} />
            <div style={{ width: '70%', height: 12, borderRadius: 6, background: '#CFCFC8', marginTop: 10 }} />
            {i === 0 && <div style={{ marginTop: 26, fontFamily: jost, fontWeight: 700, fontSize: 30, color: '#C55' }}>slow website...</div>}
          </div>
        ))}
      </div>
      {/* touch point = the dot, swiping up */}
      <Teal x={540} y={1180 - io(lt, 10, len - 6, 0, 380, smooth) % 380} s={io(lt, 8, 12)} />
    </>
  );
};

const Intro: React.FC<{ t: number; b: DotBeat; brand: string }> = ({ t, b, brand }) => {
  const lt = t - b.from;
  return (
    <div style={{ position: 'absolute', left: 120, top: 760 }}>
      <Line t={lt} at={0} size={70} weight={500} color="#77777A">{b.t1 ?? 'isiliye hum hain'}</Line>
      <div style={{ display: 'flex', alignItems: 'flex-end' }}>
        <Line t={lt} at={5} size={(b.t2 ?? brand).length > 9 ? 130 : 168}>{b.t2 ?? brand}</Line>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: TEAL, margin: '0 0 44px 10px', transform: `scale(${soft(lt, 12)})` }} />
      </div>
    </div>
  );
};

const Browser: React.FC<{ k: number }> = ({ k }) => (
  <svg width={560} height={420} viewBox="0 0 560 420">
    <rect x={6} y={6} width={548} height={408} rx={28} fill="none" stroke={INK} strokeWidth={10} strokeDasharray={1900} strokeDashoffset={1900 * (1 - k)} />
    <line x1={6} y1={80} x2={554} y2={80} stroke={INK} strokeWidth={8} opacity={k} />
    {[44, 82, 120].map((x, i) => <circle key={x} cx={x} cy={43} r={12} fill={i === 0 ? TEAL : INK} opacity={k} />)}
    {[140, 190, 240].map((y, i) => <rect key={y} x={50} y={y} rx={10} height={22} width={(i === 0 ? 380 : 300 - i * 50) * k} fill={i === 0 ? INK : '#BDBDB6'} />)}
    <rect x={50} y={310} rx={28} height={56} width={190 * k} fill={TEAL} />
  </svg>
);
const Phone: React.FC<{ k: number }> = ({ k }) => (
  <svg width={560} height={420} viewBox="0 0 560 420">
    <rect x={190} y={10} width={180} height={400} rx={36} fill="none" stroke={INK} strokeWidth={10} strokeDasharray={1200} strokeDashoffset={1200 * (1 - k)} />
    <rect x={220} y={70} width={120} height={56} rx={28} fill={INK} opacity={k} />
    <circle cx={220 + 28 + 64 * k} cy={98} r={22} fill={TEAL} />
    {[160, 200, 240, 280].map((y, i) => <rect key={y} x={220} y={y} rx={8} height={16} width={(120 - i * 18) * k} fill="#BDBDB6" />)}
  </svg>
);
const Brand: React.FC<{ k: number }> = ({ k }) => (
  <svg width={560} height={420} viewBox="0 0 560 420">
    <circle cx={280} cy={210} r={170} fill="none" stroke={INK} strokeWidth={10} strokeDasharray={1070} strokeDashoffset={1070 * (1 - k)} />
    <path d="M200 130 L360 290 M360 130 L200 290" stroke={INK} strokeWidth={34} strokeLinecap="round" strokeDasharray={230} strokeDashoffset={230 * (1 - k)} />
    <circle cx={280} cy={210} r={26 * k} fill={TEAL} />
  </svg>
);

const Words: React.FC<{ t: number; b: DotBeat }> = ({ t, b }) => {
  const lt = t - b.from, len = b.to - b.from;
  const ws = b.words ?? ['websites', 'apps', 'brands'];
  const at = (b.at && b.at.length === ws.length ? b.at.map((x) => x - b.from) : ws.map((_, i) => 6 + (i * (len - 14)) / ws.length));
  at[0] = Math.min(at[0], 6); // first word is on screen right away, the rest swap on the spoken word
  const cur = Math.max(0, at.filter((x) => lt >= x - 2).length - 1);
  const Art = [Browser, Phone, Brand];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 430 }}>
        <Line t={lt} at={0} size={52} weight={500} color="#77777A">{b.t1 ?? 'hum design karte hain'}</Line>
        <div style={{ position: 'relative', height: 200 }}>
          {ws.map((w, i) => <div key={w} style={{ position: 'absolute', top: 0 }}><Line t={lt} at={at[i] - 2} exit={i < ws.length - 1 ? at[i + 1] - 4 : 1e9} size={176}>{w}</Line></div>)}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 260, top: 930 }}>
        {ws.map((w, i) => {
          const A = Art[i % 3];
          const show = io(lt, at[i] - 2, at[i] + 4) * (i < ws.length - 1 ? 1 - io(lt, at[i + 1] - 4, at[i + 1]) : 1);
          return <div key={w} style={{ position: 'absolute', opacity: show, transform: `translateY(${(1 - show) * 40}px)` }}><A k={io(lt, at[i], at[i] + 18, 0, 1, smooth)} /></div>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 120, top: 1420, display: 'flex', gap: 16 }}>
        {ws.map((w, i) => <div key={w} style={{ width: i === cur ? 60 : 16, height: 16, borderRadius: 8, background: i === cur ? TEAL : '#C9C9C3' }} />)}
      </div>
    </>
  );
};

const Ui: React.FC<{ t: number; b: DotBeat }> = ({ t, b }) => {
  const lt = t - b.from, len = b.to - b.from;
  const on = io(lt, 8, 16, 0, 1, smooth);
  const slider = io(lt, 18, 34, 0.15, 1, smooth);
  const press = lt > len - 16 && lt < len - 8;
  const row = (y: number, label: string, el: React.ReactNode, at: number) => (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: io(lt, at, at + 8), transform: `translateY(${io(lt, at, at + 10, 30, 0)}px)` }}>
      <span style={{ fontFamily: jost, fontWeight: 500, fontSize: 40, color: '#fff' }}>{label}</span>{el}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 300 }}>
        <Line t={lt} at={0} size={52} weight={500} color="#8A8A8E">{b.t1 ?? 'aur aise'}</Line>
        <Big t={lt} at={4} base={176} color="#fff" max={19} text={b.t2 ?? 'interfaces'} />
        <Line t={lt} at={8} size={46} weight={500} color="#8A8A8E">{b.t3 ?? 'jo customer ko rok lein'}</Line>
      </div>
      <div style={{ position: 'absolute', left: 170, top: 760, width: 740, height: 700, borderRadius: 48, background: '#18181A', border: '2px solid #2A2A2D', transform: `translateY(${io(lt, 0, 16, 200, 0)}px)`, opacity: io(lt, 0, 10) }}>
        {row(50, 'Dark mode', <div style={{ width: 120, height: 64, borderRadius: 32, background: on > 0.5 ? '#fff' : '#3A3A3E', position: 'relative' }}><div style={{ position: 'absolute', top: 10, left: 10 + 56 * on, width: 44, height: 44, borderRadius: '50%', background: TEAL }} /></div>, 2)}
        {row(170, 'Speed', <span style={{ fontFamily: jost, fontWeight: 700, fontSize: 40, color: TEAL }}>{slider > 0.98 ? 'Fast' : `${Math.round(slider * 100)}%`}</span>, 12)}
        <div style={{ position: 'absolute', left: 50, right: 50, top: 250, height: 10, borderRadius: 5, background: '#333', opacity: io(lt, 12, 20) }}>
          <div style={{ width: `${slider * 100}%`, height: '100%', borderRadius: 5, background: '#fff' }} />
          <div style={{ position: 'absolute', left: `calc(${slider * 100}% - 22px)`, top: -17, width: 44, height: 44, borderRadius: '50%', background: TEAL }} />
        </div>
        {row(330, 'Clean design', <span style={{ fontFamily: jost, fontWeight: 700, fontSize: 44, color: TEAL, transform: `scale(${soft(lt, 26)})` }}>✓</span>, 22)}
        {row(430, 'Mobile ready', <span style={{ fontFamily: jost, fontWeight: 700, fontSize: 44, color: TEAL, transform: `scale(${soft(lt, 30)})` }}>✓</span>, 26)}
        <div style={{ position: 'absolute', left: 50, right: 50, bottom: 50, height: 110, borderRadius: 55, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: jost, fontWeight: 700, fontSize: 46, color: INK, transform: `scale(${press ? 0.95 : 1})`, opacity: io(lt, 30, 38) }}>Book now</div>
      </div>
      {/* cursor = the dot, heading for the button */}
      {lt > len - 26 && <Teal x={io(lt, len - 26, len - 16, 742, 540, smooth)} y={io(lt, len - 26, len - 16, 840, 1355, smooth)} s={press ? 0.8 : 1} />}
      {press && <div style={{ position: 'absolute', left: 540 - 120 * io(lt, len - 16, len - 8), top: 1355 - 120 * io(lt, len - 16, len - 8), width: 240 * io(lt, len - 16, len - 8), height: 240 * io(lt, len - 16, len - 8), borderRadius: '50%', border: `4px solid ${TEAL}`, opacity: 1 - io(lt, len - 16, len - 8) }} />}
    </>
  );
};

const Grid: React.FC<{ t: number; b: DotBeat }> = ({ t, b }) => {
  const lt = t - b.from, len = b.to - b.from;
  const zoom = interpolate(lt, [0, len], [1.35, 0.92], { ...clamp, easing: smooth });
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})` }}>
        {Array.from({ length: 30 }, (_, i) => {
          const c = i % 5, r = Math.floor(i / 5), d = Math.abs(c - 2) + Math.abs(r - 2.5);
          const k = soft(lt, d * 2.2);
          const hl = i === 6 || i === 23;
          return (
            <div key={i} style={{ position: 'absolute', left: 40 + c * 205, top: 200 + r * 270, width: 180, height: 240, borderRadius: 22, background: hl ? '#fff' : '#18181A', border: '2px solid #2A2A2D', padding: 16, opacity: k, transform: `translateY(${(1 - k) * 80}px) scale(${0.8 + 0.2 * k})` }}>
              <div style={{ width: '55%', height: 12, borderRadius: 6, background: hl ? INK : '#3A3A3E' }} />
              <div style={{ width: '100%', height: 90, borderRadius: 12, background: hl ? '#E7E7E2' : '#232326', marginTop: 14 }} />
              <div style={{ width: '80%', height: 10, borderRadius: 5, background: hl ? '#BDBDB6' : '#2E2E31', marginTop: 14 }} />
              <div style={{ width: 70, height: 26, borderRadius: 13, background: (i * 7) % 3 === 0 || hl ? TEAL : '#3A3A3E', marginTop: 16 }} />
            </div>
          );
        })}
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 30%, ${NIGHT}F2 44%, ${NIGHT}F2 60%, transparent 74%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center' }}>
        <Line t={lt} at={6} size={56} weight={500} color="#B5B5B8" style={{ display: 'flex', justifyContent: 'center' }}>{b.t1 ?? 'har business ke liye'}</Line>
        <Big t={lt} at={10} base={150} color="#fff" center text={b.t2 ?? 'alag design'} />
      </div>
    </>
  );
};

const Outro: React.FC<{ t: number; b: DotBeat; p: DotProps }> = ({ t, b, p }) => {
  const lt = t - b.from;
  const typed = Math.floor(io(lt, 26, 44, 0, p.ctaWord.length, (x) => x));
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 440 }}>
        <Line t={lt} at={0} size={60} weight={500} color="#8A8A8E">{b.t1 ?? 'next website'}</Line>
        <Big t={lt} at={4} base={200} color="#fff" text={b.t2 ?? 'aapki?'} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 900 }}>
        <Line t={lt} at={14} size={56} weight={500} color="#8A8A8E">{b.t3 ?? 'comment karo'}</Line>
      </div>
      <div style={{ position: 'absolute', left: 120, right: 120, top: 1000, height: 150, borderRadius: 75, border: `4px solid ${TEAL}`, display: 'flex', alignItems: 'center', padding: '0 50px', opacity: io(lt, 18, 26), transform: `translateY(${io(lt, 18, 28, 40, 0)}px)` }}>
        <span style={{ fontFamily: jost, fontWeight: 700, fontSize: 84, color: '#fff', letterSpacing: '0.04em' }}>{p.ctaWord.slice(0, typed)}</span>
        <span style={{ width: 6, height: 80, background: TEAL, marginLeft: 8, opacity: Math.floor(lt / 8) % 2 ? 1 : 0.2 }} />
        <div style={{ marginLeft: 'auto', width: 90, height: 90, borderRadius: '50%', background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, color: INK, transform: `scale(${soft(lt, 46)})` }}>➤</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1440, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: io(lt, 30, 40) }}>
        <div style={{ fontFamily: jost, fontWeight: 700, fontSize: 72, color: '#fff' }}>{p.brand}<span style={{ color: TEAL }}>.</span></div>
        <div style={{ fontFamily: jost, fontWeight: 500, fontSize: 40, color: '#8A8A8E', marginTop: 6 }}>{p.handle} · lazyx.in</div>
      </div>
    </>
  );
};

export const Dot: React.FC<DotProps> = (p) => {
  const t = useCurrentFrame() / 2; // 60 fps render, 30 fps timeline
  const bi = Math.max(0, p.beats.findIndex((b) => t >= b.from && t < b.to));
  const b = p.beats[bi] ?? p.beats[0];
  // dark mode: the toggle in the "ui" scene flips the page with a circular wipe from the knob
  const ui = p.beats.find((x) => x.kind === 'ui');
  const darkAt = ui ? ui.from + 12 : 1e9;
  const wipe = io(t, darkAt, darkAt + 16, 0, 1, smooth);
  const dark = wipe > 0.5;
  // the travelling dot: flies from the previous scene's anchor to this one at each cut
  const prev = p.beats[bi - 1];
  const fly = t - b.from;
  const [x0, y0] = prev ? ANCHOR[prev.kind] : ANCHOR.hook, [x1, y1] = ANCHOR[b.kind];
  const k = io(fly, 0, 12, 0, 1, smooth);
  const arc = Math.sin(Math.PI * k) * -160;
  const cap = p.captions.find((c) => t >= c.from && t < c.to);
  // a soft fade between scenes so nothing pops
  const fadeIn = io(fly, 0, 6), fadeOut = 1 - io(t, b.to - 5, b.to, 0, 1, smooth);
  const Scene = { hook: Hook, gone: Gone, intro: Intro, words: Words, ui: Ui, grid: Grid, outro: Outro }[b.kind] as any;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 742 - 2400 * wipe, top: 840 - 2400 * wipe, width: 4800 * wipe, height: 4800 * wipe, borderRadius: '50%', background: NIGHT }} />
      {/* fine grid lines like a designer's canvas */}
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${dark ? '#ffffff08' : '#00000008'} 2px, transparent 2px), linear-gradient(90deg, ${dark ? '#ffffff08' : '#00000008'} 2px, transparent 2px)`, backgroundSize: '120px 120px' }} />
      <AbsoluteFill style={{ opacity: Math.min(fadeIn, bi === p.beats.length - 1 ? 1 : fadeOut) }}>
        <Scene t={t} b={b} brand={p.brand} p={p} />
      </AbsoluteFill>
      {prev && k < 1 && <Teal x={x0 + (x1 - x0) * k} y={y0 + (y1 - y0) * k + arc} s={1 + Math.sin(Math.PI * k) * 0.4} />}
      {b.kind === 'hook' && t > b.to - 6 && <Teal x={740} y={910 + io(t, b.to - 6, b.to, 0, 60)} />}
      {cap && b.kind !== 'outro' && (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 1610, textAlign: 'center', fontFamily: jost, fontWeight: 500, fontSize: 46, color: dark ? '#E8E8E8' : '#3A3A3C', opacity: io(t, cap.from, cap.from + 3) }}>{cap.text}</div>
      )}
    </AbsoluteFill>
  );
};
