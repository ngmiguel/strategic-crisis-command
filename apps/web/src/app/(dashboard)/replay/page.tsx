'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { replayApi } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const replaySchema = z.object({
  simulationId: z.string().min(1),
});
type ReplayValues = z.infer<typeof replaySchema>;

export default function ReplayPage() {
  const queryClient = useQueryClient();
  const form = useForm<ReplayValues>({
    resolver: zodResolver(replaySchema),
    defaultValues: { simulationId: '' },
  });
  const replaysQuery = useQuery({
    queryKey: ['replays'],
    queryFn: () => replayApi.list({ page: 1, limit: 50 }),
  });

  const startMutation = useMutation({
    mutationFn: (values: ReplayValues) => replayApi.start(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['replays'] }),
  });
  const playMutation = useMutation({
    mutationFn: (id: string) => replayApi.play(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['replays'] }),
  });
  const pauseMutation = useMutation({
    mutationFn: (id: string) => replayApi.pause(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['replays'] }),
  });
  const completeMutation = useMutation({
    mutationFn: (id: string) => replayApi.complete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['replays'] }),
  });

  return (
    <CommandPage
      routeKey='replay'
      title='Replay Console'
      description='Replay simulation timelines for retrospective analysis and learning.'
      badge='AFTER ACTION'
      scene={<SceneBackdrop variant='replay' />}
    >
      <Card className='glass-panel mb-4'>
        <CardContent className='p-4'>
          <form className='flex items-end gap-3' onSubmit={form.handleSubmit((values) => startMutation.mutate(values))}>
            <div className='w-full space-y-1'>
              <Label>Simulation ID</Label>
              <Input placeholder='Simulation ID' {...form.register('simulationId')} />
            </div>
            <Button type='submit' disabled={startMutation.isPending}>
              {startMutation.isPending ? 'Starting...' : 'Start Replay'}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className='space-y-3'>
        {replaysQuery.data?.data.map((replay) => (
          <Card key={replay.id} className='glass-panel'>
            <CardContent className='flex flex-wrap items-center justify-between gap-3 p-4'>
              <div>
                <p className='font-medium text-slate-100'>Replay #{replay.id.slice(0, 8)}</p>
                <p className='text-sm text-slate-300'>
                  Simulation {replay.simulationId} | Tick {replay.currentTick}
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <Badge>{replay.status}</Badge>
                <Button size='sm' variant='outline' onClick={() => playMutation.mutate(replay.id)}>
                  Play
                </Button>
                <Button size='sm' variant='outline' onClick={() => pauseMutation.mutate(replay.id)}>
                  Pause
                </Button>
                <Button size='sm' variant='destructive' onClick={() => completeMutation.mutate(replay.id)}>
                  Complete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
