/**
 * Format "glowup": cinematic before -> after website transformation on a floating 3D phone.
 * Frame 1 = hook (problem stated as a cold open, bold text, punch zoom + bass hit),
 * three quick punch-ins on what is wrong, a spin + light-sweep reveal (the pattern break),
 * features of the redesign, a result line, then "Comment WEBSITE".
 * All sites are illustrative examples (labelled on screen).
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame } from 'remotion';
import { anton, grotesk, inter } from '../fonts';
import { CaptionChunk } from '../theme';
import { LogoMark } from '../components/Logo';
import { Finish, Flash, LightStreaks, Particles } from '../components/Fx';

export type GlowSite = { name: string; emoji: string; color: string; tagline: string; services: string[]; cta: string };
export type GlowBeat = { kind: 'hook' | 'problem' | 'reveal' | 'feature' | 'result' | 'outro'; from: number; to: number; issues?: string[]; labels?: string[]; title?: string };
export type GlowProps = { beats: GlowBeat[]; captions: CaptionChunk[]; site: GlowSite; hookText: string[]; ctaWord: string; handle: string; durationInFrames: number };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const RED = '#FF3B4E';
const sp = (f: number, at: number, d = 12, s = 170) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: d, stiffness: s } }));
const PW = 500, PH = 1000, PX = 290, PY = 330;

/** The "before" site: cramped, dated, no clear action. */
const OldSite: React.FC<{ s: GlowSite; f: number }> = ({ s, f }) => (
  <div style={{ width: '100%', height: '100%', background: '#EFEFE6', fontFamily: 'Times New Roman, serif', color: '#333', overflow: 'hidden', position: 'relative' }}>
    <div style={{ background: '#2B3A67', color: '#FFE066', fontSize: 22, padding: '8px 0', whiteSpace: 'nowrap' }}>
      <span style={{ display: 'inline-block', transform: `translateX(${480 - ((f * 4) % 1100)}px)` }}>*** WELCOME TO {s.name.toUpperCase()} OFFICIAL WEBSITE *** CALL FOR DETAILS ***</span>
    </div>
    <div style={{ padding: '14px 16px' }}>
      <div style={{ fontSize: 30, color: '#1a237e', textDecoration: 'underline' }}>{s.name}</div>
      <div style={{ fontSize: 13, marginTop: 6, lineHeight: 1.3 }}>Home | About Us | Services | Gallery | Contact Us | Downloads | Notice Board | Feedback</div>
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 110, background: `repeating-linear-gradient(45deg, #c9c9bd 0 6px, #d8d8cc 6px 12px)`, filter: 'blur(1.5px)', border: '1px solid #999' }} />)}
      </div>
      <div style={{ fontSize: 13, marginTop: 12, lineHeight: 1.35, textAlign: 'justify' }}>
        {'We are providing best services since many years with full satisfaction of our valued customers. For any query kindly contact on the number given in the contact page. Timings may vary. '.repeat(4)}
      </div>
      <div style={{ fontSize: 12, marginTop: 10, color: '#0000EE', textDecoration: 'underline' }}>Click here to download brochure (PDF, 14 MB)</div>
      <div style={{ fontSize: 13, marginTop: 10, lineHeight: 1.35 }}>{s.services.join(' * ')} * and many more...</div>
    </div>
    {/* loading spinner over everything */}
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, border: '8px solid #bbb', borderTopColor: '#555', transform: `rotate(${f * 14}deg)` }} />
    </div>
  </div>
);

/** The "after" site: bold hero, one clear action, WhatsApp, cards. t = frames since reveal. */
const NewSite: React.FC<{ s: GlowSite; t: number; pulse: number }> = ({ s, t, pulse }) => {
  const c = s.color;
  const r = (at: number) => ({ opacity: interpolate(t, [at, at + 8], [0, 1], clamp), transform: `translateY(${interpolate(t, [at, at + 12], [30, 0], { ...clamp, easing: ease })}px)` });
  return (
    <div style={{ width: '100%', height: '100%', background: '#0B0F14', color: '#fff', fontFamily: inter, overflow: 'hidden', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 26px' }}>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 24 }}>{s.emoji} {s.name}</div>
        <div style={{ width: 34, height: 4, borderRadius: 2, background: '#fff', boxShadow: '0 10px 0 #fff' }} />
      </div>
      <div style={{ margin: '6px 18px', borderRadius: 30, padding: '34px 26px', background: `radial-gradient(circle at 80% 10%, ${c}AA, ${c}22 55%, #10161D)`, ...r(2) }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: c, letterSpacing: '0.1em' }}>★★★★★ 4.9 ON GOOGLE</div>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 46, lineHeight: 1.04, marginTop: 12, letterSpacing: '-0.02em' }}>{s.tagline}</div>
        <div style={{ marginTop: 22, display: 'inline-block', padding: '16px 28px', borderRadius: 40, background: c, color: '#06110F', fontWeight: 900, fontSize: 22, transform: `scale(${1 + pulse * 0.08})`, boxShadow: `0 0 ${20 + pulse * 40}px ${c}` }}>{s.cta} →</div>
      </div>
      <div style={{ display: 'flex', gap: 12, padding: '14px 18px', ...r(8) }}>
        {s.services.map((x, i) => (
          <div key={x} style={{ flex: 1, borderRadius: 20, background: '#141B23', border: `1px solid ${c}44`, padding: '18px 12px', ...r(10 + i * 4) }}>
            <div style={{ fontSize: 30 }}>{['✨', '⚡', '💬'][i]}</div>
            <div style={{ fontWeight: 800, fontSize: 16, marginTop: 8, lineHeight: 1.15 }}>{x}</div>
          </div>
        ))}
      </div>
      <div style={{ margin: '6px 18px', borderRadius: 20, background: '#141B23', padding: '16px 18px', ...r(18) }}>
        <div style={{ fontSize: 15, color: '#9AA7B4' }}>“Booked in 20 seconds. Super easy.”</div>
        <div style={{ fontSize: 13, color: c, marginTop: 6, fontWeight: 700 }}>Sample review</div>
      </div>
      <div style={{ position: 'absolute', right: 22, bottom: 26, width: 74, height: 74, borderRadius: 37, background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, boxShadow: '0 10px 30px #25D36688', transform: `scale(${sp(t, 16)})` }}>💬</div>
    </div>
  );
};

/** Phone body with screen content, rim light and floor reflection. */
const Phone: React.FC<{ children: React.ReactNode; color: string; transform: string; glow: number }> = ({ children, color, transform, glow }) => (
  <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform, transformStyle: 'preserve-3d' }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 64, background: 'linear-gradient(145deg,#3a3f47,#0c0e11 45%,#2a2e34)', boxShadow: `0 60px 120px rgba(0,0,0,0.7), 0 0 ${40 + glow * 80}px ${color}${glow > 0.5 ? '88' : '33'}, inset 0 0 0 2px #555` }} />
    <div style={{ position: 'absolute', left: 16, top: 16, right: 16, bottom: 16, borderRadius: 50, overflow: 'hidden', background: '#000' }}>
      {children}
      <div style={{ position: 'absolute', top: 12, left: '50%', width: 120, height: 32, marginLeft: -60, borderRadius: 16, background: '#000' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.06) 100%)', pointerEvents: 'none' }} />
    </div>
  </div>
);

const Captions: React.FC<{ f: number; caps: CaptionChunk[]; a: string }> = ({ f, caps, a }) => {
  const c = caps.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const words = c.text.split(' ');
  const hi = words.reduce((b, w, i) => (w.replace(/[^a-z]/gi, '').length > words[b].replace(/[^a-z]/gi, '').length ? i : b), 0);
  const k = sp(f, c.from, 10, 280);
  return (
    <div style={{ position: 'absolute', left: 70, right: 150, top: 1350, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 16px', transform: `scale(${0.75 + 0.25 * k})`, opacity: k }}>
      {words.map((w, i) => <span key={i} style={{ fontFamily: inter, fontWeight: 900, fontSize: 62, textTransform: 'uppercase', color: i === hi ? a : '#fff', WebkitTextStroke: '2px #000', textShadow: `0 5px 0 #000, 0 0 26px ${i === hi ? a : '#000'}` }}>{w}</span>)}
    </div>
  );
};

export const GlowUp: React.FC<GlowProps> = (p) => {
  const f = useCurrentFrame();
  const c = p.site.color;
  const beat = p.beats.find((b) => f >= b.from && f < b.to) ?? p.beats[p.beats.length - 1];
  const t = f - beat.from, len = beat.to - beat.from;
  const reveal = p.beats.find((b) => b.kind === 'reveal')!;
  const R = reveal.from;
  const after = f >= R + 7; // content swaps when the spinning phone is edge-on
  const ctaAt = p.durationInFrames - 105;
  const inCta = f >= ctaAt;
  const accent = after ? c : RED;

  // camera: punch zoom on frame 1, three punch-ins during the problem, spin on reveal, slow orbit after
  let scale = 1, ox = 540, oy = 830, ry = Math.sin(f / 40) * 8, rx = 4, tx = 0, ty = 0;
  if (beat.kind === 'hook') { scale = interpolate(t, [0, 8], [1.3, 1.0], { ...clamp, easing: ease }); oy = 1900; ty = 170; }
  if (beat.kind === 'problem') {
    const seg = Math.max(1, Math.floor(len / 3)), k = Math.min(2, Math.floor(t / seg)), tt = t - k * seg;
    scale = interpolate(tt, [0, 6], [1.15, 1.55], { ...clamp, easing: ease });
    oy = [PY + 120, PY + 500, PY + 880][k]; ox = 540; ry = 0;
  }
  const spin = interpolate(f, [R, R + 14], [0, 360], { ...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1) });
  if (beat.kind === 'reveal') { scale = interpolate(t, [0, 14, 30], [1.0, 0.92, 1.02], clamp); ry = spin; }
  if (beat.kind === 'feature') { scale = 0.98 + t * 0.0008; ry = -16 + Math.sin(f / 30) * 5; rx = 6; tx = interpolate(t, [0, 12], [0, 150], { ...clamp, easing: ease }); }
  if (beat.kind === 'result') { tx = interpolate(t, [0, 12], [150, 0], { ...clamp, easing: ease }); scale = interpolate(t, [0, 20], [1.08, 0.9], { ...clamp, easing: ease }); ry = interpolate(t, [0, 40], [-14, 18], clamp); }
  if (beat.kind === 'outro') { scale = interpolate(t, [0, 14], [0.9, 0.62], { ...clamp, easing: ease }); ry = 20 + Math.sin(f / 25) * 4; oy = 1500; }
  const shake = (beat.kind === 'hook' && t < 10) || (f >= R && f < R + 8) ? (random('sh' + f) - 0.5) * 18 : 0;
  const pulse = (Math.sin(f / 5) + 1) / 2;

  return (
    <AbsoluteFill style={{ background: '#050608', overflow: 'hidden' }}>
      {/* studio: coloured spotlight, haze, bokeh, floor */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 45% at 50% 42%, ${accent}${after ? '40' : '30'}, transparent 70%)` }} />
      <div style={{ position: 'absolute', left: 190, width: 700, top: -200, height: 1700, background: `linear-gradient(180deg, ${after ? c : '#ffffff'}26, transparent 80%)`, clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)' }} />
      <Particles count={26} color={after ? c : '#ffffff'} speed={0.25} size={1.6} seed="glow" opacity={0.35} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1330, bottom: 0, background: 'linear-gradient(180deg, #0d1014, #050608)' }} />

      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px) scale(${scale})`, transformOrigin: `${ox}px ${oy}px` }}>
        <AbsoluteFill style={{ perspective: 1800 }}>
          <Phone color={accent} glow={after ? 0.6 + pulse * 0.3 : 0.2} transform={`translate(${tx}px, ${ty}px) rotateY(${ry}deg) rotateX(${rx}deg)`}>
            {after ? <NewSite s={p.site} t={f - R - 7} pulse={beat.kind === 'feature' ? pulse : 0} /> : <OldSite s={p.site} f={f} />}
            {/* light sweep across the new screen */}
            {f >= R + 7 && f < R + 30 && <div style={{ position: 'absolute', left: 0, right: 0, height: 160, top: interpolate(f, [R + 7, R + 30], [-160, PH], clamp), background: `linear-gradient(180deg, transparent, ${c}AA, #fff, ${c}AA, transparent)`, mixBlendMode: 'screen' }} />}
          </Phone>
        </AbsoluteFill>

        {/* BEFORE / AFTER tag */}
        {!inCta && beat.kind !== 'outro' && beat.kind !== 'hook' && (
          <div style={{ position: 'absolute', left: PX - 30 + tx, top: PY - 30, padding: '10px 22px', borderRadius: 30, background: after ? c : RED, color: after ? '#06110F' : '#fff', fontFamily: inter, fontWeight: 900, fontSize: 30, letterSpacing: '0.08em', transform: `rotate(-6deg) scale(${after ? sp(f, R + 8) : 1})`, boxShadow: `0 0 30px ${after ? c : RED}88` }}>{after ? 'AFTER' : 'BEFORE'}</div>
        )}

        {/* problem markers */}
        {beat.kind === 'problem' && (beat.issues ?? []).map((x, i) => {
          const seg = Math.max(1, Math.floor(len / 3)); const at = i * seg + 3;
          if (t < at) return null;
          const y = [PY + 120, PY + 500, PY + 880][i];
          const k = sp(t, at, 10, 220);
          return (
            <React.Fragment key={x}>
              <div style={{ position: 'absolute', left: 540 - 190, top: y - 70, width: 380, height: 140, borderRadius: '50%', border: `8px solid ${RED}`, transform: `scale(${k}) rotate(-4deg)`, boxShadow: `0 0 30px ${RED}` }} />
              <div style={{ position: 'absolute', left: 540 - 200, top: y - 140, width: 400, textAlign: 'center', transform: `scale(${k})` }}>
                <span style={{ padding: '8px 18px', borderRadius: 12, background: RED, color: '#fff', fontFamily: inter, fontWeight: 900, fontSize: 30 }}>✕ {x}</span>
              </div>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>

      {/* hook: frame-1 bold text */}
      {beat.kind === 'hook' && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, padding: '40px 60px 50px', textAlign: 'center', background: 'linear-gradient(180deg, rgba(0,0,0,0.85), rgba(0,0,0,0.6) 70%, transparent)' }}>
          {p.hookText.map((l, i) => {
            const k = i === 0 ? 1 : sp(f, i * 5, 11, 260);
            return <div key={i} style={{ fontFamily: anton, fontSize: i === p.hookText.length - 1 ? 104 : 84, lineHeight: 1.02, color: i === p.hookText.length - 1 ? RED : '#fff', transform: `scale(${i === 0 ? interpolate(f, [0, 6], [1.25, 1], clamp) : 0.6 + 0.4 * k})`, opacity: i === 0 ? 1 : k, WebkitTextStroke: '3px #000', textShadow: '0 8px 0 #000, 0 0 40px rgba(0,0,0,0.8)' }}>{l}</div>;
          })}
        </div>
      )}

      {/* feature labels */}
      {beat.kind === 'feature' && (beat.labels ?? []).map((x, i) => {
        const at = beat.from + 6 + i * Math.max(8, Math.floor(len / 4)); const k = sp(f, at, 11, 200);
        return <div key={x} style={{ position: 'absolute', top: 470 + i * 230, left: 36, maxWidth: 380, padding: '14px 22px', borderRadius: 18, background: 'rgba(8,12,16,0.88)', border: `3px solid ${c}`, color: '#fff', fontFamily: inter, fontWeight: 900, fontSize: 34, transform: `translateX(${(1 - k) * -220}px)`, opacity: k, boxShadow: `0 0 30px ${c}66` }}><span style={{ color: c }}>✓</span> {x}</div>;
      })}

      {/* result headline */}
      {beat.kind === 'result' && (
        <div style={{ position: 'absolute', left: 70, right: 150, top: 200, display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          {['Mobile-first', 'Fast', 'Google-ready'].map((x, i) => { const k = sp(f, beat.from + 4 + i * 6, 11, 220); return <div key={x} style={{ padding: '12px 22px', borderRadius: 30, background: c, color: '#06110F', fontFamily: inter, fontWeight: 900, fontSize: 32, transform: `scale(${k})` }}>✓ {x}</div>; })}
        </div>
      )}

      {/* outro / CTA */}
      {beat.kind === 'outro' && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 46, color: '#fff', letterSpacing: '0.1em', opacity: sp(f, beat.from) }}>{inCta ? 'COMMENT KARO' : 'AAPKI WEBSITE KO BHI'}</div>
          <div style={{ fontFamily: anton, fontSize: inCta ? 190 : 150, lineHeight: 1, color: c, transform: `scale(${sp(f, inCta ? ctaAt : beat.from + 6, 10, 160)})`, textShadow: `0 0 40px ${c}, 0 10px 0 #000`, WebkitTextStroke: '3px #000' }}>{inCta ? p.ctaWord : 'GLOW UP?'}</div>
          {inCta && (
            <>
              <div style={{ transform: `scale(${sp(f, ctaAt + 10)})` }}><LogoMark p={interpolate(f, [ctaAt + 10, ctaAt + 36], [0, 1], clamp)} size={130} /></div>
              <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 40, color: '#fff' }}>{p.handle}</div>
              <div style={{ width: 720, height: 96, borderRadius: 48, background: '#10171B', border: `3px solid ${c}`, display: 'flex', alignItems: 'center', padding: '0 14px 0 32px', opacity: sp(f, ctaAt + 18) }}>
                <div style={{ flex: 1, fontFamily: inter, fontWeight: 900, fontSize: 40, color: '#fff' }}>{p.ctaWord.slice(0, Math.max(0, Math.floor((f - ctaAt - 24) / 3)))}<span style={{ color: c, opacity: Math.floor(f / 8) % 2 }}>|</span></div>
                <div style={{ width: 70, height: 70, borderRadius: 35, background: c, color: '#06110F', fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>➤</div>
              </div>
            </>
          )}
        </div>
      )}

      <div style={{ position: 'absolute', left: 0, right: 0, top: PY + PH + 18, textAlign: 'center', fontFamily: inter, fontSize: 20, color: '#6b7785', opacity: beat.kind === 'outro' || beat.kind === 'hook' ? 0 : 0.9 }}>Example redesign by LazyXTech</div>

      {/* trailer beat: cut to black + title card right before the reveal (music drops out here too) */}
      {f >= R - 14 && f < R && <AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: anton, fontSize: 96, color: '#fff', letterSpacing: interpolate(f, [R - 14, R], [6, 22], clamp), opacity: interpolate(f, [R - 14, R - 10, R - 3, R], [0, 1, 1, 0], clamp), transform: `scale(${interpolate(f, [R - 14, R], [1.12, 1], clamp)})`, textShadow: `0 0 40px ${c}88` }}>1 HAFTE BAAD...</div>
      </AbsoluteFill>}
      <LightStreaks color={c} from={R + 4} dur={20} count={3} />
      <Flash at={R + 6} dur={10} color="#fff" peak={0.85} />
      <Flash at={0} dur={6} color={RED} peak={0.35} />
      {!inCta && beat.kind !== 'hook' && <Captions f={f} caps={p.captions} a={accent} />}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 36, background: '#000' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 36, background: '#000' }} />
      <Finish grain={0.06} vignette={0.6} />
    </AbsoluteFill>
  );
};
