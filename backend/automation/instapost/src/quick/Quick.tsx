/**
 * Format "quick": short reels that work with the sound off (no voice), and the ad reels.
 * Big type cut on the beat, chat skits, checklists, a countdown and real project screenshots.
 * Everything important stays inside Instagram's safe area (y 230-1480, right edge clear at the bottom).
 */
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { anton, inter } from '../fonts';

export type QuickMsg = { me?: boolean; t: string; at: number };
export type QuickScene = {
  kind: 'text' | 'chat' | 'list' | 'count' | 'shot' | 'cta'; from: number; to: number; theme?: 'night' | 'paper' | 'teal';
  lines?: string[]; sub?: string; pov?: string; name?: string; msgs?: QuickMsg[];
  title?: string; items?: string[]; at?: number[]; bad?: boolean; img?: string; label?: string; word?: string; button?: string;
};
export type QuickProps = { scenes: QuickScene[]; handle: string; durationInFrames: number };

const TEAL = '#04CFA5', INK = '#0B0F0E';
const TH = {
  night: { bg: '#0B0F0E', fg: '#FFFFFF', dim: '#8FA39D', hl: TEAL, card: '#16201D', line: '#26332F' },
  paper: { bg: '#F1EFE8', fg: INK, dim: '#6B6F6C', hl: '#04A686', card: '#FFFFFF', line: '#DAD7CC' },
  teal: { bg: TEAL, fg: INK, dim: '#0B4A3D', hl: '#FFFFFF', card: '#FFFFFF', line: '#03B08C' },
};
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], { ...clamp, easing: out });
const hit = (t: number, at: number) => (t < at ? 0 : spring({ frame: t - at, fps: 30, config: { damping: 16, stiffness: 240, mass: 0.6 } }));

/** Size at which the longest line still fits `width` in Anton (about 0.47 em per letter). */
const fit = (lines: string[], width: number, max: number) => Math.min(max, Math.floor(width / (Math.max(...lines.map((l) => l.replace(/\*/g, '').length)) * 0.47)));

/** "*one or more words*" are highlighted. Words land one after another; the first is there on frame 0, so the reel never opens empty. */
const Slam: React.FC<{ t: number; lines: string[]; th: (typeof TH)['night']; max?: number; width?: number; every?: number }> = ({ t, lines, th, max = 230, width = 900, every = 3 }) => {
  const size = fit(lines, width, max);
  let n = 0, hl = false;
  return (
    <div style={{ fontFamily: anton, fontSize: size, lineHeight: 1.14, color: th.fg, textTransform: 'uppercase' }}>
      {lines.map((l, i) => (
        <div key={i} style={{ display: 'flex', gap: size * 0.22, whiteSpace: 'nowrap' }}>
          {l.split(' ').map((w, j) => {
            const k = n === 0 ? 1 : hit(t, n * every); n++;
            if (w.startsWith('*')) hl = true;
            const on = hl;
            if (w.endsWith('*')) hl = false;
            return <span key={j} style={{ color: on ? th.hl : undefined, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 60}px) scale(${1.25 - 0.25 * k})`, transformOrigin: '0 100%' }}>{w.replace(/\*/g, '')}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

const Text: React.FC<{ t: number; s: QuickScene; th: (typeof TH)['night'] }> = ({ t, s, th }) => (
  <div style={{ position: 'absolute', left: 90, right: 90, top: 0, height: 1720, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <Slam t={t} lines={s.lines || []} th={th} />
    {s.sub && <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 54, lineHeight: 1.3, color: th.dim, marginTop: 40, maxWidth: 840, opacity: io(t, 10, 18), transform: `translateY(${io(t, 10, 20, 30, 0)}px)` }}>{s.sub}</div>}
  </div>
);

const Chat: React.FC<{ t: number; s: QuickScene; th: (typeof TH)['night'] }> = ({ t, s, th }) => {
  const msgs = s.msgs || [];
  const next = msgs.find((m) => t < m.at);
  const typing = next && t > next.at - 14;
  const bubble = (me: boolean, el: React.ReactNode, k: number, key: React.Key) => (
    <div key={key} style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 40}px) scale(${0.9 + 0.1 * k})`, transformOrigin: me ? '100% 100%' : '0 100%' }}>
      <div style={{ maxWidth: 680, padding: '26px 36px', borderRadius: 40, borderBottomRightRadius: me ? 10 : 40, borderBottomLeftRadius: me ? 40 : 10, background: me ? TEAL : th.card, color: me ? INK : th.fg, fontFamily: inter, fontWeight: 500, fontSize: 50, lineHeight: 1.3 }}>{el}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 250 }}><Slam t={t} lines={s.lines || []} th={th} max={128} every={2} /></div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 250 + (s.lines || []).length * fit(s.lines || [''], 900, 128) * 1.14 + 50, bottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26, paddingBottom: 28, borderBottom: `3px solid ${th.line}`, marginBottom: 36 }}>
          <div style={{ width: 88, height: 88, borderRadius: 44, background: th.fg, color: th.bg, fontFamily: anton, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{(s.name || 'C')[0]}</div>
          <div style={{ fontFamily: inter }}>
            <div style={{ fontWeight: 700, fontSize: 46, color: th.fg }}>{s.name}</div>
            <div style={{ fontWeight: 500, fontSize: 34, color: typing && !next!.me ? TEAL : th.dim }}>{typing && !next!.me ? 'typing...' : 'online'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {msgs.map((m, i) => (t < m.at ? null : bubble(!!m.me, m.t, m.at === 0 ? 1 : hit(t, m.at), i)))}
          {typing && bubble(!!next!.me, <span style={{ display: 'flex', gap: 14, padding: '18px 4px' }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 18, height: 18, borderRadius: 9, background: 'currentColor', opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t / 2.5 - i)) }} />)}</span>, 1, 'typing')}
        </div>
      </div>
    </>
  );
};

const List: React.FC<{ t: number; s: QuickScene; th: (typeof TH)['night'] }> = ({ t, s, th }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, top: 0, height: 1720, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <Slam t={t} lines={s.lines || []} th={th} max={170} every={2} />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 56 }}>
      {(s.items || []).map((it, i) => {
        const k = hit(t, (s.at || [])[i] ?? 10 + i * 15), done = hit(t, ((s.at || [])[i] ?? 10 + i * 15) + 6);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 34, padding: '32px 38px', borderRadius: 30, background: th.card, border: `3px solid ${th.line}`, opacity: Math.min(1, k * 2), transform: `translateX(${(1 - k) * 90}px)` }}>
            <svg width={64} height={64} viewBox="0 0 64 64" style={{ flexShrink: 0, transform: `scale(${done})` }}>
              <circle cx={32} cy={32} r={32} fill={s.bad ? '#E5484D' : TEAL} />
              {s.bad ? <path d="M22 22 L42 42 M42 22 L22 42" stroke="#fff" strokeWidth={7} strokeLinecap="round" /> : <path d="M18 33 L28 43 L46 23" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
            <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 52, lineHeight: 1.2, color: th.card === '#FFFFFF' ? INK : th.fg }}>{it}</span>
          </div>
        );
      })}
    </div>
    {s.sub && <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 44, color: th.dim, marginTop: 40, opacity: io(t, 20, 30) }}>{s.sub}</div>}
  </div>
);

const Count: React.FC<{ t: number; s: QuickScene; th: (typeof TH)['night'] }> = ({ t, s, th }) => {
  const items = s.items || [], per = (s.to - s.from) / items.length;
  const i = Math.min(items.length - 1, Math.floor(t / per)), lt = t - i * per;
  const R = 330, C = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: 740, height: 740, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={740} height={740} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
          <circle cx={370} cy={370} r={R} fill="none" stroke={th.line} strokeWidth={34} />
          <circle cx={370} cy={370} r={R} fill="none" stroke={th.hl} strokeWidth={34} strokeDasharray={C} strokeDashoffset={C * (t / (s.to - s.from))} />
        </svg>
        <span style={{ fontFamily: anton, fontSize: 440, lineHeight: 1, color: th.fg, transform: `scale(${1.2 - 0.2 * hit(lt, 0)})` }}>{items.length - i}</span>
      </div>
      <div style={{ fontFamily: inter, fontWeight: 900, fontSize: 68, lineHeight: 1.25, color: th.fg, textAlign: 'center', width: 900, marginTop: 70, transform: `translateY(${(1 - hit(lt, 0)) * 30}px)` }}>{items[i]}</div>
    </div>
  );
};

const Shot: React.FC<{ t: number; s: QuickScene; th: (typeof TH)['night'] }> = ({ t, s, th }) => {
  const k = hit(t, 0), len = s.to - s.from;
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 0, height: 1720, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 44, color: th.dim, marginBottom: 16 }}>{s.label}</div>
      <Slam t={t} lines={s.lines || []} th={th} max={150} every={2} />
      <div style={{ marginTop: 56, borderRadius: 30, overflow: 'hidden', border: `4px solid ${th.line}`, background: '#fff', boxShadow: '0 50px 90px rgba(0,0,0,.35)', transform: `translateY(${(1 - k) * 160}px)` }}>
        <div style={{ height: 58, background: '#E9ECEB', display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 26 }}>{['#C9CFCD', '#C9CFCD', '#C9CFCD'].map((c, i) => <span key={i} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />)}</div>
        <div style={{ height: 620, overflow: 'hidden' }}>
          <Img src={staticFile(`work/${s.img}`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${interpolate(t, [0, len], [0, 10], clamp)}% 0`, transform: `scale(${interpolate(t, [0, len], [1, 1.08], clamp)})`, transformOrigin: '0 0' }} />
        </div>
      </div>
    </div>
  );
};

const Cta: React.FC<{ t: number; s: QuickScene; th: (typeof TH)['night']; handle: string }> = ({ t, s, th, handle }) => {
  const press = 1 - 0.05 * Math.max(0, Math.sin((t - 20) / 5)) * (t > 20 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 0, height: 1720, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Slam t={t} lines={s.lines || []} th={th} max={200} every={2} />
      {s.sub && <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 50, lineHeight: 1.35, color: th.dim, marginTop: 34, opacity: io(t, 8, 16) }}>{s.sub}</div>}
      {s.button && <div style={{ alignSelf: 'flex-start', marginTop: 60, padding: '38px 64px', borderRadius: 80, background: th.fg, color: th.bg, fontFamily: inter, fontWeight: 900, fontSize: 60, opacity: io(t, 12, 18), transform: `scale(${press})` }}>{s.button}</div>}
      <div style={{ marginTop: 80, fontFamily: inter, fontWeight: 700, fontSize: 42, color: th.fg, opacity: io(t, 16, 24) }}>LazyXTech <span style={{ color: th.dim, fontWeight: 500 }}>{handle} · lazyx.in</span></div>
    </div>
  );
};

export const Quick: React.FC<QuickProps> = ({ scenes, handle }) => {
  const f = useCurrentFrame();
  const i = Math.max(0, scenes.findIndex((s) => f >= s.from && f < s.to));
  const s = scenes[i], th = TH[s.theme || 'night'], t = f - s.from;
  const S = { text: Text, chat: Chat, list: List, count: Count, shot: Shot, cta: Cta }[s.kind] as any;
  // the new colour wipes up over the old one on every cut
  const prev = i > 0 ? TH[scenes[i - 1].theme || 'night'] : th;
  const wipe = i > 0 ? io(t, 0, 7) : 1;
  const push = 1 + 0.025 * interpolate(t, [0, s.to - s.from], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: prev.bg, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${wipe * 100}%`, background: th.bg }} />
      <AbsoluteFill style={{ transform: s.kind === 'chat' ? undefined : `scale(${push})` }}><S t={t} s={s} th={th} handle={handle} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
