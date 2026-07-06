'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { CommandPage } from '@/app/_components/command-page';
import { CommandGrid } from '@/components/three/command-grid';
import { CrisisOrb } from '@/components/three/crisis-orb';
import { ParticleField } from '@/components/three/particle-field';
import { SceneCanvas } from '@/components/three/scene-canvas';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { crisisApi, incidentApi, simulationApi } from '@/lib/api';

export default function DashboardPage() {
  const crisesQuery = useQuery({
    queryKey: ['crises', 'overview'],
    queryFn: () => crisisApi.list({ page: 1, limit: 50 }),
  });
  const incidentsQuery = useQuery({
    queryKey: ['incidents', 'overview'],
    queryFn: () => incidentApi.list({ page: 1, limit: 50 }),
  });
  const simulationsQuery = useQuery({
    queryKey: ['simulations', 'overview'],
    queryFn: () => simulationApi.list({ page: 1, limit: 50 }),
  });

  const stats = useMemo(() => {
    const crises = crisesQuery.data?.data ?? [];
    const incidents = incidentsQuery.data?.data ?? [];
    const simulations = simulationsQuery.data?.data ?? [];
    return {
      activeCrises: crises.filter((c) => c.status === 'ACTIVE').length,
      openIncidents: incidents.filter((i) => i.status !== 'RESOLVED' && i.status !== 'CLOSED').length,
      runningSimulations: simulations.filter((s) => s.status === 'RUNNING').length,
      totalCrises: crises.length,
    };
  }, [crisesQuery.data?.data, incidentsQuery.data?.data, simulationsQuery.data?.data]);

  return (
    <CommandPage
      routeKey='dashboard'
      title='Operational Overview'
      description='Real-time strategic posture across crises, incidents, and simulations.'
      badge='GLOBAL'
      scene={
        <SceneCanvas className='h-[280px]'>
          <ParticleField count={1400} spread={14} />
          <CrisisOrb severity='critical' />
          <CommandGrid size={28} divisions={28} />
        </SceneCanvas>
      }
    >
      <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
        <Card className='glass-panel'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm text-slate-300'>Active Crises</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='font-display text-3xl text-cyan-100'>{stats.activeCrises}</p>
          </CardContent>
        </Card>
        <Card className='glass-panel'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm text-slate-300'>Open Incidents</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='font-display text-3xl text-violet-100'>{stats.openIncidents}</p>
          </CardContent>
        </Card>
        <Card className='glass-panel'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm text-slate-300'>Running Simulations</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='font-display text-3xl text-emerald-100'>{stats.runningSimulations}</p>
          </CardContent>
        </Card>
        <Card className='glass-panel'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm text-slate-300'>Total Crises Tracked</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='font-display text-3xl text-amber-100'>{stats.totalCrises}</p>
          </CardContent>
        </Card>
      </div>
      <Card className='glass-panel mt-4'>
        <CardHeader>
          <CardTitle className='text-cyan-100'>System Feed</CardTitle>
        </CardHeader>
        <CardContent className='space-y-3'>
          {crisesQuery.isLoading || incidentsQuery.isLoading || simulationsQuery.isLoading ? (
            <p className='text-slate-300'>Loading command telemetry...</p>
          ) : null}
          {crisesQuery.data?.data.slice(0, 5).map((crisis) => (
            <div key={crisis.id} className='flex items-center justify-between rounded-md border border-cyan-500/20 bg-slate-900/70 p-3'>
              <div>
                <p className='font-medium text-slate-100'>{crisis.title}</p>
                <p className='text-xs text-slate-400'>{crisis.description}</p>
              </div>
              <Badge variant={crisis.status === 'ACTIVE' ? 'default' : 'outline'}>{crisis.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </CommandPage>
  );
}
