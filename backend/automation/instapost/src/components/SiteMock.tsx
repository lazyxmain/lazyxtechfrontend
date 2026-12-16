import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';
import { C } from '../theme';
import { grotesk, inter } from '../fonts';

export type SiteState = 'slow' | 'error' | 'great';

const Bar: React.FC<{ w: number | string; h?: number; c: string; r?: number; style?: React.CSSProperties }> = ({ w, h = 18, c, r = 9, style }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: c, ...style }} />
);

/** A browser window showing a website in one of three states. Local frame comes from the caller via `t`. */
export const SiteMock: React.FC<{ state: SiteState; t: number; width?: number; name?: string }> = ({ state, t, width = 860, name = 'yourbusiness.com' }) => {
  const frame = useCurrentFrame();
  const great = state === 'great';
  const dark = !great;
  const bg = great ? '#FFFFFF' : '#10172A';
  const line = great ? '#E3EEEA' : '#1E2842';
  const sk = great ? '#E9F1EE' : '#1C2540';
  const shimmer = (i: number) => (state === 'slow' ? 0.55 + 0.45 * Math.abs(Math.sin((frame + i * 6) / 12)) : 1);
  const progress = state === 'slow' ? interpolate(t, [0, 60], [0.08, 0.34], { extrapolateRight: 'clamp' }) : state === 'error' ? 0.34 : 1;
  const rise = (k: number) => interpolate(t - k * 5, [0, 14], [40, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const fade = (k: number) => interpolate(t - k * 5, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bars = [0.42, 0.55, 0.5, 0.72, 0.66, 0.9, 1];
  return (
    <div style={{ width, borderRadius: 34, overflow: 'hidden', background: bg, boxShadow: great ? '0 60px 140px rgba(4,207,165,0.35), 0 0 0 2px rgba(4,207,165,0.25)' : '0 50px 120px rgba(0,0,0,0.65), 0 0 0 2px #243050', fontFamily: inter }}>
      {/* chrome */}
      <div style={{ height: 74, background: great ? '#F2F7F5' : '#0B1120', display: 'flex', alignItems: 'center', padding: '0 26px', gap: 12, borderBottom: `2px solid ${line}` }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        <div style={{ marginLeft: 20, flex: 1, height: 40, borderRadius: 20, background: great ? '#fff' : '#161F36', display: 'flex', alignItems: 'center', padding: '0 20px', color: great ? '#4B6B63' : '#7C8BB0', fontSize: 22 }}>
          {state === 'great' ? '🔒 ' : '⚠ '}{name}
        </div>
      </div>
      {/* loading bar */}
      <div style={{ height: 7, background: line }}><div style={{ width: `${progress * 100}%`, height: '100%', background: state === 'great' ? C.accent : C.danger }} /></div>
      {/* nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '28px 40px 10px' }}>
        <div style={{ width: 46, height: 46, borderRadius: 14, background: great ? C.accent : sk }} />
        <div style={{ flex: 1 }} />
        {[70, 90, 60].map((w, i) => <Bar key={i} w={w} h={14} c={great ? '#C9DAD4' : sk} style={{ opacity: shimmer(i) }} />)}
        <div style={{ width: 130, height: 46, borderRadius: 23, background: great ? C.accent : sk, opacity: great ? fade(0) : shimmer(3) }} />
      </div>
      {/* hero */}
      <div style={{ padding: '30px 40px 12px', display: 'flex', gap: 30 }}>
        <div style={{ flex: 1.2 }}>
          {great ? (
            <>
              <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 58, lineHeight: 1.02, letterSpacing: '-0.04em', color: '#0B1F1A', transform: `translateY(${rise(1)}px)`, opacity: fade(1) }}>
                Your next customer is <span style={{ color: C.accent }}>one tap away</span>
              </div>
              <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10, opacity: fade(2) }}>
                <Bar w="92%" c="#D6E4DF" /><Bar w="70%" c="#D6E4DF" />
              </div>
              <div style={{ marginTop: 28, display: 'flex', gap: 14, transform: `translateY(${rise(3)}px)`, opacity: fade(3) }}>
                <div style={{ padding: '18px 34px', borderRadius: 40, background: `linear-gradient(135deg, ${C.accent}, ${C.accent2})`, color: '#03241c', fontWeight: 800, fontSize: 26, boxShadow: '0 14px 40px rgba(4,207,165,0.45)' }}>Book a call</div>
                <div style={{ padding: '18px 30px', borderRadius: 40, border: '2px solid #BCD3CB', color: '#2B4A41', fontWeight: 700, fontSize: 26 }}>See work</div>
              </div>
            </>
          ) : (
            <>
              <Bar w="88%" h={34} c={sk} style={{ opacity: shimmer(0) }} />
              <Bar w="64%" h={34} c={sk} style={{ opacity: shimmer(1), marginTop: 14 }} />
              <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Bar w="96%" c={sk} style={{ opacity: shimmer(2) }} /><Bar w="78%" c={sk} style={{ opacity: shimmer(3) }} /><Bar w="86%" c={sk} style={{ opacity: shimmer(4) }} />
              </div>
              <div style={{ marginTop: 28, width: 190, height: 62, borderRadius: 31, background: sk, opacity: shimmer(5) }} />
            </>
          )}
        </div>
        <div style={{ flex: 1, height: 300, borderRadius: 26, background: great ? `linear-gradient(160deg, #CFFAF0, ${C.accent} 80%)` : sk, opacity: great ? fade(2) : shimmer(2), position: 'relative', overflow: 'hidden', transform: great ? `translateY(${rise(2)}px)` : undefined }}>
          {great && (
            <svg viewBox="0 0 200 120" style={{ position: 'absolute', inset: 20, width: 'calc(100% - 40px)', height: 'calc(100% - 40px)' }}>
              {bars.map((b, i) => {
                const g = interpolate(t - 10 - i * 3, [0, 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
                return <rect key={i} x={10 + i * 26} y={110 - 100 * b * g} width="16" height={100 * b * g} rx="5" fill="#fff" opacity={0.92} />;
              })}
            </svg>
          )}
        </div>
      </div>
      {/* cards */}
      <div style={{ padding: '18px 40px 40px', display: 'flex', gap: 18 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ flex: 1, height: 150, borderRadius: 22, background: great ? '#F2F8F6' : '#131C33', border: `2px solid ${line}`, padding: 22, opacity: great ? fade(4 + i) : shimmer(i + 6), transform: great ? `translateY(${rise(4 + i)}px)` : undefined }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: great ? ['#04CFA5', '#3B6BFF', '#FFB547'][i] : sk }} />
            <Bar w="70%" h={14} c={great ? '#CFE0DA' : sk} style={{ marginTop: 18 }} />
            <Bar w="45%" h={12} c={great ? '#DDEAE6' : sk} style={{ marginTop: 10 }} />
          </div>
        ))}
      </div>
      {/* overlays */}
      {state === 'slow' && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, border: '10px solid rgba(255,77,90,0.22)', borderTopColor: C.danger, transform: `rotate(${frame * 14}deg)`, boxShadow: '0 0 60px rgba(255,77,90,0.4)' }} />
        </div>
      )}
      {state === 'error' && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, padding: '26px 32px', borderRadius: 24, background: 'rgba(255,77,90,0.14)', border: '3px solid #FF4D5A', display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${interpolate(t, [0, 10], [0.7, 1], { extrapolateRight: 'clamp' })})`, opacity: interpolate(t, [0, 6], [0, 1], { extrapolateRight: 'clamp' }) }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: C.danger, color: '#fff', fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>!</div>
          <div style={{ color: '#FFD9DC', fontFamily: grotesk, fontWeight: 700, fontSize: 36 }}>Page took too long. Visitor left.</div>
        </div>
      )}
      {state === 'great' && (
        <div style={{ position: 'absolute', right: 30, top: 108, padding: '16px 24px', borderRadius: 20, background: '#0B1F1A', color: '#fff', fontWeight: 700, fontSize: 24, display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${interpolate(t, [24, 36], [340, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) })}px)` }}>
          <span style={{ color: C.accent, fontSize: 30 }}>●</span> New enquiry received
        </div>
      )}
    </div>
  );
};
