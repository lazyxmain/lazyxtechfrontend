import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/** Moves the 3D camera each frame (Remotion renders frames deterministically, so this is driven by props). */
export const CameraRig: React.FC<{ position: [number, number, number]; target: [number, number, number]; roll?: number; fov?: number }> = ({ position, target, roll = 0, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(new THREE.Vector3(...target));
    if (fov && camera.fov !== fov) { camera.fov = fov; }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};
