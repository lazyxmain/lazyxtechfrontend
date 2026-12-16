/**
 * Format "neon": cinematic dark motion-graphics reel (single neon colour, camera always moving).
 * Hook in a neon tunnel -> problem (paperwork + red X, shatters to pixels) -> steps as floating 3D UI
 * -> recap -> "Comment <WORD>" CTA. Word-pop captions with one highlighted word. Length follows the voice.
 * Look is our own: no third-party brand, characters or footage.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame } from 'remotion';
import { anton, grotesk, inter } from '../fonts';
import { CaptionChunk } from '../theme';
import { Widget, WidgetData, WidgetKind } from '../explainer/Widgets';
import { Palette } from '../explainer/Sets';
import { LogoMark } from '../components/Logo';
import { Finish, Flash, Glitch, LightStreaks, Particles } from '../components/Fx';

export type NeonBeat = { kind: 'hook' | 'problem' | 'step' | 'outro'; from: number; to: number; step?: number; title: string; widget?: WidgetKind | 'dashboard'; data?: WidgetData; items?: string[] };
export type NeonProps = { beats: NeonBeat[]; captions: CaptionChunk[]; keyword: string; accent: string; ctaWord: string; durationInFrames: number; handle: string };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const RED = '#FF3355';
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const sp = (f: number, at: number, d = 12, s = 160) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: d, stiffness: s } }));

const pal = (a: string): Palette => ({ wall: '#05080A', wall2: '#020304', floor: '#0B1114', accent: a, ink: '#EAFBF7', card: '#0D1417', cardInk: '#EAFBF7', muted: '#6F8A86', pill: a, pillInk: '#031210' });

/** Perspective grid floor + glow + drifting dust: the "stage". */
const Stage: React.FC<{ f: number; a: string; red: number }> = ({ f, a, red }) => (
  <AbsoluteFill style={{ background: '#030506', overflow: 'hidden' }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${a}33, transparent 70%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${RED}44, transparent 70%)`, opacity: red }} />
    <div style={{ position: 'absolute', left: -1080, right: -1080, top: 1180, height: 1400, transformOrigin: '50% 0', transform: 'perspective(700px) rotateX(72deg)', backgroundImage: `linear-gradient(${a}55 2px, transparent 2px), linear-gradient(90deg, ${a}55 2px, transparent 2px)`, backgroundSize: '120px 120px', backgroundPosition: `0 ${(f * 4) % 120}px`, maskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 60%, transparent)', WebkitMaskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 60%, transparent)' }} />
    {/* spotlight cone */}
    <div style={{ position: 'absolute', left: 240, width: 600, top: -100, height: 1500, background: `linear-gradient(180deg, ${a}30, transparent 85%)`, clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', opacity: 0.55 + 0.1 * Math.sin(f / 9) }} />
    <Particles count={40} color={a} speed={0.35} size={0.7} seed="neon" opacity={0.5} />
  </AbsoluteFill>
);

/** Neon hexagon tunnel flying towards camera. */
const Tunnel: React.FC<{ f: number; color: string; speed?: number; o?: number }> = ({ f, color, speed = 1, o = 1 }) => {
  const hex = (r: number) => Array.from({ length: 6 }, (_, i) => { const t = (Math.PI / 3) * i + Math.PI / 6; return `${540 + r * Math.cos(t)},${860 + r * Math.sin(t)}`; }).join(' ');
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: 12 }, (_, i) => {
        const z = ((i / 12 + (f * 0.012 * speed)) % 1);
        const r = 30 + Math.pow(z, 2.2) * 1500;
        return <polygon key={i} points={hex(r)} fill="none" stroke={color} strokeWidth={2 + z * 10} opacity={Math.min(1, z * 2.5) * (1 - z * 0.6)} transform={`rotate(${z * 40 + f * 0.3} 540 860)`} style={{ filter: `drop-shadow(0 0 ${8 + z * 20}px ${color})` }} />;
      })}
    </svg>
  );
};

/** Pixel-dissolve transition: squares flash in then out around a cut. */
const Pixels: React.FC<{ f: number; at: number; color: string }> = ({ f, at, color }) => {
  const t = f - at;
  if (t < -6 || t > 8) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 140 }, (_, i) => {
        const x = (i % 10) * 108, y = Math.floor(i / 10) * 137;
        const d = random('px' + at + i) * 10 - 6;
        const on = t > d && t < d + 4;
        return on ? <div key={i} style={{ position: 'absolute', left: x, top: y, width: 108, height: 137, background: random('pc' + i + at) > 0.5 ? color : '#020304', opacity: 0.9 }} /> : null;
      })}
    </AbsoluteFill>
  );
};

/** Big 3D extruded word (stacked layers) that swings in space. */
const Word3D: React.FC<{ text: string; f: number; at: number; color: string; size?: number }> = ({ text, f, at, color, size = 190 }) => {
  const k = sp(f, at, 11, 120);
  const ry = interpolate(f - at, [0, 90], [-28, 12], clamp) + Math.sin(f / 30) * 4;
  return (
    <div style={{ perspective: 1200, display: 'flex', justifyContent: 'center' }}>
      <div style={{ position: 'relative', transformStyle: 'preserve-3d', transform: `rotateY(${ry}deg) rotateX(${8 - k * 4}deg) scale(${0.4 + 0.6 * k})`, opacity: k }}>
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} style={{ position: i ? 'absolute' : 'relative', inset: 0, fontFamily: anton, fontSize: size, lineHeight: 1, letterSpacing: '0.01em', color: i ? '#06100E' : color, transform: `translateZ(${-i * 3}px)`, textShadow: i ? 'none' : `0 0 30px ${color}AA, 0 0 80px ${color}66`, WebkitTextStroke: i ? `2px ${color}${i < 3 ? '99' : '33'}` : '0' }}>{text}</div>
        ))}
      </div>
    </div>
  );
};

/** Problem: ledger + flying bills + ringing phone, then a neon red X and a pixel shatter. */
const Problem: React.FC<{ f: number; b: NeonBeat; a: string }> = ({ f, b, a }) => {
  const t = f - b.from, len = b.to - b.from;
  const xAt = Math.max(30, Math.round(len * 0.55));
  const draw = interpolate(t, [xAt, xAt + 10], [0, 1], { ...clamp, easing: ease });
  const shatter = interpolate(t, [len - 14, len], [0, 1], clamp);
  const items = b.items ?? [];
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 140, top: 430, width: 800, height: 560, perspective: 1400 }}>
        <div style={{ position: 'absolute', inset: 0, transform: `rotateX(${48 - sp(f, b.from, 14, 90) * 18}deg) rotateZ(${-6 + Math.sin(t / 20) * 2}deg) translateY(${(1 - sp(f, b.from, 14, 90)) * 300}px)`, transformStyle: 'preserve-3d', opacity: 1 - shatter }}>
          {[0, 1].map((side) => (
            <div key={side} style={{ position: 'absolute', top: 0, left: side * 400, width: 396, height: 540, background: '#EDE6D6', borderRadius: side ? '4px 18px 18px 4px' : '18px 4px 4px 18px', boxShadow: `0 30px 80px #000, inset ${side ? 8 : -8}px 0 20px rgba(0,0,0,0.25)`, padding: '40px 30px', borderBottom: `14px solid ${RED}` }}>
              {Array.from({ length: 13 }, (_, r) => (
                <div key={r} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #9FB4D6', height: 36, alignItems: 'flex-end', fontFamily: 'cursive', fontSize: 22, color: '#2F3B66', opacity: interpolate(t, [r * 1.5, r * 1.5 + 4], [0, 1], clamp) }}>
                  <span>{['Rahul', 'Order 14', 'Priya', 'Table 3', 'Amit', 'Call back', 'Neha', 'Pending', 'Order 19', 'Sunil', 'Udhaar', 'Order 22', 'Kiran'][(r + side * 5) % 13]}</span><span>{['450', '1,200', '?', '780', '320', '—', '2,050', '960', '?', '1,500', '600', '220', '890'][(r * 3 + side) % 13]}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {/* flying bills/receipts */}
      {Array.from({ length: 7 }, (_, i) => {
        const k = interpolate(t, [6 + i * 5, 40 + i * 5], [0, 1], clamp);
        const x = 540 + (random('bx' + i) - 0.5) * 900 * k, y = 760 - k * (200 + random('by' + i) * 500);
        return <div key={i} style={{ position: 'absolute', left: x - 70, top: y, width: 140, height: 180, background: '#F7F7F2', borderRadius: 6, transform: `rotate(${(random('br' + i) - 0.5) * 720 * k}deg) scale(${0.6 + k * 0.5})`, opacity: k > 0 ? 1 - shatter : 0, boxShadow: '0 12px 30px #0008', padding: 12, fontFamily: inter, fontWeight: 900, fontSize: 22, color: '#222' }}>₹{[200, 450, 1200, 780, 90, 320, 600][i]}<div style={{ height: 6, marginTop: 10, background: '#ccc' }} /><div style={{ height: 6, marginTop: 8, width: '70%', background: '#ccc' }} /></div>;
      })}
      {/* chips naming the pains */}
      <div style={{ position: 'absolute', left: 90, right: 150, top: 250, display: 'flex', justifyContent: 'center', gap: 18, flexWrap: 'wrap' }}>
        {items.map((x, i) => { const k = sp(f, b.from + 8 + i * 10); return <div key={x} style={{ padding: '14px 28px', borderRadius: 40, border: `3px solid ${RED}`, color: '#fff', background: '#2A0710CC', fontFamily: inter, fontWeight: 900, fontSize: 38, transform: `scale(${k})`, boxShadow: `0 0 30px ${RED}66` }}>{x}</div>; })}
      </div>
      {/* neon red X */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 1 - shatter }}>
        {[[250, 420, 830, 1000], [830, 420, 250, 1000]].map(([x1, y1, x2, y2], i) => {
          const k = interpolate(draw, [i * 0.5, i * 0.5 + 0.5], [0, 1], clamp);
          return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={RED} strokeWidth={34} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 24px ${RED}) drop-shadow(0 0 60px ${RED})` }} />;
        })}
      </svg>
      {/* shatter into pixels */}
      {shatter > 0 && Array.from({ length: 90 }, (_, i) => {
        const x = 160 + (i % 10) * 80, y = 440 + Math.floor(i / 10) * 64;
        const dx = (random('sx' + i) - 0.5) * 900 * shatter, dy = (random('sy' + i) - 0.7) * 900 * shatter;
        return <div key={i} style={{ position: 'absolute', left: x + dx, top: y + dy, width: 56, height: 56, background: random('sc' + i) > 0.6 ? RED : '#EDE6D6', opacity: 1 - shatter, transform: `rotate(${shatter * 300 * random('sr' + i)}deg)` }} />;
      })}
    </AbsoluteFill>
  );
};

/** Live dashboard mockup: stat tiles count up, bars grow, line chart draws. */
const Dashboard: React.FC<{ t: number; a: string; d?: WidgetData }> = ({ t, a, d }) => {
  const items = (d?.items ?? ['Orders|128', 'Revenue|₹38,920', 'Top dish|Biryani']).map((x) => x.split('|'));
  const count = (v: string) => {
    const n = Number(v.replace(/[^0-9]/g, ''));
    if (!n || /[a-z]/i.test(v)) return v;
    const k = interpolate(t, [10, 40], [0, 1], { ...clamp, easing: ease });
    return v.replace(/[0-9,]+/, Math.round(n * k).toLocaleString('en-IN'));
  };
  const bars = [0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.95];
  const pts = bars.map((v, i) => `${i * 110 + 30},${260 - v * 220}`).join(' ');
  const line = interpolate(t, [20, 60], [0, 1], clamp);
  return (
    <div style={{ width: 800, borderRadius: 34, background: '#0B1215', border: `2px solid ${a}66`, boxShadow: `0 0 60px ${a}33, 0 40px 100px #000`, padding: 30, fontFamily: inter, color: '#EAFBF7', opacity: sp(t, 0), transform: `scale(${0.7 + 0.3 * sp(t, 0)})` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontWeight: 900, fontSize: 30 }}>{d?.title ?? 'Dashboard'} <span style={{ color: a }}>● live</span></div>
        <div style={{ fontSize: 22, color: '#6F8A86', fontWeight: 700 }}>Sample data</div>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        {items.map(([k, v], i) => (
          <div key={k} style={{ flex: 1, borderRadius: 20, background: '#111B1F', border: `1px solid ${a}33`, padding: '18px 18px', opacity: sp(t, 6 + i * 5), transform: `translateY(${(1 - sp(t, 6 + i * 5)) * 30}px)` }}>
            <div style={{ fontSize: 22, color: '#8FA9A4', fontWeight: 700 }}>{k}</div>
            <div style={{ fontSize: v.length > 8 ? 34 : 44, fontWeight: 900, color: i === 1 ? a : '#fff', marginTop: 6 }}>{count(v)}</div>
          </div>
        ))}
      </div>
      <svg width={740} height={280} style={{ marginTop: 20 }}>
        {bars.map((v, i) => { const h = v * 220 * interpolate(t, [14 + i * 3, 34 + i * 3], [0, 1], { ...clamp, easing: ease }); return <rect key={i} x={i * 110 + 8} y={260 - h} width={44} height={h} rx={8} fill={i === bars.length - 1 ? a : `${a}55`} />; })}
        <polyline points={pts} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray={900} strokeDashoffset={900 * (1 - line)} style={{ filter: `drop-shadow(0 0 8px ${a})` }} />
      </svg>
    </div>
  );
};

/** Step: number + title header, the UI floating in 3D on a glowing pedestal, camera orbiting slowly. */
const Step: React.FC<{ f: number; b: NeonBeat; a: string }> = ({ f, b, a }) => {
  const t = f - b.from;
  const k = sp(f, b.from, 13, 110);
  const ry = interpolate(t, [0, 24, 200], [-38, -12, 6], { ...clamp, easing: ease }) * (b.step! % 2 ? 1 : -1);
  const rx = 10 - k * 4;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 70, right: 150, top: 225, display: 'flex', alignItems: 'center', gap: 22, transform: `translateX(${(1 - k) * -120}px)`, opacity: k }}>
        <div style={{ width: 96, height: 96, borderRadius: 24, border: `4px solid ${a}`, color: a, fontFamily: anton, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${a}88, inset 0 0 20px ${a}55`, background: '#041010' }}>{b.step}</div>
        <div style={{ fontFamily: anton, fontSize: 76, color: '#fff', textTransform: 'uppercase', lineHeight: 1, textShadow: `0 0 30px ${a}66` }}>{b.title}</div>
      </div>
      {/* pedestal */}
      <div style={{ position: 'absolute', left: 190, width: 700, top: 1110, height: 120, borderRadius: '50%', border: `4px solid ${a}`, boxShadow: `0 0 50px ${a}, inset 0 0 40px ${a}88`, transform: `scaleX(${k})`, opacity: 0.8 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center', perspective: 1600 }}>
        <div style={{ transform: `translateY(${(1 - k) * 500 + Math.sin(f / 18) * 10}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${0.9})`, transformStyle: 'preserve-3d', filter: `drop-shadow(0 0 40px ${a}55)` }}>
          {b.widget === 'dashboard' ? <Dashboard t={t} a={a} d={b.data} /> : <Widget kind={b.widget as WidgetKind} t={t} p={pal(a)} d={b.data ?? {}} />}
        </div>
      </div>
      <LightStreaks color={a} from={b.from + 2} dur={18} count={2} />
    </AbsoluteFill>
  );
};

/** Word-pop captions: 2-3 words, uppercase, one highlighted word. */
const Captions: React.FC<{ f: number; caps: CaptionChunk[]; a: string }> = ({ f, caps, a }) => {
  const c = caps.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const words = c.text.split(' ');
  const hi = words.reduce((best, w, i) => (w.replace(/[^a-z]/gi, '').length > words[best].replace(/[^a-z]/gi, '').length ? i : best), 0);
  const k = sp(f, c.from, 10, 260);
  return (
    <div style={{ position: 'absolute', left: 70, right: 150, top: 1290, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 18px', transform: `scale(${0.7 + 0.3 * k})`, opacity: k }}>
      {words.map((w, i) => (
        <span key={i} style={{ fontFamily: inter, fontWeight: 900, fontSize: 70, textTransform: 'uppercase', color: i === hi ? a : '#fff', textShadow: `0 4px 0 #000, 0 0 24px ${i === hi ? a : '#000'}`, WebkitTextStroke: '2px #000', letterSpacing: '-0.01em' }}>{w}</span>
      ))}
    </div>
  );
};

export const Neon: React.FC<NeonProps> = (p) => {
  const f = useCurrentFrame();
  const a = p.accent || '#04CFA5';
  const beat = p.beats.find((b) => f >= b.from && f < b.to) ?? p.beats[p.beats.length - 1];
  const ctaAt = p.durationInFrames - 120;
  const inCta = f >= ctaAt;
  const red = beat.kind === 'problem' ? interpolate(f - beat.from, [0, 10, beat.to - beat.from - 10, beat.to - beat.from], [0, 1, 1, 0], clamp) : 0;
  const cuts = p.beats.slice(1).map((b) => b.from).concat([ctaAt]);
  // camera: slow push-in per beat, punch on cuts, gentle handheld drift
  const lastCut = [0, ...cuts].filter((c) => c <= f).pop() ?? 0;
  const push = 1 + Math.min(0.08, (f - lastCut) * 0.0007);
  const punch = interpolate(f - lastCut, [0, 6], [1.08, 1], { ...clamp, easing: ease });
  const drift = `translate(${Math.sin(f / 37) * 6}px, ${Math.cos(f / 29) * 6}px) rotate(${Math.sin(f / 50) * 0.4}deg)`;
  const steps = p.beats.filter((b) => b.kind === 'step');

  return (
    <AbsoluteFill style={{ background: '#030506' }}>
      <Glitch at={cuts} len={6} amp={20}>
        <AbsoluteFill style={{ transform: `scale(${push * punch}) ${drift}` }}>
          <Stage f={f} a={beat.kind === 'problem' ? RED : a} red={red} />

          {beat.kind === 'hook' && (
            <AbsoluteFill>
              <Tunnel f={f} color={a} speed={1.4} />
              <div style={{ position: 'absolute', left: 60, right: 60, top: 560 }}>
                <div style={{ textAlign: 'center', fontFamily: inter, fontWeight: 900, fontSize: 52, color: '#fff', letterSpacing: '0.12em', opacity: sp(f, 4), marginBottom: 10 }}>AGAR MAIN AAPKA</div>
                <Word3D text={p.keyword} f={f} at={10} color={a} size={p.keyword.length > 9 ? 150 : 190} />
                <div style={{ textAlign: 'center', fontFamily: inter, fontWeight: 900, fontSize: 52, color: '#fff', letterSpacing: '0.12em', opacity: sp(f, 26), marginTop: 18 }}>ONLINE CHALATA...</div>
              </div>
            </AbsoluteFill>
          )}

          {beat.kind === 'problem' && <Problem f={f} b={beat} a={a} />}
          {beat.kind === 'step' && <Step f={f} b={beat} a={a} />}

          {beat.kind === 'outro' && !inCta && (
            <AbsoluteFill>
              <Tunnel f={f} color={a} speed={0.6} o={0.35} />
              <div style={{ position: 'absolute', left: 110, right: 150, top: 330 }}>
                <div style={{ fontFamily: anton, fontSize: 90, color: '#fff', lineHeight: 1.05, textShadow: `0 0 30px ${a}88`, opacity: sp(f, beat.from) }}>NO PAPERWORK.<br /><span style={{ color: a }}>NO CONFUSION.</span></div>
                {steps.map((s, i) => { const k = sp(f, beat.from + 12 + i * 6); return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 22, opacity: k, transform: `translateX(${(1 - k) * 80}px)` }}>
                    <div style={{ width: 58, height: 58, borderRadius: 16, background: a, color: '#031210', fontWeight: 900, fontFamily: inter, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 24px ${a}` }}>✓</div>
                    <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 46, color: '#fff' }}>{s.title}</div>
                  </div>); })}
              </div>
            </AbsoluteFill>
          )}

          {inCta && (
            <AbsoluteFill>
              <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.6}deg at 50% 40%, ${a}22 0deg 6deg, transparent 6deg 18deg)` }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
                <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 48, color: '#fff', letterSpacing: '0.1em', opacity: sp(f, ctaAt) }}>COMMENT KARO</div>
                <Word3D text={p.ctaWord} f={f} at={ctaAt + 4} color={a} size={p.ctaWord.length > 7 ? 160 : 200} />
                <div style={{ transform: `scale(${sp(f, ctaAt + 14)})`, marginTop: 20 }}><LogoMark p={interpolate(f, [ctaAt + 14, ctaAt + 40], [0, 1], clamp)} size={150} /></div>
                <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 44, color: '#fff', opacity: sp(f, ctaAt + 20) }}>{p.handle}</div>
                {/* comment box typing the keyword */}
                <div style={{ width: 760, height: 104, borderRadius: 52, background: '#0E1719', border: `3px solid ${a}88`, display: 'flex', alignItems: 'center', padding: '0 16px 0 36px', gap: 18, opacity: sp(f, ctaAt + 26), transform: `translateY(${(1 - sp(f, ctaAt + 26)) * 60}px)`, boxShadow: `0 0 40px ${a}44` }}>
                  <div style={{ flex: 1, fontFamily: inter, fontWeight: 900, fontSize: 42, color: '#fff' }}>{p.ctaWord.slice(0, Math.max(0, Math.floor((f - ctaAt - 34) / 3)))}<span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: a }}>|</span></div>
                  <div style={{ width: 76, height: 76, borderRadius: 38, background: a, color: '#031210', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.08 * Math.sin(f / 4)})` }}>➤</div>
                </div>
                <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 34, color: '#9FB8B3', opacity: sp(f, ctaAt + 40) }}>lazyx.in</div>
              </div>
              {Array.from({ length: 8 }, (_, i) => { const k = interpolate(f, [ctaAt + 60 + i * 6, ctaAt + 110 + i * 6], [0, 1], clamp); return k > 0 && k < 1 ? <div key={i} style={{ position: 'absolute', left: 700 + random('hx' + i) * 160, top: 1250 - k * 500, fontSize: 50, opacity: 1 - k, color: i % 2 ? a : RED }}>❤</div> : null; })}
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      </Glitch>

      {cuts.map((c) => <Pixels key={c} f={f} at={c} color={a} />)}
      {cuts.map((c) => <Flash key={'fl' + c} at={c} dur={7} color={a} peak={0.25} />)}
      <Flash at={0} dur={10} color="#fff" peak={0.6} />
      {!inCta && <Captions f={f} caps={p.captions} a={beat.kind === 'problem' ? RED : a} />}
      {/* letterbox bars for the cinematic feel */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 40, background: '#000' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 40, background: '#000' }} />
      <Finish grain={0.07} vignette={0.65} />
    </AbsoluteFill>
  );
};
