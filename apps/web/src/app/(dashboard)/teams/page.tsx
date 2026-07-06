'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { teamApi } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const deploySchema = z.object({
  crisisId: z.string().min(1),
  incidentId: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
});

const recallSchema = z.object({
  crisisId: z.string().min(1),
  reason: z.string().optional(),
});

type DeployValues = z.infer<typeof deploySchema>;
type RecallValues = z.infer<typeof recallSchema>;

export default function TeamsPage() {
  const queryClient = useQueryClient();
  const deployForm = useForm<DeployValues>({ resolver: zodResolver(deploySchema) });
  const recallForm = useForm<RecallValues>({ resolver: zodResolver(recallSchema) });

  const teamsQuery = useQuery({
    queryKey: ['teams'],
    queryFn: () => teamApi.list({ page: 1, limit: 50 }),
  });

  const deployMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: DeployValues }) => teamApi.deploy(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teams'] }),
  });
  const recallMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RecallValues }) => teamApi.recall(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teams'] }),
  });

  return (
    <CommandPage
      routeKey='teams'
      title='Team Deployment'
      description='Deploy and recall specialist teams in response theatres.'
      badge='FIELD OPS'
      scene={<SceneBackdrop variant='teams' />}
    >
      <div className='space-y-3'>
        {teamsQuery.data?.data.map((team) => (
          <Card key={team.id} className='glass-panel'>
            <CardContent className='space-y-3 p-4'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div>
                  <p className='font-medium text-slate-100'>{team.name}</p>
                  <p className='text-sm text-slate-300'>
                    {team.specialty} | Capacity {team.capacity} | Efficiency {team.efficiency}%
                  </p>
                </div>
                <Badge>{team.status}</Badge>
              </div>
              <div className='grid gap-3 md:grid-cols-2'>
                <form
                  className='grid gap-2 rounded-md border border-cyan-500/20 bg-slate-900/70 p-3'
                  onSubmit={deployForm.handleSubmit((payload) => deployMutation.mutate({ id: team.id, payload }))}
                >
                  <Label>Deploy</Label>
                  <Input placeholder='Crisis ID' {...deployForm.register('crisisId')} />
                  <Input placeholder='Incident ID' {...deployForm.register('incidentId')} />
                  <div className='grid grid-cols-2 gap-2'>
                    <Input type='number' step='0.01' placeholder='Lat' {...deployForm.register('latitude')} />
                    <Input type='number' step='0.01' placeholder='Lon' {...deployForm.register('longitude')} />
                  </div>
                  <Button type='submit' size='sm'>
                    Deploy
                  </Button>
                </form>
                <form
                  className='grid gap-2 rounded-md border border-violet-500/20 bg-slate-900/70 p-3'
                  onSubmit={recallForm.handleSubmit((payload) => recallMutation.mutate({ id: team.id, payload }))}
                >
                  <Label>Recall</Label>
                  <Input placeholder='Crisis ID' {...recallForm.register('crisisId')} />
                  <Input placeholder='Reason' {...recallForm.register('reason')} />
                  <Button type='submit' variant='outline' size='sm'>
                    Recall
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
