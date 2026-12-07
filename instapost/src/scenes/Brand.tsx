import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from 'remotion';
import { C, H, ReelProps, W } from '../theme';
import { grotesk, inter } from '../fonts';
import { LogoMark } from '../components/Logo';
import { LightStreaks, Particles } from '../components/Fx';
import { Shake } from '../components/Shake';
import { gEase } from '../components/Kinetic';

export const Brand: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame(); // 0..120
  const build = interpolate(frame, [4, 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sweep = interpolate(frame, [38, 62], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const scale = interpolate(frame, [0, 120], [1.12, 1.0], { easing: Easing.out(Easing.cubic) });
  const word = 'LazyXTech';
  const burst = frame - 36;
  const cta = interpolate(frame, [66, 80], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const pulse = 1 + 0.035 * Math.sin(frame / 4);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, #0b3a30 0%, #04110e 55%, #020605 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, rgba(4,207,165,${0.25 + 0.2 * interpolate(frame, [30, 44, 70], [0, 1, 0.5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}), transparent 55%)` }} />
      <Particles count={56} color={C.accent2} speed={1.1} seed="bd" opacity={0.85} size={0.9} />
      {/* expanding rings on reveal */}
      {burst > 0 && [0, 8, 16].map((d, i) => {
        const t = burst - d;
        if (t < 0) return null;
        const s = interpolate(t, [0, 40], [0.2, 3.2], { easing: Easing.out(Easing.cubic) });
        return <div key={i} style={{ position: 'absolute', left: W / 2 - 300, top: 800 - 300, width: 600, height: 600, borderRadius: '50%', border: `4px solid rgba(4,232,186,${0.8 * (1 - t / 40)})`, transform: `scale(${s})` }} />;
      })}
      {/* sparks */}
      {burst > 0 && Array.from({ length: 36 }, (_, i) => {
        const a = random('a' + i) * Math.PI * 2, sp = 10 + random('s' + i) * 28;
        const x = W / 2 + Math.cos(a) * sp * burst, y = 800 + Math.sin(a) * sp * burst + 0.2 * burst * burst * 0.4;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 8, height: 8, borderRadius: 4, background: i % 3 ? C.accent2 : '#fff', opacity: interpolate(burst, [0, 34], [1, 0], { extrapolateRight: 'clamp' }), boxShadow: `0 0 16px ${C.accent2}` }} />;
      })}
      <Shake hits={[0, 36]} amp={24} len={10}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 800 - 215, display: 'flex', justifyContent: 'center', transform: `scale(${scale})` }}>
          <LogoMark p={build} size={620} sweep={sweep} />
        </div>
        {/* wordmark, letter by letter */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1120, display: 'flex', justifyContent: 'center', fontFamily: grotesk, fontWeight: 700, fontSize: 150, letterSpacing: '-0.045em' }}>
          {word.split('').map((ch, i) => {
            const t = frame - 40 - i * 2.2;
            const o = interpolate(t, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            const y = interpolate(t, [0, 12], [70, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: gEase('back.out(2.2)') });
            return <span key={i} style={{ opacity: o, transform: `translateY(${y}px)`, color: i >= 4 ? C.accent : '#F8FAFC', textShadow: i >= 4 ? '0 0 50px rgba(4,207,165,0.7)' : '0 0 30px rgba(255,255,255,0.2)' }}>{ch}</span>;
          })}
        </div>
      </Shake>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1310, textAlign: 'center', fontFamily: inter, fontWeight: 500, fontSize: 44, letterSpacing: '0.28em', color: '#9CC2B8', opacity: interpolate(frame, [58, 72], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        WEBSITES · APPS · SOFTWARE
      </div>
      {/* CTA */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: cta, transform: `translateY(${(1 - cta) * 60}px)` }}>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 60, color: '#fff', letterSpacing: '-0.03em' }}>{p.cta.top}</div>
        <div style={{ transform: `scale(${pulse})`, fontFamily: inter, fontWeight: 900, fontSize: 78, padding: '30px 80px', borderRadius: 100, background: `linear-gradient(135deg, ${C.accent}, ${C.accent2})`, color: '#03241c', boxShadow: `0 0 ${60 + 30 * Math.sin(frame / 4)}px rgba(4,207,165,0.65)` }}>{p.cta.button}</div>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 56, color: '#CFEDE6' }}>{p.cta.site}</div>
      </div>
      <LightStreaks from={36} dur={22} color={C.accent2} count={2} />
    </AbsoluteFill>
  );
};
