import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { C, ReelProps, T } from './theme';
import { Hook } from './scenes/Hook';
import { Problem } from './scenes/Problem';
import { Solution } from './scenes/Solution';
import { Brand } from './scenes/Brand';
import { Finish, Flash, Glitch } from './components/Fx';
import { Captions } from './components/Captions';
import { TypeScenes } from './formats/TypeReel';
import { PhoneScenes } from './formats/PhoneReel';
import { PaperScenes } from './formats/PaperReel';
import { HeroScenes } from './formats/HeroReel';

type Scene = React.FC<{ p: ReelProps }>;
const Scenes: React.FC<{ p: ReelProps; s: Scene[] }> = ({ p, s }) => (
  <>
    {[T.hook, T.problem, T.solution, T.brand].map((r, i) => {
      const S = s[i];
      return <Sequence key={i} from={r[0]} durationInFrames={r[1] - r[0]}><S p={p} /></Sequence>;
    })}
  </>
);

/** Whip zoom between scenes (phone format). */
const Whip: React.FC<{ children: React.ReactNode; at: number[] }> = ({ children, at }) => {
  const frame = useCurrentFrame();
  const d = Math.min(...at.map((a) => Math.abs(frame - a)));
  const k = interpolate(d, [0, 6], [1, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ transform: `scale(${1 + 0.18 * k})`, filter: `blur(${k * 14}px)` }}>{children}</AbsoluteFill>;
};

export const Reel: React.FC<ReelProps> = (p) => {
  const frame = useCurrentFrame();
  const cuts = [T.problem[0], T.solution[0], T.brand[0]];
  if (p.format === 'type') {
    return (
      <AbsoluteFill style={{ background: '#0A0A0A' }}>
        <Scenes p={p} s={[TypeScenes.Hook, TypeScenes.Problem, TypeScenes.Solution, TypeScenes.Outro]} />
        <Captions p={p} look={(f) => (f >= T.solution[0] && f < T.brand[0] ? 'stroke' : 'yellow')} />
        {cuts.map((c) => <Flash key={c} at={c} dur={4} color="#FFE14D" peak={0.9} />)}
        <Finish grain={0.07} vignette={0.25} />
      </AbsoluteFill>
    );
  }
  if (p.format === 'phone') {
    return (
      <AbsoluteFill style={{ background: '#07040F' }}>
        <Whip at={cuts}><Scenes p={p} s={[PhoneScenes.Hook, PhoneScenes.Problem, PhoneScenes.Solution, PhoneScenes.Outro]} /></Whip>
        <Captions p={p} look="glass" />
        <Flash at={T.solution[0]} dur={10} color="#ffffff" peak={0.7} />
        <Finish grain={0.08} vignette={0.45} />
      </AbsoluteFill>
    );
  }
  if (p.format === 'hero') {
    return (
      <AbsoluteFill style={{ background: '#000' }}>
        <AbsoluteFill style={{ filter: 'contrast(1.12) saturate(1.08)' }}>
          <Glitch at={[T.brand[0]]} len={6} amp={14}>
            <Scenes p={p} s={[HeroScenes.Hook, HeroScenes.Problem, HeroScenes.Solution, HeroScenes.Outro]} />
          </Glitch>
        </AbsoluteFill>
        <Captions p={p} look="stroke" />
        <Flash at={T.problem[0]} dur={6} color="#000000" peak={1} />
        <Finish grain={0.13} vignette={0.6} />
      </AbsoluteFill>
    );
  }
  if (p.format === 'paper') {
    return (
      <AbsoluteFill style={{ background: '#F4EFE4' }}>
        <Scenes p={p} s={[PaperScenes.Hook, PaperScenes.Problem, PaperScenes.Solution, PaperScenes.Outro]} />
        <Captions p={p} look="marker" />
        <Flash at={T.brand[0]} dur={8} color="#ffffff" peak={0.6} />
        <Finish grain={0.12} vignette={0.2} />
      </AbsoluteFill>
    );
  }
  // "story": cinematic 3D avatar
  const grade = frame < T.problem[0] ? 'contrast(1.12) saturate(1.1)' : frame < T.solution[0] ? 'contrast(1.1) saturate(0.85) hue-rotate(-4deg)' : frame < T.brand[0] ? 'contrast(1.04) saturate(1.2) brightness(1.02)' : 'contrast(1.1) saturate(1.1)';
  return (
    <AbsoluteFill style={{ background: C.dark }}>
      <AbsoluteFill style={{ filter: grade }}>
        <Glitch at={[T.problem[0], T.brand[0]]} len={8} amp={22}>
          <Scenes p={p} s={[Hook, Problem, Solution, Brand]} />
        </Glitch>
      </AbsoluteFill>
      <Captions p={p} look={(f) => (f >= T.solution[0] && f < T.brand[0] ? 'pill' : 'stroke')} />
      <Flash at={T.problem[0]} dur={8} color="#ffffff" peak={0.55} />
      <Flash at={T.brand[0]} dur={10} color="#bff7ea" peak={0.8} />
      <Finish grain={0.1} vignette={0.5} />
    </AbsoluteFill>
  );
};
