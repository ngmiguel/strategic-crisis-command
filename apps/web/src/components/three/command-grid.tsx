'use client';

import * as React from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CommandGridProps {
  size?: number;
  divisions?: number;
}

export function CommandGrid({ size = 42, divisions = 42 }: CommandGridProps) {
  const gridRef = React.useRef<THREE.GridHelper>(null);
  const scanRef = React.useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (gridRef.current) {
      const opacity = 0.24 + (Math.sin(t * 1.25) + 1) * 0.05;
      const material = gridRef.current.material as THREE.Material | THREE.Material[];
      if (Array.isArray(material)) {
        material.forEach((m) => {
          m.opacity = opacity;
          m.transparent = true;
        });
      } else {
        material.opacity = opacity;
        material.transparent = true;
      }
    }
    if (scanRef.current) {
      scanRef.current.position.z = ((t * 2.4) % 18) - 9;
      scanRef.current.material.opacity = 0.12 + (Math.sin(t * 3) + 1) * 0.05;
    }
  });

  return (
    <group position={[0, -2.1, 0]}>
      <gridHelper ref={gridRef} args={[size, divisions, '#22d3ee', '#0e7490']} rotation={[0, 0, 0]} />

      <mesh ref={scanRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[size * 0.95, 0.75]} />
        <meshBasicMaterial color='#67e8f9' transparent opacity={0.16} />
      </mesh>
    </group>
  );
}
