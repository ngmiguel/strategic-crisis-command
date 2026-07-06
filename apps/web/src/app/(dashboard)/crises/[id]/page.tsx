'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { useWebsocket } from '@/hooks/use-websocket';
import { formatDate, formatScore } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  crisisApi,
  eventApi,
  incidentApi,
  journalApi,
  objectiveApi,
  scoringApi,
  simulationApi,
} from '@/lib/api';

export default function CrisisDetailPage() {
  const params = useParams<{ id: string }>();
  const crisisId = params.id;
  const ws = useWebsocket({ crisisId, enabled: Boolean(crisisId) });

  const crisisQuery = useQuery({
    queryKey: ['crisis', crisisId],
    queryFn: () => crisisApi.getById(crisisId),
    enabled: Boolean(crisisId),
  });
  const incidentsQuery = useQuery({
    queryKey: ['incidents', crisisId],
    queryFn: () => incidentApi.list({ crisisId, limit: 50, page: 1 }),
    enabled: Boolean(crisisId),
  });
  const objectivesQuery = useQuery({
    queryKey: ['objectives', crisisId],
    queryFn: () => objectiveApi.list({ crisisId, limit: 50, page: 1 }),
    enabled: Boolean(crisisId),
  });
  const simulationsQuery = useQuery({
    queryKey: ['simulations', crisisId],
    queryFn: () => simulationApi.list({ crisisId, limit: 20, page: 1 }),
    enabled: Boolean(crisisId),
  });
  const scoringQuery = useQuery({
    queryKey: ['scores', crisisId],
    queryFn: () => scoringApi.list({ crisisId, limit: 20, page: 1 }),
    enabled: Boolean(crisisId),
  });
  const journalQuery = useQuery({
    queryKey: ['journal', crisisId],
    queryFn: () => journalApi.list({ crisisId, limit: 100, page: 1 }),
    enabled: Boolean(crisisId),
  });
  const eventsQuery = useQuery({
    queryKey: ['events', crisisId],
    queryFn: () => eventApi.list({ crisisId, limit: 50, page: 1 }),
    enabled: Boolean(crisisId),
  });

  return (
    <CommandPage
      routeKey={`crisis-${crisisId}`}
      title={crisisQuery.data?.title ?? 'Crisis Detail'}
      description='Integrated command intelligence per crisis theatre.'
      badge={crisisQuery.data?.status ?? 'DETAIL'}
      scene={<SceneBackdrop variant='dashboard' />}
    >
      <Tabs defaultValue='overview'>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='incidents'>Incidents</TabsTrigger>
          <TabsTrigger value='objectives'>Objectives</TabsTrigger>
          <TabsTrigger value='simulation'>Simulation</TabsTrigger>
          <TabsTrigger value='scoring'>Scoring</TabsTrigger>
          <TabsTrigger value='journal'>Journal</TabsTrigger>
        </TabsList>

        <TabsContent value='overview'>
          <div className='grid gap-4 md:grid-cols-3'>
            <Card className='glass-panel'>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm text-slate-300'>Severity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className='font-display text-2xl text-cyan-100'>{crisisQuery.data?.severity ?? '-'}</p>
              </CardContent>
            </Card>
            <Card className='glass-panel'>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm text-slate-300'>Events Captured</CardTitle>
              </CardHeader>
              <CardContent>
                <p className='font-display text-2xl text-violet-100'>{eventsQuery.data?.data.length ?? 0}</p>
              </CardContent>
            </Card>
            <Card className='glass-panel'>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm text-slate-300'>WebSocket</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant={ws.isConnected ? 'default' : 'destructive'}>
                  {ws.isConnected ? 'Connected' : 'Disconnected'}
                </Badge>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value='incidents'>
          <div className='space-y-3'>
            {incidentsQuery.data?.data.map((incident) => (
              <Card key={incident.id} className='glass-panel'>
                <CardContent className='flex items-center justify-between p-4'>
                  <div>
                    <p className='font-medium text-slate-100'>{incident.title}</p>
                    <p className='text-sm text-slate-300'>{incident.description}</p>
                  </div>
                  <Badge>{incident.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='objectives'>
          <div className='space-y-3'>
            {objectivesQuery.data?.data.map((objective) => (
              <Card key={objective.id} className='glass-panel'>
                <CardContent className='flex items-center justify-between p-4'>
                  <div>
                    <p className='font-medium text-slate-100'>{objective.title}</p>
                    <p className='text-sm text-slate-300'>
                      {objective.currentValue}/{objective.targetValue}
                    </p>
                  </div>
                  <Badge variant='outline'>{objective.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='simulation'>
          <div className='space-y-3'>
            {simulationsQuery.data?.data.map((simulation) => (
              <Card key={simulation.id} className='glass-panel'>
                <CardContent className='flex items-center justify-between p-4'>
                  <div>
                    <p className='font-medium text-slate-100'>Simulation #{simulation.id.slice(0, 8)}</p>
                    <p className='text-sm text-slate-300'>Ticks: {simulation.tickCount}</p>
                  </div>
                  <Badge>{simulation.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='scoring'>
          <div className='space-y-3'>
            {scoringQuery.data?.data.map((score) => (
              <Card key={score.id} className='glass-panel'>
                <CardContent className='p-4'>
                  <p className='font-medium text-slate-100'>Overall: {formatScore(score.overallScore)}</p>
                  <p className='text-sm text-slate-300'>
                    Efficiency {formatScore(score.efficiencyScore)} | Speed {formatScore(score.speedScore)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='journal'>
          <div className='space-y-3'>
            {journalQuery.data?.data.map((entry) => (
              <Card key={entry.id} className='glass-panel'>
                <CardContent className='p-4'>
                  <div className='mb-1 flex items-center justify-between text-xs text-slate-400'>
                    <span>{entry.type}</span>
                    <span>{formatDate(entry.createdAt)}</span>
                  </div>
                  <p className='text-sm text-slate-100'>{entry.message}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </CommandPage>
  );
}
