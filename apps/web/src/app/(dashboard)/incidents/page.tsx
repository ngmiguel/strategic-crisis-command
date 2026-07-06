'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { crisisApi, incidentApi } from '@/lib/api';

export default function IncidentsPage() {
  const incidentsQuery = useQuery({
    queryKey: ['incidents', 'list'],
    queryFn: () => incidentApi.list({ page: 1, limit: 100 }),
  });

  const crisesQuery = useQuery({
    queryKey: ['crises', 'for-incidents'],
    queryFn: () => crisisApi.list({ page: 1, limit: 100 }),
  });

  const crisisById = useMemo(
    () =>
      Object.fromEntries((crisesQuery.data?.data ?? []).map((crisis) => [crisis.id, crisis.title])),
    [crisesQuery.data?.data]
  );

  const markers = useMemo(
    () =>
      (incidentsQuery.data?.data ?? []).map((incident) => ({
        lat: incident.latitude,
        lon: incident.longitude,
        severity:
          incident.severity === 'LOW'
            ? ('low' as const)
            : incident.severity === 'MEDIUM'
              ? ('medium' as const)
              : incident.severity === 'HIGH'
                ? ('high' as const)
                : ('critical' as const),
        intensity: Math.min(1, incident.impactScore / 100),
      })),
    [incidentsQuery.data?.data]
  );

  return (
    <CommandPage
      routeKey='incidents'
      title='Incident Theatre'
      description='Geo-spatial incident intelligence with strategic impact scoring.'
      badge='INCIDENT GRID'
      scene={<SceneBackdrop variant='incident-map' markers={markers} />}
    >
      <div className='space-y-3'>
        {incidentsQuery.data?.data.map((incident) => (
          <Card key={incident.id} className='glass-panel'>
            <CardContent className='flex flex-wrap items-center justify-between gap-3 p-4'>
              <div>
                <p className='font-medium text-slate-100'>{incident.title}</p>
                <p className='text-sm text-slate-300'>
                  {crisisById[incident.crisisId] ?? 'Unknown Crisis'} - {incident.type}
                </p>
                <p className='text-xs text-slate-400'>
                  ({incident.latitude.toFixed(2)}, {incident.longitude.toFixed(2)})
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <Badge variant='outline'>{incident.severity}</Badge>
                <Badge>{incident.status}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
