import React from 'react';
import { Easing, interpolate } from 'remotion';
import { C } from '../theme';

/** LazyXTech mark with an assembled reveal. p = 0..1 progress (use frame-based interpolation upstream). */
export const LogoMark: React.FC<{ p: number; size?: number; sweep?: number; dark?: boolean }> = ({ p, size = 600, sweep = -1, dark = false }) => {
  const e = (a: number, b: number) => interpolate(p, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const ink = dark ? '#0B1F1A' : '#F8FAFC';
  const a = e(0, 0.45), b = e(0.15, 0.7), c = e(0.4, 0.85);
  const glow = e(0.6, 1);
  return (
    <svg viewBox="200 300 840 600" width={size} height={(size * 600) / 840} style={{ overflow: 'visible', filter: `drop-shadow(0 0 ${40 * glow}px rgba(4,207,165,${0.6 * glow}))` }}>
      <defs>
        <linearGradient id="lgm" x1="210" y1="880" x2="998" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={ink} /><stop offset=".42" stopColor={ink} /><stop offset=".6" stopColor={C.accent} /><stop offset="1" stopColor={C.accent2} />
        </linearGradient>
        <clipPath id="lclip">
          <path d="M248 320h217l140 147-105 110z" /><path d="M210 880h230l558-560H780z" /><path d="M635 717l122-117 273 280H790z" />
        </clipPath>
        <linearGradient id="lsw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity="0.95" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <g transform={`translate(${-260 * (1 - a)} ${-260 * (1 - a)})`} opacity={a}>
        <path fill={ink} d="M248 320h217l140 147-105 110z" />
      </g>
      <g transform={`translate(${210} ${880}) scale(${b}) translate(${-210} ${-880})`} opacity={Math.min(1, b * 1.5)}>
        <path fill="url(#lgm)" d="M210 880h230l558-560H780z" />
      </g>
      <g transform={`translate(${910} ${880}) scale(${c}) translate(${-910} ${-880})`} opacity={c}>
        <path fill="#04DDB0" d="M635 717l122-117 273 280H790z" />
      </g>
      {sweep >= 0 && sweep <= 1 && (
        <g clipPath="url(#lclip)">
          <rect x={interpolate(sweep, [0, 1], [100, 1100])} y="250" width="170" height="700" fill="url(#lsw)" transform="rotate(20 600 600)" />
        </g>
      )}
    </svg>
  );
};
