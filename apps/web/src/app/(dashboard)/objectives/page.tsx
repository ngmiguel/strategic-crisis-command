'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { objectiveApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';

const progressSchema = z.object({
  currentValue: z.coerce.number().min(0),
});

type ProgressValues = z.infer<typeof progressSchema>;

export default function ObjectivesPage() {
  const queryClient = useQueryClient();
  const form = useForm<ProgressValues>({
    resolver: zodResolver(progressSchema),
    defaultValues: { currentValue: 0 },
  });
  const objectivesQuery = useQuery({
    queryKey: ['objectives'],
    queryFn: () => objectiveApi.list({ page: 1, limit: 60 }),
  });
  const progressMutation = useMutation({
    mutationFn: ({ id, currentValue }: { id: string; currentValue: number }) =>
      objectiveApi.updateProgress(id, { currentValue }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['objectives'] }),
  });

  return (
    <CommandPage
      routeKey='objectives'
      title='Objective Tracker'
      description='Monitor objective progress and intervene before mission drift.'
      badge='MISSION'
      scene={<SceneBackdrop variant='objectives' />}
    >
      <div className='space-y-3'>
        {objectivesQuery.data?.data.map((objective) => {
          const percent = objective.targetValue > 0 ? (objective.currentValue / objective.targetValue) * 100 : 0;
          return (
            <Card key={objective.id} className='glass-panel'>
              <CardContent className='space-y-3 p-4'>
                <div className='flex items-center justify-between gap-3'>
                  <div>
                    <p className='font-medium text-slate-100'>{objective.title}</p>
                    <p className='text-sm text-slate-300'>
                      Priority {objective.priority} | Deadline{' '}
                      {objective.deadline ? formatDate(objective.deadline) : 'N/A'}
                    </p>
                  </div>
                  <Badge variant='outline'>{objective.status}</Badge>
                </div>
                <Progress value={percent} />
                <form
                  className='flex items-end gap-2'
                  onSubmit={form.handleSubmit((values) =>
                    progressMutation.mutate({ id: objective.id, currentValue: values.currentValue })
                  )}
                >
                  <div className='w-full space-y-1'>
                    <Label>Update Progress Value</Label>
                    <Input type='number' placeholder='Current value' {...form.register('currentValue')} />
                  </div>
                  <Button type='submit' size='sm'>
                    Update
                  </Button>
                  <Button type='button' size='sm' variant='outline' onClick={() => objectiveApi.complete(objective.id).then(() => queryClient.invalidateQueries({ queryKey: ['objectives'] }))}>
                    Complete
                  </Button>
                  <Button type='button' size='sm' variant='destructive' onClick={() => objectiveApi.fail(objective.id).then(() => queryClient.invalidateQueries({ queryKey: ['objectives'] }))}>
                    Fail
                  </Button>
                </form>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </CommandPage>
  );
}
