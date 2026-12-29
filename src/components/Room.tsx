'use client';

import * as React from 'react';
import { Curtain } from './Curtain';
import { cn } from '@/lib/utils';

export function Wordmark({ className }: { className?: string }) {
  return <span className={cn('text-[26px] font-extrabold leading-none tracking-[-0.045em]', className)}>DRESSX</span>;
}

/** Dark or light, kept in step with the class the rest of the app switches. */
export function useNight() {
  const [night, setNight] = React.useState(false);
  React.useEffect(() => {
    const root = document.documentElement;
    const read = () => setNight(root.classList.contains('dark'));
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  return night;
}

interface RoomProps {
  open: boolean;
  busy?: boolean;
  onSettled?: () => void;
  /** What hangs or stands in the booth. */
  children?: React.ReactNode;
  wall?: string;
  floor?: string;
  /** Anything on the wall beside the booth. */
  aside?: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
}

/** The fitting room: wall, rail, booth, curtain. Every screen is this room in a different moment. */
export function Room({ open, busy, onSettled, children, wall, floor, aside, header, className }: RoomProps) {
  const night = useNight();
  return (
    <section className={cn('room relative isolate overflow-hidden', className)}>
      <div className="absolute inset-x-0 bottom-0 h-[9%] border-t-[8px]" style={{ borderColor: 'var(--skirt)', background: 'linear-gradient(var(--floor-a), var(--floor-b))' }} />
      <div className="absolute inset-x-0 top-0 z-20">{header}</div>
      {aside}
      <div className="absolute bottom-[4.5%] left-1/2 top-[88px] w-[calc(100%-28px)] max-w-[660px] -translate-x-1/2 lg:top-[92px] lg:w-[72%]">
        {/* Light spills under the hem while somebody is in there. */}
        <div className="absolute inset-x-[2%] bottom-[5%] top-1 overflow-hidden">
          <div className="absolute inset-0 transition-[background] duration-500" style={{ background: wall ?? 'linear-gradient(#d3d5d4,#e6e7e5)' }} />
          <div className="absolute inset-x-0 bottom-0 h-[13%]" style={{ background: floor ?? 'linear-gradient(#cfd0ce,#b9bab8)' }} />
          <div className="absolute inset-0">{children}</div>
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_50px_50px_-40px_rgba(0,0,0,.45),inset_70px_0_50px_-50px_rgba(0,0,0,.4),inset_-70px_0_50px_-50px_rgba(0,0,0,.4)]" />
        </div>
        <Curtain open={open} busy={busy} night={night} onSettled={onSettled} className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="rail absolute -inset-x-3 -top-2.5 h-3 rounded-full" />
      </div>
    </section>
  );
}
