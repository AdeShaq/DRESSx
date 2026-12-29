'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type Opt<T> = { value: T; label: string; done?: boolean };

/** One row of choices with a highlight that slides to the one you pick. */
export function Segments<T extends string>({ id, label, value, options, onChange, disabled, className }: { id: string; label: string; value: T; options: Opt<T>[]; onChange: (v: T) => void; disabled?: boolean; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} aria-disabled={disabled} className={cn('flex rounded-2xl bg-tile p-1', disabled && 'opacity-45', className)}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} disabled={disabled} onClick={() => onChange(o.value)} className={cn('relative flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[13px] px-2 text-[15px] font-semibold transition-colors', on ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
            {on && <motion.span layoutId={id} className="absolute inset-0 rounded-[13px] bg-background shadow-[0_1px_3px_rgba(0,0,0,.2)] dark:bg-[#36383b]" transition={{ type: 'spring', duration: 0.34, bounce: 0.12 }} />}
            <span className="relative truncate">{o.label}</span>
            {o.done && <span className="relative h-1.5 w-1.5 shrink-0 rounded-full bg-curtain"><span className="sr-only">ready</span></span>}
          </button>
        );
      })}
    </div>
  );
}

export function Chips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Opt<T>[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)} className={cn('h-11 rounded-[14px] px-4 text-[15px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-95', o.value === value ? 'bg-foreground text-background' : 'bg-tile hover:bg-border')}>{o.label}</button>
      ))}
    </div>
  );
}

export function Field({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 first:mt-0">
      <h3 className="mb-2.5 text-[17px] font-bold">{title}{note && <span className="ml-2 text-[15px] font-normal tracking-normal text-muted-foreground">{note}</span>}</h3>
      {children}
    </div>
  );
}

/** A place to drop or pick photos. The drag feedback follows Easy UI's file upload card (MIT). */
export function DropZone({ onFiles, multiple, label, className, children }: { onFiles: (files: File[]) => void; multiple?: boolean; label: string; className?: string; children: React.ReactNode }) {
  const input = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);
  const take = (list: FileList | null) => { const files = Array.from(list ?? []).filter(f => f.type.startsWith('image/')); if (files.length) onFiles(multiple ? files : files.slice(0, 1)); };
  return (
    <>
      <motion.button
        type="button"
        aria-label={label}
        onClick={() => input.current?.click()}
        onDragEnter={(e: React.DragEvent) => { e.preventDefault(); setOver(true); }}
        onDragOver={(e: React.DragEvent) => e.preventDefault()}
        onDragLeave={() => setOver(false)}
        onDrop={(e: React.DragEvent) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
        animate={{ scale: over ? 1.04 : 1 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className={cn('border-2 border-dashed transition-colors', over ? 'border-curtain bg-curtain/10' : 'border-input hover:border-foreground/50', className)}
      >
        {children}
      </motion.button>
      <input ref={input} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={e => { take(e.target.files); e.target.value = ''; }} />
    </>
  );
}
