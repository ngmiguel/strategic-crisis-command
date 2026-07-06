'use client';

import * as React from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

import { cn } from '@/lib/utils';

interface SceneCanvasProps {
  children: React.ReactNode;
  className?: string;
}

export function SceneCanvas({ children, className }: SceneCanvasProps) {
  return (
    <div className={cn('h-full w-full overflow-hidden rounded-xl border border-cyan-500/20 bg-slate-950/90', className)}>
      <Canvas camera={{ position: [0, 2.5, 7], fov: 48 }}>
        <color attach='background' args={['#020617']} />
        <fog attach='fog' args={['#020617', 6, 28]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 8, 4]} intensity={1.1} color='#60a5fa' />
        <pointLight position={[-8, 3, -5]} intensity={1.6} color='#22d3ee' />
        <pointLight position={[7, 3, 6]} intensity={1.2} color='#8b5cf6' />

        <React.Suspense fallback={null}>
          <Stars
            radius={120}
            depth={50}
            count={2500}
            factor={4.5}
            fade
            speed={0.5}
            saturation={0}
          />
          {children}
        </React.Suspense>
      </Canvas>
    </div>
  );
}

export const sceneTheme = {
  cyan: new THREE.Color('#22d3ee'),
  violet: new THREE.Color('#8b5cf6'),
  red: new THREE.Color('#ef4444'),
};
