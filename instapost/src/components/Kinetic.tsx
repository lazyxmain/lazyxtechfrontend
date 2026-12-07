import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import gsap from 'gsap';
import { grotesk, inter } from '../fonts';

/** GSAP easing curves (deterministic functions, safe for frame-by-frame rendering). */
export const gEase = (name: string) => gsap.parseEase(name) as (t: number) => number;

/** Extruded "3D" text: stacked shadows give depth. */
export const extrude = (color: string, depth = 10, glow?: string) => {
  const layers: string[] = [];
  for (let i = 1; i <= depth; i++) layers.push(`${i * 0.9}px ${i * 1.3}px 0 ${color}`);
  if (glow) layers.push(`0 0 40px ${glow}`, `0 0 90px ${glow}`);
  return layers.join(', ');
};

export type KWord = { text: string; hot?: boolean; at: number };

/** Words that slam in with scale, blur and overshoot. `at` = absolute frame each word appears. */
export const KWords: React.FC<{
  words: KWord[]; size: number; color: string; hotColor: string; shadow: string; hotGlow?: string; family?: 'grotesk' | 'inter'; gap?: number; align?: 'center' | 'left'; weight?: number; letter?: number; hotBg?: string; hotInk?: string;
}> = ({ words, size, color, hotColor, shadow, hotGlow, family = 'grotesk', gap = 0.22, align = 'center', weight = 700, letter = -0.04, hotBg, hotInk }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: `${gap}em`, rowGap: '0.05em', fontFamily: family === 'grotesk' ? grotesk : inter, fontWeight: weight, fontSize: size, lineHeight: 1.0, letterSpacing: `${letter}em` }}>
      {words.map((w, i) => {
        const t = frame - w.at;
        if (t < 0) return <span key={i} style={{ opacity: 0 }}>{w.text}</span>;
        const s = spring({ frame: t, fps, config: { damping: 11, stiffness: 190, mass: 0.7 } });
        const blur = interpolate(t, [0, 7], [18, 0], { extrapolateRight: 'clamp' });
        const sc = interpolate(s, [0, 1], [1.9, 1]);
        const ty = interpolate(s, [0, 1], [-70, 0]);
        const op = interpolate(t, [0, 3], [0, 1], { extrapolateRight: 'clamp' });
        const hot = !!w.hot;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block', transform: `translateY(${ty}px) scale(${sc})`, filter: `blur(${blur}px)`, opacity: op,
              color: hot && hotBg ? hotInk ?? '#04140F' : hot ? hotColor : color,
              background: hot && hotBg ? hotBg : undefined, padding: hot && hotBg ? '0 0.14em' : undefined, borderRadius: hot && hotBg ? '0.14em' : undefined,
              textShadow: hot && hotBg ? 'none' : extrude(shadow, 9, hot ? hotGlow : undefined),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const popIn = (frame: number, at: number, fps = 30) => {
  const t = frame - at;
  if (t < 0) return { opacity: 0, transform: 'scale(0.6)' } as React.CSSProperties;
  const s = spring({ frame: t, fps, config: { damping: 12, stiffness: 170 } });
  return { opacity: interpolate(t, [0, 4], [0, 1], { extrapolateRight: 'clamp' }), transform: `scale(${interpolate(s, [0, 1], [0.5, 1])})` } as React.CSSProperties;
};

export const slideX = (frame: number, at: number, from = -700, dur = 14) =>
  interpolate(frame, [at, at + dur], [from, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: gEase('expo.out') });
