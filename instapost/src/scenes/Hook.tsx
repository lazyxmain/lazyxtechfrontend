import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { C, H, ReelProps, W } from '../theme';
import { grotesk } from '../fonts';
import { KWords, KWord } from '../components/Kinetic';
import { SiteMock } from '../components/SiteMock';
import { Particles } from '../components/Fx';
import { Shake } from '../components/Shake';
import { CameraRig } from '../components/CameraRig';

const PEOPLE = [
  { x: -1.9, c: '#FF7A59' }, { x: -1.3, c: '#5B8CFF' }, { x: -0.7, c: '#FFC857' }, { x: -0.1, c: '#B084FF' },
  { x: 0.5, c: '#4ED1B0' }, { x: 1.1, c: '#FF6F91' }, { x: 1.7, c: '#7BC6FF' }, { x: 2.3, c: '#F8A55B' },
];

const Person: React.FC<{ i: number; x: number; c: string; frame: number }> = ({ i, x, c, frame }) => {
  const start = 22 + i * 7;
  const t = Math.max(0, frame - start);
  const px = x + t * 0.075 * (1 + (i % 3) * 0.12);
  const z = 0.2 + (i % 3) * 0.35;
  const bob = t > 0 ? Math.abs(Math.sin(frame * 0.42 + i)) * 0.06 : 0;
  const turn = interpolate(t, [0, 8], [0, Math.PI / 2], { extrapolateRight: 'clamp' });
  const dim = interpolate(px, [1.5, 4.5], [1, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <group position={[px, -0.5 + bob, z]} rotation={[0, turn, t > 0 ? 0.05 : 0]} scale={0.95}>
      <mesh position={[0, 0.34, 0]}>
        <capsuleGeometry args={[0.16, 0.34, 8, 14]} />
        <meshStandardMaterial color={c} roughness={0.8} transparent opacity={dim} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <sphereGeometry args={[0.16, 20, 16]} />
        <meshStandardMaterial color="#e2b08a" roughness={0.6} transparent opacity={dim} />
      </mesh>
      <mesh position={[0, -0.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.28, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.35 * dim} />
      </mesh>
    </group>
  );
};

export const Hook: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const flicker = 0.75 + 0.25 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37);
  // words
  const tokens: { text: string; line: number; hot: boolean }[] = [];
  p.hook.lines.forEach((l, li) => l.split(' ').forEach((w) => tokens.push({ text: w, line: li, hot: li === p.hook.emphasis })));
  const fallback = tokens.map((_, i) => Math.round(8 + (i * 58) / Math.max(1, tokens.length - 1)));
  const at = (i: number) => (p.hookAt && p.hookAt[i] !== undefined ? p.hookAt[i] : fallback[i]);
  const lineSizes = [104, 168, 118, 168];
  let ti = 0;
  const lines = p.hook.lines.map((l, li) => {
    const ws: KWord[] = l.split(' ').map((w) => ({ text: w, hot: tokens[ti].hot, at: at(ti++) }));
    return ws;
  });
  const push = interpolate(frame, [0, 120], [1.0, 1.12], { easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const camZ = interpolate(frame, [0, 120], [8.2, 6.4]);
  const camX = interpolate(frame, [0, 120], [1.6, 0.4]);
  const chartDraw = interpolate(frame, [20, 100], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const chartPath = 'M10 20 L70 40 L120 34 L170 78 L220 70 L280 130 L340 150';
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 0%, #3a0d17 0%, ${C.dark} 62%)` }}>
      {/* neon floor grid */}
      <AbsoluteFill style={{ perspective: 900, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: -600, right: -600, bottom: -300, height: 1100, transform: 'rotateX(72deg)', transformOrigin: '50% 100%', backgroundImage: `linear-gradient(rgba(255,77,90,0.35) 2px, transparent 2px), linear-gradient(90deg, rgba(255,77,90,0.35) 2px, transparent 2px)`, backgroundSize: '110px 110px', backgroundPosition: `0 ${(frame * 6) % 110}px`, maskImage: 'linear-gradient(to top, #000 0%, transparent 85%)' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 18% 78%, rgba(59,107,255,${0.28 * flicker}), transparent 45%), radial-gradient(circle at 85% 70%, rgba(255,77,90,${0.3 * flicker}), transparent 45%)` }} />
      <Particles count={36} color="#FF6B76" speed={0.8} seed="hk" opacity={0.5} />

      <Shake hits={[0, 26, 66]} amp={20}>
        {/* the website window, in perspective */}
        <AbsoluteFill style={{ perspective: 2000, alignItems: 'center', justifyContent: 'flex-start' }}>
          <div style={{ marginTop: 800, transform: `rotateY(-16deg) rotateX(6deg) scale(${0.92 * push})`, transformOrigin: '50% 40%', opacity: interpolate(frame, [4, 18], [0, 1], { extrapolateRight: 'clamp' }) }}>
            <SiteMock state="slow" t={frame} width={880} />
          </div>
        </AbsoluteFill>
        {/* falling traffic card */}
        <div style={{ position: 'absolute', right: 40, top: 980 + interpolate(frame, [10, 28], [60, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), width: 440, padding: '22px 26px', borderRadius: 28, background: 'rgba(12,18,34,0.92)', border: '2px solid rgba(255,77,90,0.6)', boxShadow: '0 30px 90px rgba(255,77,90,0.35)', opacity: interpolate(frame, [10, 22], [0, 1], { extrapolateRight: 'clamp' }), transform: `rotate(3deg)` }}>
          <div style={{ fontFamily: grotesk, fontSize: 30, color: '#FFB3B9', fontWeight: 700, letterSpacing: '0.02em' }}>VISITORS</div>
          <svg viewBox="0 0 350 170" width="100%" style={{ marginTop: 6 }}>
            <path d={chartPath} fill="none" stroke={C.danger} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - chartDraw} style={{ filter: 'drop-shadow(0 0 10px rgba(255,77,90,0.9))' }} />
            <circle cx={10 + 330 * chartDraw} cy={20 + 130 * chartDraw} r="9" fill="#fff" />
          </svg>
        </div>
        {/* 3D people leaving */}
        <AbsoluteFill>
          <ThreeCanvas width={W} height={H} camera={{ position: [camX, 1.1, camZ], fov: 34 }}>
            <CameraRig position={[camX, 0.9, camZ]} target={[0.3, 0.9, 0]} />
            <ambientLight intensity={0.6} color="#9fb4ff" />
            <directionalLight position={[-3, 3, 4]} intensity={2.2} color="#FF6B76" />
            <directionalLight position={[4, 2, 2]} intensity={1.4} color="#6f8bff" />
            {PEOPLE.map((q, i) => <Person key={i} i={i} x={q.x} c={q.c} frame={frame} />)}
          </ThreeCanvas>
        </AbsoluteFill>
      </Shake>

      {/* kinetic headline */}
      <div style={{ position: 'absolute', left: 50, right: 50, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        {lines.map((ws, li) => (
          <div key={li} style={{ transform: li === p.hook.emphasis ? `scale(${1 + 0.02 * Math.sin(frame / 5)})` : undefined }}>
            <KWords words={ws} size={lineSizes[li] ?? 110} color="#FFFFFF" hotColor="#FFFFFF" shadow="#7a0f1c" hotGlow="rgba(255,77,90,0.9)" hotBg={C.danger} hotInk="#fff" letter={-0.045} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
