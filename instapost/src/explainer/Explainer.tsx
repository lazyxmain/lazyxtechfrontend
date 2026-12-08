/**
 * Format "explainer": a value-first business plan told by a talking 2D character in an illustrated set.
 * "Agar main <business> ki website banata, toh aise banata" -> Step 1..N, each with a live website mockup -> checklist -> CTA.
 * Length follows the voiceover (about 40-60 s).
 */
import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from 'remotion';
import { anton, grotesk, inter } from '../fonts';
import { CaptionChunk } from '../theme';
import { Person, PersonLook, PoseName, Mood } from './Person';
import { FLOOR, PALETTES, SetBg, SetKind } from './Sets';
import { Widget, WidgetData, WidgetKind } from './Widgets';
import { LogoMark } from '../components/Logo';
import { Finish } from '../components/Fx';

export type Beat = { kind: 'hook' | 'step' | 'outro'; from: number; to: number; step?: number; title: string; widget?: WidgetKind; data?: WidgetData };
export type ExplainerProps = {
  set: SetKind; cast: PersonLook[]; beats: Beat[]; captions: CaptionChunk[]; talk: [number, number][];
  hookLines: string[]; cta: { button: string; site: string }; durationInFrames: number;
};
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Explainer: React.FC<ExplainerProps> = (p) => {
  const frame = useCurrentFrame();
  const pal = PALETTES[p.set];
  const beat = p.beats.find((b) => frame >= b.from && frame < b.to) ?? p.beats[p.beats.length - 1];
  const t = frame - beat.from;
  const talking = p.talk.some(([a, b]) => frame >= a && frame < b);
  const cap = p.captions.find((c) => frame >= c.from && frame < c.to);
  const ctaAt = p.durationInFrames - 105;
  const inCta = frame >= ctaAt;
  const s = (at: number) => spring({ frame: Math.max(0, frame - at), fps: 30, config: { damping: 12, stiffness: 160 } }) * (frame >= at ? 1 : 0);

  // cast blocking
  let nPose: PoseName = 'idle', nMood: Mood = 'happy', nx = 540, cPose: PoseName = 'idle', cMood: Mood = 'neutral', cShow = 0;
  if (beat.kind === 'hook') { nPose = t < 40 ? 'wave' : 'present'; nx = 540; }
  if (beat.kind === 'step') { nPose = t < 50 ? 'point' : (beat.step ?? 0) % 2 ? 'present' : 'thumbs'; nx = 230; cShow = 1; cMood = t > 50 ? 'wow' : 'neutral'; cPose = t > 60 ? ((beat.step ?? 0) % 2 ? 'thumbs' : 'cheer') : 'think'; }
  if (beat.kind === 'outro') { nPose = inCta ? 'cheer' : 'present'; nx = 330; cShow = 1; cPose = 'cheer'; cMood = 'happy'; }
  const third = beat.kind === 'outro' || (beat.step ?? 0) >= 3 ? 1 : 0;
  const scale = 1.4;
  const camZoom = 1 + 0.025 * Math.sin(frame / 60);

  return (
    <AbsoluteFill style={{ background: pal.wall2, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${camZoom})` }}>
        <SetBg kind={p.set} frame={frame} />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {third > 0 && <Person frame={frame} look={p.cast[2] ?? p.cast[1]} x={985} y={FLOOR + 10} scale={1.15} pose={beat.kind === 'outro' ? 'cheer' : 'thumbs'} facing={-1} seed={3} enter={interpolate(frame, [p.beats.find((b) => b.kind === 'outro' || (b.step ?? 0) >= 3)?.from ?? 0, (p.beats.find((b) => b.kind === 'outro' || (b.step ?? 0) >= 3)?.from ?? 0) + 12], [0, 1], clamp)} />}
          {cShow > 0 && <Person frame={frame} look={p.cast[1]} x={830} y={FLOOR} scale={scale} pose={cPose} mood={cMood} facing={-1} seed={2} enter={interpolate(frame, [p.beats[1]?.from ?? 0, (p.beats[1]?.from ?? 0) + 12], [0, 1], clamp)} />}
          <Person frame={frame} look={p.cast[0]} x={interpolate(frame, [beat.from, beat.from + 14], [beat.kind === 'step' && beat.step === 1 ? 540 : nx, nx], clamp)} y={FLOOR} scale={scale} pose={nPose} mood={nMood} talking={talking} seed={1} />
        </svg>
      </AbsoluteFill>

      {/* HOOK title */}
      {beat.kind === 'hook' && (
        <div style={{ position: 'absolute', left: 70, right: 150, top: 260, textAlign: 'center' }}>
          {p.hookLines.map((l, i) => (
            <div key={i} style={{ fontFamily: anton, fontSize: i === p.hookLines.length - 1 ? 128 : 92, lineHeight: 1.05, color: i === p.hookLines.length - 1 ? pal.accent : pal.ink, textTransform: 'uppercase', transform: `scale(${s(beat.from + 4 + i * 8)})`, textShadow: '0 8px 0 rgba(0,0,0,0.25)' }}>{l}</div>
          ))}
          <div style={{ display: 'inline-block', marginTop: 26, padding: '12px 30px', borderRadius: 40, background: pal.pill, color: pal.pillInk, fontFamily: inter, fontWeight: 900, fontSize: 36, transform: `scale(${s(beat.from + 34)})` }}>Website plan · {p.beats.filter((b) => b.kind === 'step').length} steps</div>
        </div>
      )}

      {/* STEP header + widget */}
      {beat.kind === 'step' && (
        <>
          <div style={{ position: 'absolute', left: 70, right: 150, top: 225, display: 'flex', alignItems: 'center', gap: 18, justifyContent: 'center' }}>
            <div style={{ width: 92, height: 92, borderRadius: 46, background: pal.accent, color: pal.pillInk, fontFamily: anton, fontSize: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s(beat.from)})`, boxShadow: `0 0 40px ${pal.accent}88` }}>{beat.step}</div>
            <div style={{ padding: '14px 30px', borderRadius: 40, background: pal.card, color: pal.cardInk, fontFamily: inter, fontWeight: 900, fontSize: 46, transform: `translateX(${interpolate(frame, [beat.from + 2, beat.from + 14], [-60, 0], clamp)}px)`, opacity: interpolate(frame, [beat.from + 2, beat.from + 8], [0, 1], clamp), whiteSpace: 'nowrap', maxWidth: 680, overflow: 'hidden', textOverflow: 'ellipsis' }}>{beat.title}</div>
          </div>
          <div style={{ position: 'absolute', left: 120, top: 340, transform: `translateX(${interpolate(t, [0, 10], [500, 0], { ...clamp })}px) scale(0.94)`, transformOrigin: '0 0' }}>
            {beat.widget && <Widget kind={beat.widget} t={t} p={pal} d={beat.data ?? {}} />}
          </div>
        </>
      )}

      {/* OUTRO checklist then CTA */}
      {beat.kind === 'outro' && !inCta && (
        <div style={{ position: 'absolute', left: 140, top: 260, transform: 'scale(0.9)', transformOrigin: '0 0' }}>
          <Widget kind="checklist" t={t} p={pal} d={{ title: beat.title, items: p.beats.filter((b) => b.kind === 'step').map((b) => b.title) }} />
        </div>
      )}
      {inCta && (
        <div style={{ position: 'absolute', left: 70, right: 150, top: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ padding: 30, borderRadius: 40, background: 'rgba(3,17,13,0.92)', transform: `scale(${s(ctaAt)})` }}><LogoMark p={interpolate(frame, [ctaAt, ctaAt + 24], [0, 1], clamp)} size={260} /></div>
          <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 92, color: pal.ink, letterSpacing: '-0.04em', transform: `scale(${s(ctaAt + 10)})`, textShadow: '0 6px 0 rgba(0,0,0,0.25)' }}>Lazy<span style={{ color: pal.accent }}>XTech</span></div>
          <div style={{ padding: '22px 60px', borderRadius: 60, background: pal.accent, color: pal.pillInk, fontFamily: inter, fontWeight: 900, fontSize: 64, transform: `scale(${s(ctaAt + 22) * (1 + 0.04 * Math.sin(frame / 4))})` }}>{p.cta.button}</div>
          <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 48, color: pal.ink, opacity: s(ctaAt + 30) }}>{p.cta.site}</div>
        </div>
      )}

      {/* spoken captions (Hinglish) */}
      {cap && !inCta && (
        <div style={{ position: 'absolute', left: 70, right: 150, top: 965, textAlign: 'center' }}>
          <span style={{ fontFamily: inter, fontWeight: 900, fontSize: 50, lineHeight: 1.25, color: '#fff', background: 'rgba(0,0,0,0.62)', padding: '8px 20px', borderRadius: 16, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' } as React.CSSProperties}>{cap.text}</span>
        </div>
      )}
      <Finish grain={0.05} vignette={0.25} />
    </AbsoluteFill>
  );
};
