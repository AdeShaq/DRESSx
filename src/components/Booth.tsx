'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Garment, Hanger, Swing } from './Garment';
import type { ClothingItem, Framing } from '@/lib/studio';

export type Outfit = { id: string; top?: ClothingItem; bottom?: ClothingItem; dress?: ClothingItem; shoe?: ClothingItem };

// How much of the booth each framing keeps, from the top, as a share of its height.
const CROP: Record<Framing, string> = { 'full-body': '0%', 'half-body': '42%', portrait: '62%' };

/** What will be worn, hanging in the booth the way it sits on a body. */
export function Booth({ outfits, person, framing, filter, dark, onEmpty }: { outfits: Outfit[]; person?: ClothingItem | null; framing: Framing; filter: string; dark?: boolean; onEmpty: () => void }) {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-y-0 inset-x-[8.5%] flex gap-1 transition-[filter] duration-500 sm:inset-x-[13%]" style={{ filter }}>
        {outfits.map((o, i) => {
          const body = o.dress ?? o.top;
          return (
            <div key={o.id} className="relative flex-1">
              <AnimatePresence mode="popLayout">
                {o.bottom && !o.dress && (
                  <motion.div key={o.bottom.id} className={`absolute inset-x-0 flex h-[45%] justify-center ${outfits.length > 1 ? 'top-[34%] sm:top-[38%]' : 'top-[47%]'}`} exit={{ opacity: 0, y: -16, transition: { duration: 0.16 } }}>
                    <Swing className="flex h-full justify-center"><Garment item={o.bottom} alt="Bottom" className="h-full max-w-full object-top" /></Swing>
                  </motion.div>
                )}
                {body ? (
                  <motion.div key={body.id} className="absolute inset-x-0 top-0 flex justify-center" style={{ height: o.dress ? '80%' : '50%' }} exit={{ opacity: 0, y: -24, transition: { duration: 0.16 } }}>
                    <Swing className="relative flex h-full w-full justify-center">
                      <Hanger className="absolute top-0 h-[13%] max-w-[60%]" />
                      <Garment item={body} alt={o.dress ? 'Dress' : 'Top'} className="absolute top-[9%] h-[88%] max-w-[92%] object-top" />
                    </Swing>
                  </motion.div>
                ) : (
                  <motion.button key="empty" onClick={onEmpty} className="absolute inset-x-0 top-0 flex flex-col items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <Hanger className="h-14 origin-top animate-sway lg:h-24" />
                    <span className={`mt-3 rounded-2xl px-4 py-2.5 text-[15px] font-semibold ${dark ? 'bg-white text-[#17181a]' : 'bg-[#17181a] text-white'}`}>{outfits.length > 1 ? `Dress person ${i + 1}` : 'Hang something up'}</span>
                  </motion.button>
                )}
                {o.shoe && (
                  <motion.div key={o.shoe.id} className="absolute inset-x-0 bottom-[2%] flex h-[13%] justify-center" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
                    <Garment item={o.shoe} alt="Shoes" className="h-full max-w-[60%]" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      {person && (
        <motion.div initial={{ opacity: 0, rotate: 6 }} animate={{ opacity: 1, rotate: 2.5 }} className="absolute right-[11%] top-[6%] w-[19%] sm:right-[15%] bg-white p-1.5 pb-5 shadow-hang">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={person.dataUri} alt="You" className="aspect-[4/5] w-full object-cover" />
        </motion.div>
      )}
      {/* Everything under this line is left out of the picture. */}
      <motion.div aria-hidden className="absolute inset-x-0 bottom-0 bg-black/45" initial={false} animate={{ height: CROP[framing] }} transition={{ type: 'spring', duration: 0.5, bounce: 0.1 }}>
        {framing !== 'full-body' && <span className="absolute inset-x-0 top-0 border-t-2 border-dashed border-white/80" />}
      </motion.div>
    </div>
  );
}
