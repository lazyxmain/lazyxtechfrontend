import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { C, ReelProps, T } from './theme';
import { Hook } from './scenes/Hook';
import { Problem } from './scenes/Problem';
import { Solution } from './scenes/Solution';
import { Brand } from './scenes/Brand';
import { Finish, Flash, Glitch } from './components/Fx';
import { inter } from './fonts';

const Captions: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const c = p.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const light = frame >= T.solution[0] && frame < T.brand[0];
  const t = frame - c.from;
  const sc = interpolate(t, [0, 5], [0.85, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: 70, right: 150, bottom: 470, textAlign: 'center', fontFamily: inter, fontWeight: 900, fontSize: 58, lineHeight: 1.12, textTransform: 'uppercase', color: light ? '#0B1F1A' : '#fff', transform: `scale(${sc})`, WebkitTextStroke: light ? '0' : '2px rgba(0,0,0,0.7)', paintOrder: 'stroke fill' as any, textShadow: light ? 'none' : '0 6px 24px rgba(0,0,0,0.7)' }}>
      <span style={light ? { background: 'rgba(255,255,255,0.92)', padding: '6px 22px', borderRadius: 18, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' } : undefined}>{c.text}</span>
    </div>
  );
};

export const Reel: React.FC<ReelProps> = (p) => {
  const frame = useCurrentFrame();
  // scene-level grading
  const grade = frame < T.problem[0] ? 'contrast(1.12) saturate(1.1)' : frame < T.solution[0] ? 'contrast(1.1) saturate(0.85) hue-rotate(-4deg)' : frame < T.brand[0] ? 'contrast(1.04) saturate(1.2) brightness(1.02)' : 'contrast(1.1) saturate(1.1)';
  return (
    <AbsoluteFill style={{ background: C.dark }}>
      <AbsoluteFill style={{ filter: grade }}>
        <Glitch at={[T.problem[0], T.brand[0]]} len={8} amp={22}>
          <Sequence from={T.hook[0]} durationInFrames={T.hook[1] - T.hook[0]}><Hook p={p} /></Sequence>
          <Sequence from={T.problem[0]} durationInFrames={T.problem[1] - T.problem[0]}><Problem p={p} /></Sequence>
          <Sequence from={T.solution[0]} durationInFrames={T.solution[1] - T.solution[0]}><Solution p={p} /></Sequence>
          <Sequence from={T.brand[0]} durationInFrames={T.brand[1] - T.brand[0]}><Brand p={p} /></Sequence>
        </Glitch>
      </AbsoluteFill>
      <Captions p={p} />
      <Flash at={T.problem[0]} dur={8} color="#ffffff" peak={0.55} />
      <Flash at={T.brand[0]} dur={10} color="#bff7ea" peak={0.8} />
      <Finish grain={0.1} vignette={0.5} />
    </AbsoluteFill>
  );
};
