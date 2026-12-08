import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { ReelProps } from '../theme';
import { anton, inter } from '../fonts';

export type CaptionLook = 'stroke' | 'pill' | 'yellow' | 'glass' | 'marker';

/** Spoken-word captions, kept inside Instagram's safe area (clear of the caption, buttons and top bar). */
export const Captions: React.FC<{ p: ReelProps; look: CaptionLook | ((frame: number) => CaptionLook) }> = ({ p, look }) => {
  const frame = useCurrentFrame();
  const c = p.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const lk = typeof look === 'function' ? look(frame) : look;
  const t = frame - c.from;
  const sc = interpolate(t, [0, 5], [0.85, 1], { extrapolateRight: 'clamp' });
  const base: React.CSSProperties = { position: 'absolute', left: 70, right: 150, bottom: 470, textAlign: 'center', transform: `scale(${sc})`, lineHeight: 1.15 };
  const span: Record<CaptionLook, React.CSSProperties> = {
    stroke: { fontFamily: inter, fontWeight: 900, fontSize: 58, textTransform: 'uppercase', color: '#fff', WebkitTextStroke: '2px rgba(0,0,0,0.7)', paintOrder: 'stroke fill', textShadow: '0 6px 24px rgba(0,0,0,0.7)' } as React.CSSProperties,
    pill: { fontFamily: inter, fontWeight: 900, fontSize: 58, textTransform: 'uppercase', color: '#0B1F1A', background: 'rgba(255,255,255,0.92)', padding: '6px 22px', borderRadius: 18 },
    yellow: { fontFamily: anton, fontSize: 72, textTransform: 'uppercase', color: '#FFE14D', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', letterSpacing: '0.01em' } as React.CSSProperties,
    glass: { fontFamily: inter, fontWeight: 700, fontSize: 52, color: '#fff', background: 'rgba(20,12,48,0.55)', border: '2px solid rgba(255,255,255,0.25)', padding: '10px 26px', borderRadius: 26, backdropFilter: 'blur(14px)' },
    marker: { fontFamily: inter, fontWeight: 900, fontSize: 54, textTransform: 'uppercase', color: '#121212', background: 'linear-gradient(transparent 18%, #FFE45C 18%, #FFE45C 88%, transparent 88%)', padding: '0 14px' },
  };
  return (
    <div style={base}>
      <span style={{ ...span[lk], boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' } as React.CSSProperties}>{c.text}</span>
    </div>
  );
};
