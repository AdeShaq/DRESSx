'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { DropZone } from './controls';
import { Garment, Hanger, Swing } from './Garment';
import type { ClothingItem } from '@/lib/studio';
import { cn } from '@/lib/utils';

export type Kind = 'top' | 'bottom' | 'dress' | 'shoe';
const NAME: Record<Kind, [string, string]> = { top: ['Tops', 'a top'], bottom: ['Bottoms', 'a bottom'], dress: ['Dresses', 'a dress'], shoe: ['Shoes', 'shoes'] };

/** One rail of clothes. Tap to put on, tap again to take off. */
export function Rail({ kind, items, selected, onPick, onRemove, onAdd }: { kind: Kind; items: ClothingItem[]; selected: string | null; onPick: (id: string | null) => void; onRemove: (id: string) => void; onAdd: (files: File[]) => void }) {
  const [title, one] = NAME[kind];
  return (
    <div className="mt-5 first:mt-0">
      <h3 className="mb-2 text-[17px] font-bold">{title}{kind === 'shoe' && <span className="ml-2 text-[15px] font-normal tracking-normal text-muted-foreground">if you like</span>}</h3>
      <div className="relative rounded-[20px] bg-tile dark:bg-[#55585b]">
        <div className="rail absolute inset-x-0 top-3 z-0 h-2" />
        <div className="no-scrollbar relative flex gap-1 overflow-x-auto px-3 pb-3 pt-2.5">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((item, i) => {
              const on = selected === item.id;
              return (
                <motion.div key={item.id} layout exit={{ opacity: 0, y: -18, transition: { duration: 0.15 } }} className="group relative shrink-0">
                  <button type="button" aria-pressed={on} aria-label={`${NAME[kind][0]} ${i + 1}`} onClick={() => onPick(on ? null : item.id)} className="relative block h-[132px] w-[104px] rounded-2xl">
                    <Swing className="relative flex h-full w-full flex-col items-center">
                      <Hanger className="h-9" />
                      <Garment item={item} alt="" className={cn('-mt-2.5 h-[88px] w-[92px] transition-opacity', on && 'opacity-100')} />
                    </Swing>
                    <span className={cn('absolute bottom-0 left-1/2 h-1.5 -translate-x-1/2 rounded-full bg-curtain transition-[width] duration-200', on ? 'w-9' : 'w-0')} />
                  </button>
                  <button type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${one}`} className="absolute right-0 top-6 grid h-8 w-8 place-items-center rounded-full bg-background text-foreground opacity-0 shadow-md transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"><X className="h-4 w-4" /></button>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <DropZone multiple label={`Add ${one}`} onFiles={onAdd} className={cn('mt-6 flex h-[106px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl text-[15px] font-semibold', items.length ? 'w-[92px]' : 'w-full')}>
            <Plus className="h-6 w-6" /> {items.length ? 'Add' : `Add ${one}, or drop photos here`}
          </DropZone>
        </div>
      </div>
    </div>
  );
}
