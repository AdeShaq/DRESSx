'use client';

import * as React from 'react';

/** "More in 5h 12m", then seconds for the last few minutes. */
export default function CountdownTimer({ resetsAt }: { resetsAt: Date | null }) {
  const [left, setLeft] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!resetsAt) return;
    const tick = () => setLeft(Math.max(0, resetsAt.getTime() - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [resetsAt]);
  if (left === null) return null;
  const s = Math.floor(left / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return <span>{s ? `Fills up in ${h ? `${h}h ${m}m` : m > 4 ? `${m} min` : `${m}:${String(s % 60).padStart(2, '0')}`}` : 'Filling up now'}</span>;
}
