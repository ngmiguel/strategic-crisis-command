'use client';

import { CommandGrid } from '@/components/three/command-grid';
import { CrisisOrb } from '@/components/three/crisis-orb';
import { FloatingPanels } from '@/components/three/floating-panels';
import { HolographicGlobe, type IncidentMarker } from '@/components/three/holographic-globe';
import { ParticleField } from '@/components/three/particle-field';
import { SceneCanvas } from '@/components/three/scene-canvas';

export type SceneVariant =
  | 'dashboard'
  | 'crises'
  | 'incident-map'
  | 'resources'
  | 'teams'
  | 'objectives'
  | 'decisions'
  | 'simulation'
  | 'scoring'
  | 'journal'
  | 'replay'
  | 'auth';

interface SceneBackdropProps {
  variant: SceneVariant;
  markers?: IncidentMarker[];
}

export function SceneBackdrop({ variant, markers = [] }: SceneBackdropProps) {
  if (variant === 'incident-map') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={1200} spread={13} />
        <HolographicGlobe markers={markers} />
        <CommandGrid size={26} divisions={26} />
      </SceneCanvas>
    );
  }

  if (variant === 'resources') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={1000} spread={12} />
        <FloatingPanels
          panels={[
            { title: 'Reserves', value: '82%', color: '#22d3ee' },
            { title: 'Burn Rate', value: '31%', color: '#f97316' },
            { title: 'Coverage', value: '94%', color: '#10b981' },
          ]}
        />
        <CommandGrid size={22} divisions={22} />
      </SceneCanvas>
    );
  }

  if (variant === 'teams') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={900} spread={12} />
        <HolographicGlobe radius={1.8} />
        <FloatingPanels
          panels={[
            { title: 'Deployable', value: '11', color: '#22d3ee' },
            { title: 'On Mission', value: '7', color: '#818cf8' },
            { title: 'RTB ETA', value: '18m', color: '#f59e0b' },
          ]}
        />
      </SceneCanvas>
    );
  }

  if (variant === 'simulation') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={1100} spread={14} />
        <CrisisOrb severity='moderate' />
        <CommandGrid size={24} divisions={24} />
      </SceneCanvas>
    );
  }

  if (variant === 'decisions') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={1100} spread={11} />
        <CrisisOrb severity='high' />
        <FloatingPanels />
      </SceneCanvas>
    );
  }

  if (variant === 'scoring') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={900} spread={12} />
        <HolographicGlobe radius={1.9} />
        <FloatingPanels
          panels={[
            { title: 'Efficiency', value: '87%', color: '#22d3ee' },
            { title: 'Cost', value: '72%', color: '#8b5cf6' },
            { title: 'Speed', value: '79%', color: '#10b981' },
          ]}
        />
      </SceneCanvas>
    );
  }

  if (variant === 'journal') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={1200} spread={12} />
        <CommandGrid size={25} divisions={25} />
        <FloatingPanels
          panels={[
            { title: 'Entries', value: 'Live', color: '#22d3ee' },
            { title: 'Alerts', value: 'Synced', color: '#ef4444' },
            { title: 'Latency', value: '42ms', color: '#818cf8' },
          ]}
        />
      </SceneCanvas>
    );
  }

  if (variant === 'replay') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={900} spread={12} />
        <HolographicGlobe radius={1.7} />
        <CommandGrid size={24} divisions={24} />
      </SceneCanvas>
    );
  }

  if (variant === 'auth') {
    return (
      <SceneCanvas className='h-full min-h-[340px]'>
        <ParticleField count={1000} spread={13} />
        <HolographicGlobe radius={1.8} />
        <CommandGrid size={26} divisions={26} />
      </SceneCanvas>
    );
  }

  if (variant === 'crises') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={1200} spread={12} />
        <CommandGrid size={28} divisions={28} />
        <FloatingPanels />
      </SceneCanvas>
    );
  }

  if (variant === 'objectives') {
    return (
      <SceneCanvas className='h-[280px]'>
        <ParticleField count={1050} spread={12} />
        <CommandGrid size={26} divisions={26} />
        <FloatingPanels
          panels={[
            { title: 'Objectives', value: '14', color: '#22d3ee' },
            { title: 'On Track', value: '79%', color: '#10b981' },
            { title: 'Risk', value: '21%', color: '#ef4444' },
          ]}
        />
      </SceneCanvas>
    );
  }

  return (
    <SceneCanvas className='h-[280px]'>
      <ParticleField count={1200} spread={14} />
      <HolographicGlobe radius={2} />
      <FloatingPanels />
    </SceneCanvas>
  );
}
