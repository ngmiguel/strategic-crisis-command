'use client';

import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const labelVariants = cva(
  'text-sm font-medium leading-none text-slate-200 peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
  {
    variants: {
      tone: {
        default: 'text-slate-200',
        accent: 'text-cyan-200',
        muted: 'text-slate-400',
      },
    },
    defaultVariants: {
      tone: 'default',
    },
  }
);

type LabelProps = React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>;

const Label = React.forwardRef<React.ElementRef<typeof LabelPrimitive.Root>, LabelProps>(
  ({ className, tone, ...props }, ref) => (
    <LabelPrimitive.Root ref={ref} className={cn(labelVariants({ tone }), className)} {...props} />
  )
);
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
