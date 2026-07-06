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

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email.'),
  password: z.string().min(6, 'Password must have at least 6 characters.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useMutation({
    mutationFn: (values: LoginValues) => authApi.login(values),
    onSuccess: (tokens) => {
      setSession(tokens);
      toast({
        title: 'Authentication successful',
        description: 'Welcome back to SCOP command center.',
      });
      router.push('/dashboard');
    },
    onError: (error) => {
      toast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'Unable to authenticate session.',
        variant: 'destructive',
      });
    },
  });

  return (
    <PageTransition routeKey='login'>
      <main className='min-h-screen bg-slate-950 p-6 text-slate-100 md:p-10'>
        <StaggerChildren className='mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl gap-6 lg:grid-cols-[1.15fr_1fr]'>
          <StaggerItem>
            <SceneBackdrop variant='auth' />
          </StaggerItem>
          <StaggerItem className='flex items-center'>
            <Card className='glass-panel w-full'>
              <CardHeader>
                <CardTitle className='font-display text-2xl text-cyan-100'>Operator Login</CardTitle>
                <CardDescription>Authenticate to access command workflows.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className='space-y-4' onSubmit={form.handleSubmit((values) => loginMutation.mutate(values))}>
                  <div className='space-y-2'>
                    <Label htmlFor='email' tone='accent'>
                      Email
                    </Label>
                    <Input id='email' type='email' {...form.register('email')} />
                    {form.formState.errors.email ? (
                      <p className='text-sm text-red-300'>{form.formState.errors.email.message}</p>
                    ) : null}
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='password' tone='accent'>
                      Password
                    </Label>
                    <Input id='password' type='password' {...form.register('password')} />
                    {form.formState.errors.password ? (
                      <p className='text-sm text-red-300'>{form.formState.errors.password.message}</p>
                    ) : null}
                  </div>
                  <Button type='submit' className='w-full' disabled={loginMutation.isPending}>
                    {loginMutation.isPending ? 'Authenticating...' : 'Login'}
                  </Button>
                  <p className='text-sm text-slate-300'>
                    No account yet?{' '}
                    <Link href='/register' className='text-cyan-300 hover:text-cyan-100'>
                      Register operator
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
