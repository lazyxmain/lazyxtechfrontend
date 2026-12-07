import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { C, H, ReelProps, W } from '../theme';
import { grotesk } from '../fonts';
import { Avatar, Expr, neutralExpr, neutralPose, Pose } from '../avatar/Avatar';
import { CameraRig } from '../components/CameraRig';
import { SiteMock } from '../components/SiteMock';
import { KWords, KWord, popIn } from '../components/Kinetic';
import { LightStreaks, Particles } from '../components/Fx';
import { Shake } from '../components/Shake';

const Confetti: React.FC = () => {
  const frame = useCurrentFrame();
  const cols = [C.accent, '#FFB547', '#3B6BFF', '#FF6F91', '#ffffff'];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 70 }, (_, i) => {
        const t = frame - 6 - random('cd' + i) * 14;
        if (t < 0) return null;
        const vx = (random('cx' + i) - 0.5) * 26, vy = -(14 + random('cy' + i) * 22);
        const x = W / 2 + vx * t, y = 700 + vy * t + 0.85 * t * t;
        const rot = t * (6 + random('cr' + i) * 14);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 16, height: 26, background: cols[i % cols.length], transform: `rotate(${rot}deg)`, opacity: interpolate(t, [0, 70], [1, 0], { extrapolateRight: 'clamp' }), borderRadius: 3 }} />;
      })}
    </AbsoluteFill>
  );
};

const Bars: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[-1.3, 0, -1.4]}>
    {[0.7, 1.1, 0.95, 1.6, 1.35, 2.0, 2.5].map((h, i) => {
      const g = interpolate(frame - 36 - i * 4, [0, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4)) });
      return (
        <mesh key={i} position={[i * 0.43, (h * g) / 2, 0]}>
          <boxGeometry args={[0.32, Math.max(0.001, h * g), 0.32]} />
          <meshStandardMaterial color={i === 6 ? '#ffffff' : C.accent} emissive={C.accent} emissiveIntensity={i === 6 ? 0.9 : 0.3} roughness={0.35} />
        </mesh>
      );
    })}
  </group>
);

export const Solution: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame(); // 0..180
  const happy: Expr = { ...neutralExpr, smile: 1, open: 0.85, browLift: 0.9, eyes: 1.0, blush: 1, lookX: 0, lookY: 0.1 };
  const cheer = interpolate(frame, [8, 26], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  const wave = Math.sin(frame / 5.5) * 0.35;
  const hop = Math.max(0, Math.sin(frame / 7)) * 0.14 * cheer;
  const pose: Pose = {
    ...neutralPose,
    headY: -0.18 + Math.sin(frame / 20) * 0.08, headX: -0.05, headZ: Math.sin(frame / 9) * 0.06,
    bodyY: hop, bodyZ: Math.sin(frame / 7) * 0.03,
    armR: [0, 0.2 + 2.45 * cheer + wave * 0.5 * cheer, -0.35 * cheer, 0.25 * cheer],
    armL: [0, 0.2 + 2.2 * cheer - wave * 0.5 * cheer, -0.3 * cheer, 0.2 * cheer],
  };
  const orbit = interpolate(frame, [0, 180], [0.25, -0.12]);
  const dist = interpolate(frame, [0, 180], [7.6, 6.9]);
  const cam: [number, number, number] = [Math.sin(orbit) * dist, 1.9, Math.cos(orbit) * dist];
  const hl = p.solution.headline.split(' ');
  const words: KWord[] = hl.map((w, i) => ({ text: w, at: 12 + i * 6, hot: i >= hl.length - 1 }));
  const light = interpolate(frame, [0, 14], [1, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #F4FFFC 0%, #C9F7EC 42%, #5fe3c6 100%)` }}>
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.9), transparent 45%), radial-gradient(circle at 10% 75%, rgba(4,207,165,0.35), transparent 50%)' }} />
      {/* big soft rings = depth */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 540 - 380 - i * 170, top: 1050 - 380 - i * 170, width: 760 + i * 340, height: 760 + i * 340, borderRadius: '50%', border: `3px solid rgba(4,207,165,${0.28 - i * 0.07})`, transform: `scale(${1 + 0.03 * Math.sin(frame / 18 + i)})` }} />
      ))}
      <Particles count={40} color="#ffffff" speed={0.7} seed="sp" opacity={0.9} />

      <Shake hits={[0]} amp={26} len={10}>
        {/* the great website, floating behind the character */}
        <AbsoluteFill style={{ perspective: 2200 }}>
          <div style={{ position: 'absolute', left: 150, top: 470 + interpolate(frame, [10, 34], [220, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) }) + Math.sin(frame / 20) * 10, transform: `rotateY(-12deg) rotateX(3deg) scale(0.7)`, transformOrigin: '0% 0%', opacity: interpolate(frame, [8, 20], [0, 1], { extrapolateRight: 'clamp' }) }}>
            <SiteMock state="great" t={frame - 16} width={880} />
          </div>
        </AbsoluteFill>
        <AbsoluteFill>
          <ThreeCanvas width={W} height={H} camera={{ position: cam, fov: 34 }}>
            <CameraRig position={cam} target={[0, 1.4, 0]} />
            <ambientLight intensity={0.9} color="#ffffff" />
            <directionalLight position={[3, 4, 4]} intensity={2.4} color="#fff7ea" />
            <directionalLight position={[-3, 2, -2]} intensity={1.6} color="#04CFA5" />
            <group position={[0.15, -1.15, 0.6]} scale={1.0}>
              <Avatar frame={frame} expr={happy} pose={pose} look={p.look} />
            </group>
            <group position={[0, -1.15, 0]}><Bars frame={frame} /></group>
          </ThreeCanvas>
        </AbsoluteFill>
      </Shake>
      <Confetti />

      {/* headline */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 150 }}>
        <KWords words={words} size={100} color="#0B1F1A" hotColor="#04A98A" shadow="rgba(4,120,96,0.35)" hotBg={C.accent} hotInk="#04140F" align="left" letter={-0.045} />
      </div>
      {/* chips */}
      <div style={{ position: 'absolute', left: 40, right: 40, top: 1020, display: 'flex', gap: 18, justifyContent: 'center' }}>
        {p.solution.chips.map((c, i) => (
          <div key={i} style={{ ...popIn(frame, 84 + i * 16), display: 'flex', alignItems: 'center', gap: 16, padding: '18px 30px', borderRadius: 60, background: '#0B1F1A', color: '#fff', fontFamily: grotesk, fontWeight: 700, fontSize: 46, letterSpacing: '-0.02em', boxShadow: '0 18px 50px rgba(4,60,48,0.4)' }}>
            <span style={{ width: 46, height: 46, borderRadius: 23, background: C.accent, color: '#04140F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 900 }}>✓</span>
            {c}
          </div>
        ))}
      </div>
      <LightStreaks from={0} dur={22} color="#ffffff" />
      <AbsoluteFill style={{ background: '#fff', opacity: light, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
