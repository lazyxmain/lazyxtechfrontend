/** Animated website-feature mockups shown above the characters. t = frames since the step started. */
import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { Palette } from './Sets';
import { grotesk, inter } from '../fonts';

export type WidgetKind = 'menu' | 'whatsapp' | 'reviews' | 'booking' | 'map' | 'speed' | 'pricing' | 'gallery' | 'team' | 'checklist';
export type WidgetData = { title?: string; items?: string[]; query?: string; chat?: string[] };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const pop = (t: number, at: number) => spring({ frame: Math.max(0, t - at), fps: 30, config: { damping: 12, stiffness: 170 } }) * (t >= at ? 1 : 0);
const rise = (t: number, at: number) => ({ opacity: interpolate(t, [at, at + 6], [0, 1], clamp), transform: `translateY(${interpolate(t, [at, at + 12], [40, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) })}px)` });

const Card: React.FC<{ p: Palette; t: number; children: React.ReactNode; title: string; icon: string }> = ({ p, t, children, title, icon }) => {
  const s = pop(t, 4);
  return (
    <div style={{ position: 'relative', width: 800, borderRadius: 40, background: p.card, color: p.cardInk, boxShadow: '0 40px 100px rgba(0,0,0,0.35)', padding: '30px 36px 36px', transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -4}deg)`, opacity: s, fontFamily: inter }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        <div style={{ marginLeft: 12, fontFamily: grotesk, fontWeight: 700, fontSize: 30, opacity: 0.7 }}>{icon} {title}</div>
      </div>
      {children}
    </div>
  );
};

export const Widget: React.FC<{ kind: WidgetKind; t: number; p: Palette; d: WidgetData }> = ({ kind, t, p, d }) => {
  const items = d.items ?? [];
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, padding: '18px 22px', borderRadius: 24, background: 'rgba(127,127,127,0.1)', marginTop: 14 };
  switch (kind) {
    case 'menu':
      return (
        <Card p={p} t={t} title={d.title ?? 'Menu'} icon="🍽">
          {items.slice(0, 4).map((it, i) => {
            const [name, emoji] = it.split('|');
            return (
              <div key={i} style={{ ...row, ...rise(t, 12 + i * 7) }}>
                <div style={{ width: 86, height: 86, borderRadius: 22, background: `linear-gradient(135deg, ${p.accent}, ${p.accent}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50 }}>{emoji}</div>
                <div style={{ flex: 1, fontWeight: 900, fontSize: 40 }}>{name}</div>
                <div style={{ padding: '10px 20px', borderRadius: 30, background: p.accent, color: p.pillInk, fontWeight: 900, fontSize: 30 }}>+ Add</div>
              </div>
            );
          })}
        </Card>
      );
    case 'whatsapp': {
      const chat = d.chat ?? ['Hi! Order karna hai', 'Ji bilkul, kya chahiye?', 'Order confirmed ✅'];
      return (
        <Card p={p} t={t} title={d.title ?? 'WhatsApp'} icon="💬">
          <div style={{ borderRadius: 28, background: '#E9F7EE', padding: 22, minHeight: 360 }}>
            {chat.map((m, i) => {
              const me = i % 2 === 0;
              const at = 14 + i * 16;
              return (
                <div key={i} style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', marginTop: 14, ...rise(t, at) }}>
                  <div style={{ maxWidth: '78%', padding: '18px 24px', borderRadius: 26, background: me ? '#25D366' : '#fff', color: me ? '#062814' : '#1b1b1b', fontWeight: 700, fontSize: 36, boxShadow: '0 6px 16px rgba(0,0,0,0.08)' }}>{m}</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 20, padding: '22px 0', borderRadius: 40, background: '#25D366', color: '#062814', textAlign: 'center', fontWeight: 900, fontSize: 38, transform: `scale(${1 + 0.04 * Math.sin(t / 4)})` }}>Order on WhatsApp</div>
        </Card>
      );
    }
    case 'reviews': {
      const stars = interpolate(t, [12, 40], [0, 5], clamp);
      return (
        <Card p={p} t={t} title={d.title ?? 'Google reviews'} icon="⭐">
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ fontSize: 96, color: stars > i ? '#FFC23C' : 'rgba(127,127,127,0.3)', transform: `scale(${stars > i ? 1 : 0.8})` }}>★</div>)}
          </div>
          {items.slice(0, 3).map((q, i) => (
            <div key={i} style={{ ...row, ...rise(t, 40 + i * 10) }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: ['#7C5CFF', '#FF7A59', '#13B5A6'][i], color: '#fff', fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ARK'[i]}</div>
              <div style={{ fontWeight: 700, fontSize: 34 }}>“{q}”</div>
            </div>
          ))}
        </Card>
      );
    }
    case 'booking': {
      const slots = items.length ? items : ['11:00', '12:30', '2:00', '4:30', '6:00', '7:30'];
      const pick = Math.min(slots.length - 1, 3);
      const tap = t >= 44;
      return (
        <Card p={p} t={t} title={d.title ?? 'Book a slot'} icon="📅">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {slots.slice(0, 6).map((s, i) => (
              <div key={i} style={{ padding: '30px 0', borderRadius: 24, textAlign: 'center', fontWeight: 900, fontSize: 38, background: tap && i === pick ? p.accent : 'rgba(127,127,127,0.12)', color: tap && i === pick ? p.pillInk : p.cardInk, ...rise(t, 10 + i * 4), outline: tap && i === pick ? '6px solid rgba(255,255,255,0.6)' : 'none' }}>{s}</div>
            ))}
          </div>
          <div style={{ marginTop: 24, padding: '24px 0', borderRadius: 40, textAlign: 'center', fontWeight: 900, fontSize: 38, background: tap ? '#1FBF6B' : 'rgba(127,127,127,0.15)', color: tap ? '#fff' : p.muted }}>{tap ? 'Booked ✓' : 'Select a time'}</div>
          {t > 30 && t < 60 && <div style={{ position: 'absolute', left: 330 + 240 * (pick % 3), top: 280 + 140 * Math.floor(pick / 3), width: 70, height: 70, borderRadius: 35, border: '6px solid #fff', boxShadow: '0 0 0 4px rgba(0,0,0,0.2)', transform: `scale(${interpolate(t, [40, 46], [1, 0.7], clamp)})`, opacity: interpolate(t, [30, 36], [0, 1], clamp) }} />}
        </Card>
      );
    }
    case 'map': {
      const q = d.query ?? 'near me';
      const typed = q.slice(0, Math.floor(interpolate(t, [10, 34], [0, q.length], clamp)));
      const pin = pop(t, 40);
      return (
        <Card p={p} t={t} title={d.title ?? 'Google Maps'} icon="📍">
          <div style={{ padding: '20px 26px', borderRadius: 40, background: 'rgba(127,127,127,0.12)', fontWeight: 700, fontSize: 36 }}>🔍 {typed}<span style={{ opacity: t % 20 < 10 ? 1 : 0 }}>|</span></div>
          <div style={{ marginTop: 18, height: 330, borderRadius: 28, position: 'relative', overflow: 'hidden', background: '#DDEFE3' }}>
            {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: 'absolute', left: i * 140 - 40, top: 0, bottom: 0, width: 26, background: '#fff', transform: 'rotate(18deg)' }} />)}
            {Array.from({ length: 3 }, (_, i) => <div key={i} style={{ position: 'absolute', top: 60 + i * 110, left: 0, right: 0, height: 22, background: '#fff' }} />)}
            <div style={{ position: 'absolute', left: 340, top: 90, transform: `translateY(${(1 - pin) * -200}px) scale(${pin})`, fontSize: 110 }}>📍</div>
            <div style={{ position: 'absolute', left: 140, right: 140, bottom: 24, padding: '16px 20px', borderRadius: 20, background: '#fff', color: '#1b1b1b', fontWeight: 900, fontSize: 32, textAlign: 'center', ...rise(t, 52) }}>{d.items?.[0] ?? 'Your business'} · Open now</div>
          </div>
        </Card>
      );
    }
    case 'speed': {
      const k = interpolate(t, [14, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      return (
        <Card p={p} t={t} title={d.title ?? 'Page speed'} icon="⚡">
          <div style={{ height: 40, borderRadius: 20, background: 'rgba(127,127,127,0.15)', overflow: 'hidden' }}><div style={{ width: `${k * 100}%`, height: '100%', background: `linear-gradient(90deg, ${p.accent}, #1FBF6B)` }} /></div>
          <div style={{ marginTop: 26, display: 'flex', gap: 18 }}>
            {(items.length ? items : ['Mobile', 'Images', 'Google']).slice(0, 3).map((x, i) => (
              <div key={i} style={{ flex: 1, padding: '28px 10px', borderRadius: 26, background: 'rgba(127,127,127,0.1)', textAlign: 'center', ...rise(t, 36 + i * 6) }}>
                <div style={{ fontSize: 60 }}>✅</div><div style={{ fontWeight: 900, fontSize: 34, marginTop: 8 }}>{x}</div>
              </div>
            ))}
          </div>
        </Card>
      );
    }
    case 'pricing':
      return (
        <Card p={p} t={t} title={d.title ?? 'Plans'} icon="💳">
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
            {(items.length ? items : ['Basic', 'Pro', 'Elite']).slice(0, 3).map((x, i) => (
              <div key={i} style={{ flex: 1, padding: i === 1 ? '50px 14px' : '34px 14px', borderRadius: 28, textAlign: 'center', background: i === 1 ? p.accent : 'rgba(127,127,127,0.12)', color: i === 1 ? p.pillInk : p.cardInk, ...rise(t, 12 + i * 8) }}>
                {i === 1 && <div style={{ fontWeight: 900, fontSize: 24, letterSpacing: '0.1em', marginBottom: 10 }}>POPULAR</div>}
                <div style={{ fontWeight: 900, fontSize: 42 }}>{x}</div>
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: '70%', height: 12, borderRadius: 6, background: 'currentColor', opacity: 0.25 }} />)}</div>
                <div style={{ marginTop: 20, padding: '12px 0', borderRadius: 20, background: i === 1 ? p.pillInk : p.accent, color: i === 1 ? p.accent : p.pillInk, fontWeight: 900, fontSize: 28 }}>Join</div>
              </div>
            ))}
          </div>
        </Card>
      );
    case 'gallery':
      return (
        <Card p={p} t={t} title={d.title ?? 'Gallery'} icon="📸">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {(items.length ? items : ['✨', '💇', '💅', '🌸', '💄', '🪞']).slice(0, 6).map((e, i) => {
              const s = pop(t, 10 + i * 5);
              return <div key={i} style={{ height: 180, borderRadius: 24, background: `linear-gradient(${120 + i * 40}deg, ${p.accent}, ${p.accent}55)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, transform: `scale(${s})` }}>{e}</div>;
            })}
          </div>
        </Card>
      );
    case 'team':
      return (
        <Card p={p} t={t} title={d.title ?? 'Our team'} icon="👩‍⚕️">
          {(items.length ? items : ['Dr. Name|General', 'Dr. Name|Skin', 'Dr. Name|Child']).slice(0, 3).map((it, i) => {
            const [n, r] = it.split('|');
            return (
              <div key={i} style={{ ...row, ...rise(t, 12 + i * 8) }}>
                <div style={{ width: 80, height: 80, borderRadius: 40, background: ['#7C5CFF', '#13B5A6', '#FF7A59'][i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>🙂</div>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 900, fontSize: 38 }}>{n}</div><div style={{ fontWeight: 700, fontSize: 28, color: p.muted }}>{r}</div></div>
                <div style={{ padding: '10px 20px', borderRadius: 30, background: p.accent, color: p.pillInk, fontWeight: 900, fontSize: 28 }}>Book</div>
              </div>
            );
          })}
        </Card>
      );
    case 'checklist':
      return (
        <Card p={p} t={t} title={d.title ?? 'Website plan'} icon="✅">
          {items.map((x, i) => {
            const k = interpolate(t, [8 + i * 6, 14 + i * 6], [0, 1], clamp);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 14, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
                <div style={{ width: 54, height: 54, borderRadius: 14, background: '#1FBF6B', color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
                <div style={{ fontWeight: 900, fontSize: 40 }}>{x}</div>
              </div>
            );
          })}
        </Card>
      );
  }
};
