'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400/70 focus:ring-offset-2 focus:ring-offset-slate-950',
  {
    variants: {
      variant: {
        default: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-100',
        secondary: 'border-violet-400/30 bg-violet-500/15 text-violet-100',
        destructive: 'border-red-500/30 bg-red-500/15 text-red-100',
        outline: 'border-slate-400/30 bg-slate-900/70 text-slate-200',
        glow: 'border-violet-300/50 bg-violet-500/30 text-violet-50 shadow-[0_0_18px_rgba(139,92,246,0.6)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
