'use client';

import * as React from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Download, Share2, Trash2, X } from 'lucide-react';
import { Hanger, Swing } from '@/components/Garment';
import { ToastAction } from '@/components/ui/toast';
import { useToast } from '@/hooks/use-toast';

interface HistoryItem { id: string; dataUri: string; timestamp: number }

const KEY = 'dressx_history';
const DAY = 24 * 60 * 60 * 1000;
const left = (t: number) => { const m = Math.max(1, Math.round((t + DAY - Date.now()) / 60000)); return m >= 60 ? `${Math.round(m / 60)} h left` : `${m} min left`; };

export default function HistoryPage() {
  const { toast } = useToast();
  const [looks, setLooks] = React.useState<HistoryItem[] | null>(null);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [canShare, setCanShare] = React.useState(false);

  React.useEffect(() => {
    setCanShare(typeof navigator.share === 'function');
    try {
      const kept = (JSON.parse(localStorage.getItem(KEY) ?? '[]') as HistoryItem[]).filter(i => i.timestamp > Date.now() - DAY);
      localStorage.setItem(KEY, JSON.stringify(kept));
      setLooks(kept);
    } catch {
      setLooks([]);
    }
  }, []);

  const save = (next: HistoryItem[]) => { setLooks(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  const remove = (id: string) => {
    const before = looks ?? [];
    setOpenId(null);
    save(before.filter(i => i.id !== id));
    toast({ title: 'Look taken down', action: <ToastAction altText="Put it back" onClick={() => save(before)}>Undo</ToastAction> });
  };
  const download = (uri: string) => { const a = document.createElement('a'); a.href = uri; a.download = 'dressx-look.png'; a.click(); };
  const share = async (uri: string) => {
    try {
      const blob = await (await fetch(uri)).blob();
      const file = new File([blob], 'dressx-look.png', { type: blob.type });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ title: 'A look from DRESSX', files: [file] });
      else toast({ variant: 'destructive', title: 'This browser can’t share pictures', description: 'Download it and share it from there.' });
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError')) toast({ variant: 'destructive', title: 'That didn’t share', description: 'Try again, or download it.' });
    }
  };

  const open = looks?.find(l => l.id === openId);

  return (
    <div className="room flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-[1200px] items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] lg:px-8 lg:pt-8">
        <Link href="/" aria-label="Back to the fitting room" className="grid h-12 w-12 place-items-center rounded-2xl bg-background transition-transform active:scale-90"><ArrowLeft className="h-6 w-6" /></Link>
        <h1 className="text-[34px] font-extrabold leading-none lg:text-[44px]">Your looks</h1>
      </header>
      <p className="mx-auto w-full max-w-[1200px] px-4 pt-3 lg:px-8">Each one stays up for 24 hours, on this device only.</p>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-16 pt-8 lg:px-8">
        {looks && looks.length > 0 && (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
            <AnimatePresence>
              {looks.map(l => (
                <motion.li key={l.id} layout exit={{ opacity: 0, y: -20 }} className="relative">
                  <div className="rail absolute -inset-x-2 top-1 h-2 lg:-inset-x-3.5" />
                  <Swing className="relative pt-2">
                    <span aria-hidden className="mx-auto block h-8 w-3 rounded-sm bg-[#3a3c3e]" />
                    <button onClick={() => setOpenId(l.id)} aria-label={`Open this look, ${left(l.timestamp)}`} className="-mt-3 block w-full bg-white p-2 pb-3 text-left text-[#17181a] shadow-hang transition-transform active:scale-[.98]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.dataUri} alt="" loading="lazy" className="aspect-[3/4] w-full bg-[#e7e8e6] object-cover object-top" />
                      <span className="mt-2 block text-[15px] font-semibold">{left(l.timestamp)}</span>
                    </button>
                  </Swing>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
        {looks?.length === 0 && (
          <div className="flex flex-col items-center pt-4 text-center">
            <div className="rail h-3 w-full max-w-md rounded-full" />
            <Hanger className="-mt-1.5 h-28 origin-top animate-sway" />
            <h2 className="mt-8 text-[28px] font-extrabold">The rail’s empty</h2>
            <p className="mt-1.5 max-w-xs text-[17px] text-muted-foreground">Looks you make will hang here for a day.</p>
            <Link href="/" className="mt-6 flex h-[58px] items-center rounded-[18px] bg-foreground px-8 text-[17px] font-bold text-background transition-transform active:scale-[.98]">Try something on</Link>
          </div>
        )}
      </main>

      <Dialog.Root open={!!open} onOpenChange={o => !o && setOpenId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70 data-[state=open]:animate-in data-[state=open]:fade-in" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[94dvh] max-w-lg flex-col rounded-t-[26px] bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-10 data-[state=open]:fade-in sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-[26px]">
            <div className="mb-3 flex items-center justify-between pl-2">
              <Dialog.Title className="text-xl font-extrabold">{open && left(open.timestamp)}</Dialog.Title>
              <Dialog.Close aria-label="Close" className="grid h-11 w-11 place-items-center rounded-2xl bg-tile active:scale-90"><X className="h-5 w-5" /></Dialog.Close>
            </div>
            {open && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={open.dataUri} alt="Your look" className="min-h-0 w-full flex-1 rounded-2xl object-contain" />
                <div className="mt-4 flex gap-2.5">
                  <button onClick={() => download(open.dataUri)} className="flex h-[58px] flex-1 items-center justify-center gap-2 rounded-[18px] bg-foreground text-[17px] font-bold text-background active:scale-[.98]"><Download className="h-5 w-5" /> Download</button>
                  {canShare && <button onClick={() => share(open.dataUri)} aria-label="Share" className="grid h-[58px] w-[58px] place-items-center rounded-[18px] bg-tile active:scale-95"><Share2 className="h-5 w-5" /></button>}
                  <button onClick={() => remove(open.id)} aria-label="Take it down" className="grid h-[58px] w-[58px] place-items-center rounded-[18px] bg-tile text-destructive active:scale-95"><Trash2 className="h-5 w-5" /></button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
