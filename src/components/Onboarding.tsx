'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Garment, Hanger, Swing } from './Garment';
import { Room, Wordmark } from './Room';

const STEPS = [
  { title: 'Hang it up', text: 'Add a photo of your design. Flat mockups work.' },
  { title: 'Pick who wears it', text: 'A model with the build you design for, or you.' },
  { title: 'Draw the curtain', text: 'It opens on a photo of your piece, worn.' },
];

/** The first visit: a closed curtain that opens on a piece hanging alone, then on the same piece worn. */
export function Welcome({ waiting, onDone }: { waiting?: boolean; onDone: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [worn, setWorn] = React.useState(false);
  const swap = React.useRef(false);

  React.useEffect(() => {
    if (waiting) return;
    const t = setTimeout(() => setOpen(true), 900);
    return () => clearTimeout(t);
  }, [waiting]);

  const settled = () => {
    if (open && !worn) setTimeout(() => { swap.current = true; setOpen(false); }, 1500);
    else if (!open && swap.current) { swap.current = false; setWorn(true); setTimeout(() => setOpen(true), 500); }
  };

  return (
    <div className="min-h-dvh lg:grid lg:h-dvh lg:grid-cols-[1fr_440px]">
      <Room
        open={open}
        busy={!open && !waiting && (worn || swap.current)}
        onSettled={settled}
        wall={worn ? '#7c1414' : undefined}
        floor={worn ? '#6a1010' : undefined}
        className="h-[46svh] min-h-[320px] lg:h-full"
        header={<div className="p-4 pt-[max(1.25rem,env(safe-area-inset-top))] lg:p-7"><Wordmark /></div>}
      >
        <AnimatePresence>
          {worn ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key="worn" src="/samples/worn-rep.webp" alt="Two models in the REP jerseys, one in black and one in white" className="absolute inset-y-0 left-[6.5%] h-full w-[87%] object-cover object-[60%_20%] sm:left-[10.5%] sm:w-[79%]" />
          ) : (
            <div key="flat" className="absolute inset-0 flex justify-center">
              <Swing still className="relative flex h-[58%] w-[70%] justify-center">
                <Hanger className="absolute top-0 h-[13%]" />
                <Garment item={{ id: 's', dataUri: '', cut: '/samples/jersey-black.webp' }} alt="A black jersey on a hanger" className="absolute top-[9%] h-[88%] max-w-full" />
              </Swing>
            </div>
          )}
        </AnimatePresence>
      </Room>

      <main className="relative z-10 -mt-6 flex flex-col rounded-t-[26px] bg-background px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 lg:mt-0 lg:justify-center lg:rounded-none lg:px-10">
        <h1 className="text-[36px] font-extrabold leading-[1] tracking-[-0.045em] lg:text-[52px]">See it worn before it’s sewn</h1>
        <ol className="mt-5 space-y-3 lg:mt-7 lg:space-y-4">
          {STEPS.map((s, i) => (
            <motion.li key={s.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.3 }} className="flex gap-4">
              <span className="w-5 shrink-0 text-xl font-extrabold leading-snug text-curtain-deep dark:text-curtain">{i + 1}</span>
              <span><b className="block text-[17px] font-bold">{s.title}</b><span className="text-muted-foreground">{s.text}</span></span>
            </motion.li>
          ))}
        </ol>
        <button onClick={onDone} className="sticky bottom-4 mt-6 h-[62px] w-full lg:static rounded-[18px] bg-foreground text-lg font-bold text-background transition-transform active:scale-[.98]">Step in</button>
      </main>
    </div>
  );
}
