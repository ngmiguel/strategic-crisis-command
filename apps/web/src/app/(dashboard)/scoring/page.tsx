'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { scoringApi } from '@/lib/api';
import { formatDate, formatScore } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const calculateSchema = z.object({
  crisisId: z.string().min(1),
});
type CalculateValues = z.infer<typeof calculateSchema>;

export default function ScoringPage() {
  const queryClient = useQueryClient();
  const form = useForm<CalculateValues>({
    resolver: zodResolver(calculateSchema),
    defaultValues: { crisisId: '' },
  });

  const scoresQuery = useQuery({
    queryKey: ['scores'],
    queryFn: () => scoringApi.list({ page: 1, limit: 50 }),
  });

  const calculateMutation = useMutation({
    mutationFn: (values: CalculateValues) => scoringApi.calculate(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['scores'] }),
  });

  return (
    <CommandPage
      routeKey='scoring'
      title='Scoring Engine'
      description='Calculate and analyze performance scoring for crisis response.'
      badge='ANALYTICS'
      scene={<SceneBackdrop variant='scoring' />}
    >
      <Card className='glass-panel mb-4'>
        <CardContent className='p-4'>
          <form className='flex items-end gap-3' onSubmit={form.handleSubmit((values) => calculateMutation.mutate(values))}>
            <div className='w-full space-y-1'>
              <Label>Crisis ID</Label>
              <Input placeholder='Crisis ID' {...form.register('crisisId')} />
            </div>
            <Button type='submit' disabled={calculateMutation.isPending}>
              {calculateMutation.isPending ? 'Calculating...' : 'Calculate Score'}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className='space-y-3'>
        {scoresQuery.data?.data.map((score) => (
          <Card key={score.id} className='glass-panel'>
            <CardContent className='grid gap-3 p-4 md:grid-cols-2'>
              <div>
                <p className='font-medium text-slate-100'>Crisis {score.crisisId}</p>
                <p className='text-sm text-slate-300'>Calculated {formatDate(score.calculatedAt)}</p>
                <p className='text-sm text-slate-300'>
                  Cost {score.totalCost.toFixed(2)} | Time {score.totalTime.toFixed(2)} | Decisions{' '}
                  {score.decisionsCount}
                </p>
              </div>
              <div className='grid grid-cols-2 gap-2 text-sm'>
                <p className='rounded border border-cyan-500/20 bg-slate-900/70 p-2'>
                  Overall <span className='font-semibold text-cyan-200'>{formatScore(score.overallScore)}</span>
                </p>
                <p className='rounded border border-cyan-500/20 bg-slate-900/70 p-2'>
                  Efficiency <span className='font-semibold text-cyan-200'>{formatScore(score.efficiencyScore)}</span>
                </p>
                <p className='rounded border border-cyan-500/20 bg-slate-900/70 p-2'>
                  Speed <span className='font-semibold text-cyan-200'>{formatScore(score.speedScore)}</span>
                </p>
                <p className='rounded border border-cyan-500/20 bg-slate-900/70 p-2'>
                  Cost <span className='font-semibold text-cyan-200'>{formatScore(score.costScore)}</span>
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
