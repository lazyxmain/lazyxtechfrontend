/**
 * Full-body flat 2D character (our own design). Origin = between the feet.
 * Talks (mouth moves) while `talking` is true, blinks, breathes, and takes simple poses.
 */
import React from 'react';
import { interpolate } from 'remotion';

export type PersonLook = { skin: string; hair: string; shirt: string; pants: string; shoes: string; hairStyle: 'short' | 'long' | 'bun' | 'curly' | 'cap' | 'bald'; accent?: string };
export type PoseName = 'idle' | 'wave' | 'point' | 'cheer' | 'think' | 'present' | 'shrug' | 'thumbs';
export type Mood = 'happy' | 'neutral' | 'sad' | 'wow';

// [shoulder, elbow] in degrees: 0 = hanging down, + = raised outwards
const POSES: Record<PoseName, { r: [number, number]; l: [number, number] }> = {
  idle: { r: [8, 8], l: [8, 8] },
  wave: { r: [150, 30], l: [10, 8] },
  point: { r: [88, 4], l: [12, 10] },
  cheer: { r: [158, 12], l: [158, 12] },
  think: { r: [28, 150], l: [14, 70] },
  present: { r: [52, -24], l: [52, -24] },
  shrug: { r: [40, 95], l: [40, 95] },
  thumbs: { r: [40, 120], l: [10, 8] },
};

const Arm: React.FC<{ side: 1 | -1; a: [number, number]; look: PersonLook; thumb?: boolean }> = ({ side, a, look, thumb }) => (
  <g transform={`translate(${side * 58} -218) rotate(${-side * a[0]})`}>
    <rect x={-15} y={-6} width={30} height={72} rx={15} fill={look.shirt} />
    <g transform={`translate(0 60) rotate(${-side * a[1]})`}>
      <rect x={-12} y={-4} width={24} height={62} rx={12} fill={look.skin} />
      <circle cx={0} cy={60} r={15} fill={look.skin} />
      {thumb && <rect x={-5} y={30} width={10} height={24} rx={5} fill={look.skin} transform="rotate(180 0 42)" />}
    </g>
  </g>
);

export const Person: React.FC<{
  frame: number; look: PersonLook; x: number; y: number; scale?: number; pose?: PoseName; mood?: Mood; talking?: boolean; facing?: 1 | -1; enter?: number; seed?: number;
}> = ({ frame, look, x, y, scale = 1, pose = 'idle', mood = 'happy', talking = false, facing = 1, enter = 1, seed = 0 }) => {
  const P = POSES[pose];
  const sway = Math.sin((frame + seed * 13) / 14) * 4;
  const waveK = pose === 'wave' ? Math.sin(frame / 3.5) * 22 : 0;
  const r: [number, number] = [P.r[0] + (pose === 'idle' ? sway : 0), P.r[1] + waveK];
  const l: [number, number] = [P.l[0] + (pose === 'idle' ? -sway : 0), P.l[1]];
  const breathe = Math.sin((frame + seed * 7) / 18) * 3;
  const bob = talking ? Math.abs(Math.sin(frame / 3.2)) * 4 : 0;
  const blink = (frame + seed * 31) % 96 < 4;
  const mouthOpen = talking ? 6 + Math.abs(Math.sin(frame / 2.3 + seed)) * 14 : 0;
  const jump = pose === 'cheer' ? Math.abs(Math.sin(frame / 6)) * 16 : 0;
  const hy = -292 - bob;
  return (
    <g transform={`translate(${x} ${y - jump}) scale(${scale * facing * enter} ${scale * enter})`} opacity={Math.min(1, enter * 1.5)}>
      <ellipse cx={0} cy={6 + jump} rx={70} ry={14} fill="rgba(0,0,0,0.22)" />
      {/* legs */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * 24 - 15} y={-128} width={30} height={122} rx={13} fill={look.pants} />
          <ellipse cx={s * 26 + 6} cy={-4} rx={24} ry={12} fill={look.shoes} />
        </g>
      ))}
      {/* back arm, torso, front arm */}
      <Arm side={-1} a={l} look={look} />
      <g transform={`translate(0 ${-breathe * 0.4})`}>
        <rect x={-62} y={-238} width={124} height={130} rx={40} fill={look.shirt} />
        {look.accent && <rect x={-62} y={-150} width={124} height={14} fill={look.accent} />}
        <rect x={-14} y={-252} width={28} height={26} rx={10} fill={look.skin} />
      </g>
      <Arm side={1} a={r} look={look} thumb={pose === 'thumbs'} />
      {/* head */}
      <g transform={`translate(0 ${hy}) rotate(${talking ? Math.sin(frame / 7) * 3 : sway * 0.4})`}>
        {look.hairStyle === 'long' && <><rect x={-62} y={-40} width={124} height={84} rx={40} fill={look.hair} /><rect x={-66} y={-10} width={22} height={96} rx={11} fill={look.hair} /><rect x={44} y={-10} width={22} height={96} rx={11} fill={look.hair} /></>}
        <circle cx={0} cy={0} r={54} fill={look.skin} />
        <ellipse cx={-54} cy={6} rx={9} ry={13} fill={look.skin} /><ellipse cx={54} cy={6} rx={9} ry={13} fill={look.skin} />
        {look.hairStyle === 'short' && <path d="M-56,-4 C-60,-62 60,-66 56,-6 C40,-30 -30,-34 -56,-4Z" fill={look.hair} />}
        {look.hairStyle === 'long' && <path d="M-58,4 C-64,-66 64,-66 58,4 C44,-28 -34,-38 -58,4Z" fill={look.hair} />}
        {look.hairStyle === 'bun' && <><circle cx={0} cy={-66} r={22} fill={look.hair} /><path d="M-56,-2 C-60,-64 60,-64 56,-2 C38,-26 -38,-26 -56,-2Z" fill={look.hair} /></>}
        {look.hairStyle === 'curly' && [-40, -20, 0, 20, 40].map((cx, i) => <circle key={i} cx={cx} cy={-44 + Math.abs(cx) * 0.35} r={22} fill={look.hair} />)}
        {look.hairStyle === 'cap' && <><path d="M-56,-6 C-56,-66 56,-66 56,-6Z" fill={look.accent ?? '#222'} /><rect x={-10} y={-16} width={84} height={14} rx={7} fill={look.accent ?? '#222'} /></>}
        {/* face */}
        {[-1, 1].map((s) => (
          <g key={s}>
            {blink ? <rect x={s * 20 - 8} y={2} width={16} height={3} rx={1.5} fill="#1b1b1b" /> : <><ellipse cx={s * 20} cy={4} rx={7} ry={mood === 'wow' ? 10 : 8} fill="#1b1b1b" /><circle cx={s * 20 + 2} cy={1} r={2.4} fill="#fff" /></>}
            <rect x={s * 20 - 10} y={mood === 'sad' ? -14 : mood === 'wow' ? -22 : -16} width={20} height={4} rx={2} fill={look.hair === '#ffffff' ? '#555' : look.hair} transform={`rotate(${mood === 'sad' ? -s * 14 : s * 4} ${s * 20} -14)`} />
          </g>
        ))}
        <ellipse cx={-30} cy={22} rx={8} ry={5} fill="#ff8a8a" opacity={mood === 'happy' ? 0.45 : 0} /><ellipse cx={30} cy={22} rx={8} ry={5} fill="#ff8a8a" opacity={mood === 'happy' ? 0.45 : 0} />
        {talking || mood === 'wow'
          ? <ellipse cx={0} cy={28} rx={12} ry={Math.max(5, mouthOpen / 2 + (mood === 'wow' ? 6 : 0))} fill="#6b1f2a" />
          : mood === 'sad'
            ? <path d="M-14,34 Q0,22 14,34" stroke="#6b1f2a" strokeWidth={4} fill="none" strokeLinecap="round" />
            : <path d="M-16,24 Q0,40 16,24" stroke="#6b1f2a" strokeWidth={4.5} fill="none" strokeLinecap="round" />}
      </g>
    </g>
  );
};

/** Walk-in helper: returns x offset and a stepping bob while walking. */
export const walkIn = (frame: number, at: number, from: number, dur = 24) => {
  const k = interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const e = 1 - Math.pow(1 - k, 3);
  return { dx: from * (1 - e), step: k < 1 ? Math.abs(Math.sin(frame / 3)) * 10 : 0, visible: frame >= at };
};
