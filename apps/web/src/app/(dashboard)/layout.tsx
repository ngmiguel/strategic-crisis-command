'use client';

import { AppShell } from '@/components/layout/app-shell';
import { PageTransition } from '@/components/motion/page-transition';
import { useAuthGuard } from '@/hooks/use-auth-guard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { SceneBackdrop } from '../_components/scene-backdrop';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isAuthenticated, isLoading } = useAuthGuard({ redirectTo: '/login' });

  if (isLoading || !isAuthenticated) {
    return (
      <PageTransition routeKey='dashboard-guard'>
        <main className='min-h-screen bg-slate-950 p-8'>
          <div className='mx-auto grid max-w-5xl gap-6 lg:grid-cols-2'>
            <SceneBackdrop variant='dashboard' />
            <Card className='glass-panel'>
              <CardHeader>
                <CardTitle className='font-display text-cyan-100'>Authorizing Command Session</CardTitle>
              </CardHeader>
              <CardContent>
                <p className='text-slate-300'>Validating secure credentials and redirecting to the operations network.</p>
              </CardContent>
            </Card>
          </div>
        </main>
      </PageTransition>
    );
  }

  return <AppShell>{children}</AppShell>;
}
