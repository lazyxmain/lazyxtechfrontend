/**
 * Format "type": bold kinetic typography. No avatar, no browser window.
 * Hard beat cuts between flat colour fields, giant condensed words, marquees, strike-throughs.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ReelProps, T } from '../theme';
import { anton, grotesk, inter } from '../fonts';
import { Icon } from '../components/Icons';
import { LogoMark } from '../components/Logo';
import { gEase } from '../components/Kinetic';
import { Shake } from '../components/Shake';

const Y = '#FFE14D', K = '#0A0A0A', R = '#FF3B4E', G = '#04CFA5', Wt = '#F6F3EA';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Marquee: React.FC<{ text: string; y: number; speed: number; color: string; size?: number; outline?: boolean }> = ({ text, y, speed, color, size = 150, outline }) => {
  const frame = useCurrentFrame();
  const row = Array(6).fill(text).join('  •  ');
  return (
    <div style={{ position: 'absolute', top: y, left: 0, whiteSpace: 'nowrap', fontFamily: anton, fontSize: size, lineHeight: 1, textTransform: 'uppercase', color: outline ? 'transparent' : color, WebkitTextStroke: outline ? `3px ${color}` : undefined, transform: `translateX(${(-((frame * speed) % 2400)) - 200}px)` }}>
      {row}
    </div>
  );
};

const Hook: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = p.hook.lines.join(' ').split(/\s+/);
  const at = words.map((_, i) => p.hookAt?.[i] ?? 6 + i * 12);
  let cur = 0;
  at.forEach((a, i) => { if (frame >= a) cur = i; });
  const bgs = [K, Y, R, K, G, Y, K];
  const inks = [Y, K, Wt, Wt, K, K, R];
  const t = frame - at[cur];
  const s = spring({ frame: Math.max(0, t), fps, config: { damping: 10, stiffness: 220, mass: 0.6 } });
  const w = words[cur];
  const size = Math.min(380, Math.floor(1700 / Math.max(3, w.length)));
  const last = cur === words.length - 1;
  const tilt = (cur % 2 ? -1 : 1) * 4;
  return (
    <AbsoluteFill style={{ background: bgs[cur % bgs.length] }}>
      <Marquee text={words.join(' ')} y={170} speed={9} color={inks[cur % inks.length]} size={120} outline />
      <Marquee text={words.join(' ')} y={1560} speed={-7} color={inks[cur % inks.length]} size={120} outline />
      {/* earlier words, small, stacked */}
      <div style={{ position: 'absolute', left: 70, right: 150, top: 380, fontFamily: anton, fontSize: 90, lineHeight: 1, color: inks[cur % inks.length], opacity: 0.35, textTransform: 'uppercase' }}>
        {words.slice(0, cur).join(' ')}
      </div>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: anton, fontSize: size * (last ? 1.08 : 1), lineHeight: 0.9, textTransform: 'uppercase', color: inks[cur % inks.length], transform: `scale(${interpolate(s, [0, 1], [1.6, 1])}) rotate(${tilt * (1 - s) + (last ? -3 : 0)}deg)`, letterSpacing: '-0.01em', textAlign: 'center', padding: '0 60px' }}>
          {w}
        </div>
      </AbsoluteFill>
      {last && t > 4 && <AbsoluteFill style={{ border: `${interpolate(t, [4, 14], [0, 36], clamp)}px solid ${R}` }} />}
    </AbsoluteFill>
  );
};

const Problem: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame(); // 0..180
  const painAt = p.painAt ?? [28, 72, 116];
  return (
    <AbsoluteFill style={{ background: K }}>
      <Marquee text={p.pains.map((x) => x.label).join(' • ')} y={1480} speed={6} color="#2A2A2A" size={200} />
      <Shake hits={painAt} amp={18}>
        <div style={{ position: 'absolute', left: 70, top: 250, fontFamily: grotesk, fontWeight: 700, fontSize: 40, letterSpacing: '0.3em', color: '#777' }}>THE PROBLEM</div>
        {p.pains.map((pain, i) => {
          const a = painAt[i] ?? 30 + i * 44;
          const x = interpolate(frame, [a, a + 12], [-1200, 0], { ...clamp, easing: gEase('expo.out') });
          const strike = interpolate(frame, [a + 14, a + 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const stamp = spring({ frame: Math.max(0, frame - a - 24), fps: 30, config: { damping: 9, stiffness: 200 } });
          const top = 380 + i * 330;
          if (frame < a) return null;
          return (
            <div key={i} style={{ position: 'absolute', left: 0, top, width: 1080, transform: `translateX(${x}px) rotate(${i % 2 ? 2 : -2}deg)` }}>
              <div style={{ marginLeft: -40, marginRight: 110, background: i === 1 ? Wt : Y, padding: '26px 60px 22px 110px', display: 'flex', alignItems: 'center', gap: 30, position: 'relative' }}>
                <span style={{ fontFamily: anton, fontSize: 70, color: R }}>0{i + 1}</span>
                <span style={{ fontFamily: anton, fontSize: 116, lineHeight: 1, color: K, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{pain.label}</span>
                <div style={{ position: 'absolute', left: 90, top: '52%', height: 16, width: `${strike * 82}%`, background: R, transform: 'rotate(-2deg)' }} />
              </div>
              <div style={{ position: 'absolute', right: 150, top: -40, width: 130, height: 130, borderRadius: 65, background: R, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${stamp}) rotate(${(1 - stamp) * 90}deg)`, boxShadow: '0 10px 0 #000' }}>
                <Icon name={pain.icon} size={74} color="#fff" stroke={2.4} />
              </div>
            </div>
          );
        })}
      </Shake>
    </AbsoluteFill>
  );
};

const Solution: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame(); // 0..180
  const reveal = interpolate(frame, [0, 14], [0, 1500], { ...clamp, easing: gEase('power3.out') });
  const words = p.solution.headline.split(' ');
  const lines: string[][] = [];
  words.forEach((w) => { const l = lines[lines.length - 1]; if (l && (l.join(' ') + ' ' + w).length <= 11) l.push(w); else lines.push([w]); });
  return (
    <AbsoluteFill style={{ background: K }}>
      <AbsoluteFill style={{ background: G, clipPath: `circle(${reveal}px at 50% 50%)` }}>
        <div style={{ position: 'absolute', right: -160, top: 120, width: 520, height: 520, transform: `rotate(${frame * 2}deg)` }}>
          <svg viewBox="0 0 100 100" width="100%" height="100%">{[0, 30, 60, 90, 120, 150].map((r) => <rect key={r} x="45" y="2" width="10" height="96" rx="5" fill="#05B391" transform={`rotate(${r} 50 50)`} />)}</svg>
        </div>
        <div style={{ position: 'absolute', left: 70, right: 150, top: 250 }}>
          {lines.map((l, i) => {
            const a = 8 + i * 7;
            const y = interpolate(frame, [a, a + 12], [130, 0], { ...clamp, easing: gEase('expo.out') });
            return (
              <div key={i} style={{ overflow: 'hidden', height: 150 }}>
                <div style={{ fontFamily: anton, fontSize: 146, lineHeight: 1.03, color: i === lines.length - 1 ? Wt : K, textTransform: 'uppercase', transform: `translateY(${y}px)` }}>{l.join(' ')}</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: 70, right: 150, top: 330 + lines.length * 150, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {p.solution.chips.map((c, i) => {
            const a = 70 + i * 16;
            const o = interpolate(frame, [a, a + 6], [0, 1], clamp);
            const tick = interpolate(frame, [a + 4, a + 12], [0, 1], clamp);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, opacity: o, transform: `translateX(${(1 - o) * 80}px)` }}>
                <div style={{ width: 92, height: 92, background: K, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg viewBox="0 0 24 24" width="66" height="66"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={Y} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26" strokeDashoffset={26 * (1 - tick)} /></svg>
                </div>
                <span style={{ fontFamily: anton, fontSize: 96, color: K, textTransform: 'uppercase' }}>{c}</span>
              </div>
            );
          })}
        </div>
        <Marquee text="LAZYXTECH • WEBSITES • APPS" y={1530} speed={8} color={K} size={110} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame(); // 0..120
  const { fps } = useVideoConfig();
  const l = interpolate(frame, [4, 16], [-900, 0], { ...clamp, easing: gEase('expo.out') });
  const r = interpolate(frame, [8, 20], [900, 0], { ...clamp, easing: gEase('expo.out') });
  const logo = interpolate(frame, [18, 44], [0, 1], clamp);
  const cta = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 11, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ background: Y }}>
      <Marquee text="LET'S BUILD IT" y={190} speed={7} color={K} size={110} outline />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center' }}><LogoMark p={logo} size={300} dark /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontFamily: anton, fontSize: 230, lineHeight: 0.92, color: K, textTransform: 'uppercase' }}>
        <div style={{ transform: `translateX(${l}px)` }}>LAZY</div>
        <div style={{ transform: `translateX(${r}px)`, color: R }}>XTECH</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, transform: `scale(${cta})` }}>
        <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 52, color: K, textTransform: 'uppercase' }}>{p.cta.top}</div>
        <div style={{ fontFamily: anton, fontSize: 84, color: Y, background: K, padding: '18px 70px', borderRadius: 16, transform: `rotate(${-2 + Math.sin(frame / 5)}deg)` }}>{p.cta.button}</div>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 52, color: K }}>{p.cta.site}</div>
      </div>
    </AbsoluteFill>
  );
};

export const TypeScenes = { Hook, Problem, Solution, Outro };
