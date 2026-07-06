'use client';

import * as React from 'react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';

interface ScanLineOverlayProps {
  className?: string;
}

export function ScanLineOverlay({ className }: ScanLineOverlayProps) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]',
        className
      )}
      aria-hidden
    >
      <motion.div
        className='absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(15,23,42,0)_0px,rgba(15,23,42,0)_2px,rgba(15,23,42,0.22)_3px,rgba(15,23,42,0)_4px)]'
        animate={{ opacity: [0.45, 0.6, 0.45] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className='absolute left-0 h-20 w-full bg-gradient-to-b from-cyan-300/0 via-cyan-300/30 to-cyan-300/0 blur-sm'
        animate={{ top: ['-18%', '118%'] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}
