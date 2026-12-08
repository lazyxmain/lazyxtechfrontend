/**
 * Format "hero": an original cinematic superhero-trailer look.
 * Night city in 3D, rain, letterbox bars, chrome trailer titles with lens flares,
 * the city's lights failing (the problem), then a hero in a glowing cape lands in a beam of light
 * and the city lights up again. No third-party characters, logos or music: everything is our own.
 */
import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { H, ReelProps, W } from '../theme';
import { anton, grotesk, inter, serif } from '../fonts';
import { Avatar, Expr, neutralExpr, neutralPose, Pose } from '../avatar/Avatar';
import { CameraRig } from '../components/CameraRig';
import { LogoMark } from '../components/Logo';
import { gEase } from '../components/Kinetic';
import { Shake } from '../components/Shake';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const TEAL = '#04CFA5', GOLD = '#FFC86B', ALARM = '#FF3B3B';
const chrome: React.CSSProperties = {
  background: 'linear-gradient(180deg, #ffffff 0%, #d9e2ea 38%, #6c7a88 50%, #eef3f7 62%, #9aa8b5 100%)',
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
  filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.55)) drop-shadow(0 0 28px rgba(255,255,255,0.25))',
};

/* ---------- shared cinematic layers ---------- */
const Letterbox: React.FC<{ open?: number }> = ({ open = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 150 * open, background: '#000' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 * open, background: '#000' }} />
  </>
);
const Rain: React.FC<{ n?: number; tint?: string }> = ({ n = 70, tint = 'rgba(190,215,255,0.35)' }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const x = random('rx' + i) * 1200 - 60, sp = 70 + random('rs' + i) * 50, len = 60 + random('rl' + i) * 90;
        const y = ((random('ry' + i) * 2200 + frame * sp) % 2200) - 200;
        return <div key={i} style={{ position: 'absolute', left: x - y * 0.12, top: y, width: 2, height: len, background: `linear-gradient(transparent, ${tint})`, transform: 'rotate(7deg)' }} />;
      })}
    </AbsoluteFill>
  );
};
const Flare: React.FC<{ x: number; y: number; k: number; color?: string }> = ({ x, y, k, color = '#9fe9ff' }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y - 3, height: 6, opacity: k, background: `linear-gradient(90deg, transparent, ${color} ${Math.max(5, x / 10.8 - 30)}%, #fff ${x / 10.8}%, ${color} ${Math.min(95, x / 10.8 + 30)}%, transparent)`, boxShadow: `0 0 40px 10px ${color}55`, mixBlendMode: 'screen' }}>
    <div style={{ position: 'absolute', left: x - 90, top: -87, width: 180, height: 180, borderRadius: 90, background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0.4) 25%, transparent 70%)' }} />
  </div>
);
/** Trailer-style title: letters track in from wide spacing, chrome fill, a flare sweeps across. */
const TrailerTitle: React.FC<{ text: string; at: number; size: number; top: number; color?: React.CSSProperties; font?: string }> = ({ text, at, size, top, color = chrome, font = anton }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const track = interpolate(t, [0, 40], [0.26, 0.03], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = interpolate(t, [0, 6], [0, 1], clamp);
  const sc = interpolate(t, [0, 60], [1.08, 1], clamp);
  const fl = interpolate(t, [0, 4, 18], [0, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 60, right: 150, top, textAlign: 'center', opacity: o, transform: `scale(${sc})` }}>
      <div style={{ fontFamily: font, fontSize: size, lineHeight: 1.02, letterSpacing: `${text.length > 14 ? track * 0.3 : track}em`, whiteSpace: text.length > 14 ? 'normal' : 'nowrap', textTransform: 'uppercase', ...color }}>{text}</div>
      <Flare x={interpolate(t, [0, 18], [200, 760], clamp)} y={size * 0.55} k={fl} />
    </div>
  );
};

/* ---------- 3D city ---------- */
const useWindows = (seed: string) => useMemo(() => {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 124; y += 8) for (let x = 4; x < 60; x += 8) if (random(seed + x + '-' + y) > 0.45) { g.fillStyle = random('c' + seed + x + y) > 0.8 ? '#ffd9a0' : '#fff2d6'; g.fillRect(x, y, 4, 5); }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}, [seed]);

const City: React.FC<{ lit: (i: number) => number; tint: string }> = ({ lit, tint }) => {
  const tex = useWindows('w');
  // a skyline band in front of the camera: near row lower, far rows taller
  const blds = useMemo(() => Array.from({ length: 54 }, (_, i) => {
    const row = i % 3;
    const x = -16 + (i / 54) * 32 + (random('bx' + i) - 0.5) * 1.2;
    const w = 1 + random('bw' + i) * 1.6, h = 2 + random('bh' + i) * (3 + row * 4);
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w * 1.5)) / 7, (h * 1.6) / 15);
    return { x, z: -6 - row * 5 - random('bz' + i) * 3, w, h, d: 1 + random('bd' + i) * 1.4, t };
  }), [tex]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0b0f18" roughness={0.25} metalness={0.6} />
      </mesh>
      {blds.map((b, i) => (
        <mesh key={i} position={[b.x, -1.2 + b.h / 2, b.z]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color="#121826" roughness={0.8} emissive={tint} emissiveMap={b.t} emissiveIntensity={1.6 * lit(i)} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- hero (our avatar with a cape and a glowing chest emblem) ---------- */
const Cape: React.FC<{ frame: number; color: string }> = ({ frame, color }) => (
  <group position={[0, 1.05, -0.32]}>
    {Array.from({ length: 7 }, (_, i) => {
      const x = (i - 3) * 0.15;
      const sway = Math.sin(frame / 6 + i * 0.7) * 0.12;
      return (
        <mesh key={i} position={[x * (1 + 0.25), -0.7, -0.12 - Math.abs(i - 3) * 0.02]} rotation={[0.22 + sway, 0, (i - 3) * 0.06]}>
          <boxGeometry args={[0.17, 1.55, 0.03]} />
          <meshStandardMaterial color={color} roughness={0.5} metalness={0.2} emissive={color} emissiveIntensity={0.15} />
        </mesh>
      );
    })}
  </group>
);
const Emblem: React.FC<{ glow: number }> = ({ glow }) => (
  <group position={[0, 0.72, 0.36]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.04, 32]} /><meshStandardMaterial color="#0b1f1a" emissive={TEAL} emissiveIntensity={0.4 + glow * 2.2} /></mesh>
    {[1, -1].map((s) => (
      <mesh key={s} position={[0, 0, 0.03]} rotation={[0, 0, s * 0.8]}><boxGeometry args={[0.05, 0.24, 0.02]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2 * glow} /></mesh>
    ))}
    <pointLight position={[0, 0, 0.6]} color={TEAL} intensity={0.8 * glow} distance={1.6} />
  </group>
);

/* ---------- scenes ---------- */
const Hook: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const words = p.hook.lines;
  const at = (li: number) => { const idx = p.hook.lines.slice(0, li).join(' ').split(' ').filter(Boolean).length; return p.hookAt?.[idx] ?? 8 + li * 22; };
  const z = interpolate(frame, [0, 120], [14, 8.5]);
  const cam: [number, number, number] = [Math.sin(frame / 90) * 1.5, 1.2 + frame * 0.01, z];
  const alarm = 0.5 + 0.5 * Math.sin(frame / 3);
  return (
    <AbsoluteFill style={{ background: '#03050b' }}>
      <ThreeCanvas width={W} height={H} camera={{ position: cam, fov: 42 }}>
        <CameraRig position={cam} target={[0, 4, -12]} roll={Math.sin(frame / 50) * 0.03} />
        <fog attach="fog" args={['#05070e', 6, 24]} />
        <ambientLight intensity={0.25} color="#8aa0ff" />
        <pointLight position={[0, 6, 2]} intensity={6 * alarm} color={ALARM} distance={18} />
        <City lit={(i) => (random('fl' + i) > 0.75 ? alarm : 0.9)} tint="#ffffff" />
        <pointLight position={[0, 3, 4]} intensity={3} color="#6f86ff" distance={20} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, rgba(255,59,59,${0.12 * alarm}), transparent 60%)` }} />
      <Rain />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: grotesk, fontWeight: 700, fontSize: 28, letterSpacing: '0.5em', color: '#c9d3e0', opacity: interpolate(frame, [0, 8, 40, 50], [0, 1, 1, 0.6], clamp) }}>A LAZYXTECH STORY</div>
      {words.map((l, li) => (
        <TrailerTitle key={li} text={l} at={at(li)} size={li === p.hook.emphasis ? 150 : 112} top={300 + words.slice(0, li).reduce((s, _, k) => s + (k === p.hook.emphasis ? 160 : 122), 0)}
          color={li === p.hook.emphasis ? { ...chrome, background: 'linear-gradient(180deg, #fff 0%, #ffb3b3 40%, #c4161c 52%, #ffd0d0 64%, #8a0d12 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text' } : chrome} />
      ))}
      <Letterbox open={interpolate(frame, [0, 14], [2.2, 1], { ...clamp, easing: Easing.out(Easing.cubic) })} />
    </AbsoluteFill>
  );
};

const Problem: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const painAt = p.painAt ?? [28, 72, 116];
  // lights go out across the city as each problem lands
  const out = (i: number) => { const k = painAt.filter((a) => frame >= a + random('o' + i) * 30).length; return Math.max(0.05, 1 - k * 0.33 * (0.6 + random('oo' + i))); };
  const cam: [number, number, number] = [interpolate(frame, [0, 180], [-3, 3]), 1.4, 7.5];
  // trailer card cuts: each pain gets ~24 frames of black card
  const card = painAt.findIndex((a) => frame >= a && frame < a + 26);
  return (
    <AbsoluteFill style={{ background: '#020309' }}>
      <Shake hits={painAt} amp={16}>
        <AbsoluteFill style={{ filter: 'saturate(0.6) contrast(1.15)' }}>
          <ThreeCanvas width={W} height={H} camera={{ position: cam, fov: 40 }}>
            <CameraRig position={cam} target={[0, 3, -12]} />
            <fog attach="fog" args={['#030409', 5, 22]} />
            <ambientLight intensity={0.15} color="#8aa0ff" />
            <City lit={out} tint="#ffe2b0" />
          </ThreeCanvas>
        </AbsoluteFill>
      </Shake>
      <Rain n={90} />
      {p.pains.map((pain, i) => {
        const a = painAt[i] ?? 30 + i * 44;
        if (frame < a + 26) return null;
        return <div key={i} style={{ position: 'absolute', left: 70, top: 260 + i * 92, fontFamily: grotesk, fontWeight: 700, fontSize: 40, letterSpacing: '0.18em', color: ALARM, textTransform: 'uppercase', opacity: 0.9 }}>✕ {pain.label}</div>;
      })}
      {card >= 0 && (
        <AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', fontFamily: grotesk, fontWeight: 700, fontSize: 30, letterSpacing: '0.5em', color: '#8892a0' }}>THREAT {card + 1}</div>
          <TrailerTitle text={p.pains[card]?.label ?? ''} at={painAt[card]} size={130} top={720} />
        </AbsoluteFill>
      )}
      <Letterbox />
    </AbsoluteFill>
  );
};

const Solution: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const land = interpolate(frame, [6, 22], [6, 0], { ...clamp, easing: gEase('power4.in') });
  const impact = frame >= 22;
  const rise = spring({ frame: Math.max(0, frame - 24), fps: 30, config: { damping: 12, stiffness: 80 } });
  const beam = interpolate(frame, [0, 8, 30, 60], [0, 1, 0.8, 0.25], clamp);
  const lights = (i: number) => interpolate(frame, [26 + random('l' + i) * 40, 34 + random('l' + i) * 40], [0.05, 1.1], clamp);
  const expr: Expr = { ...neutralExpr, smile: 0.55, open: 0.15, browLift: -0.1, browTilt: -0.35, eyes: 0.95, lookX: 0, lookY: 0.05 };
  const pose: Pose = {
    ...neutralPose, headX: interpolate(rise, [0, 1], [0.35, -0.05]), headY: Math.sin(frame / 40) * 0.08,
    bodyY: land + (impact ? interpolate(rise, [0, 1], [-0.25, 0]) : 0),
    armR: [0, interpolate(rise, [0, 1], [1.4, 0.55]), -0.2, 0.9 * rise], armL: [0, interpolate(rise, [0, 1], [1.4, 0.55]), -0.2, 0.9 * rise],
  };
  const orbit = interpolate(frame, [0, 180], [-0.35, 0.35]);
  const cam: [number, number, number] = [Math.sin(orbit) * 5.8, -0.2, Math.cos(orbit) * 5.8];
  const hl = p.solution.headline;
  return (
    <AbsoluteFill style={{ background: '#03070a' }}>
      <Shake hits={[22]} amp={34} len={14}>
        <ThreeCanvas width={W} height={H} camera={{ position: cam, fov: 38 }}>
          <CameraRig position={cam} target={[0, 0.45, 0]} />
          <fog attach="fog" args={['#041311', 7, 26]} />
          <ambientLight intensity={0.45} color="#bfefff" />
          <directionalLight position={[2, 6, 4]} intensity={2.2} color="#ffffff" />
          <directionalLight position={[-3, 3, -3]} intensity={2.4} color={TEAL} />
          <pointLight position={[0, 6, 1]} intensity={20 * beam} color="#dffff7" distance={14} />
          <group position={[0, -1.2, 0]}>
            <group position={[0, 0, -2]}><City lit={lights} tint="#c9fff1" /></group>
            <group position={[0, pose.bodyY, 0]}><Cape frame={frame} color="#0E8F75" /></group>
            <Avatar frame={frame} expr={expr} pose={pose} look={{ ...p.look, hoodie: '#13223a' }} />
            <group position={[0, pose.bodyY, 0]}><Emblem glow={interpolate(frame, [22, 40], [0, 1], clamp)} /></group>
          </group>
        </ThreeCanvas>
      </Shake>
      {/* light beam + shockwave */}
      <div style={{ position: 'absolute', left: 540 - 160, width: 320, top: 0, height: 1300, background: 'linear-gradient(180deg, rgba(220,255,248,0.9), rgba(4,207,165,0.25) 70%, transparent)', opacity: beam, filter: 'blur(20px)', mixBlendMode: 'screen' }} />
      {impact && <div style={{ position: 'absolute', left: 540 - 600, top: 1180 - 100, width: 1200, height: 200, borderRadius: '50%', border: '6px solid rgba(160,255,230,0.8)', transform: `scale(${interpolate(frame, [22, 44], [0.1, 1.6], clamp)})`, opacity: interpolate(frame, [22, 44], [1, 0], clamp) }} />}
      <Rain n={40} tint="rgba(200,255,240,0.3)" />
      <TrailerTitle text={hl} at={40} size={hl.length > 26 ? 92 : 108} top={240} color={{ ...chrome, background: 'linear-gradient(180deg, #ffffff 0%, #bff7ea 40%, #04a98a 52%, #e6fff9 64%, #04CFA5 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text' }} />
      <div style={{ position: 'absolute', left: 60, right: 150, top: 560, display: 'flex', justifyContent: 'center', gap: 18 }}>
        {p.solution.chips.map((c, i) => {
          const a = 96 + i * 12;
          const o = interpolate(frame, [a, a + 8], [0, 1], clamp);
          return <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 30}px)`, padding: '14px 26px', border: `2px solid ${GOLD}`, background: 'rgba(0,0,0,0.55)', fontFamily: grotesk, fontWeight: 700, fontSize: 38, letterSpacing: '0.12em', color: GOLD, textTransform: 'uppercase' }}>{c}</div>;
        })}
      </div>
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(frame, [20, 22, 30], [0, 0.9, 0], clamp), pointerEvents: 'none' }} />
      <Letterbox />
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const logo = interpolate(frame, [6, 40], [0, 1], clamp);
  const fl = interpolate(frame, [30, 40, 62], [0, 1, 0], clamp);
  const cta = spring({ frame: Math.max(0, frame - 60), fps: 30, config: { damping: 13, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 36%, #0a2a24 0%, #02060a 60%)' }}>
      <Rain n={30} tint="rgba(160,255,230,0.18)" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}><LogoMark p={logo} size={420} sweep={interpolate(frame, [36, 64], [0, 1], clamp)} /></div>
      <Flare x={540} y={520} k={fl} color="#7ff5dc" />
      <TrailerTitle text="LazyXTech" at={34} size={150} top={800} font={serif} color={{ ...chrome, textTransform: 'none' } as React.CSSProperties} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: grotesk, fontWeight: 700, fontSize: 32, letterSpacing: '0.45em', color: '#9fb3ad', opacity: interpolate(frame, [50, 62], [0, 1], clamp) }}>YOUR WEBSITE'S HERO</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: cta, transform: `translateY(${(1 - cta) * 40}px)` }}>
        <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 50, color: '#fff' }}>{p.cta.top}</div>
        <div style={{ fontFamily: anton, fontSize: 80, letterSpacing: '0.04em', padding: '20px 70px', background: `linear-gradient(180deg, #FFE3A8, ${GOLD} 50%, #C98A2B)`, color: '#1a1206', borderRadius: 8, boxShadow: `0 0 ${40 + 20 * Math.sin(frame / 4)}px rgba(255,200,107,0.55)` }}>{p.cta.button}</div>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 50, color: '#CFEDE6' }}>{p.cta.site}</div>
      </div>
      <Letterbox />
    </AbsoluteFill>
  );
};

export const HeroScenes = { Hook, Problem, Solution, Outro };
