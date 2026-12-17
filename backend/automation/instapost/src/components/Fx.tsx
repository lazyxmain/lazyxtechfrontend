import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import { C, H, W } from '../theme';

/** Film grain + vignette + (optional) colour wash. Deterministic per frame. */
export const Finish: React.FC<{ grain?: number; vignette?: number }> = ({ grain = 0.09, vignette = 0.55 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: grain, mixBlendMode: 'overlay' }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 24} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vignette}) 100%)` }} />
    </AbsoluteFill>
  );
};

/** Floating dust / embers / sparkles. */
export const Particles: React.FC<{ count?: number; color?: string; speed?: number; size?: number; seed?: string; up?: boolean; opacity?: number }> = ({
  count = 50, color = '#ffffff', speed = 1, size = 1, seed = 'p', up = true, opacity = 0.7,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const r1 = random(seed + i), r2 = random(seed + 'y' + i), r3 = random(seed + 's' + i);
        const x = r1 * W + Math.sin(frame / 25 + i) * 30;
        const dy = (frame * (0.8 + r3 * 2.2) * speed * 2) % (H + 80);
        const y = up ? H + 40 - ((r2 * H + dy) % (H + 80)) : ((r2 * H + dy) % (H + 80)) - 40;
        const a = (0.25 + 0.75 * Math.abs(Math.sin(frame / 14 + i * 1.7))) * opacity;
        const s = (3 + r3 * 7) * size;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: color, opacity: a, boxShadow: `0 0 ${s * 3}px ${color}` }} />;
      })}
    </AbsoluteFill>
  );
};

/** Diagonal light streaks sweeping across (anamorphic style). */
export const LightStreaks: React.FC<{ color?: string; from: number; dur?: number; count?: number }> = ({ color = C.accent, from, dur = 24, count = 3 }) => {
  const frame = useCurrentFrame();
  const t = (frame - from) / dur;
  if (t < 0 || t > 1) return null;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: count }, (_, i) => {
        const x = interpolate(t, [0, 1], [-1400, W + 600]) + i * 160;
        return (
          <div key={i} style={{ position: 'absolute', top: -200, left: x, width: 90 - i * 18, height: H + 400, transform: 'rotate(18deg)', background: `linear-gradient(90deg, transparent, ${color}, #fff, ${color}, transparent)`, filter: 'blur(14px)', opacity: 0.85 - i * 0.2 }} />
        );
      })}
    </AbsoluteFill>
  );
};

/** RGB-split glitch around a time window. Wrap any content. */
export const Glitch: React.FC<{ children: React.ReactNode; at: number[]; len?: number; amp?: number }> = ({ children, at, len = 7, amp = 16 }) => {
  const frame = useCurrentFrame();
  const hit = at.find((a) => frame >= a && frame < a + len);
  const k = hit === undefined ? 0 : 1 - (frame - hit) / len;
  const dx = (random('gx' + frame) - 0.5) * amp * 2 * k;
  const slice = (random('gs' + frame) * 70 + 10) | 0;
  return (
    <AbsoluteFill>
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <filter id="chR"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="chB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      <AbsoluteFill>{children}</AbsoluteFill>
      {k > 0 && (
        <>
          <AbsoluteFill style={{ filter: 'url(#chR)', transform: `translateX(${dx + 6 * k}px)`, mixBlendMode: 'screen', opacity: 0.9 }}>{children}</AbsoluteFill>
          <AbsoluteFill style={{ filter: 'url(#chB)', transform: `translateX(${-dx - 6 * k}px)`, mixBlendMode: 'screen', opacity: 0.9 }}>{children}</AbsoluteFill>
          <AbsoluteFill style={{ clipPath: `inset(${slice}% 0 ${100 - slice - 8}% 0)`, transform: `translateX(${dx * 3}px)` }}>{children}</AbsoluteFill>
        </>
      )}
    </AbsoluteFill>
  );
};

/** White/teal impact flash. */
export const Flash: React.FC<{ at: number; dur?: number; color?: string; peak?: number }> = ({ at, dur = 10, color = '#fff', peak = 0.9 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 1, at + dur], [0, peak, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return o > 0.001 ? <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: 'none' }} /> : null;
};
