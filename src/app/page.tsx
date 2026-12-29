'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Images, Moon, Sun, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

import { Booth } from '@/components/Booth';
import CountdownTimer from '@/components/CountdownTimer';
import { Chips, DropZone, Field, Segments } from '@/components/controls';
import { Room, Wordmark, useNight } from '@/components/Room';
import { Rail, type Kind } from '@/components/Wardrobe';
import { Welcome } from '@/components/Onboarding';
import { Skeleton } from '@/components/ui/skeleton';
import { ToastAction } from '@/components/ui/toast';
import { useGenerationCount } from '@/hooks/use-generation-count';
import { useToast } from '@/hooks/use-toast';
import { ANGLES, BUILDS, FINISHES, FRAMINGS, RACES, SAMPLES, SETTINGS, VIEWS, type Background, type ClothingItem, type Effect, type Framing, type ModelConfig, type View, type ViewAngle } from '@/lib/studio';
import { cn, resizeImage } from '@/lib/utils';

type PageStatus = 'loading' | 'onboarding' | 'ready';
type GenerationMode = 'stock' | 'custom';
type Tab = 'clothes' | 'model' | 'shot';

const ONBOARDING_KEY = 'dressx_onboarding_complete_v2';
const GENERATION_INPUT_KEY = 'dressx_generation_input_v2';
const WORKSPACE_STATE_KEY = 'dressx_workspace_state_v6';
const THEME_KEY = 'dressx_theme';
const KEEP_FOR = 48 * 60 * 60 * 1000;

const newModel = (): ModelConfig => ({ id: uuidv4(), race: 'None', gender: 'male', bodyType: 'fit', selectedTop: null, selectedBottom: null, selectedDress: null, selectedShoe: null, posePhoto: null });

interface Workspace {
  generationMode: GenerationMode;
  userPhoto: ClothingItem | null;
  models: ModelConfig[];
  view: View;
  viewAngle: ViewAngle;
  framing: Framing;
  background: Background;
  effect: Effect;
  tops: ClothingItem[];
  bottoms: ClothingItem[];
  dresses: ClothingItem[];
  shoes: ClothingItem[];
}

const fresh = (): Workspace => ({ generationMode: 'stock', userPhoto: null, models: [newModel()], view: 'front', viewAngle: 'Eye-Level', framing: 'full-body', background: 'Neutral Gray Studio', effect: 'None', tops: [], bottoms: [], dresses: [], shoes: [] });

const SHELF = { top: 'tops', bottom: 'bottoms', dress: 'dresses', shoe: 'shoes' } as const;
const SLOT = { top: 'selectedTop', bottom: 'selectedBottom', dress: 'selectedDress', shoe: 'selectedShoe' } as const;

export default function DressXPage() {
  const { toast } = useToast();
  const router = useRouter();
  const night = useNight();
  const { generationsLeft, resetsAt, error: countError } = useGenerationCount();

  const [status, setStatus] = React.useState<PageStatus>('loading');
  const [w, setW] = React.useState<Workspace>(fresh);
  const [activeId, setActiveId] = React.useState('');
  const [tab, setTab] = React.useState<Tab>('clothes');
  const [closing, setClosing] = React.useState(false);
  const [hanging, setHanging] = React.useState(false);

  const set = React.useCallback((patch: Partial<Workspace>) => setW(prev => ({ ...prev, ...patch })), []);
  const active = w.models.find(m => m.id === activeId) ?? w.models[0];
  const setModel = (patch: Partial<ModelConfig>, id = active.id) => setW(prev => ({ ...prev, models: prev.models.map(m => (m.id === id ? { ...m, ...patch } : m)) }));

  React.useEffect(() => { setStatus(sessionStorage.getItem(ONBOARDING_KEY) === 'true' ? 'ready' : 'onboarding'); }, []);

  // Shots from the ground or straight down only work with the whole body in frame.
  const wholeBody = w.viewAngle === "Worm's-Eye View" || w.viewAngle === 'Overhead Shot';
  React.useEffect(() => { if (wholeBody) set({ framing: 'full-body' }); }, [wholeBody, set]);

  // Bring back what was hanging here, for two days.
  const restored = React.useRef(false);
  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WORKSPACE_STATE_KEY) ?? 'null');
      if (saved && Date.now() - saved.savedAt < KEEP_FOR) {
        const { savedAt: _, ...rest } = saved;
        setW({ ...fresh(), ...rest, models: saved.models?.length ? saved.models.map((m: ModelConfig) => ({ ...newModel(), ...m })) : [newModel()] });
      }
    } catch (error) {
      console.error('Could not read the saved clothes', error);
      localStorage.removeItem(WORKSPACE_STATE_KEY);
    }
    restored.current = true;
  }, []);

  React.useEffect(() => {
    if (!restored.current || status !== 'ready') return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(WORKSPACE_STATE_KEY, JSON.stringify({ ...w, savedAt: Date.now() }));
      } catch {
        toast({ variant: 'destructive', title: 'This browser is out of space', description: 'Take a few clothes off the rail to keep the rest saved.' });
      }
    }, 250);
    return () => clearTimeout(t);
  }, [w, status, toast]);

  const toggleNight = () => {
    document.documentElement.classList.toggle('dark', !night);
    localStorage.setItem(THEME_KEY, night ? 'light' : 'dark');
  };

  const read = async (files: File[]) => {
    try {
      return await Promise.all(files.map(async f => ({ id: uuidv4(), dataUri: await resizeImage(f) })));
    } catch {
      toast({ variant: 'destructive', title: 'That photo didn’t open', description: 'Try a JPG or PNG.' });
      return [];
    }
  };

  const wear = (kind: Kind, id: string | null, modelId = active.id) =>
    setModel({ [SLOT[kind]]: id, ...(id && kind === 'dress' ? { selectedTop: null, selectedBottom: null } : id && kind !== 'shoe' ? { selectedDress: null } : {}) }, modelId);

  const add = async (kind: Kind, files: File[]) => {
    const items = await read(files);
    if (!items.length) return;
    setW(prev => ({ ...prev, [SHELF[kind]]: [...prev[SHELF[kind]], ...items] }));
    if (!active[SLOT[kind]]) wear(kind, items[0].id);
  };

  const remove = (kind: Kind, id: string) =>
    setW(prev => ({ ...prev, [SHELF[kind]]: prev[SHELF[kind]].filter(i => i.id !== id), models: prev.models.map(m => (m[SLOT[kind]] === id ? { ...m, [SLOT[kind]]: null } : m)) }));

  const hangSamples = async () => {
    setHanging(true);
    try {
      const items = await Promise.all(SAMPLES.map(async s => ({ kind: s.kind, item: { id: uuidv4(), dataUri: await resizeImage(`/samples/${s.name}.jpg`, 900, 900), cut: `/samples/${s.name}.webp` } })));
      const tops = items.filter(i => i.kind === 'top').map(i => i.item), bottoms = items.filter(i => i.kind === 'bottom').map(i => i.item);
      setW(prev => ({ ...prev, tops: [...prev.tops, ...tops], bottoms: [...prev.bottoms, ...bottoms], models: prev.models.map((m, i) => ({ ...m, selectedTop: tops[i % tops.length].id, selectedBottom: bottoms[0].id, selectedDress: null })) }));
    } catch {
      toast({ variant: 'destructive', title: 'The samples didn’t load', description: 'Check your connection and try again.' });
    }
    setHanging(false);
  };

  const setCount = (n: string) => {
    const models = Array.from({ length: Number(n) }, (_, i) => w.models[i] ?? newModel());
    set({ models });
    if (!models.some(m => m.id === activeId)) setActiveId(models[0].id);
  };

  const setMode = (generationMode: GenerationMode) => {
    if (generationMode === 'custom') { set({ generationMode, models: [w.models[0]] }); setActiveId(w.models[0].id); }
    else set({ generationMode, userPhoto: null });
  };

  const startOver = () => {
    const before = w;
    setW(fresh());
    setTab('clothes');
    toast({ title: 'Rail cleared', action: <ToastAction altText="Put everything back" onClick={() => setW(before)}>Undo</ToastAction> });
  };

  const who = (i: number) => (w.models.length > 1 ? ` for person ${i + 1}` : '');
  /** The first thing still needed, and where to find it. */
  const missing: { tab: Tab; text: string; model?: string } | null = (() => {
    for (const [i, m] of w.models.entries()) if (!m.selectedTop && !m.selectedDress) return { tab: 'clothes', text: `Pick a top or a dress${who(i)}`, model: m.id };
    if (w.generationMode === 'custom' && !w.userPhoto) return { tab: 'model', text: 'Add a photo of you' };
    if (w.generationMode === 'stock') for (const [i, m] of w.models.entries()) if (m.race === 'None') return { tab: 'model', text: `Choose who wears it${who(i)}`, model: m.id };
    return null;
  })();

  const out = generationsLeft !== null && generationsLeft <= 0;
  const blocked = countError ? 'Can’t reach the studio' : generationsLeft === null ? 'Opening the studio' : out ? 'No tries left today' : null;

  const go = () => {
    if (missing) {
      setTab(missing.tab);
      if (missing.model) setActiveId(missing.model);
      return;
    }
    if (blocked) return;
    const find = (list: ClothingItem[], id: string | null) => list.find(i => i.id === id)?.dataUri;
    const input = {
      generationMode: w.generationMode,
      userPhotoDataUri: w.generationMode === 'custom' ? w.userPhoto?.dataUri : undefined,
      models: w.models.map(m => {
        const dress = find(w.dresses, m.selectedDress);
        return {
          race: m.race, gender: m.gender, bodyType: m.bodyType,
          topClothingDataUri: dress ? undefined : find(w.tops, m.selectedTop),
          bottomClothingDataUri: dress ? undefined : find(w.bottoms, m.selectedBottom),
          dressDataUri: dress, shoeDataUri: find(w.shoes, m.selectedShoe), poseReferenceDataUri: m.posePhoto?.dataUri,
        };
      }),
      view: w.view, viewAngle: w.viewAngle, framing: w.framing, background: w.background, effect: w.effect,
    };
    try {
      sessionStorage.setItem(GENERATION_INPUT_KEY, JSON.stringify(input));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setClosing(true);
    } catch {
      toast({ variant: 'destructive', title: 'Too many photos to carry in', description: 'Take a few clothes off the rail and try again.' });
    }
  };

  const setting = SETTINGS.find(s => s.value === w.background) ?? SETTINGS[0];
  const finish = FINISHES.find(f => f.value === w.effect) ?? FINISHES[0];
  const outfits = w.models.map(m => ({
    id: m.id,
    top: w.tops.find(i => i.id === m.selectedTop), bottom: w.bottoms.find(i => i.id === m.selectedBottom),
    dress: w.dresses.find(i => i.id === m.selectedDress), shoe: w.shoes.find(i => i.id === m.selectedShoe),
  }));
  const empty = !w.tops.length && !w.bottoms.length && !w.dresses.length && !w.shoes.length;
  const clothesDone = w.models.every(m => m.selectedTop || m.selectedDress);
  const modelDone = w.generationMode === 'custom' ? !!w.userPhoto : w.models.every(m => m.race !== 'None');

  if (status !== 'ready') {
    return <Welcome waiting={status === 'loading'} onDone={() => { sessionStorage.setItem(ONBOARDING_KEY, 'true'); setStatus('ready'); }} />;
  }

  const people = w.models.length > 1 && (
    <Segments id="person" label="Who are you dressing?" value={active.id} onChange={setActiveId} options={w.models.map((m, i) => ({ value: m.id, label: `Person ${i + 1}`, done: !!(m.selectedTop || m.selectedDress) }))} className="mb-5" />
  );

  return (
    <div className="min-h-dvh lg:grid lg:h-dvh lg:grid-cols-[1fr_440px]">
      <Room
        open={!closing}
        onSettled={() => closing && window.location.assign('/result')}
        wall={setting.wall}
        floor={setting.floor}
        className="sticky top-0 h-[50svh] min-h-[380px] lg:relative lg:h-full"
        header={
          <header className="flex items-center gap-2 p-4 pt-[max(1rem,env(safe-area-inset-top))] lg:p-7">
            <button onClick={() => { sessionStorage.removeItem(ONBOARDING_KEY); setStatus('onboarding'); }} aria-label="DRESSX, back to the start"><Wordmark /></button>
            <button onClick={toggleNight} aria-label={night ? 'Lights on' : 'Lights down'} className="ml-auto grid h-11 w-11 place-items-center rounded-[14px] bg-background/80 transition-transform active:scale-90">{night ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            <button onClick={() => router.push('/history')} className="flex h-11 items-center gap-2 rounded-[14px] bg-background/80 px-3.5 font-semibold transition-transform active:scale-95"><Images className="h-5 w-5" /> Looks</button>
          </header>
        }
      >
        <Booth outfits={outfits} person={w.userPhoto} framing={w.framing} filter={finish.filter} dark={setting.dark} onEmpty={() => (empty ? hangSamples() : setTab('clothes'))} />
      </Room>

      <main className="relative z-10 -mt-6 flex min-h-[56svh] flex-col rounded-t-[26px] bg-background lg:mt-0 lg:h-dvh lg:min-h-0 lg:rounded-none">
        <div className="sticky top-0 z-10 rounded-t-[26px] bg-background px-5 pb-3 pt-5 lg:rounded-none lg:px-7 lg:pt-7">
          <Segments id="tab" label="Set up the look" value={tab} onChange={setTab} options={[{ value: 'clothes', label: 'Clothes', done: clothesDone }, { value: 'model', label: 'Model', done: modelDone }, { value: 'shot', label: 'The shot' }]} />
        </div>

        <div className="flex-1 px-5 pb-44 pt-2 lg:overflow-y-auto lg:px-7 lg:pb-8">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>
              {tab === 'clothes' && (
                <>
                  {people}
                  {empty && (
                    <div className="mb-5 flex items-center gap-4 rounded-[20px] bg-foreground p-4 text-background">
                      <p className="flex-1 text-[15px] leading-snug"><b className="block text-[17px] font-bold">Nothing on the rail yet</b>Add photos of your designs. A plain background works best.</p>
                      <button onClick={hangSamples} disabled={hanging} className="h-12 shrink-0 rounded-[14px] bg-curtain px-4 font-bold text-[#17181a] transition-transform active:scale-95 disabled:opacity-60">{hanging ? 'Hanging' : 'Try samples'}</button>
                    </div>
                  )}
                  {(['top', 'bottom', 'dress', 'shoe'] as Kind[]).map(k => (
                    <Rail key={k} kind={k} items={w[SHELF[k]]} selected={active[SLOT[k]]} onPick={id => wear(k, id)} onRemove={id => remove(k, id)} onAdd={files => add(k, files)} />
                  ))}
                  {!empty && <button onClick={startOver} className="mt-5 h-11 font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Clear the rail</button>}
                </>
              )}

              {tab === 'model' && (
                <>
                  <Segments id="mode" label="Who wears it?" value={w.generationMode} onChange={setMode} options={[{ value: 'stock', label: 'A model' }, { value: 'custom', label: 'Me' }]} />
                  <div className="mt-6">
                    {w.generationMode === 'custom' ? (
                      <Field title="Your photo" note="Head to toe, facing the camera">
                        {w.userPhoto ? (
                          <Print src={w.userPhoto.dataUri} alt="You" onRemove={() => set({ userPhoto: null })} />
                        ) : (
                          <DropZone label="Add a photo of you" onFiles={async f => { const [p] = await read(f); if (p) set({ userPhoto: p }); }} className="flex h-36 w-full flex-col items-center justify-center rounded-[20px] font-semibold">Add a photo of you</DropZone>
                        )}
                      </Field>
                    ) : (
                      <Field title="How many people?">
                        <Segments id="count" label="How many people?" value={String(w.models.length)} onChange={setCount} options={[{ value: '1', label: 'One' }, { value: '2', label: 'Two' }]} />
                        {w.models.length > 1 && <p className="mt-2 text-[15px] text-muted-foreground">Two people come out best in the same or similar clothes.</p>}
                      </Field>
                    )}
                    <div className="mt-6">{people}</div>
                    {w.generationMode === 'stock' && <Field title="Ethnicity"><Chips label="Ethnicity" value={active.race} options={RACES} onChange={race => setModel({ race })} /></Field>}
                    <Field title="Gender"><Segments id="gender" label="Gender" value={active.gender} onChange={gender => setModel({ gender })} options={[{ value: 'female', label: 'Woman' }, { value: 'male', label: 'Man' }]} /></Field>
                    <Field title="Build"><Chips label="Build" value={active.bodyType} options={BUILDS} onChange={bodyType => setModel({ bodyType })} /></Field>
                    <Field title="Copy a pose" note="if you like">
                      {active.posePhoto ? (
                        <Print src={active.posePhoto.dataUri} alt="Pose to copy" onRemove={() => setModel({ posePhoto: null })} />
                      ) : (
                        <DropZone label="Add a photo of a pose" onFiles={async f => { const [p] = await read(f); if (p) setModel({ posePhoto: p }); }} className="flex h-24 w-full items-center justify-center rounded-[20px] font-semibold">Add a photo of the pose</DropZone>
                      )}
                    </Field>
                  </div>
                </>
              )}

              {tab === 'shot' && (
                <>
                  <Field title="Setting">
                    <div role="radiogroup" aria-label="Setting" className="grid grid-cols-3 gap-2.5">
                      {SETTINGS.map(s => (
                        <button key={s.value} type="button" role="radio" aria-checked={s.value === w.background} onClick={() => set({ background: s.value })} className="group text-left">
                          <span className={cn('block h-[72px] overflow-hidden rounded-2xl outline outline-0 outline-offset-2 outline-foreground transition-[outline-width,transform] duration-150 group-active:scale-95', s.value === w.background && 'outline-[2.5px]')}>
                            <i className="block h-[72%]" style={{ background: s.wall }} /><i className="block h-[28%]" style={{ background: s.floor }} />
                          </span>
                          <span className={cn('mt-1.5 block text-[15px]', s.value === w.background ? 'font-bold' : 'text-muted-foreground')}>{s.label}</span>
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field title="Facing"><Segments id="view" label="Facing" value={w.view} options={VIEWS} onChange={view => set({ view })} /></Field>
                  <Field title="How much of them?" note={wholeBody ? 'This camera height needs the full body' : undefined}><Segments id="framing" label="How much of them?" value={w.framing} options={FRAMINGS} onChange={framing => set({ framing })} disabled={wholeBody} /></Field>
                  <Field title="Camera height"><Chips label="Camera height" value={w.viewAngle} options={ANGLES} onChange={viewAngle => set({ viewAngle })} /></Field>
                  <Field title="Finish"><Chips label="Finish" value={w.effect} options={FINISHES} onChange={effect => set({ effect })} /></Field>
                </>
              )}
            </motion.div>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:px-7 lg:pb-7">
          <div className="mb-2.5 flex h-6 items-center justify-between text-[15px] text-muted-foreground">
            {countError ? <p role="alert" className="font-medium text-destructive">Check your connection, then reload.</p> : generationsLeft !== null && resetsAt ? <><span><b className="font-bold text-foreground">{generationsLeft}</b> tries left today</span><CountdownTimer resetsAt={resetsAt} /></> : <><Skeleton className="h-4 w-28" /><Skeleton className="h-4 w-24" /></>}
          </div>
          <button
            onClick={go}
            disabled={closing || (!missing && !!blocked)}
            className={cn('flex h-[62px] w-full items-center justify-center gap-2.5 rounded-[18px] text-lg font-bold transition-[background-color,color,transform] duration-200 active:scale-[.98] disabled:opacity-50', missing ? 'bg-tile text-foreground' : 'bg-foreground text-background')}
          >
            {closing ? 'Drawing the curtain' : missing ? <>{missing.text} <ArrowRight className="h-5 w-5" /></> : blocked ?? 'Try it on'}
          </button>
        </div>
      </main>
    </div>
  );
}

function Print({ src, alt, onRemove }: { src: string; alt: string; onRemove: () => void }) {
  return (
    <div className="relative w-36 -rotate-2 bg-white p-2 pb-6 shadow-hang">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="aspect-[4/5] w-full object-cover" />
      <button type="button" onClick={onRemove} aria-label={`Remove: ${alt}`} className="absolute -right-4 -top-4 grid h-11 w-11 place-items-center rounded-full bg-foreground text-background shadow-lg transition-transform active:scale-90"><X className="h-5 w-5" /></button>
    </div>
  );
}
