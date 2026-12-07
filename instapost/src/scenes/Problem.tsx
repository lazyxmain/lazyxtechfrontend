import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { C, H, ReelProps, W } from '../theme';
import { grotesk } from '../fonts';
import { Avatar, Expr, neutralExpr, neutralPose, Pose } from '../avatar/Avatar';
import { CameraRig } from '../components/CameraRig';
import { SiteMock } from '../components/SiteMock';
import { Icon } from '../components/Icons';
import { Glitch, Particles } from '../components/Fx';
import { Shake } from '../components/Shake';
import { popIn, slideX } from '../components/Kinetic';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Expr, b: Expr, t: number): Expr => {
  const o: any = {};
  (Object.keys(a) as (keyof Expr)[]).forEach((k) => (o[k] = lerp(a[k], b[k], t)));
  return o;
};
const E = {
  confused: { ...neutralExpr, smile: -0.15, open: 0.1, browTilt: 0.55, browLift: 0.5, eyes: 1.05, lookX: 1, lookY: 0.2 } as Expr,
  frustrated: { ...neutralExpr, smile: -0.55, open: 0.15, browTilt: -0.7, browLift: -0.2, eyes: 0.8, lookX: 1, sweat: 1 } as Expr,
  sad: { ...neutralExpr, smile: -1, open: 0.05, browTilt: 1, browLift: -0.3, eyes: 0.6, lookX: 0.4, lookY: -0.8, sweat: 0.6, tear: 1 } as Expr,
};

export const Problem: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame(); // 0..180
  const painAt = p.painAt ?? [28, 72, 116];
  const ease = Easing.bezier(0.4, 0, 0.2, 1);
  const k1 = interpolate(frame, [30, 70], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const k2 = interpolate(frame, [100, 140], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  let expr = mix(E.confused, E.frustrated, k1);
  expr = mix(expr, E.sad, k2);
  // blink
  const blink = frame % 70 > 66 ? 0.05 : 1;
  expr = { ...expr, eyes: Math.min(expr.eyes, blink === 1 ? 2 : blink) };
  const pose: Pose = {
    ...neutralPose,
    headY: 0.38 + Math.sin(frame / 22) * 0.03,
    headX: lerp(-0.02, 0.28, k2) + Math.sin(frame / 15) * 0.015,
    headZ: lerp(0.05, -0.12, k1),
    bodyZ: lerp(0, 0.04, k2),
    armR: [-1.05, 0.12, -0.95, 0],
    armL: [-1.0, 0.1, -1.0, 0],
  };
  // camera
  const pushA = interpolate(frame, [0, 150], [0, 1], { extrapolateRight: 'clamp', easing: Easing.bezier(0.3, 0, 0.3, 1) });
  const pushB = interpolate(frame, [150, 178], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.9, 0.4) });
  const cam: [number, number, number] = [lerp(lerp(0.9, 0.5, pushA), -0.45, pushB), lerp(lerp(2.2, 1.95, pushA), 1.4, pushB), lerp(lerp(9.4, 8.3, pushA), 3.4, pushB)];
  const tgt: [number, number, number] = [lerp(0.4, -0.39, pushB), lerp(lerp(1.85, 1.8, pushA), 1.3, pushB), 0];
  const dark = interpolate(frame, [0, 180], [0, 0.35]);
  const pains = p.pains;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #060a16 0%, #0d1530 55%, #060914 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 78% 42%, rgba(255,77,90,${0.22 + 0.06 * Math.sin(frame / 6)}), transparent 45%), radial-gradient(circle at 12% 30%, rgba(59,107,255,0.22), transparent 50%)` }} />
      {/* big faint error text for depth */}
      <div style={{ position: 'absolute', left: -40, top: 880 - frame * 0.6, fontFamily: grotesk, fontWeight: 700, fontSize: 620, color: 'rgba(255,77,90,0.06)', letterSpacing: '-0.06em', whiteSpace: 'nowrap' }}>404</div>
      <Particles count={26} color="#8aa0ff" speed={0.5} seed="pb" opacity={0.45} size={0.8} />

      <Shake hits={[painAt[0], painAt[1], painAt[2]]} amp={16}>
        {/* monitor with the slow / broken site */}
        <AbsoluteFill style={{ perspective: 2200 }}>
          <div style={{ position: 'absolute', left: 360 + interpolate(pushB, [0, 1], [0, 300]), top: 700 - pushA * 30, transform: `rotateY(-20deg) rotateX(3deg) scale(${0.78 + pushA * 0.04 + pushB * 0.1})`, transformOrigin: '0% 50%' }}>
            <SiteMock state={frame < painAt[1] + 40 ? 'slow' : 'error'} t={frame < painAt[1] + 40 ? frame : frame - (painAt[1] + 40)} width={880} />
          </div>
        </AbsoluteFill>
        {/* desk */}
        <div style={{ position: 'absolute', left: -60, right: -60, bottom: 0, height: 420, background: 'linear-gradient(180deg, #131b33 0%, #070b16 100%)', borderTop: '4px solid rgba(255,255,255,0.08)', transform: `translateY(${pushB * 160}px)` }} />
        {/* avatar */}
        <AbsoluteFill>
          <ThreeCanvas width={W} height={H} camera={{ position: cam, fov: 34 }}>
            <CameraRig position={cam} target={tgt} />
            <ambientLight intensity={0.55} color="#a9b8ff" />
            <directionalLight position={[3, 3, 5]} intensity={2.0} color="#9bb0ff" />
            <directionalLight position={[-3, 2, 2]} intensity={1.2} color="#FF6B76" />
            <pointLight position={[1.6, 1.4, 1.5]} intensity={18} color="#ff5a6a" distance={6} />
            <group position={[-0.39, -0.25, 0]}>
              <Avatar frame={frame} expr={expr} pose={pose} look={p.look} />
            </group>
            {/* desk edge + keyboard in 3D so the hands sit on something */}
            <mesh position={[0.2, 0.18, 0.6]}>
              <boxGeometry args={[3.6, 0.1, 1.2]} />
              <meshStandardMaterial color="#0f1730" roughness={0.6} />
            </mesh>
            <mesh position={[-0.2, 0.26, 0.55]} rotation={[0.08, 0.2, 0]}>
              <boxGeometry args={[1.1, 0.04, 0.4]} />
              <meshStandardMaterial color="#1c2745" roughness={0.5} />
            </mesh>
          </ThreeCanvas>
        </AbsoluteFill>
      </Shake>
      {/* front desk edge hides the lower torso */}
      <div style={{ position: 'absolute', left: -40, right: -40, top: 1500 + pushB * 400, height: 520, background: 'linear-gradient(180deg, #121a33 0%, #070b16 60%)', borderTop: '4px solid rgba(255,255,255,0.1)' }} />

      {/* pain cards */}
      <div style={{ position: 'absolute', left: 56, top: 170, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {pains.map((pn, i) => {
          const at = painAt[i] ?? 30 + i * 44;
          const tx = slideX(frame, at, -900, 14);
          const pop = popIn(frame, at);
          return (
            <Glitch key={i} at={[at, at + 1]} len={8} amp={14}>
              <div style={{ position: 'absolute', left: 0, top: i * 150, width: 'max-content', transform: `translateX(${tx}px)`, opacity: pop.opacity }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '26px 40px 26px 28px', borderRadius: 30, background: 'rgba(16,22,44,0.82)', border: '3px solid rgba(255,77,90,0.7)', boxShadow: '0 20px 70px rgba(255,77,90,0.3), inset 0 0 40px rgba(255,77,90,0.12)', backdropFilter: 'blur(6px)' }}>
                  <div style={{ width: 92, height: 92, borderRadius: 26, background: 'rgba(255,77,90,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={pn.icon} size={58} color={C.danger} stroke={1.9} />
                  </div>
                  <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 70, letterSpacing: '-0.035em', color: '#fff', whiteSpace: 'nowrap', textShadow: '0 0 30px rgba(255,77,90,0.6)' }}>{pn.label}</div>
                </div>
              </div>
            </Glitch>
          );
        })}
      </div>
      <AbsoluteFill style={{ background: `rgba(0,10,40,${dark})`, mixBlendMode: 'multiply', pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
