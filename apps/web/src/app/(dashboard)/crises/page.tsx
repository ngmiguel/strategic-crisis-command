'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { useToast } from '@/components/ui/toast';
import { crisisApi } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const crisisSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  commanderId: z.string().min(1),
});

type CrisisFormValues = z.infer<typeof crisisSchema>;

export default function CrisesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const form = useForm<CrisisFormValues>({
    resolver: zodResolver(crisisSchema),
    defaultValues: {
      title: '',
      description: '',
      severity: 'MEDIUM',
      commanderId: '',
    },
  });

  const crisesQuery = useQuery({
    queryKey: ['crises', 'list'],
    queryFn: () => crisisApi.list({ page: 1, limit: 50 }),
  });

  const createMutation = useMutation({
    mutationFn: (values: CrisisFormValues) => crisisApi.create(values),
    onSuccess: () => {
      toast({ title: 'Crisis created', description: 'Crisis room initialized successfully.' });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['crises'] });
    },
    onError: (error) =>
      toast({
        title: 'Creation failed',
        description: error instanceof Error ? error.message : 'Could not create crisis.',
        variant: 'destructive',
      }),
  });

  const transitionMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'activate' | 'pause' | 'resolve' }) => {
      if (action === 'activate') return crisisApi.activate(id);
      if (action === 'pause') return crisisApi.pause(id);
      return crisisApi.resolve(id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crises'] }),
    onError: (error) =>
      toast({
        title: 'Status update failed',
        description: error instanceof Error ? error.message : 'Unable to update crisis.',
        variant: 'destructive',
      }),
  });

  return (
    <CommandPage
      routeKey='crises'
      title='Crisis Management'
      description='Create, monitor, and transition active strategic crises.'
      badge='CRISIS OPS'
      scene={<SceneBackdrop variant='crises' />}
    >
      <div className='mb-4 flex justify-end'>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Create Crisis</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Crisis</DialogTitle>
              <DialogDescription>Initialize a new crisis command workflow.</DialogDescription>
            </DialogHeader>
            <form className='space-y-3' onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}>
              <div className='space-y-2'>
                <Label htmlFor='title'>Title</Label>
                <Input id='title' {...form.register('title')} />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='description'>Description</Label>
                <textarea
                  id='description'
                  className='min-h-24 w-full rounded-md border border-cyan-500/30 bg-slate-950/70 p-2 text-sm text-slate-100'
                  {...form.register('description')}
                />
              </div>
              <div className='space-y-2'>
                <Label>Severity</Label>
                <Select value={form.watch('severity')} onValueChange={(value) => form.setValue('severity', value as CrisisFormValues['severity'])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='LOW'>LOW</SelectItem>
                    <SelectItem value='MEDIUM'>MEDIUM</SelectItem>
                    <SelectItem value='HIGH'>HIGH</SelectItem>
                    <SelectItem value='CRITICAL'>CRITICAL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='commanderId'>Commander ID</Label>
                <Input id='commanderId' {...form.register('commanderId')} />
              </div>
              <DialogFooter>
                <Button type='submit' disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className='space-y-3'>
        {crisesQuery.data?.data.map((crisis) => (
          <Card key={crisis.id} className='glass-panel'>
            <CardContent className='flex flex-wrap items-center justify-between gap-4 p-5'>
              <div>
                <p className='font-semibold text-slate-100'>{crisis.title}</p>
                <p className='text-sm text-slate-300'>{crisis.description}</p>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <Badge variant='outline'>{crisis.severity}</Badge>
                <Badge>{crisis.status}</Badge>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => transitionMutation.mutate({ id: crisis.id, action: 'activate' })}
                  disabled={transitionMutation.isPending}
                >
                  Activate
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => transitionMutation.mutate({ id: crisis.id, action: 'pause' })}
                  disabled={transitionMutation.isPending}
                >
                  Pause
                </Button>
                <Button
                  variant='destructive'
                  size='sm'
                  onClick={() => transitionMutation.mutate({ id: crisis.id, action: 'resolve' })}
                  disabled={transitionMutation.isPending}
                >
                  Resolve
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
