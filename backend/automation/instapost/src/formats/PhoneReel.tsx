/**
 * Format "phone": a 3D smartphone is the hero. Purple night world, glass notifications,
 * a thumb tapping a dead page, a full 360 spin into the fixed site, floating chips around the phone.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ReelProps } from '../theme';
import { grotesk, inter } from '../fonts';
import { Icon } from '../components/Icons';
import { LogoMark } from '../components/Logo';
import { gEase, KWords } from '../components/Kinetic';
import { Particles } from '../components/Fx';
import { Shake } from '../components/Shake';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const PINK = '#FF4FA3', TEAL = '#04CFA5', VIO = '#7C5CFF';

type Screen = 'loading' | 'error' | 'great' | 'logo';
const MobileScreen: React.FC<{ s: Screen; t: number }> = ({ s, t }) => {
  const frame = useCurrentFrame();
  const sk = '#1F2440';
  const sh = (i: number) => 0.5 + 0.5 * Math.abs(Math.sin((frame + i * 5) / 10));
  if (s === 'logo') return <AbsoluteFill style={{ background: '#03110D', alignItems: 'center', justifyContent: 'center' }}><LogoMark p={interpolate(t, [0, 24], [0, 1], clamp)} size={300} /></AbsoluteFill>;
  if (s === 'great') {
    const up = (k: number) => ({ opacity: interpolate(t - k * 4, [0, 8], [0, 1], clamp), transform: `translateY(${interpolate(t - k * 4, [0, 12], [40, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) })}px)` });
    return (
      <AbsoluteFill style={{ background: '#fff', padding: '90px 40px 0', fontFamily: inter }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...up(0) }}><div style={{ width: 44, height: 44, borderRadius: 12, background: TEAL }} /><div style={{ width: 140, height: 14, borderRadius: 7, background: '#DDE8E4' }} /></div>
        <div style={{ marginTop: 50, fontFamily: grotesk, fontWeight: 700, fontSize: 64, lineHeight: 1.02, letterSpacing: '-0.04em', color: '#0B1F1A', ...up(1) }}>Built to<br />turn visits<br />into <span style={{ color: TEAL }}>enquiries</span></div>
        <div style={{ marginTop: 34, padding: '24px 0', borderRadius: 40, background: `linear-gradient(135deg, ${TEAL}, #04E8BA)`, textAlign: 'center', fontWeight: 900, fontSize: 32, color: '#03241c', boxShadow: '0 16px 40px rgba(4,207,165,0.45)', ...up(2) }}>Book a call</div>
        <div style={{ marginTop: 28, display: 'flex', gap: 16, ...up(3) }}>{[TEAL, VIO, '#FFB547'].map((c) => <div key={c} style={{ flex: 1, height: 150, borderRadius: 22, background: '#F2F7F5', padding: 18 }}><div style={{ width: 40, height: 40, borderRadius: 12, background: c }} /></div>)}</div>
        <div style={{ position: 'absolute', left: 26, right: 26, top: 40, padding: '16px 20px', borderRadius: 22, background: '#0B1F1A', color: '#fff', fontWeight: 700, fontSize: 24, display: 'flex', gap: 10, alignItems: 'center', transform: `translateY(${interpolate(t, [30, 42], [-160, 0], { ...clamp, easing: gEase('back.out(1.6)') })}px)` }}><span style={{ color: TEAL }}>●</span> New enquiry received</div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: '#0E1126', padding: '90px 40px 0' }}>
      <div style={{ width: 120, height: 20, borderRadius: 10, background: sk, opacity: sh(0) }} />
      <div style={{ marginTop: 50, width: '90%', height: 54, borderRadius: 14, background: sk, opacity: sh(1) }} />
      <div style={{ marginTop: 16, width: '70%', height: 54, borderRadius: 14, background: sk, opacity: sh(2) }} />
      <div style={{ marginTop: 36, width: '100%', height: 260, borderRadius: 24, background: sk, opacity: sh(3) }} />
      <div style={{ marginTop: 26, width: '60%', height: 70, borderRadius: 35, background: sk, opacity: sh(4) }} />
      {s === 'loading' && <div style={{ position: 'absolute', left: '50%', top: 520, marginLeft: -60, width: 120, height: 120, borderRadius: 60, border: `10px solid ${PINK}33`, borderTopColor: PINK, transform: `rotate(${frame * 13}deg)` }} />}
      {s === 'error' && (
        <AbsoluteFill style={{ background: 'rgba(14,17,38,0.85)', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20, opacity: interpolate(t, [0, 8], [0, 1], clamp) }}>
          <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 120, color: PINK }}>:(</div>
          <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 34, color: '#fff', textAlign: 'center', padding: '0 40px' }}>This page isn’t responding</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Phone: React.FC<{ s: Screen; t: number; rx?: number; ry?: number; rz?: number; scale?: number; x?: number; y?: number; glow?: string }> = ({ s, t, rx = 0, ry = 0, rz = 0, scale = 1, x = 0, y = 0, glow = VIO }) => (
  <div style={{ position: 'absolute', left: 540 - 290 + x, top: 380 + y, width: 580, height: 1180, perspective: 2200 }}>
    <div style={{ width: '100%', height: '100%', transform: `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, transformStyle: 'preserve-3d' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 90, background: 'linear-gradient(145deg, #3a3550, #121019 60%, #2a2638)', boxShadow: `0 80px 160px rgba(0,0,0,0.6), 0 0 120px ${glow}66`, backfaceVisibility: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 18, borderRadius: 74, overflow: 'hidden' }}><MobileScreen s={s} t={t} /></div>
        <div style={{ position: 'absolute', left: '50%', top: 34, width: 160, height: 44, marginLeft: -80, borderRadius: 22, background: '#000' }} />
        <div style={{ position: 'absolute', inset: 18, borderRadius: 74, background: 'linear-gradient(120deg, rgba(255,255,255,0.18), transparent 35%)', pointerEvents: 'none' }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 90, background: 'linear-gradient(145deg, #4b4566, #1a1724)', transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 200, height: 200, borderRadius: 50, background: '#0c0b12', boxShadow: 'inset 0 0 0 6px #2c2838' }} />
      </div>
    </div>
  </div>
);

const World: React.FC<{ hue: 'night' | 'day' }> = ({ hue }) => (
  <AbsoluteFill style={{ background: hue === 'night' ? 'radial-gradient(circle at 50% 45%, #3B1C78 0%, #160B33 50%, #07040F 100%)' : 'radial-gradient(circle at 50% 45%, #7CF5DB 0%, #1BB79A 45%, #0A4F46 100%)' }}>
    <Particles count={40} color={hue === 'night' ? PINK : '#ffffff'} speed={0.8} seed={hue} opacity={0.6} />
  </AbsoluteFill>
);

const Hook: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const land = spring({ frame, fps, config: { damping: 13, stiffness: 90 } });
  const words = p.hook.lines.flatMap((l, li) => l.split(' ').map((w) => ({ text: w, hot: li === p.hook.emphasis })));
  const kw = words.map((w, i) => ({ ...w, at: p.hookAt?.[i] ?? 6 + i * 12 }));
  const tapT = (frame - 40) % 22;
  return (
    <AbsoluteFill>
      <World hue="night" />
      <Shake hits={[Math.round(fps * 0.6)]} amp={14}>
        <Phone s="loading" t={frame} rx={interpolate(land, [0, 1], [40, 14])} ry={interpolate(land, [0, 1], [-50, -14])} rz={interpolate(land, [0, 1], [-20, 4])} y={interpolate(land, [0, 1], [-1400, 220])} scale={0.95} glow={PINK} />
        {frame > 40 && (
          <div style={{ position: 'absolute', left: 560, top: 1180, width: 90, height: 90, borderRadius: 45, border: '6px solid rgba(255,255,255,0.8)', transform: `scale(${interpolate(tapT, [0, 10], [0.4, 1.3], clamp)})`, opacity: interpolate(tapT, [0, 12], [1, 0], clamp) }} />
        )}
      </Shake>
      <div style={{ position: 'absolute', left: 70, right: 150, top: 240 }}>
        <KWords words={kw} size={104} family="inter" weight={900} color="#FFFFFF" hotColor={PINK} shadow="#2a0f4a" hotGlow="rgba(255,79,163,0.8)" align="left" letter={-0.03} />
      </div>
    </AbsoluteFill>
  );
};

const Problem: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const painAt = p.painAt ?? [28, 72, 116];
  const err = painAt[1] + 20;
  const patience = interpolate(frame, [0, painAt[2] + 20], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <World hue="night" />
      <Shake hits={painAt} amp={14}>
        <Phone s={frame < err ? 'loading' : 'error'} t={frame < err ? frame : frame - err} ry={-8 + Math.sin(frame / 30) * 6} rx={6} y={320} scale={0.88} glow={PINK} />
      </Shake>
      {/* notifications */}
      <div style={{ position: 'absolute', left: 60, right: 150, top: 240, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {p.pains.map((pain, i) => {
          const a = painAt[i] ?? 30 + i * 44;
          if (frame < a) return null;
          const y = interpolate(frame, [a, a + 12], [-260, 0], { ...clamp, easing: gEase('back.out(1.4)') });
          return (
            <div key={i} style={{ transform: `translateY(${y}px)`, display: 'flex', alignItems: 'center', gap: 22, padding: '22px 28px', borderRadius: 34, background: 'rgba(255,255,255,0.14)', border: '2px solid rgba(255,255,255,0.22)', boxShadow: '0 20px 60px rgba(0,0,0,0.35)', backdropFilter: 'blur(18px)' }}>
              <div style={{ width: 76, height: 76, borderRadius: 20, background: PINK, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={pain.icon} size={48} color="#fff" stroke={2.2} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 48, color: '#fff' }}>{pain.label}</div>
                <div style={{ fontFamily: inter, fontWeight: 500, fontSize: 28, color: '#D6CCF5' }}>your website · now</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* patience meter */}
      <div style={{ position: 'absolute', left: 60, top: 1000, width: 110, height: 330, borderRadius: 30, border: '4px solid rgba(255,255,255,0.4)', padding: 10, display: 'flex', alignItems: 'flex-end' }}>
        <div style={{ width: '100%', height: `${patience * 100}%`, borderRadius: 20, background: patience > 0.4 ? TEAL : PINK }} />
      </div>
      <div style={{ position: 'absolute', left: 30, top: 1350, width: 170, textAlign: 'center', fontFamily: inter, fontWeight: 700, fontSize: 26, color: '#D6CCF5' }}>visitor patience</div>
    </AbsoluteFill>
  );
};

const Solution: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const spin = interpolate(frame, [0, 26], [0, 360], { ...clamp, easing: gEase('power3.inOut') });
  const day = interpolate(frame, [8, 20], [0, 1], clamp);
  const words = p.solution.headline.split(' ').map((w, i, a) => ({ text: w, hot: i === a.length - 1, at: 22 + i * 4 }));
  return (
    <AbsoluteFill>
      <World hue="night" />
      <AbsoluteFill style={{ opacity: day }}><World hue="day" /></AbsoluteFill>
      <Phone s={spin < 180 ? 'error' : 'great'} t={frame - 14} ry={spin} rx={4} y={420} scale={0.8} glow={TEAL} />
      <div style={{ position: 'absolute', left: 70, right: 150, top: 240 }}>
        <KWords words={words} size={96} family="inter" weight={900} color="#03241c" hotColor="#fff" shadow="rgba(0,0,0,0)" hotBg="#03241c" hotInk="#fff" align="left" letter={-0.03} />
      </div>
      {p.solution.chips.map((c, i) => {
        const a = 70 + i * 14;
        const pos = [[90, 860], [700, 1040], [110, 1260]][i] ?? [100, 900];
        const s = spring({ frame: Math.max(0, frame - a), fps: 30, config: { damping: 10, stiffness: 150 } });
        return (
          <div key={i} style={{ position: 'absolute', left: Math.min(pos[0], 1080 - 150 - 330), top: pos[1] + Math.sin((frame + i * 20) / 14) * 12, transform: `scale(${s}) rotate(${(i % 2 ? 4 : -4)}deg)`, padding: '20px 34px', borderRadius: 50, background: '#fff', boxShadow: '0 24px 60px rgba(0,60,48,0.35)', display: 'flex', alignItems: 'center', gap: 14, fontFamily: inter, fontWeight: 900, fontSize: 46, color: '#03241c' }}>
            <span style={{ width: 48, height: 48, borderRadius: 24, background: TEAL, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>✓</span>{c}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 30], [0.8, 3.2], { ...clamp, easing: gEase('power2.in') });
  const fill = interpolate(frame, [22, 32], [0, 1], clamp);
  const word = interpolate(frame, [34, 50], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cta = spring({ frame: Math.max(0, frame - 56), fps: 30, config: { damping: 11, stiffness: 150 } });
  return (
    <AbsoluteFill>
      <World hue="day" />
      <Phone s="logo" t={frame} scale={zoom} y={interpolate(frame, [0, 30], [420, 0], clamp)} glow={TEAL} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 38%, #0c3b31 0%, #03110D 65%)', opacity: fill }} />
      {fill > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center' }}><LogoMark p={1} size={380} sweep={interpolate(frame, [36, 60], [0, 1], clamp)} /></div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 850, textAlign: 'center', fontFamily: grotesk, fontWeight: 700, fontSize: 140, letterSpacing: '-0.045em', color: '#F8FAFC', opacity: word, transform: `translateY(${(1 - word) * 50}px)` }}>Lazy<span style={{ color: TEAL }}>XTech</span></div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, transform: `scale(${cta})` }}>
            <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 54, color: '#fff' }}>{p.cta.top}</div>
            <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 74, padding: '26px 70px', borderRadius: 100, background: `linear-gradient(135deg, ${PINK}, ${VIO})`, color: '#fff', boxShadow: `0 0 ${50 + 25 * Math.sin(frame / 4)}px rgba(255,79,163,0.6)` }}>{p.cta.button}</div>
            <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 54, color: '#CFEDE6' }}>{p.cta.site}</div>
          </div>
        </>
      )}
      {Array.from({ length: 14 }, (_, i) => {
        const t = frame - 30;
        if (t < 0) return null;
        const a = random('ph' + i) * Math.PI * 2;
        return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * t * 22, top: 570 + Math.sin(a) * t * 22, width: 10, height: 10, borderRadius: 5, background: i % 2 ? PINK : TEAL, opacity: interpolate(t, [0, 30], [1, 0], clamp) }} />;
      })}
    </AbsoluteFill>
  );
};

export const PhoneScenes = { Hook, Problem, Solution, Outro };
