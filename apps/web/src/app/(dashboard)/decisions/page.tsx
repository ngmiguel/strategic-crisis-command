'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { decisionApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const decisionSchema = z.object({
  crisisId: z.string().min(1),
  incidentId: z.string().optional(),
  teamId: z.string().optional(),
  type: z.enum([
    'ALLOCATE_RESOURCE',
    'DEPLOY_TEAM',
    'ESCALATE',
    'CONTAIN',
    'EVACUATE',
    'COMMUNICATE',
    'NEGOTIATE',
    'INVESTIGATE',
    'CUSTOM',
  ]),
  title: z.string().min(3),
  description: z.string().min(8),
});

type DecisionValues = z.infer<typeof decisionSchema>;

export default function DecisionsPage() {
  const queryClient = useQueryClient();
  const form = useForm<DecisionValues>({
    resolver: zodResolver(decisionSchema),
    defaultValues: { crisisId: '', incidentId: '', teamId: '', type: 'CUSTOM', title: '', description: '' },
  });

  const decisionsQuery = useQuery({
    queryKey: ['decisions'],
    queryFn: () => decisionApi.list({ page: 1, limit: 50 }),
  });

  const makeMutation = useMutation({
    mutationFn: (values: DecisionValues) =>
      decisionApi.make({
        ...values,
        incidentId: values.incidentId || null,
        teamId: values.teamId || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decisions'] });
      form.reset();
    },
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, outcome }: { id: string; outcome: 'SUCCESS' | 'PARTIAL' | 'FAILURE' }) =>
      decisionApi.resolve(id, { outcome }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['decisions'] }),
  });

  return (
    <CommandPage
      routeKey='decisions'
      title='Decision Matrix'
      description='Capture, resolve, and analyze command decisions.'
      badge='C2'
      scene={<SceneBackdrop variant='decisions' />}
    >
      <Card className='glass-panel mb-4'>
        <CardContent className='p-4'>
          <form className='grid gap-3 md:grid-cols-2' onSubmit={form.handleSubmit((values) => makeMutation.mutate(values))}>
            <Input placeholder='Crisis ID' {...form.register('crisisId')} />
            <Input placeholder='Incident ID (optional)' {...form.register('incidentId')} />
            <Input placeholder='Team ID (optional)' {...form.register('teamId')} />
            <Select value={form.watch('type')} onValueChange={(value) => form.setValue('type', value as DecisionValues['type'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='ALLOCATE_RESOURCE'>ALLOCATE_RESOURCE</SelectItem>
                <SelectItem value='DEPLOY_TEAM'>DEPLOY_TEAM</SelectItem>
                <SelectItem value='ESCALATE'>ESCALATE</SelectItem>
                <SelectItem value='CONTAIN'>CONTAIN</SelectItem>
                <SelectItem value='EVACUATE'>EVACUATE</SelectItem>
                <SelectItem value='COMMUNICATE'>COMMUNICATE</SelectItem>
                <SelectItem value='NEGOTIATE'>NEGOTIATE</SelectItem>
                <SelectItem value='INVESTIGATE'>INVESTIGATE</SelectItem>
                <SelectItem value='CUSTOM'>CUSTOM</SelectItem>
              </SelectContent>
            </Select>
            <div className='md:col-span-2'>
              <Input placeholder='Decision title' {...form.register('title')} />
            </div>
            <div className='md:col-span-2 space-y-1'>
              <Label>Description</Label>
              <textarea
                className='min-h-24 w-full rounded-md border border-cyan-500/30 bg-slate-950/70 p-2 text-sm text-slate-100'
                {...form.register('description')}
              />
            </div>
            <Button className='md:col-span-2' type='submit' disabled={makeMutation.isPending}>
              {makeMutation.isPending ? 'Submitting...' : 'Make Decision'}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className='space-y-3'>
        {decisionsQuery.data?.data.map((decision) => (
          <Card key={decision.id} className='glass-panel'>
            <CardContent className='space-y-2 p-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='font-medium text-slate-100'>{decision.title}</p>
                  <p className='text-sm text-slate-300'>{decision.description}</p>
                </div>
                <Badge>{decision.outcome}</Badge>
              </div>
              <p className='text-xs text-slate-400'>{formatDate(decision.decidedAt)}</p>
              {decision.outcome === 'PENDING' ? (
                <div className='flex gap-2'>
                  <Button size='sm' variant='outline' onClick={() => resolveMutation.mutate({ id: decision.id, outcome: 'SUCCESS' })}>
                    Mark Success
                  </Button>
                  <Button size='sm' variant='outline' onClick={() => resolveMutation.mutate({ id: decision.id, outcome: 'PARTIAL' })}>
                    Mark Partial
                  </Button>
                  <Button size='sm' variant='destructive' onClick={() => resolveMutation.mutate({ id: decision.id, outcome: 'FAILURE' })}>
                    Mark Failure
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
