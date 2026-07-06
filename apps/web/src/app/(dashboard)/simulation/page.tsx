'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { simulationApi } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const startSchema = z.object({
  crisisId: z.string().min(1),
  eventProbability: z.coerce.number().min(0).max(1).optional(),
});

type StartValues = z.infer<typeof startSchema>;

export default function SimulationPage() {
  const queryClient = useQueryClient();
  const form = useForm<StartValues>({
    resolver: zodResolver(startSchema),
    defaultValues: { crisisId: '', eventProbability: 0.5 },
  });

  const simulationsQuery = useQuery({
    queryKey: ['simulations'],
    queryFn: () => simulationApi.list({ page: 1, limit: 30 }),
  });

  const startMutation = useMutation({
    mutationFn: (values: StartValues) => simulationApi.start(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['simulations'] }),
  });
  const pauseMutation = useMutation({
    mutationFn: (id: string) => simulationApi.pause(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['simulations'] }),
  });
  const resumeMutation = useMutation({
    mutationFn: (id: string) => simulationApi.resume(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['simulations'] }),
  });
  const stopMutation = useMutation({
    mutationFn: (id: string) => simulationApi.stop(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['simulations'] }),
  });

  return (
    <CommandPage
      routeKey='simulation'
      title='Simulation Control'
      description='Run tactical simulations and control execution lifecycle.'
      badge='SIM OPS'
      scene={<SceneBackdrop variant='simulation' />}
    >
      <Card className='glass-panel mb-4'>
        <CardContent className='p-4'>
          <form className='grid gap-3 md:grid-cols-3' onSubmit={form.handleSubmit((values) => startMutation.mutate(values))}>
            <div className='space-y-1'>
              <Label>Crisis ID</Label>
              <Input placeholder='Crisis ID' {...form.register('crisisId')} />
            </div>
            <div className='space-y-1'>
              <Label>Event Probability (0-1)</Label>
              <Input type='number' step='0.01' min={0} max={1} {...form.register('eventProbability')} />
            </div>
            <div className='flex items-end'>
              <Button className='w-full' type='submit' disabled={startMutation.isPending}>
                {startMutation.isPending ? 'Starting...' : 'Start Simulation'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <div className='space-y-3'>
        {simulationsQuery.data?.data.map((simulation) => (
          <Card key={simulation.id} className='glass-panel'>
            <CardContent className='flex flex-wrap items-center justify-between gap-3 p-4'>
              <div>
                <p className='font-medium text-slate-100'>Simulation #{simulation.id.slice(0, 8)}</p>
                <p className='text-sm text-slate-300'>
                  Crisis {simulation.crisisId} | Tick {simulation.tickCount}
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <Badge>{simulation.status}</Badge>
                <Button size='sm' variant='outline' onClick={() => pauseMutation.mutate(simulation.id)}>
                  Pause
                </Button>
                <Button size='sm' variant='outline' onClick={() => resumeMutation.mutate(simulation.id)}>
                  Resume
                </Button>
                <Button size='sm' variant='destructive' onClick={() => stopMutation.mutate(simulation.id)}>
                  Stop
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
