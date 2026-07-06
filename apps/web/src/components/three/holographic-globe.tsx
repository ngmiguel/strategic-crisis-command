'use client';

import * as React from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface IncidentMarker {
  lat: number;
  lon: number;
  severity: Severity;
  intensity?: number;
}

interface HolographicGlobeProps {
  radius?: number;
  markers?: IncidentMarker[];
}

const severityColor: Record<Severity, string> = {
  low: '#22d3ee',
  medium: '#818cf8',
  high: '#f97316',
  critical: '#ef4444',
};

function latLonToVector3(lat: number, lon: number, radius: number) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function HolographicGlobe({ radius = 2.2, markers = [] }: HolographicGlobeProps) {
  const groupRef = React.useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.22;
    groupRef.current.rotation.x = Math.sin(Date.now() * 0.00015) * 0.08;
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[radius, 48, 48]} />
        <meshStandardMaterial
          color='#22d3ee'
          wireframe
          transparent
          opacity={0.35}
          emissive='#0891b2'
          emissiveIntensity={0.8}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[radius * 0.99, 32, 32]} />
        <meshStandardMaterial color='#0f172a' transparent opacity={0.24} emissive='#0e7490' emissiveIntensity={0.5} />
      </mesh>

      {markers.map((marker, index) => {
        const point = latLonToVector3(marker.lat, marker.lon, radius * 1.04);
        const size = 0.04 + (marker.intensity ?? 0.5) * 0.08;
        return (
          <group key={`${marker.lat}-${marker.lon}-${index}`} position={[point.x, point.y, point.z]}>
            <mesh>
              <sphereGeometry args={[size, 12, 12]} />
              <meshStandardMaterial
                color={severityColor[marker.severity]}
                emissive={severityColor[marker.severity]}
                emissiveIntensity={1.8}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[size * 1.7, 12, 12]} />
              <meshBasicMaterial color={severityColor[marker.severity]} transparent opacity={0.2} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
