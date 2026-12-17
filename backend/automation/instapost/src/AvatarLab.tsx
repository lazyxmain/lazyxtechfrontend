import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { CameraRig } from './components/CameraRig';
import { Avatar, neutralExpr, neutralPose } from './avatar/Avatar';
import { defaultProps, H, W } from './theme';

export const AvatarLab: React.FC = () => {
  const frame = useCurrentFrame();
  const moods = [
    { ...neutralExpr, smile: -0.9, browTilt: 1, browLift: -0.3, eyes: 0.7, sweat: 1, tear: 1 },
    { ...neutralExpr, smile: 1, open: 0.8, browLift: 0.8, blush: 1, eyes: 1 },
    { ...neutralExpr, smile: -0.3, browTilt: -0.8, eyes: 0.8, open: 0.2 },
  ];
  const e = moods[Math.floor(frame / 30) % 3];
  return (
    <AbsoluteFill style={{ background: '#101826' }}>
      <ThreeCanvas width={W} height={H} camera={{ position: [0, 1.7, 3.2], fov: 32 }}>
        <CameraRig position={[0, 1.65, 3.4]} target={[0, 1.45, 0]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 3, 4]} intensity={2.2} />
        <directionalLight position={[-3, 2, -2]} intensity={1.4} color="#04CFA5" />
        <group position={[0, -0.2, 0]}>
          <Avatar frame={frame} expr={e} pose={neutralPose} look={defaultProps.look} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
