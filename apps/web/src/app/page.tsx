'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Radar, ShieldCheck, Workflow } from 'lucide-react';

import { PageTransition } from '@/components/motion/page-transition';
import { StaggerChildren, StaggerItem } from '@/components/motion/stagger-children';
import { CommandGrid } from '@/components/three/command-grid';
import { HolographicGlobe } from '@/components/three/holographic-globe';
import { ParticleField } from '@/components/three/particle-field';
import { SceneCanvas } from '@/components/three/scene-canvas';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function LandingPage() {
  return (
    <PageTransition routeKey='landing'>
      <main className='relative min-h-screen overflow-hidden bg-slate-950 px-6 py-10 text-slate-50 md:px-10'>
        <div className='absolute inset-0 opacity-80'>
          <SceneCanvas className='h-full rounded-none border-none'>
            <ParticleField count={1800} spread={18} />
            <HolographicGlobe />
            <CommandGrid size={36} divisions={36} />
          </SceneCanvas>
        </div>

        <div className='absolute inset-0 bg-gradient-to-br from-slate-950/80 via-slate-950/65 to-slate-950/90' />

        <div className='relative mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center'>
          <StaggerChildren className='grid w-full gap-6 lg:grid-cols-[1.4fr_1fr]'>
            <StaggerItem>
              <div className='space-y-6'>
                <Badge variant='glow' className='font-mono tracking-wider'>
                  SCOP // LIVE COMMAND GRID
                </Badge>
                <motion.h1
                  className='font-display text-4xl leading-tight text-cyan-100 md:text-6xl'
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  Strategic Crisis Operations Platform
                </motion.h1>
                <motion.p
                  className='max-w-2xl text-lg text-slate-200/90 md:text-xl'
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  Coordinate incidents, deploy teams, and run high-fidelity simulation loops from a
                  unified command center.
                </motion.p>
                <div className='flex flex-wrap gap-3'>
                  <Button asChild size='lg'>
                    <Link href='/login'>Enter Command</Link>
                  </Button>
                  <Button asChild variant='outline' size='lg'>
                    <Link href='/register'>Create Operator Account</Link>
                  </Button>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <Card className='glass-panel'>
                <CardContent className='space-y-4 p-6'>
                  <div className='flex items-center gap-3 rounded-lg border border-cyan-500/25 bg-slate-900/70 p-3'>
                    <Radar className='size-5 text-cyan-300' />
                    <div>
                      <p className='font-medium text-cyan-100'>Real-Time Awareness</p>
                      <p className='text-sm text-slate-300'>Live crisis telemetry and incident mapping.</p>
                    </div>
                  </div>
                  <div className='flex items-center gap-3 rounded-lg border border-violet-500/25 bg-slate-900/70 p-3'>
                    <Workflow className='size-5 text-violet-300' />
                    <div>
                      <p className='font-medium text-violet-100'>Decision Workflows</p>
                      <p className='text-sm text-slate-300'>Structured response, objective tracking, scoring.</p>
                    </div>
                  </div>
                  <div className='flex items-center gap-3 rounded-lg border border-emerald-500/25 bg-slate-900/70 p-3'>
                    <ShieldCheck className='size-5 text-emerald-300' />
                    <div>
                      <p className='font-medium text-emerald-100'>Operational Resilience</p>
                      <p className='text-sm text-slate-300'>Simulation + replay for command readiness.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          </StaggerChildren>
        </div>
      </main>
    </PageTransition>
  );
}
