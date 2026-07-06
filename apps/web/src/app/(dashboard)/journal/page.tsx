'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { journalApi } from '@/lib/api';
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

const entrySchema = z.object({
  crisisId: z.string().min(1),
  type: z.enum(['ACTION', 'EVENT', 'DECISION', 'SYSTEM', 'ALERT']),
  message: z.string().min(5),
});
type EntryValues = z.infer<typeof entrySchema>;

export default function JournalPage() {
  const queryClient = useQueryClient();
  const form = useForm<EntryValues>({
    resolver: zodResolver(entrySchema),
    defaultValues: { crisisId: '', type: 'ACTION', message: '' },
  });

  const journalQuery = useQuery({
    queryKey: ['journal'],
    queryFn: () => journalApi.list({ page: 1, limit: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (values: EntryValues) => journalApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journal'] });
      form.reset({ crisisId: '', type: 'ACTION', message: '' });
    },
  });

  return (
    <CommandPage
      routeKey='journal'
      title='Operations Journal'
      description='Chronological decision and event timeline for operational forensics.'
      badge='TIMELINE'
      scene={<SceneBackdrop variant='journal' />}
    >
      <Card className='glass-panel mb-4'>
        <CardContent className='p-4'>
          <form className='grid gap-3 md:grid-cols-3' onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}>
            <Input placeholder='Crisis ID' {...form.register('crisisId')} />
            <Select value={form.watch('type')} onValueChange={(value) => form.setValue('type', value as EntryValues['type'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='ACTION'>ACTION</SelectItem>
                <SelectItem value='EVENT'>EVENT</SelectItem>
                <SelectItem value='DECISION'>DECISION</SelectItem>
                <SelectItem value='SYSTEM'>SYSTEM</SelectItem>
                <SelectItem value='ALERT'>ALERT</SelectItem>
              </SelectContent>
            </Select>
            <Button type='submit' disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Publishing...' : 'Add Entry'}
            </Button>
            <div className='space-y-1 md:col-span-3'>
              <Label>Message</Label>
              <textarea
                className='min-h-20 w-full rounded-md border border-cyan-500/30 bg-slate-950/70 p-2 text-sm text-slate-100'
                {...form.register('message')}
              />
            </div>
          </form>
        </CardContent>
      </Card>
      <div className='relative ml-2 border-l border-cyan-500/25 pl-4'>
        {journalQuery.data?.data.map((entry) => (
          <div key={entry.id} className='relative mb-3'>
            <span className='absolute -left-[1.35rem] top-3 size-3 rounded-full bg-cyan-400' />
            <Card className='glass-panel'>
              <CardContent className='p-4'>
                <div className='mb-1 flex items-center justify-between gap-2'>
                  <Badge variant='outline'>{entry.type}</Badge>
                  <span className='text-xs text-slate-400'>{formatDate(entry.createdAt)}</span>
                </div>
                <p className='text-sm text-slate-100'>{entry.message}</p>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </CommandPage>
  );
}
