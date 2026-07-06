'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Command, Radar } from 'lucide-react';

import { navItems } from '@/components/layout/nav-items';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className='min-h-screen bg-[radial-gradient(circle_at_10%_5%,rgba(34,211,238,0.12),transparent_32%),radial-gradient(circle_at_90%_10%,rgba(139,92,246,0.12),transparent_28%),#020617] text-slate-100'>
      <div className='mx-auto grid min-h-screen w-full max-w-[1700px] grid-cols-1 lg:grid-cols-[280px_1fr]'>
        <aside className='border-r border-cyan-500/20 bg-slate-950/80 backdrop-blur-xl'>
          <div className='flex h-16 items-center justify-between border-b border-cyan-500/20 px-5'>
            <div className='flex items-center gap-2'>
              <div className='rounded-lg bg-cyan-500/20 p-2 text-cyan-200'>
                <Radar className='size-4' />
              </div>
              <div>
                <p className='text-sm font-semibold text-cyan-100'>Strategic Crisis</p>
                <p className='text-xs text-slate-400'>Command Center</p>
              </div>
            </div>
            <Badge variant='glow'>LIVE</Badge>
          </div>

          <ScrollArea className='h-[calc(100vh-4rem)] px-3 py-4'>
            <nav className='space-y-1'>
              {navItems.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-cyan-500/15 text-cyan-100 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.35)]'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-slate-100'
                    )}
                  >
                    <item.icon className={cn('size-4', active ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-200')} />
                    {item.title}
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>
        </aside>

        <div className='flex min-h-screen flex-col'>
          <header className='sticky top-0 z-30 flex h-16 items-center justify-between border-b border-cyan-500/20 bg-slate-950/60 px-6 backdrop-blur-xl'>
            <div className='space-y-1'>
              <p className='text-xs uppercase tracking-[0.22em] text-cyan-300/80'>Operations Network</p>
              <h1 className='text-lg font-semibold text-slate-100'>Global Crisis Dashboard</h1>
            </div>
            <div className='flex items-center gap-2'>
              <Button variant='outline' size='sm' className='gap-2'>
                <Command className='size-4' />
                Command
              </Button>
              <Button variant='ghost' size='icon' aria-label='Notifications'>
                <Bell className='size-4' />
              </Button>
            </div>
          </header>

          <main className='flex-1 px-6 py-6'>
            <div className='rounded-xl border border-cyan-500/15 bg-slate-950/35 p-4 shadow-[inset_0_0_40px_rgba(6,182,212,0.05)]'>
              <Separator className='mb-4' />
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
