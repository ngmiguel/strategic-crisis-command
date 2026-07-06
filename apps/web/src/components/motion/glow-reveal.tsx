'use client';

import * as React from 'react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';

interface GlowRevealProps {
  children: React.ReactNode;
  className?: string;
}

export function GlowReveal({ children, className }: GlowRevealProps) {
  return (
    <motion.div
      className={cn('relative overflow-hidden rounded-xl', className)}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <motion.div
        aria-hidden
        className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_30%,rgba(34,211,238,0.35),transparent_38%),radial-gradient(circle_at_100%_90%,rgba(139,92,246,0.3),transparent_40%)]'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      />
      <div className='relative'>{children}</div>
    </motion.div>
  );
}
