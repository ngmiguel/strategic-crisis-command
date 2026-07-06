'use client';

import * as React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FloatingPanelsProps {
  panels?: Array<{
    title: string;
    value: string;
    color?: string;
  }>;
}

const defaultPanels = [
  { title: 'Threat Index', value: '74%', color: '#22d3ee' },
  { title: 'Containment', value: '58%', color: '#818cf8' },
  { title: 'Signal Drift', value: '+12%', color: '#f97316' },
];

export function FloatingPanels({ panels = defaultPanels }: FloatingPanelsProps) {
  const groupRef = React.useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.28) * 0.18;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.12;
  });

  return (
    <group ref={groupRef} position={[0, 0.2, -1.8]}>
      {panels.map((panel, index) => {
        const offset = index - (panels.length - 1) / 2;
        return (
          <group key={panel.title} position={[offset * 1.7, Math.sin(index * 1.3) * 0.25, -Math.abs(offset) * 0.2]}>
            <RoundedBox args={[1.35, 0.78, 0.08]} radius={0.08} smoothness={4}>
              <meshStandardMaterial
                color='#0f172a'
                roughness={0.4}
                metalness={0.6}
                emissive={panel.color ?? '#22d3ee'}
                emissiveIntensity={0.2}
                transparent
                opacity={0.85}
              />
            </RoundedBox>
            <Text position={[0, 0.14, 0.05]} fontSize={0.09} color='#cbd5e1' anchorX='center' anchorY='middle'>
              {panel.title}
            </Text>
            <Text
              position={[0, -0.1, 0.05]}
              fontSize={0.18}
              color={panel.color ?? '#22d3ee'}
              anchorX='center'
              anchorY='middle'
            >
              {panel.value}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
