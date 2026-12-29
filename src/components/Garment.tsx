'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { useCutout } from '@/hooks/use-cutout';
import type { ClothingItem } from '@/lib/studio';
import { cn } from '@/lib/utils';

export function Hanger({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 58" fill="none" className={className} aria-hidden>
      <path d="M60 30V22c0-3 6-4 6-10a7 7 0 1 0-14 0" stroke="#5b5e60" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 28 8 52h104L60 28Z" stroke="#a5713f" strokeWidth="7" strokeLinejoin="round" />
      <path d="M60 26.5 9 50" stroke="#d39a5f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** A piece of clothing with its background cleared. Photos with busy backgrounds show as a small print instead. */
export function Garment({ item, alt, className }: { item: ClothingItem; alt: string; className?: string }) {
  const { src, clean } = useCutout(item);
  if (!src) return <span className={className} />;
  // Data URLs and ready-made cut-outs: nothing for the image optimiser to do.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} draggable={false} className={cn('object-contain', clean ? 'hung' : 'rounded-lg shadow-hang', className)} />;
}

/** Swings from its hook when it is hung up or brushed past. */
export function Swing({ children, className, still }: { children: React.ReactNode; className?: string; still?: boolean }) {
  return (
    <motion.div
      className={cn('origin-top', className)}
      initial={still ? false : { rotate: 7, y: -14, opacity: 0 }}
      animate={{ rotate: 0, y: 0, opacity: 1 }}
      whileHover={still ? undefined : { rotate: [0, -2.4, 1.6, -0.8, 0], transition: { duration: 1.1, ease: 'easeInOut' } }}
      transition={{ rotate: { type: 'spring', stiffness: 120, damping: 7 }, y: { type: 'spring', stiffness: 260, damping: 20 }, opacity: { duration: 0.15 } }}
    >
      {children}
    </motion.div>
  );
}
