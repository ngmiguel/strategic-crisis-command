'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { SceneBackdrop } from '@/app/_components/scene-backdrop';
import { PageTransition } from '@/components/motion/page-transition';
import { StaggerChildren, StaggerItem } from '@/components/motion/stagger-children';
import { useToast } from '@/components/ui/toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name is required.'),
  lastName: z.string().min(2, 'Last name is required.'),
  email: z.string().email('Please enter a valid email.'),
  password: z.string().min(8, 'Password must have at least 8 characters.'),
  role: z.enum(['ADMIN', 'COMMANDER', 'OPERATOR', 'OBSERVER']),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      role: 'OPERATOR',
    },
  });

  const registerMutation = useMutation({
    mutationFn: (values: RegisterValues) => authApi.register(values),
    onSuccess: (tokens) => {
      setSession(tokens);
      toast({
        title: 'Operator account ready',
        description: 'Registration completed. Entering command dashboard.',
      });
      router.push('/dashboard');
    },
    onError: (error) => {
      toast({
        title: 'Registration failed',
        description: error instanceof Error ? error.message : 'Unable to create account.',
        variant: 'destructive',
      });
    },
  });

  return (
    <PageTransition routeKey='register'>
      <main className='min-h-screen bg-slate-950 p-6 text-slate-100 md:p-10'>
        <StaggerChildren className='mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl gap-6 lg:grid-cols-[1.15fr_1fr]'>
          <StaggerItem>
            <SceneBackdrop variant='auth' />
          </StaggerItem>
          <StaggerItem className='flex items-center'>
            <Card className='glass-panel w-full'>
              <CardHeader>
                <CardTitle className='font-display text-2xl text-cyan-100'>Register Operator</CardTitle>
                <CardDescription>Create a role-based account for command operations.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className='space-y-4' onSubmit={form.handleSubmit((values) => registerMutation.mutate(values))}>
                  <div className='grid gap-4 md:grid-cols-2'>
                    <div className='space-y-2'>
                      <Label htmlFor='firstName'>First Name</Label>
                      <Input id='firstName' {...form.register('firstName')} />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='lastName'>Last Name</Label>
                      <Input id='lastName' {...form.register('lastName')} />
                    </div>
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email</Label>
                    <Input id='email' type='email' {...form.register('email')} />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='password'>Password</Label>
                    <Input id='password' type='password' {...form.register('password')} />
                  </div>
                  <div className='space-y-2'>
                    <Label>Role</Label>
                    <Select value={form.watch('role')} onValueChange={(value) => form.setValue('role', value as RegisterValues['role'])}>
                      <SelectTrigger>
                        <SelectValue placeholder='Select role' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='ADMIN'>Admin</SelectItem>
                        <SelectItem value='COMMANDER'>Commander</SelectItem>
                        <SelectItem value='OPERATOR'>Operator</SelectItem>
                        <SelectItem value='OBSERVER'>Observer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type='submit' className='w-full' disabled={registerMutation.isPending}>
                    {registerMutation.isPending ? 'Registering...' : 'Register'}
                  </Button>
                  <p className='text-sm text-slate-300'>
                    Already have access?{' '}
                    <Link href='/login' className='text-cyan-300 hover:text-cyan-100'>
                      Login
                    </Link>
                  </p>
                </form>
              </CardContent>
            </Card>
          </StaggerItem>
        </StaggerChildren>
      </main>
    </PageTransition>
  );
}
