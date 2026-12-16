import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';

/** Camera shake driven by impact frames (decays over `len`). */
export const Shake: React.FC<{ children: React.ReactNode; hits: number[]; amp?: number; len?: number; style?: React.CSSProperties }> = ({ children, hits, amp = 22, len = 12, style }) => {
  const frame = useCurrentFrame();
  const h = hits.find((a) => frame >= a && frame < a + len);
  const k = h === undefined ? 0 : Math.pow(1 - (frame - h) / len, 2);
  const x = (random('sx' + frame) - 0.5) * 2 * amp * k;
  const y = (random('sy' + frame) - 0.5) * 2 * amp * k;
  const r = (random('sr' + frame) - 0.5) * 2 * (amp / 14) * k;
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg)`, ...style }}>{children}</AbsoluteFill>;
};
