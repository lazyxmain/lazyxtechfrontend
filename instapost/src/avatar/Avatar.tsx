import React from 'react';
import { Look } from '../theme';

export type Expr = {
  smile: number;      // -1 frown .. 1 big smile
  open: number;       // 0..1 mouth open
  browTilt: number;   // +1 sad (inner ends up) .. -1 angry (inner ends down)
  browLift: number;   // -1 low .. 1 high
  eyes: number;       // 0 closed .. 1 wide open
  lookX: number; lookY: number;
  blush: number; sweat: number; tear: number;
};
export type Pose = {
  headX: number; headY: number; headZ: number;   // head rotation
  bodyY: number; bodyZ: number;
  armL: [number, number, number, number];        // shoulder x, shoulder z, elbow x, elbow z
  armR: [number, number, number, number];
};

export const neutralExpr: Expr = { smile: 0, open: 0, browTilt: 0, browLift: 0, eyes: 1, lookX: 0, lookY: 0, blush: 0, sweat: 0, tear: 0 };
export const neutralPose: Pose = { headX: 0, headY: 0, headZ: 0, bodyY: 0, bodyZ: 0, armL: [0, 0.12, 0, 0], armR: [0, 0.12, 0, 0] };

const Arm: React.FC<{ side: 1 | -1; a: [number, number, number, number]; hoodie: string; skin: string }> = ({ side, a, hoodie, skin }) => (
  <group position={[side * 0.5, 0.9, 0]} rotation={[a[0], 0, a[1] * side]}>
    <mesh position={[0, -0.2, 0]}>
      <capsuleGeometry args={[0.1, 0.3, 8, 16]} />
      <meshStandardMaterial color={hoodie} roughness={0.85} />
    </mesh>
    <group position={[0, -0.42, 0]} rotation={[a[2], 0, a[3] * side]}>
      <mesh position={[0, -0.18, 0]}>
        <capsuleGeometry args={[0.085, 0.26, 8, 16]} />
        <meshStandardMaterial color={hoodie} roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.42, 0]}>
        <sphereGeometry args={[0.095, 20, 16]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
    </group>
  </group>
);

export const Avatar: React.FC<{ frame: number; expr: Expr; pose: Pose; look: Look; scale?: number }> = ({ frame, expr, pose, look, scale = 1 }) => {
  const breathe = Math.sin(frame / 18) * 0.012;
  const skinDark = '#a85f6a';
  const fall = (frame % 36) / 36;
  const e = expr;
  const eyeS = Math.max(0.06, e.eyes);
  const pupil: [number, number] = [e.lookX * 0.035, e.lookY * 0.03];
  return (
    <group scale={scale} position={[0, pose.bodyY + breathe, 0]} rotation={[0, 0, pose.bodyZ]}>
      {/* torso */}
      <mesh position={[0, 0.55, 0]} scale={[1.05, 1, 0.78]}>
        <capsuleGeometry args={[0.42, 0.5, 12, 24]} />
        <meshStandardMaterial color={look.hoodie} roughness={0.88} />
      </mesh>
      {/* hoodie neck ring */}
      <mesh position={[0, 1.0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.07, 12, 32]} />
        <meshStandardMaterial color={look.hoodie} roughness={0.9} />
      </mesh>
      <Arm side={1} a={pose.armR} hoodie={look.hoodie} skin={look.skin} />
      <Arm side={-1} a={pose.armL} hoodie={look.hoodie} skin={look.skin} />
      <mesh position={[0, 1.08, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.2, 20]} />
        <meshStandardMaterial color={look.skin} roughness={0.6} />
      </mesh>

      {/* head */}
      <group position={[0, 1.55, 0]} rotation={[pose.headX, pose.headY, pose.headZ]}>
        <mesh scale={[1, 1.06, 1]}>
          <sphereGeometry args={[0.5, 48, 36]} />
          <meshStandardMaterial color={look.skin} roughness={0.55} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.5, -0.02, -0.02]} scale={[0.5, 1, 0.8]}>
            <sphereGeometry args={[0.09, 16, 12]} />
            <meshStandardMaterial color={look.skin} roughness={0.6} />
          </mesh>
        ))}
        {/* hair */}
        <mesh position={[0, 0.04, -0.03]} rotation={[-0.42, 0, 0]} scale={[1.02, 1.06, 1.04]}>
          <sphereGeometry args={[0.53, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color={look.hair} roughness={0.9} />
        </mesh>
        {look.hairStyle === 'bun' && (
          <mesh position={[0, 0.62, -0.18]}>
            <sphereGeometry args={[0.2, 24, 18]} />
            <meshStandardMaterial color={look.hair} roughness={0.5} />
          </mesh>
        )}
        {look.hairStyle === 'cap' && (
          <group position={[0, 0.26, 0.05]} rotation={[-0.2, 0, 0]}>
            <mesh>
              <sphereGeometry args={[0.54, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.38]} />
              <meshStandardMaterial color={look.hoodie} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.12, 0.5]} rotation={[0.15, 0, 0]} scale={[1, 0.18, 0.7]}>
              <sphereGeometry args={[0.36, 24, 12]} />
              <meshStandardMaterial color={look.hoodie} roughness={0.7} />
            </mesh>
          </group>
        )}

        {/* eyes */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.18, 0.06, 0.43]} scale={[1, eyeS, 1]}>
            <mesh scale={[1, 1, 0.55]}>
              <sphereGeometry args={[0.105, 24, 20]} />
              <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </mesh>
            <mesh position={[pupil[0], pupil[1], 0.045]} scale={[1, 1, 0.5]}>
              <sphereGeometry args={[0.055, 20, 16]} />
              <meshStandardMaterial color="#14101a" roughness={0.2} />
            </mesh>
            <mesh position={[pupil[0] + 0.02, pupil[1] + 0.025, 0.075]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
        {/* brows */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.18, 0.225 + e.browLift * 0.04 + (e.eyes < 0.5 ? -0.02 : 0), 0.46]} rotation={[0, 0, Math.PI / 2 - s * e.browTilt * 0.5]}>
            <capsuleGeometry args={[0.022, 0.13, 6, 10]} />
            <meshStandardMaterial color={look.hair} roughness={0.5} />
          </mesh>
        ))}
        {/* nose */}
        <mesh position={[0, -0.04, 0.5]} scale={[1, 0.85, 0.8]}>
          <sphereGeometry args={[0.032, 16, 12]} />
          <meshStandardMaterial color={look.skin} roughness={0.6} />
        </mesh>
        {/* mouth */}
        <group position={[0, -0.2 - (e.smile < 0 ? e.smile * 0.03 : 0), 0.462]} rotation={[0.12, 0, 0]}>
          {e.open > 0.02 && (
            <mesh scale={[1, Math.max(0.05, e.open) * (e.smile >= 0 ? 0.9 : 0.6), 0.3]} position={[0, -0.02 * e.open, -0.005]}>
              <circleGeometry args={[0.1, 28]} />
              <meshStandardMaterial color="#3b0d16" roughness={0.6} />
            </mesh>
          )}
          <mesh scale={[1, Math.max(0.0001, Math.abs(e.smile)) * (e.smile >= 0 ? -1 : 1), 1]}>
            <torusGeometry args={[0.09, 0.02, 8, 28, Math.PI]} />
            <meshStandardMaterial color="#5a1b26" roughness={0.5} />
          </mesh>
          {e.smile > 0.5 && e.open > 0.1 && (
            <mesh position={[0, -0.015, 0.0]} scale={[1, 0.28, 0.3]}>
              <circleGeometry args={[0.085, 24, Math.PI, Math.PI]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          )}
        </group>
        {/* blush */}
        {e.blush > 0.01 &&
          [-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.31, -0.08, 0.37]} rotation={[0, s * 0.7, 0]}>
              <circleGeometry args={[0.07, 20]} />
              <meshBasicMaterial color={skinDark} transparent opacity={0.45 * e.blush} />
            </mesh>
          ))}
        {/* sweat drop */}
        {e.sweat > 0.01 && (
          <group position={[0.43, 0.12 - fall * 0.2, 0.22]} scale={e.sweat}>
            <mesh>
              <sphereGeometry args={[0.05, 14, 12]} />
              <meshStandardMaterial color="#8fdcff" roughness={0.1} transparent opacity={0.9 * (1 - fall * 0.6)} />
            </mesh>
            <mesh position={[0, 0.06, 0]} scale={[1, 1.4, 1]}>
              <coneGeometry args={[0.04, 0.09, 12]} />
              <meshStandardMaterial color="#8fdcff" roughness={0.1} transparent opacity={0.9 * (1 - fall * 0.6)} />
            </mesh>
          </group>
        )}
        {/* tear */}
        {e.tear > 0.01 && (
          <mesh position={[-0.2, -0.03 - ((frame % 30) / 30) * 0.3, 0.45]} scale={e.tear}>
            <sphereGeometry args={[0.035, 12, 10]} />
            <meshStandardMaterial color="#bff0ff" emissive="#5fc8ff" emissiveIntensity={0.6} roughness={0.05} transparent opacity={0.9 * (1 - (frame % 30) / 40)} />
          </mesh>
        )}
      </group>
    </group>
  );
};
