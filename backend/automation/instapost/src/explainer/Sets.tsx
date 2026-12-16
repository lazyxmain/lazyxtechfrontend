/** Flat illustrated business sets (our own drawings). Floor line at y = FLOOR. */
import React from 'react';
import { AbsoluteFill, interpolate, random } from 'remotion';

export const FLOOR = 1560;
export type SetKind = 'cafe' | 'gym' | 'clinic' | 'salon';
export type Palette = { wall: string; wall2: string; floor: string; accent: string; ink: string; card: string; cardInk: string; muted: string; pill: string; pillInk: string };

export const PALETTES: Record<SetKind, Palette> = {
  cafe: { wall: '#3A2419', wall2: '#2A1912', floor: '#5B3A26', accent: '#F4A259', ink: '#FFF4E6', card: '#FFF8EE', cardInk: '#2A1912', muted: '#B89B84', pill: '#F4A259', pillInk: '#2A1912' },
  gym: { wall: '#101A2E', wall2: '#0A1120', floor: '#1C2740', accent: '#FFD23F', ink: '#F5F7FB', card: '#16213A', cardInk: '#F5F7FB', muted: '#7F8BA8', pill: '#FFD23F', pillInk: '#101A2E' },
  clinic: { wall: '#E6F4F1', wall2: '#D3ECE6', floor: '#F7FBFA', accent: '#0FA37F', ink: '#0E2A24', card: '#FFFFFF', cardInk: '#0E2A24', muted: '#6E8F87', pill: '#0FA37F', pillInk: '#FFFFFF' },
  salon: { wall: '#2B1838', wall2: '#1E1028', floor: '#3A2350', accent: '#FF7AB6', ink: '#FFF0F7', card: '#FFF5FA', cardInk: '#2B1838', muted: '#C49BC0', pill: '#FF7AB6', pillInk: '#2B1838' },
};

const Lamp: React.FC<{ x: number; frame: number; color: string; len?: number }> = ({ x, frame, color, len = 180 }) => (
  <g transform={`rotate(${Math.sin(frame / 40 + x) * 1.5} ${x} 0)`}>
    <line x1={x} y1={0} x2={x} y2={len} stroke="#111" strokeWidth={4} />
    <path d={`M${x - 46},${len + 40} L${x - 20},${len} L${x + 20},${len} L${x + 46},${len + 40}Z`} fill="#1d1d1d" />
    <ellipse cx={x} cy={len + 40} rx={46} ry={9} fill={color} />
    <path d={`M${x - 46},${len + 42} L${x - 220},${FLOOR} L${x + 220},${FLOOR} L${x + 46},${len + 42}Z`} fill={color} opacity={0.07} />
  </g>
);

export const SetBg: React.FC<{ kind: SetKind; frame: number }> = ({ kind, frame }) => {
  const p = PALETTES[kind];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p.wall} 0%, ${p.wall2} 78%)` }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {/* wall texture */}
        {kind === 'cafe' && Array.from({ length: 26 }, (_, r) => Array.from({ length: 7 }, (_, c) => <rect key={r + '-' + c} x={c * 170 - (r % 2) * 85} y={r * 62} width={162} height={54} rx={6} fill="#000" opacity={0.08 + random('b' + r + c) * 0.06} />))}
        {kind === 'gym' && Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 96} y={0} width={4} height={FLOOR} fill="#ffffff" opacity={0.03} />)}
        {kind === 'clinic' && Array.from({ length: 30 }, (_, i) => <line key={i} x1={0} y1={i * 60} x2={1080} y2={i * 60} stroke="#0FA37F" strokeOpacity={0.05} />)}
        {kind === 'salon' && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={random('sx' + i) * 1080} cy={random('sy' + i) * 1400} r={2 + random('sr' + i) * 3} fill="#FF7AB6" opacity={0.15} />)}
        {/* props */}
        {kind === 'cafe' && <>
          <Lamp x={220} frame={frame} color="#FFD8A0" /><Lamp x={540} frame={frame} color="#FFD8A0" len={140} /><Lamp x={860} frame={frame} color="#FFD8A0" />
          <rect x={60} y={1180} width={960} height={26} rx={8} fill="#2a170e" />
          <rect x={80} y={1206} width={920} height={354} fill="#4a2c1c" />
          <rect x={760} y={1040} width={170} height={140} rx={14} fill="#c9c9c9" /><rect x={790} y={1070} width={110} height={40} rx={6} fill="#3a3a3a" /><circle cx={845} cy={1150} r={14} fill="#3a3a3a" />
          {[150, 260].map((x, i) => <g key={i}><rect x={x} y={1130} width={60} height={50} rx={8} fill="#F4A259" /><path d={`M${x + 60},${1140} q22,10 0,26`} stroke="#F4A259" strokeWidth={8} fill="none" /></g>)}
          <g transform="translate(980 980)"><rect x={-30} y={140} width={60} height={60} rx={10} fill="#7a4a2c" />{[-30, 0, 30].map((a, i) => <ellipse key={i} cx={Math.sin(a / 40) * 30} cy={110 - i * 20} rx={18} ry={44} fill="#3f8f52" transform={`rotate(${a} 0 140)`} />)}</g>
        </>}
        {kind === 'gym' && <>
          {[200, 540, 880].map((x) => <g key={x}><rect x={x - 90} y={70} width={180} height={14} rx={7} fill="#2a3a5c" /><rect x={x - 70} y={84} width={140} height={6} fill="#FFD23F" opacity={0.8} /></g>)}
          <rect x={60} y={1290} width={420} height={18} rx={9} fill="#2a3a5c" />
          {[90, 170, 250, 330, 410].map((x, i) => <g key={x}><rect x={x - 30} y={1260} width={60} height={30} rx={8} fill="#0b0f1a" /><rect x={x - 6} y={1268} width={12} height={14} fill={i % 2 ? '#FFD23F' : '#7F8BA8'} /></g>)}
          <g transform="translate(830 1300)"><rect x={-110} y={0} width={220} height={20} rx={10} fill="#2a3a5c" /><rect x={-100} y={20} width={14} height={240} fill="#2a3a5c" /><rect x={86} y={20} width={14} height={240} fill="#2a3a5c" />{[-130, 130].map((x) => <rect key={x} x={x - 14} y={-40} width={28} height={100} rx={8} fill="#0b0f1a" />)}</g>
          <text x={540} y={1250} textAnchor="middle" fontFamily="Anton, Impact" fontSize={110} fill="#FFD23F" opacity={0.06}>NO EXCUSES</text>
        </>}
        {kind === 'clinic' && <>
          <g transform="translate(540 220)"><rect x={-70} y={-70} width={140} height={140} rx={30} fill="#0FA37F" opacity={0.12} /><rect x={-18} y={-50} width={36} height={100} rx={8} fill="#0FA37F" /><rect x={-50} y={-18} width={100} height={36} rx={8} fill="#0FA37F" /></g>
          {[120, 260, 400].map((x) => <g key={x}><rect x={x - 50} y={1320} width={100} height={70} rx={14} fill="#9fd8cb" /><rect x={x - 50} y={1250} width={100} height={80} rx={14} fill="#bfe7de" /><rect x={x - 40} y={1390} width={8} height={160} fill="#6E8F87" /><rect x={x + 32} y={1390} width={8} height={160} fill="#6E8F87" /></g>)}
          <g transform="translate(940 1250)"><rect x={-34} y={170} width={68} height={130} rx={12} fill="#e5d3b8" />{[-35, 0, 35].map((a, i) => <ellipse key={i} cx={0} cy={110 - i * 10} rx={20} ry={70} fill="#4fae7c" transform={`rotate(${a} 0 170)`} />)}</g>
        </>}
        {kind === 'salon' && <>
          {[230, 540, 850].map((x) => <g key={x}><ellipse cx={x} cy={760} rx={120} ry={170} fill="#120818" stroke="#FFD6EA" strokeWidth={10} />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <circle key={i} cx={x + Math.cos(a) * 140} cy={760 + Math.sin(a) * 190} r={10} fill="#FFE7A8" opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 10 + i))} />; })}</g>)}
          <rect x={60} y={1230} width={960} height={20} rx={10} fill="#4b2c63" />
          {[160, 300].map((x, i) => <rect key={x} x={x} y={1170} width={40} height={60} rx={8} fill={i ? '#FF7AB6' : '#B07CFF'} />)}
        </>}
        {/* floor */}
        <rect x={0} y={FLOOR} width={1080} height={1920 - FLOOR} fill={p.floor} />
        <rect x={0} y={FLOOR} width={1080} height={6} fill="#000" opacity={0.25} />
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.35) 100%)' }} />
      {/* gentle camera drift */}
      <AbsoluteFill style={{ opacity: interpolate(Math.sin(frame / 50), [-1, 1], [0, 0.06]), background: p.accent, mixBlendMode: 'soft-light' }} />
    </AbsoluteFill>
  );
};
