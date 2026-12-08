/**
 * Format "paper": editorial notebook look. Cream paper, serif headlines, highlighter swipes,
 * hand-drawn circles and arrows, taped printouts, a BEFORE page that wipes into an AFTER page.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from 'remotion';
import { ReelProps } from '../theme';
import { grotesk, inter, serif } from '../fonts';
import { LogoMark } from '../components/Logo';
import { SiteMock } from '../components/SiteMock';
import { gEase } from '../components/Kinetic';
import { Shake } from '../components/Shake';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const CREAM = '#F4EFE4', MINT = '#E3F6EE', INK = '#141414', RED = '#E63B2E', GREEN = '#0E9F7A', HI = '#FFE45C';

/** An SVG path drawn on over time (pathLength normalised to 1). */
const Draw: React.FC<{ d: string; p: number; color: string; w?: number; box: [number, number, number, number]; style?: React.CSSProperties }> = ({ d, p, color, w = 8, box, style }) => (
  <svg viewBox={`0 0 ${box[2]} ${box[3]}`} width={box[2]} height={box[3]} style={{ position: 'absolute', left: box[0], top: box[1], overflow: 'visible', ...style }}>
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />
  </svg>
);

const Paper: React.FC<{ color: string; children?: React.ReactNode }> = ({ color, children }) => (
  <AbsoluteFill style={{ background: color }}>
    <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 78px, rgba(20,20,20,0.07) 78px 80px)', backgroundPosition: '0 40px' }} />
    <div style={{ position: 'absolute', left: 110, top: 0, bottom: 0, width: 3, background: 'rgba(230,59,46,0.25)' }} />
    {children}
  </AbsoluteFill>
);

const Header: React.FC<{ label: string; color?: string }> = ({ label, color = INK }) => (
  <div style={{ position: 'absolute', left: 140, right: 150, top: 230, display: 'flex', justifyContent: 'space-between', borderBottom: `3px solid ${color}`, paddingBottom: 12, fontFamily: grotesk, fontWeight: 700, fontSize: 30, letterSpacing: '0.18em', color }}>
    <span>LAZYXTECH NOTES</span><span>{label}</span>
  </div>
);

const Tape: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 56, background: 'rgba(255,240,190,0.75)', transform: `rotate(${r}deg)`, boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }} />
);

const Hook: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const words = p.hook.lines.flatMap((l, li) => l.split(' ').map((w) => ({ w, li })));
  const at = words.map((_, i) => p.hookAt?.[i] ?? 6 + i * 12);
  const lastAt = at[at.length - 1];
  const hiStart = at[words.findIndex((x) => x.li === p.hook.emphasis)] ?? 20;
  return (
    <Paper color={CREAM}>
      <Header label={`No. ${String(p.seed).padStart(2, '0')}`} />
      <div style={{ position: 'absolute', left: 140, right: 150, top: 360, fontFamily: serif, fontSize: 150, lineHeight: 1.0, color: INK, letterSpacing: '-0.02em' }}>
        {p.hook.lines.map((line, li) => {
          const hi = li === p.hook.emphasis;
          const hp = interpolate(frame, [hiStart + 2, hiStart + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <div key={li}><div style={{ position: 'relative', display: 'inline-block' }}>
              {hi && <div style={{ position: 'absolute', left: -14, top: '22%', height: '66%', width: `calc(${hp * 100}% + 28px)`, maxWidth: 820, background: HI, transform: 'rotate(-1.2deg)', zIndex: 0 }} />}
              <span style={{ position: 'relative', fontStyle: hi ? 'italic' : 'normal' }}>
                {line.split(' ').map((w, wi) => {
                  const idx = words.findIndex((x, k) => x.li === li && words.slice(0, k).filter((y) => y.li === li).length === wi);
                  const o = interpolate(frame, [at[idx], at[idx] + 4], [0, 1], clamp);
                  const y = interpolate(frame, [at[idx], at[idx] + 8], [30, 0], { ...clamp, easing: gEase('power3.out') });
                  return <span key={wi} style={{ display: 'inline-block', opacity: o, transform: `translateY(${y}px)`, marginRight: '0.22em', textTransform: 'none' }}>{w.charAt(0) + w.slice(1).toLowerCase()}</span>;
                })}
              </span>
            </div></div>
          );
        })}
      </div>
      <Draw d="M60,90 C20,20 330,-10 420,60 C500,120 380,190 200,180 C60,172 10,130 70,70" style={{ transform: `scaleX(${Math.min(760, p.hook.lines[p.hook.lines.length - 1].length * 62 + 120) / 480})`, transformOrigin: "0 0" }} p={interpolate(frame, [lastAt + 4, lastAt + 20], [0, 1], clamp)} color={RED} w={9} box={[100, 360 + (p.hook.lines.length - 1) * 150 - 40, 480, 220]} />
      <div style={{ position: 'absolute', left: 140, top: 1160, width: 760, transform: 'rotate(-2deg)', opacity: interpolate(frame, [30, 44], [0, 1], clamp) }}>
        <div style={{ background: '#fff', padding: 18, boxShadow: '0 20px 50px rgba(0,0,0,0.15)' }}>
          <div style={{ transform: 'scale(0.86)', transformOrigin: '0 0', height: 400, overflow: 'hidden' }}><SiteMock state="slow" t={frame} width={860} /></div>
        </div>
        <Tape x={-40} y={-24} r={-14} /><Tape x={620} y={-20} r={10} />
      </div>
    </Paper>
  );
};

const Problem: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const painAt = p.painAt ?? [28, 72, 116];
  const notes = [[150, 340, -3], [300, 610, 3], [150, 880, -2]];
  return (
    <Paper color={CREAM}>
      <Header label="BEFORE" color={RED} />
      <Shake hits={painAt} amp={10}>
        <div style={{ position: 'absolute', left: 170, top: 1040, width: 760, transform: 'rotate(3deg)' }}>
          <div style={{ background: '#fff', padding: 18, boxShadow: '0 20px 50px rgba(0,0,0,0.15)' }}>
            <div style={{ transform: 'scale(0.86)', transformOrigin: '0 0', height: 400, overflow: 'hidden' }}><SiteMock state={frame < painAt[1] ? 'slow' : 'error'} t={frame < painAt[1] ? frame : frame - painAt[1]} width={860} /></div>
          </div>
          <Tape x={-30} y={-22} r={-10} /><Tape x={600} y={-26} r={12} />
          <Draw d="M40,40 L700,380 M700,40 L40,380" p={interpolate(frame, [painAt[2] + 18, painAt[2] + 34], [0, 1], clamp)} color={RED} w={14} box={[0, 0, 760, 420]} />
        </div>
        {p.pains.map((pain, i) => {
          const a = painAt[i] ?? 30 + i * 44;
          if (frame < a) return null;
          const [x, y, r] = notes[i] ?? [150, 340 + i * 260, 0];
          const s = spring({ frame: frame - a, fps: 30, config: { damping: 12, stiffness: 180 } });
          const arrow = interpolate(frame, [a + 6, a + 18], [0, 1], clamp);
          return (
            <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${r}deg)`, background: i === 1 ? '#FFD3CC' : '#FFF1A8', padding: '26px 34px', boxShadow: '0 14px 30px rgba(0,0,0,0.14)', fontFamily: serif, fontSize: 68, color: INK, whiteSpace: 'nowrap' }}>
                <span style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 34, color: RED, marginRight: 18 }}>{i + 1}.</span>{pain.label}
              </div>
              <Draw d={i === 1 ? 'M120,0 C80,140 40,230 -40,330' : 'M40,0 C90,140 260,300 330,430'} p={arrow} color={INK} w={6} box={[x + (i === 1 ? 200 : 140), y + 130, 400, 450]} />
            </React.Fragment>
          );
        })}
      </Shake>
    </Paper>
  );
};

const Solution: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: gEase('power3.inOut') });
  const words = p.solution.headline.split(' ');
  const under = interpolate(frame, [30, 44], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Paper color={CREAM} />
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${wipe * 220}% 0, ${wipe * 220 - 120}% 100%, 0 100%)` }}>
        <Paper color={MINT}>
          <Header label="AFTER" color={GREEN} />
          <div style={{ position: 'absolute', left: 140, right: 150, top: 330, fontFamily: serif, fontSize: 112, lineHeight: 1.02, color: INK }}>
            {words.map((w, i) => {
              const o = interpolate(frame, [12 + i * 3, 18 + i * 3], [0, 1], clamp);
              return <span key={i} style={{ opacity: o, fontStyle: i === words.length - 1 ? 'italic' : 'normal', color: i === words.length - 1 ? GREEN : INK }}>{w} </span>;
            })}
          </div>
          <Draw d="M0,20 C200,0 500,30 760,8" p={under} color={GREEN} w={10} box={[140, 340 + Math.ceil(p.solution.headline.length / 13) * 115, 780, 40]} />
          <div style={{ position: 'absolute', left: 150, top: 900, width: 760, transform: 'rotate(-2deg)' }}>
            <div style={{ background: '#fff', padding: 18, boxShadow: '0 20px 50px rgba(0,0,0,0.15)' }}>
              <div style={{ transform: 'scale(0.86)', transformOrigin: '0 0', height: 400, overflow: 'hidden' }}><SiteMock state="great" t={frame - 14} width={860} /></div>
            </div>
            <Tape x={-30} y={-22} r={-12} /><Tape x={610} y={-24} r={9} />
          </div>
          <div style={{ position: 'absolute', left: 150, top: 1370, display: 'flex', gap: 40 }}>
            {p.solution.chips.map((c, i) => {
              const a = 76 + i * 14;
              const tick = interpolate(frame, [a, a + 10], [0, 1], clamp);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: inter, fontWeight: 900, fontSize: 44, color: INK, opacity: interpolate(frame, [a - 4, a], [0, 1], clamp) }}>
                  <svg viewBox="0 0 40 40" width="54" height="54"><rect x="3" y="3" width="34" height="34" rx="6" fill="none" stroke={INK} strokeWidth="3" /><path d="M9,21 L17,29 L33,9" pathLength={1} fill="none" stroke={GREEN} strokeWidth="6" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - tick} /></svg>
                  {c}
                </div>
              );
            })}
          </div>
        </Paper>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const logo = interpolate(frame, [4, 36], [0, 1], clamp);
  const word = interpolate(frame, [30, 46], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cta = spring({ frame: Math.max(0, frame - 54), fps: 30, config: { damping: 12, stiffness: 150 } });
  const stamp = spring({ frame: Math.max(0, frame - 70), fps: 30, config: { damping: 8, stiffness: 220 } });
  return (
    <Paper color={CREAM}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 340, display: 'flex', justifyContent: 'center' }}><LogoMark p={logo} size={380} dark /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontFamily: serif, fontSize: 150, color: INK, opacity: word, transform: `translateY(${(1 - word) * 40}px)` }}>Lazy<span style={{ fontStyle: 'italic', color: GREEN }}>XTech</span></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 990, textAlign: 'center', fontFamily: grotesk, fontWeight: 700, fontSize: 34, letterSpacing: '0.22em', color: '#555', opacity: word }}>WEBSITES · APPS · SOFTWARE</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, transform: `scale(${cta})` }}>
        <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 66, color: INK }}>{p.cta.top}</div>
        <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 70, padding: '24px 64px', borderRadius: 14, background: INK, color: CREAM, boxShadow: `8px 8px 0 ${GREEN}` }}>{p.cta.button}</div>
      </div>
      <div style={{ position: 'absolute', right: 170, top: 1380, width: 230, height: 230, borderRadius: 115, border: `6px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: grotesk, fontWeight: 700, fontSize: 40, color: RED, transform: `scale(${stamp}) rotate(-14deg)`, opacity: stamp }}>{p.cta.site}</div>
    </Paper>
  );
};

export const PaperScenes = { Hook, Problem, Solution, Outro };
