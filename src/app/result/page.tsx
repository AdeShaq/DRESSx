
"use client"

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Minus, Plus, RefreshCw, Share2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { Room, Wordmark } from '@/components/Room';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import type { GeneratePhotorealisticOutfitInput } from '@/ai/flows/generate-photorealistic-outfit';
import { generateOutfitAction } from '@/app/actions';

const GENERATION_INPUT_KEY = 'dressx_generation_input_v2';

interface HistoryItem {
  id: string;
  dataUri: string;
  timestamp: number;
}

type PageStatus = 'initializing' | 'loading' | 'success' | 'error' | 'idle';

export default function ResultPage() {
  const router = useRouter();
  const { toast } = useToast();
  const generationInitiated = React.useRef(false);
  const [generationInput, setGenerationInput] = React.useState<GeneratePhotorealisticOutfitInput | null>(null);

  const [status, setStatus] = React.useState<PageStatus>('initializing');

  const [generatedOutfit, setGeneratedOutfit] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isShareSupported, setIsShareSupported] = React.useState(false);

  const [opened, setOpened] = React.useState(false);
  const booth = React.useRef<HTMLDivElement>(null);
  const [transform, setTransform] = React.useState({ scale: 1, x: 0, y: 0 });
  const pan = React.useRef<{ x: number; y: number } | null>(null);

  const resetTransform = React.useCallback(() => {
    setTransform({ scale: 1, x: 0, y: 0 });
  }, []);

  const saveToHistory = React.useCallback(async (outfitDataUri: string) => {
    try {
      // Save the original, full-quality data URI with a timestamp
      const newHistoryItem: HistoryItem = { 
        id: uuidv4(), 
        dataUri: outfitDataUri,
        timestamp: new Date().getTime()
      };
      
      const storedHistory = localStorage.getItem('dressx_history');
      const history = storedHistory ? JSON.parse(storedHistory) : [];
      
      const updatedHistory = [newHistoryItem, ...history];

      localStorage.setItem('dressx_history', JSON.stringify(updatedHistory));
    } catch (historyError) {
      console.error("Failed to save to history:", historyError);
      toast({
        variant: "destructive",
        title: "Not added to your looks",
        description: "This browser is out of space. Download the picture to keep it."
      })
    }
  }, [toast]);

  React.useEffect(() => {
    if (status === 'success' && generatedOutfit) {
        if ('requestIdleCallback' in window) {
            window.requestIdleCallback(() => saveToHistory(generatedOutfit));
        } else {
            setTimeout(() => saveToHistory(generatedOutfit), 0);
        }
    }
  }, [status, generatedOutfit, saveToHistory]);

  const runGeneration = React.useCallback(async (input: GeneratePhotorealisticOutfitInput) => {
    setStatus('loading');
    setError(null);
    setOpened(false);
    resetTransform();

    try {
        const result = await generateOutfitAction({ input });

        if (result.error) {
            throw new Error(result.error);
        }

        if (result.generatedOutfitDataUri) {
            const newOutfit = result.generatedOutfitDataUri;
            setGeneratedOutfit(newOutfit);
            setStatus('success');
        } else {
            throw new Error('No picture came back.');
        }
    } catch (err) {
        console.error("Caught generation error on result page:", err);
        const errorMessage =
            err instanceof Error
            ? err.message
            : 'Something went wrong on the way.';
        setError(errorMessage);
        setStatus('error');
    }
  }, [resetTransform]);

  React.useEffect(() => {
    if (generationInitiated.current) {
        return;
    }

    if (typeof window !== 'undefined') {
        const storedInputJSON = sessionStorage.getItem(GENERATION_INPUT_KEY);
        if (storedInputJSON) {
            generationInitiated.current = true;
            try {
                const parsedInput = JSON.parse(storedInputJSON);
                setGenerationInput(parsedInput);
                runGeneration(parsedInput);
                sessionStorage.removeItem(GENERATION_INPUT_KEY);
            } catch (e) {
                console.error("Failed to parse generation input:", e);
                setStatus('error');
                setError('Your outfit got lost on the way in. Go back and try again.');
            }
        } else {
            setStatus('idle');
        }

        if (navigator.share !== undefined) {
            setIsShareSupported(true);
        }
    }
  }, [runGeneration]);


  const handleRegenerate = async () => {
    if (!generationInput || status === 'loading') return;
    runGeneration(generationInput);
  };
  
  const handleDownload = () => {
    if (!generatedOutfit) return;
    const link = document.createElement('a');
    link.href = generatedOutfit;
    link.download = 'dressx-outfit.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (!generatedOutfit) return;

    try {
      const response = await fetch(generatedOutfit);
      const blob = await response.blob();
      const file = new File([blob], 'dressx-outfit.png', { type: blob.type });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'A look from DRESSX',
          files: [file],
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'This browser can’t share pictures',
          description: 'Download it and share it from there.',
        });
      }
    } catch (error) {
       if (error instanceof Error && error.name !== 'AbortError') {
          console.error("Share error:", error);
          toast({
            variant: 'destructive',
            title: 'That didn’t share',
            description: 'Try again, or download it.',
          });
       }
    }
  };

  const handleBackToEdit = () => {
    router.push('/');
  };

  const zoom = React.useCallback((factor: number, cx?: number, cy?: number) => {
    const r = booth.current?.getBoundingClientRect();
    if (!r) return;
    setTransform(t => {
      const scale = Math.min(5, Math.max(1, t.scale * factor));
      if (scale === 1) return { scale: 1, x: 0, y: 0 };
      const x = cx ?? r.width / 2, y = cy ?? r.height / 2;
      return { scale, x: x - (x - t.x) * (scale / t.scale), y: y - (y - t.y) * (scale / t.scale) };
    });
  }, []);

  // React listens to wheel passively, and this one has to stop the page from scrolling.
  React.useEffect(() => {
    const el = booth.current;
    if (!el || !opened) return;
    const wheel = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [opened, zoom]);

  const busy = status === 'loading' || status === 'initializing';
  const done = status === 'success' && !!generatedOutfit;
  const people = generationInput?.models?.length ?? 1;

  return (
    <div className="min-h-dvh lg:grid lg:h-dvh lg:grid-cols-[1fr_440px]">
      <Room
        open={done}
        busy={busy}
        onSettled={() => setOpened(done)}
        className="h-[66svh] min-h-[420px] lg:h-full"
        header={<div className="p-4 pt-[max(1.25rem,env(safe-area-inset-top))] lg:p-7"><button onClick={handleBackToEdit} aria-label="DRESSX, back to the fitting room"><Wordmark /></button></div>}
      >
        {done && (
          <div
            ref={booth}
            className="absolute inset-y-0 inset-x-[6.5%] overflow-hidden bg-[#dcdedd] sm:inset-x-[10.5%]"
            style={{ touchAction: transform.scale > 1 ? 'none' : 'pan-y', cursor: transform.scale > 1 ? 'grab' : 'zoom-in' }}
            onDoubleClick={() => (transform.scale > 1 ? resetTransform() : zoom(2))}
            onPointerDown={e => { if (transform.scale > 1) { e.currentTarget.setPointerCapture(e.pointerId); pan.current = { x: e.clientX - transform.x, y: e.clientY - transform.y }; } }}
            onPointerMove={e => { const p = pan.current; if (p) setTransform(t => ({ ...t, x: e.clientX - p.x, y: e.clientY - p.y })); }}
            onPointerUp={() => { pan.current = null; }}
            onPointerCancel={() => { pan.current = null; }}
          >
            {/* The whole picture always shows. Its own colours, blurred, fill whatever is left over. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={generatedOutfit} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={generatedOutfit} alt="Your outfit, worn" draggable={false} className="relative h-full w-full object-contain" style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`, transformOrigin: '0 0', transition: pan.current ? 'none' : 'transform .2s cubic-bezier(.23,1,.32,1)' }} />
          </div>
        )}
        {opened && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center rounded-2xl bg-white/95 p-1 text-[#17181a] shadow-hang">
            <button onClick={() => zoom(1 / 1.4)} disabled={transform.scale === 1} aria-label="Zoom out" className="grid h-11 w-11 place-items-center rounded-xl transition-transform active:scale-90 disabled:opacity-35"><Minus className="h-5 w-5" /></button>
            <button onClick={resetTransform} aria-label="Fit the picture" className="h-11 w-14 text-[15px] font-semibold">{Math.round(transform.scale * 100)}%</button>
            <button onClick={() => zoom(1.4)} disabled={transform.scale >= 5} aria-label="Zoom in" className="grid h-11 w-11 place-items-center rounded-xl transition-transform active:scale-90 disabled:opacity-35"><Plus className="h-5 w-5" /></button>
          </div>
        )}
      </Room>

      <main className="relative z-10 -mt-6 flex min-h-[38svh] flex-col rounded-t-[26px] bg-background px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-7 lg:mt-0 lg:h-dvh lg:rounded-none lg:px-10 lg:py-12">
          <motion.div key={busy ? 'busy' : status} className="flex flex-1 flex-col lg:justify-center" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}>
            {busy && (
              <div role="status">
                <h1 className="text-[34px] font-extrabold leading-[1.02] lg:text-[44px]">{people > 1 ? 'They’re getting changed' : 'Getting changed'}</h1>
                <Waiting />
              </div>
            )}
            {done && (
              <>
                <h1 className="text-[34px] font-extrabold leading-[1.02] lg:text-[44px]">There it is, worn</h1>
                <p className="mt-2.5 text-[17px] text-muted-foreground">Kept in your looks for 24 hours. Download it to keep it for good.</p>
                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  <button onClick={handleDownload} className={cn(primary, 'col-span-2')}><Download className="h-5 w-5" /> Download</button>
                  <button onClick={handleBackToEdit} className={secondary}>Change something</button>
                  <button onClick={handleRegenerate} disabled={!generationInput} className={secondary}><RefreshCw className="h-5 w-5" /> Another go</button>
                  {isShareSupported && <button onClick={handleShare} className={cn(secondary, 'col-span-2')}><Share2 className="h-5 w-5" /> Share</button>}
                </div>
                <p className="mt-4 text-[15px] text-muted-foreground">Faces and small prints can come out a little different. Another go often fixes it.</p>
              </>
            )}
            {status === 'error' && (
              <div role="alert">
                <h1 className="text-[34px] font-extrabold leading-[1.02] lg:text-[44px]">The curtain’s stuck</h1>
                <p className="mt-2.5 text-[17px] text-muted-foreground">{error}</p>
                <div className="mt-6 grid gap-2.5">
                  {generationInput && <button onClick={handleRegenerate} className={primary}><RefreshCw className="h-5 w-5" /> Try again</button>}
                  <button onClick={handleBackToEdit} className={generationInput ? secondary : primary}>Back to the rail</button>
                </div>
              </div>
            )}
            {status === 'idle' && (
              <>
                <h1 className="text-[34px] font-extrabold leading-[1.02] lg:text-[44px]">Nobody’s in here</h1>
                <p className="mt-2.5 text-[17px] text-muted-foreground">Pick an outfit first, then draw the curtain.</p>
                <button onClick={handleBackToEdit} className={cn(primary, 'mt-6')}>Pick an outfit</button>
              </>
            )}
          </motion.div>
      </main>
    </div>
  );
}

const button = 'flex h-[58px] w-full items-center justify-center gap-2 rounded-[18px] text-[17px] font-bold transition-[background-color,transform] duration-150 active:scale-[.98] disabled:opacity-50';
const primary = `${button} bg-foreground text-background`;
const secondary = `${button} bg-tile hover:bg-border`;

const LINES = ['Finding the right size', 'Doing up the buttons', 'Smoothing out the creases', 'One last look in the mirror'];

function Waiting() {
  const [i, setI] = React.useState(0);
  React.useEffect(() => { const t = setInterval(() => setI(n => Math.min(n + 1, LINES.length - 1)), 5000); return () => clearInterval(t); }, []);
  return (
    <>
      <div className="relative mt-2.5 h-7 text-[17px] text-muted-foreground">
        <AnimatePresence initial={false}><motion.p key={i} className="absolute" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>{LINES[i]}</motion.p></AnimatePresence>
      </div>
      <p className="mt-5 text-[15px] text-muted-foreground">This can take a minute. Keep the page open, and the curtain opens by itself.</p>
    </>
  );
}
