'use client';

import * as React from 'react';

import { PageTransition } from '@/components/motion/page-transition';
import { StaggerChildren, StaggerItem } from '@/components/motion/stagger-children';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface CommandPageProps {
  routeKey: string;
  title: string;
  description: string;
  badge?: string;
  scene: React.ReactNode;
  children: React.ReactNode;
}

export function CommandPage({ routeKey, title, description, badge, scene, children }: CommandPageProps) {
  return (
    <PageTransition routeKey={routeKey}>
      <StaggerChildren className='space-y-4'>
        <StaggerItem>
          <Card className='glass-panel'>
            <CardHeader className='flex flex-row items-center justify-between gap-4 pb-3'>
              <div className='space-y-1'>
                <CardTitle className='font-display text-2xl text-cyan-100'>{title}</CardTitle>
                <CardDescription className='text-slate-300'>{description}</CardDescription>
              </div>
              {badge ? <Badge variant='secondary'>{badge}</Badge> : null}
            </CardHeader>
            <CardContent>{scene}</CardContent>
          </Card>
        </StaggerItem>
        <StaggerItem>{children}</StaggerItem>
      </StaggerChildren>
    </PageTransition>
  );
}
