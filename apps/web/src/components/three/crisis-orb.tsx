'use client';

import * as React from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type Severity = 'low' | 'moderate' | 'high' | 'critical';

interface CrisisOrbProps {
  severity?: Severity;
}

const severityPalette: Record<Severity, { base: string; emissive: string }> = {
  low: { base: '#22d3ee', emissive: '#06b6d4' },
  moderate: { base: '#818cf8', emissive: '#6366f1' },
  high: { base: '#fb7185', emissive: '#f43f5e' },
  critical: { base: '#f97316', emissive: '#ef4444' },
};

export function CrisisOrb({ severity = 'low' }: CrisisOrbProps) {
  const orbRef = React.useRef<THREE.Mesh>(null);
  const haloRef = React.useRef<THREE.Mesh>(null);
  const palette = severityPalette[severity];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 2.6) * 0.08;

    if (orbRef.current) {
      orbRef.current.scale.setScalar(pulse);
      orbRef.current.rotation.y += 0.008;
      orbRef.current.rotation.x += 0.003;
    }

    if (haloRef.current) {
      const haloPulse = 1 + Math.sin(t * 1.8) * 0.15;
      haloRef.current.scale.setScalar(haloPulse);
    }
  });

  return (
    <group>
      <mesh ref={orbRef}>
        <icosahedronGeometry args={[1.05, 5]} />
        <meshStandardMaterial
          color={palette.base}
          emissive={palette.emissive}
          emissiveIntensity={1.25}
          roughness={0.22}
          metalness={0.6}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh ref={haloRef}>
        <sphereGeometry args={[1.5, 48, 48]} />
        <meshBasicMaterial color={palette.emissive} transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}
