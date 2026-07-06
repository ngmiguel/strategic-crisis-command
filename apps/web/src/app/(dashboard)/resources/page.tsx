'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { CommandPage } from '@/app/_components/command-page';
import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { useToast } from '@/components/ui/toast';
import { resourceApi } from '@/lib/api';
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

const resourceSchema = z.object({
  name: z.string().min(2),
  type: z.enum(['PERSONNEL', 'EQUIPMENT', 'VEHICLE', 'MEDICAL', 'FINANCIAL', 'TECHNOLOGY', 'SUPPLY']),
  quantity: z.coerce.number().min(0),
  maxQuantity: z.coerce.number().min(1),
  unitCost: z.coerce.number().min(0),
});
type ResourceFormValues = z.infer<typeof resourceSchema>;

const allocateSchema = z.object({
  crisisId: z.string().min(1),
  incidentId: z.string().optional(),
  amount: z.coerce.number().min(1),
});
type AllocateValues = z.infer<typeof allocateSchema>;

export default function ResourcesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createForm = useForm<ResourceFormValues>({
    resolver: zodResolver(resourceSchema),
    defaultValues: { name: '', type: 'EQUIPMENT', quantity: 0, maxQuantity: 0, unitCost: 0 },
  });
  const allocateForm = useForm<AllocateValues>({
    resolver: zodResolver(allocateSchema),
    defaultValues: { crisisId: '', incidentId: '', amount: 1 },
  });

  const resourcesQuery = useQuery({
    queryKey: ['resources'],
    queryFn: () => resourceApi.list({ page: 1, limit: 50 }),
  });

  const createMutation = useMutation({
    mutationFn: (values: ResourceFormValues) => resourceApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      createForm.reset({ name: '', type: 'EQUIPMENT', quantity: 0, maxQuantity: 0, unitCost: 0 });
      toast({ title: 'Resource created', description: 'Resource added to inventory.' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof resourceApi.update>[1] }) =>
      resourceApi.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resources'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => resourceApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resources'] }),
  });

  const allocateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AllocateValues }) => resourceApi.allocate(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast({ title: 'Allocation done', description: 'Resource assigned to crisis operation.' });
    },
    onError: (error) =>
      toast({
        title: 'Allocation failed',
        description: error instanceof Error ? error.message : 'Could not allocate resource.',
        variant: 'destructive',
      }),
  });

  return (
    <CommandPage
      routeKey='resources'
      title='Resource Command'
      description='Inventory control, lifecycle operations, and tactical allocation.'
      badge='LOGISTICS'
      scene={<SceneBackdrop variant='resources' />}
    >
      <div className='grid gap-4 lg:grid-cols-2'>
        <Card className='glass-panel'>
          <CardContent className='space-y-3 p-4'>
            <h3 className='font-semibold text-cyan-100'>Create Resource</h3>
            <form className='grid gap-3 md:grid-cols-2' onSubmit={createForm.handleSubmit((values) => createMutation.mutate(values))}>
              <div className='space-y-1 md:col-span-2'>
                <Label>Name</Label>
                <Input {...createForm.register('name')} />
              </div>
              <div className='space-y-1'>
                <Label>Type</Label>
                <Select value={createForm.watch('type')} onValueChange={(value) => createForm.setValue('type', value as ResourceFormValues['type'])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='PERSONNEL'>PERSONNEL</SelectItem>
                    <SelectItem value='EQUIPMENT'>EQUIPMENT</SelectItem>
                    <SelectItem value='VEHICLE'>VEHICLE</SelectItem>
                    <SelectItem value='MEDICAL'>MEDICAL</SelectItem>
                    <SelectItem value='FINANCIAL'>FINANCIAL</SelectItem>
                    <SelectItem value='TECHNOLOGY'>TECHNOLOGY</SelectItem>
                    <SelectItem value='SUPPLY'>SUPPLY</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1'>
                <Label>Quantity</Label>
                <Input type='number' {...createForm.register('quantity')} />
              </div>
              <div className='space-y-1'>
                <Label>Max Quantity</Label>
                <Input type='number' {...createForm.register('maxQuantity')} />
              </div>
              <div className='space-y-1'>
                <Label>Unit Cost</Label>
                <Input type='number' step='0.01' {...createForm.register('unitCost')} />
              </div>
              <Button type='submit' className='md:col-span-2' disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating...' : 'Create Resource'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <div className='mt-4 space-y-3'>
        {resourcesQuery.data?.data.map((resource) => (
          <Card key={resource.id} className='glass-panel'>
            <CardContent className='space-y-3 p-4'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <div>
                  <p className='font-medium text-slate-100'>{resource.name}</p>
                  <p className='text-sm text-slate-300'>
                    {resource.type} - {resource.quantity}/{resource.maxQuantity}
                  </p>
                </div>
                <div className='flex gap-2'>
                  <Badge variant='outline'>{resource.status}</Badge>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() =>
                      updateMutation.mutate({
                        id: resource.id,
                        payload: { quantity: Math.min(resource.maxQuantity, resource.quantity + 10) },
                      })
                    }
                  >
                    Restock +10
                  </Button>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => updateMutation.mutate({ id: resource.id, payload: { status: 'MAINTENANCE' } })}
                  >
                    Maintenance
                  </Button>
                  <Button size='sm' variant='destructive' onClick={() => deleteMutation.mutate(resource.id)}>
                    Delete
                  </Button>
                </div>
              </div>
              <form
                className='grid gap-2 md:grid-cols-4'
                onSubmit={allocateForm.handleSubmit((payload) =>
                  allocateMutation.mutate({ id: resource.id, payload })
                )}
              >
                <Input placeholder='Crisis ID' {...allocateForm.register('crisisId')} />
                <Input placeholder='Incident ID' {...allocateForm.register('incidentId')} />
                <Input type='number' placeholder='Amount' {...allocateForm.register('amount')} />
                <Button type='submit' size='sm'>
                  Allocate
                </Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </CommandPage>
  );
}
