
"use client";

import Image from 'next/image';
import * as React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Edit,
  Footprints,
  History,
  Move,
  Plus,
  Shirt,
  Trash2,
  User,
  X,
  Zap,
  Camera,
  Users,
  Swords,
  FootprintsIcon,
  Sun,
  Moon,
  LayoutGrid
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useSubscription } from '@/hooks/use-subscription';
import { cn, resizeImage } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label";
import { useGenerationCount } from '@/hooks/use-generation-count';
import { Badge } from '@/components/ui/badge';
import CountdownTimer from '@/components/CountdownTimer';
import { Onboarding } from '@/components/Onboarding';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatePresence } from 'framer-motion';
import { ModelSection } from '@/components/sections/ModelSection';
import { SceneStyleSection } from '@/components/sections/SceneStyleSection';
import { WardrobeSection } from '@/components/sections/WardrobeSection';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
    ClothingItem,
    PageStatus,
    Section,
    GenerationMode,
    Race,
    BodyType,
    Background,
    Effect,
    Framing,
    View,
    ViewAngle,
    Theme,
    ModelConfig,
    WorkspaceState,
    AccessorySlot
} from '@/lib/types';


const ONBOARDING_KEY = 'dressx_onboarding_complete_v2'; 
const GENERATION_INPUT_KEY = 'dressx_generation_input_v2';
const WORKSPACE_STATE_KEY = 'dressx_workspace_state_v6'; // Incremented version
const THEME_KEY = 'dressx_theme';

const defaultModelConfig = (): ModelConfig => ({
  id: uuidv4(),
  race: 'None',
  gender: 'male',
  bodyType: 'fit',
  selectedTop: null,
  selectedBottom: null,
  selectedDress: null,
  selectedShoe: null,
  posePhoto: null,
  accessories: {},
});

export default function DressXPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { tier } = useSubscription();

  const { generationsLeft, resetsAt, error: generationCountError } = useGenerationCount();
  
  const [generationMode, setGenerationMode] = React.useState<GenerationMode>('stock');
  const [userPhoto, setUserPhoto] = React.useState<ClothingItem | null>(null);
  
  const [models, setModels] = React.useState<ModelConfig[]>([defaultModelConfig()]);
  const [activeModelTab, setActiveModelTab] = React.useState<string>(models[0].id);

  const [view, setView] = React.useState<View>('front');
  const [viewAngle, setViewAngle] = React.useState<ViewAngle>('Eye-Level');
  const [framing, setFraming] = React.useState<Framing>('full-body');
  const [background, setBackground] = React.useState<Background>('Neutral Gray Studio');
  const [effect, setEffect] = React.useState<Effect>('None');

  const [tops, setTops] = React.useState<ClothingItem[]>([]);
  const [bottoms, setBottoms] = React.useState<ClothingItem[]>([]);
  const [dresses, setDresses] = React.useState<ClothingItem[]>([]);
  const [shoes, setShoes] = React.useState<ClothingItem[]>([]);
  const [wristItems, setWristItems] = React.useState<ClothingItem[]>([]);
  const [handItems, setHandItems] = React.useState<ClothingItem[]>([]);
  const [fingerItems, setFingerItems] = React.useState<ClothingItem[]>([]);
  const [ankleItems, setAnkleItems] = React.useState<ClothingItem[]>([]);
  const [feetItems, setFeetItems] = React.useState<ClothingItem[]>([]);
  const [neckItems, setNeckItems] = React.useState<ClothingItem[]>([]);
  const [eyeColorItems, setEyeColorItems] = React.useState<ClothingItem[]>([]);
  const [glassesItems, setGlassesItems] = React.useState<ClothingItem[]>([]);
  const [noseItems, setNoseItems] = React.useState<ClothingItem[]>([]);
  const [hairItems, setHairItems] = React.useState<ClothingItem[]>([]);
  const [earItems, setEarItems] = React.useState<ClothingItem[]>([]);
  const [headsetItems, setHeadsetItems] = React.useState<ClothingItem[]>([]);
  
  const [theme, setTheme] = React.useState<Theme>('dark');

  const [pageStatus, setPageStatus] = React.useState<PageStatus>('loading');
  const [currentSection, setCurrentSection] = React.useState<Section>('models');

  const userPhotoInputRef = React.useRef<HTMLInputElement>(null);
  const poseInputRefs = React.useRef<Record<string, HTMLInputElement | null>>({});
  const topInputRef = React.useRef<HTMLInputElement>(null);
  const bottomInputRef = React.useRef<HTMLInputElement>(null);
  const dressInputRef = React.useRef<HTMLInputElement>(null);
  const shoeInputRef = React.useRef<HTMLInputElement>(null);
  const wristInputRef = React.useRef<HTMLInputElement>(null);
  const handInputRef = React.useRef<HTMLInputElement>(null);
  const fingerInputRef = React.useRef<HTMLInputElement>(null);
  const ankleInputRef = React.useRef<HTMLInputElement>(null);
  const feetInputRef = React.useRef<HTMLInputElement>(null);
  const neckInputRef = React.useRef<HTMLInputElement>(null);
  const eyeColorInputRef = React.useRef<HTMLInputElement>(null);
  const glassesInputRef = React.useRef<HTMLInputElement>(null);
  const noseInputRef = React.useRef<HTMLInputElement>(null);
  const hairInputRef = React.useRef<HTMLInputElement>(null);
  const earInputRef = React.useRef<HTMLInputElement>(null);
  const headsetInputRef = React.useRef<HTMLInputElement>(null);
  
  // Theme management
  React.useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY) as Theme | null;
    const initialTheme = savedTheme || 'dark';
    setTheme(initialTheme);
  }, []);

  React.useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const handleHeaderClick = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(ONBOARDING_KEY);
      window.location.reload();
    }
  };

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const onboardingComplete = sessionStorage.getItem(ONBOARDING_KEY) === 'true';
      if (onboardingComplete) {
        setPageStatus('ready');
      } else {
        setPageStatus('onboarding');
      }
    }
  }, []);

  React.useEffect(() => {
    if (pageStatus === 'ready') {
      const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
      if (!isLoggedIn) {
        router.push('/signup');
      }
    }
  }, [pageStatus, router]);
  
  React.useEffect(() => {
    if (viewAngle === "Worm's-Eye View" || viewAngle === 'Overhead Shot') {
        if (framing !== 'full-body') {
            setFraming('full-body');
        }
    }
  }, [viewAngle, framing]);


  const handleOnboardingComplete = () => {
    sessionStorage.setItem(ONBOARDING_KEY, 'true');
    setPageStatus('ready');
  };

  // Restore state from localStorage on mount
  React.useEffect(() => {
    if (pageStatus !== 'ready') return;

    try {
      const savedStateJSON = localStorage.getItem(WORKSPACE_STATE_KEY);
      if (savedStateJSON) {
        const savedState: WorkspaceState = JSON.parse(savedStateJSON);
        
        const now = new Date().getTime();
        const twoDaysInMillis = 48 * 60 * 60 * 1000;
        if (now - savedState.savedAt > twoDaysInMillis) {
            localStorage.removeItem(WORKSPACE_STATE_KEY);
            toast({
                title: "Workspace Expired",
                description: "Your saved wardrobe items have been cleared to start fresh!",
            });
            return;
        }

        setGenerationMode(savedState.generationMode ?? 'stock');
        setUserPhoto(savedState.userPhoto ?? null);
        setModels(savedState.models?.map(m => ({...defaultModelConfig(), ...m})) ?? [defaultModelConfig()]);
        setView(savedState.view ?? 'front');
        setViewAngle(savedState.viewAngle ?? 'Eye-Level');
        setFraming(savedState.framing ?? 'full-body');
        setBackground(savedState.background ?? 'Neutral Gray Studio');
        setEffect(savedState.effect ?? 'None');
        setTops(savedState.tops ?? []);
        setBottoms(savedState.bottoms ?? []);
        setDresses(savedState.dresses ?? []);
        setShoes(savedState.shoes ?? []);
        setWristItems(savedState.wristItems ?? []);
        setHandItems(savedState.handItems ?? []);
        setFingerItems(savedState.fingerItems ?? []);
        setAnkleItems(savedState.ankleItems ?? []);
        setFeetItems(savedState.feetItems ?? []);
        setNeckItems(savedState.neckItems ?? []);
        setEyeColorItems(savedState.eyeColorItems ?? []);
        setGlassesItems(savedState.glassesItems ?? []);
        setNoseItems(savedState.noseItems ?? []);
        setHairItems(savedState.hairItems ?? []);
        setEarItems(savedState.earItems ?? []);
        setHeadsetItems(savedState.headsetItems ?? []);
        
        // Ensure active tab is valid
        if (savedState.models && savedState.models.length > 0) {
            setActiveModelTab(savedState.models[0].id);
        } else {
            const newModel = defaultModelConfig();
            setModels([newModel]);
            setActiveModelTab(newModel.id);
        }
      }
    } catch (error) {
      console.error("Failed to restore workspace from localStorage", error);
      toast({
        variant: 'destructive',
        title: 'Could Not Restore Workspace',
        description: 'There was an issue loading your saved items. Starting fresh.',
      });
      localStorage.removeItem(WORKSPACE_STATE_KEY);
    }
  }, [pageStatus, toast]);

  // Save state to localStorage on change
  React.useEffect(() => {
    if (pageStatus !== 'ready') return;

    const workspaceState: WorkspaceState = {
      generationMode,
      userPhoto,
      models,
      view,
      viewAngle,
      framing,
      background,
      effect,
      tops,
      bottoms,
      dresses,
      shoes,
      wristItems,
      handItems,
      fingerItems,
      ankleItems,
      feetItems,
      neckItems,
      eyeColorItems,
      glassesItems,
      noseItems,
      hairItems,
      earItems,
      headsetItems,
      savedAt: new Date().getTime(),
    };

    try {
      localStorage.setItem(WORKSPACE_STATE_KEY, JSON.stringify(workspaceState));
    } catch (error) {
      console.error("Failed to save workspace to localStorage", error);
      toast({
        variant: 'destructive',
        title: 'Could Not Save Wardrobe',
        description: 'Your browser storage might be full. Please remove some items to save new ones.',
      });
    }
  }, [
    generationMode, userPhoto, models, view, viewAngle, framing, background, effect,
    tops, bottoms, dresses, shoes, pageStatus, toast,
    wristItems, handItems, fingerItems, ankleItems, feetItems, neckItems,
    eyeColorItems, glassesItems, noseItems, hairItems, earItems, headsetItems
  ]);
  
  // Effect to clear user photo if custom photo is toggled off
  React.useEffect(() => {
    if (generationMode !== 'custom') {
      setUserPhoto(null);
    } else {
    // Only reset models if not already in correct state
    if (models.length !== 1) {
      const newModel = models[0] || defaultModelConfig();
      setModels([newModel]);
      setActiveModelTab(newModel.id);
    }
    }
  }, [generationMode, models]);

  const handleClearWorkspace = () => {
    const newModel = defaultModelConfig();
    setGenerationMode('stock');
    setUserPhoto(null);
    setModels([newModel]);
    setActiveModelTab(newModel.id);
    setView('front');
    setViewAngle('Eye-Level');
    setFraming('full-body');
    setBackground('Neutral Gray Studio');
    setEffect('None');
    setTops([]);
    setBottoms([]);
    setDresses([]);
    setShoes([]);
    setWristItems([]);
    setHandItems([]);
    setFingerItems([]);
    setAnkleItems([]);
    setFeetItems([]);
    setNeckItems([]);
    setEyeColorItems([]);
    setGlassesItems([]);
    setNoseItems([]);
    setHairItems([]);
    setEarItems([]);
    setHeadsetItems([]);
    
    try {
        localStorage.removeItem(WORKSPACE_STATE_KEY);
    } catch (error) {
        console.error("Could not clear workspace from localStorage", error);
    }

    toast({
        title: "Workspace Cleared",
        description: "You can start fresh now!",
    });
  };

  const handleFileUpload =
    (
      setter: React.Dispatch<React.SetStateAction<any>>,
      isMultiple: boolean = false,
      modelId?: string
    ) =>
      async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files) return;

        try {
          const newItems = await Promise.all(
            Array.from(files).map(async file => {
              const resizedDataUri = await resizeImage(file);
              return {
                id: uuidv4(),
                dataUri: resizedDataUri,
              };
            })
          );
          
          if (modelId) { // This is a pose photo for a specific model
            updateModelConfig(modelId, { posePhoto: newItems[0] });
          } else if (isMultiple) {
            setter((prev: any) => [...prev, ...newItems]);
          } else {
            setter(newItems[0]);
          }
        } catch (error) {
          toast({
            variant: 'destructive',
            title: 'Upload Failed',
            description: error instanceof Error ? error.message : "There was an error processing the file.",
          });
        } finally {
          event.target.value = '';
        }
      };
      
  const updateModelCount = (count: number) => {
    const newModels = Array.from({ length: count }, (_, i) => {
        return models[i] || defaultModelConfig();
    });
    setModels(newModels);
    if (!newModels.find(m => m.id === activeModelTab)) {
        setActiveModelTab(newModels[0].id);
    }
  };

  const updateModelConfig = (id: string, newConfig: Partial<ModelConfig>) => {
    setModels(currentModels => currentModels.map(m => m.id === id ? {...m, ...newConfig} : m));
  };
  
  const handleGenerateOutfit = () => {
    // Critical check: ensure generation service is connected and has credits.
    if (generationsLeft === null) {
      toast({
          variant: 'destructive',
          title: 'Service Not Ready',
          description: generationCountError || 'Connecting to the generation service. Please try again in a moment.',
      });
      return;
    }

    if (generationsLeft <= 0) {
      toast({
          variant: 'destructive',
          title: 'No Generations Left',
          description: 'Sorry, no generations left for today! Please check back tomorrow.',
      });
      return;
    }

    if (generationMode === 'custom' && !userPhoto) {
      toast({ variant: 'destructive', title: 'Missing Photo', description: 'Please add a photo of yourself for custom mode.' });
      return;
    }
    
    // Validation for each model
    for(const model of models) {
        if (generationMode === 'stock' && model.race === 'None') {
            toast({ variant: 'destructive', title: 'Missing Race', description: `Please select a race for Model ${models.indexOf(model) + 1}.` });
            return;
        }
        if (!model.selectedTop && !model.selectedDress) {
             toast({ variant: 'destructive', title: 'Missing Items', description: `Please select either a top or a dress for Model ${models.indexOf(model) + 1}.` });
             return;
        }
    }

    const allAccessoryItems = [
      ...wristItems, ...handItems, ...fingerItems, ...ankleItems, ...feetItems,
      ...neckItems, ...eyeColorItems, ...glassesItems, ...noseItems, ...hairItems,
      ...earItems, ...headsetItems
    ];

    const generationInput = {
      generationMode,
      userPhotoDataUri: generationMode === 'custom' ? userPhoto?.dataUri : undefined,
      models: models.map(model => {
        const topItem = tops.find(t => t.id === model.selectedTop);
        const bottomItem = bottoms.find(b => b.id === model.selectedBottom);
        const dressItem = dresses.find(d => d.id === model.selectedDress);
        const shoeItem = shoes.find(s => s.id === model.selectedShoe);

        const accessories: { [key: string]: string | undefined } = {};
        if (model.accessories) {
            for (const [slot, itemId] of Object.entries(model.accessories)) {
                if (itemId) {
                    const item = allAccessoryItems.find(i => i.id === itemId);
                    if (item) {
                        accessories[slot] = item.dataUri;
                    }
                }
            }
        }

        return {
          race: model.race,
          gender: model.gender,
          bodyType: model.bodyType,
          topClothingDataUri: dressItem ? undefined : topItem?.dataUri,
          bottomClothingDataUri: dressItem ? undefined : bottomItem?.dataUri,
          dressDataUri: dressItem?.dataUri,
          shoeDataUri: shoeItem?.dataUri,
          poseReferenceDataUri: model.posePhoto?.dataUri,
          accessories: accessories,
        }
      }),
      view,
      viewAngle,
      framing,
      background,
      effect,
    };

    try {
      sessionStorage.setItem(GENERATION_INPUT_KEY, JSON.stringify(generationInput));
      // Force navigation using window.location.href to avoid router issues.
      window.location.href = '/result';
    } catch (e) {
      console.error("Error saving generation input to session storage", e);
      toast({
        variant: 'destructive',
        title: 'Could Not Start Generation',
        description: 'There was an error preparing your outfit. Your browser storage might be full.',
      });
    }
  };

  const removeItem = (
    id: string,
    type: 'top' | 'bottom' | 'dress' | 'shoe' | 'user'
  ) => {
    if (type === 'user') setUserPhoto(null);
    else if (type === 'top') {
      setTops(tops.filter(item => item.id !== id));
      setModels(models.map(m => m.selectedTop === id ? {...m, selectedTop: null} : m));
    } else if (type === 'bottom') {
      setBottoms(bottoms.filter(item => item.id !== id));
      setModels(models.map(m => m.selectedBottom === id ? {...m, selectedBottom: null} : m));
    } else if (type === 'dress') {
      setDresses(dresses.filter(item => item.id !== id));
      setModels(models.map(m => m.selectedDress === id ? {...m, selectedDress: null} : m));
    } else {
      setShoes(shoes.filter(item => item.id !== id));
      setModels(models.map(m => m.selectedShoe === id ? {...m, selectedShoe: null} : m));
    }
  };

  const removePosePhoto = (modelId: string) => {
    updateModelConfig(modelId, { posePhoto: null });
  };
  
  const activeModel = models.find(m => m.id === activeModelTab) || models[0];

  const renderWardrobeItems = (
    items: ClothingItem[],
    selectedId: string | null,
    onSelect: (id: string, modelId: string) => void,
    type: 'top' | 'bottom' | 'dress' | 'shoe'
  ) => (
    <div className="grid grid-cols-4 gap-2">
      {items.map(item => (
        <motion.div key={item.id} className="relative group" layout>
          <button
            onClick={() => onSelect(item.id, activeModel.id)}
            className={cn(
              'aspect-square w-full rounded-lg overflow-hidden border-2 transition-all',
              selectedId === item.id
                ? 'border-primary ring-2 ring-primary ring-offset-2 ring-offset-background'
                : 'border-transparent hover:border-primary/50'
            )}
          >
            <Image
              src={item.dataUri}
              alt="Clothing item"
              width={100}
              height={100}
              className="object-cover w-full h-full"
            />
          </button>
          <Button
            size="icon"
            variant="destructive"
            className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => { e.stopPropagation(); removeItem(item.id, type); }}
          >
            <X className="h-4 w-4" />
          </Button>
        </motion.div>
      ))}
    </div>
  );

  const handleSelectTop = (id: string, modelId: string) => {
    updateModelConfig(modelId, { selectedTop: id, selectedDress: null });
  };
  const handleSelectBottom = (id: string, modelId: string) => {
    updateModelConfig(modelId, { selectedBottom: id, selectedDress: null });
  };
  const handleSelectDress = (id: string, modelId: string) => {
    updateModelConfig(modelId, { selectedDress: id, selectedTop: null, selectedBottom: null });
  };
  const handleSelectShoe = (id: string, modelId: string) => {
    updateModelConfig(modelId, { selectedShoe: id });
  }

  const renderAccessoryItems = (
    items: ClothingItem[],
    slot: AccessorySlot,
    onSelect: (modelId: string, slot: AccessorySlot, itemId: string) => void,
  ) => (
    <div className="grid grid-cols-4 gap-2">
      {items.map(item => (
        <motion.div key={item.id} className="relative group" layout>
          <button
            onClick={() => onSelect(activeModel.id, slot, item.id)}
            className={cn(
              'aspect-square w-full rounded-lg overflow-hidden border-2 transition-all',
              activeModel.accessories[slot] === item.id
                ? 'border-primary ring-2 ring-primary ring-offset-2 ring-offset-background'
                : 'border-transparent hover:border-primary/50'
            )}
          >
            <Image
              src={item.dataUri}
              alt="Accessory item"
              width={100}
              height={100}
              className="object-cover w-full h-full"
            />
          </button>
          <Button
            size="icon"
            variant="destructive"
            className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => { e.stopPropagation(); /* TODO: removeItem for accessories */ }}
          >
            <X className="h-4 w-4" />
          </Button>
        </motion.div>
      ))}
    </div>
  );

  const handleSelectAccessory = (modelId: string, slot: AccessorySlot, itemId: string) => {
    setModels(currentModels =>
      currentModels.map(m => {
        if (m.id === modelId) {
          const newAccessories = { ...m.accessories };

          if (newAccessories[slot] === itemId) {
            delete newAccessories[slot];
          } else {
            newAccessories[slot] = itemId;
          }

          return { ...m, accessories: newAccessories };
        }
        return m;
      })
    );
  };

  const isReadyToGenerate =
    models.length > 0 &&
    ((generationMode === 'custom' && userPhoto) || (generationMode === 'stock' && models.every(m => m.race !== 'None')))
    && models.every(m => m.selectedTop || m.selectedDress);
    
  const isFramingDisabled = viewAngle === "Worm's-Eye View" || viewAngle === 'Overhead Shot';

  const sectionVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
    exit: { opacity: 0, x: -50, transition: { duration: 0.2, ease: 'easeIn' } },
  };

  const renderGenerateButtonContent = () => {
    if (generationCountError) {
      return 'Generation Service Error';
    }
    if (generationsLeft === null) {
      return 'Connecting...';
    }
    if (generationsLeft <= 0) {
      return 'No Generations Left';
    }
    return (
      <>
        Generate Outfit <ArrowRight className="ml-2 h-5 w-5" />
      </>
    );
  };


  if (pageStatus === 'loading') {
    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black p-4"><Onboarding onComplete={() => setPageStatus('ready')} introOnly={true} /></div>;
  }
  
  if (pageStatus === 'onboarding') {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="flex flex-col md:flex-row md:h-screen bg-background">
      <input type="file" ref={userPhotoInputRef} onChange={handleFileUpload(setUserPhoto)} accept="image/*" className="hidden" />
      {models.map(model => (
          <input 
              key={model.id}
              type="file"
              ref={(el) => { poseInputRefs.current[model.id] = el; }}
              onChange={handleFileUpload(() => {}, false, model.id)}
              accept="image/*" 
              className="hidden" 
          />
      ))}
      <input type="file" ref={topInputRef} onChange={handleFileUpload(setTops, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={bottomInputRef} onChange={handleFileUpload(setBottoms, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={dressInputRef} onChange={handleFileUpload(setDresses, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={shoeInputRef} onChange={handleFileUpload(setShoes, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={wristInputRef} onChange={handleFileUpload(setWristItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={handInputRef} onChange={handleFileUpload(setHandItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={fingerInputRef} onChange={handleFileUpload(setFingerItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={ankleInputRef} onChange={handleFileUpload(setAnkleItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={feetInputRef} onChange={handleFileUpload(setFeetItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={neckInputRef} onChange={handleFileUpload(setNeckItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={eyeColorInputRef} onChange={handleFileUpload(setEyeColorItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={glassesInputRef} onChange={handleFileUpload(setGlassesItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={noseInputRef} onChange={handleFileUpload(setNoseItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={hairInputRef} onChange={handleFileUpload(setHairItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={earInputRef} onChange={handleFileUpload(setEarItems, true)} accept="image/*" className="hidden" multiple />
      <input type="file" ref={headsetInputRef} onChange={handleFileUpload(setHeadsetItems, true)} accept="image/*" className="hidden" multiple />

      <aside className="w-full md:w-96 bg-card/60 border-r flex flex-col">
        <div className="sticky top-0 z-10 p-4 border-b bg-card/80 backdrop-blur-sm">
          <header className="flex justify-between items-center flex-wrap">
            <button onClick={handleHeaderClick} className="text-left group cursor-pointer mb-2 sm:mb-0">
              <h1 className="text-2xl font-bold text-foreground animate-pulse-glow">DRESSX</h1>
              <p className="text-muted-foreground">
                Your AI-powered virtual closet.
              </p>
            </button>
            <div className="flex items-center gap-2 flex-wrap justify-end">
                <Button variant="outline" size="icon" onClick={toggleTheme} title="Toggle Theme">
                  <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
                {generationsLeft !== null && resetsAt ? (
                  <>
                    <Badge variant="outline" className="text-sm py-1 px-3 border-accent/50">
                      <Zap className="h-4 w-4 mr-2 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold text-foreground">{generationsLeft}</span>
                      <span className="text-muted-foreground ml-1.5">left</span>
                    </Badge>
                    <CountdownTimer resetsAt={resetsAt} />
                  </>
                ) : (
                  <>
                    <Skeleton className="h-[28px] w-[80px] rounded-full" />
                    <Skeleton className="h-[28px] w-[90px] rounded-full" />
                  </>
                )}
                <Button variant="outline" size="icon" onClick={() => router.push('/gallery')} title="Gallery">
                  <LayoutGrid className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => router.push('/history')} title="History">
                  <History className="h-5 w-5" />
                </Button>
                <Button variant="destructive" size="icon" onClick={handleClearWorkspace} title="Clear Workspace">
                  <Trash2 className="h-5 w-5" />
                </Button>
            </div>
          </header>
        </div>

        <div className="p-4 flex flex-col gap-4">
          <Button
              variant={currentSection === 'models' ? 'accent' : 'outline'}
              onClick={() => setCurrentSection('models')}
              className="w-full justify-start text-left h-auto"
              size="lg"
          >
              <div className="flex items-center">
                  <div className="mr-4 text-lg font-bold rounded-full bg-primary/20 p-3 w-10 h-10 flex items-center justify-center">1</div>
                  <div>
                      <p className="font-semibold text-base">Your Model(s)</p>
                      <p className="text-sm text-muted-foreground">Define your character</p>
                  </div>
              </div>
          </Button>
          <Button
              variant={currentSection === 'scene' ? 'accent' : 'outline'}
              onClick={() => setCurrentSection('scene')}
              className="w-full justify-start text-left h-auto"
              size="lg"
          >
              <div className="flex items-center">
                  <div className="mr-4 text-lg font-bold rounded-full bg-primary/20 p-3 w-10 h-10 flex items-center justify-center">2</div>
                  <div>
                      <p className="font-semibold text-base">Scene & Style</p>
                      <p className="text-sm text-muted-foreground">Set the stage</p>
                  </div>
              </div>
          </Button>
          <Button
              variant={currentSection === 'wardrobe' ? 'accent' : 'outline'}
              onClick={() => setCurrentSection('wardrobe')}
              className="w-full justify-start text-left h-auto"
              size="lg"
          >
              <div className="flex items-center">
                  <div className="mr-4 text-lg font-bold rounded-full bg-primary/20 p-3 w-10 h-10 flex items-center justify-center">3</div>
                  <div>
                      <p className="font-semibold text-base">Your Wardrobe</p>
                      <p className="text-sm text-muted-foreground">Choose your outfit</p>
                  </div>
              </div>
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 flex items-start justify-center relative overflow-y-auto">
        <AnimatePresence mode="wait">
          {currentSection === 'models' && (
            <motion.div key="models" variants={sectionVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-2xl">
              <ModelSection
                tier={tier}
                generationMode={generationMode}
                setGenerationMode={setGenerationMode}
                userPhoto={userPhoto}
                models={models}
                updateModelCount={updateModelCount}
                activeModelTab={activeModelTab}
                setActiveModelTab={setActiveModelTab}
                updateModelConfig={updateModelConfig}
                removeItem={removeItem}
                removePosePhoto={removePosePhoto}
                userPhotoInputRef={userPhotoInputRef}
                poseInputRefs={poseInputRefs}
                setCurrentSection={setCurrentSection}
              />
            </motion.div>
          )}
          {currentSection === 'scene' && (
            <motion.div key="scene" variants={sectionVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-2xl">
              <SceneStyleSection
                tier={tier}
                view={view}
                setView={setView}
                viewAngle={viewAngle}
                setViewAngle={setViewAngle}
                framing={framing}
                setFraming={setFraming}
                background={background}
                setBackground={setBackground}
                effect={effect}
                setEffect={setEffect}
                isFramingDisabled={isFramingDisabled}
                setCurrentSection={setCurrentSection}
              />
            </motion.div>
          )}
          {currentSection === 'wardrobe' && (
            <motion.div key="wardrobe" variants={sectionVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-2xl">
              <WardrobeSection
                tier={tier}
                framing={framing}
                models={models}
                activeModel={activeModel}
                tops={tops}
                bottoms={bottoms}
                dresses={dresses}
                shoes={shoes}
                wristItems={wristItems}
                handItems={handItems}
                fingerItems={fingerItems}
                ankleItems={ankleItems}
                feetItems={feetItems}
                neckItems={neckItems}
                eyeColorItems={eyeColorItems}
                glassesItems={glassesItems}
                noseItems={noseItems}
                hairItems={hairItems}
                earItems={earItems}
                headsetItems={headsetItems}
                handleSelectTop={handleSelectTop}
                handleSelectBottom={handleSelectBottom}
                handleSelectDress={handleSelectDress}
                handleSelectShoe={handleSelectShoe}
                handleSelectAccessory={handleSelectAccessory}
                topInputRef={topInputRef}
                bottomInputRef={bottomInputRef}
                dressInputRef={dressInputRef}
                shoeInputRef={shoeInputRef}
                wristInputRef={wristInputRef}
                handInputRef={handInputRef}
                fingerInputRef={fingerInputRef}
                ankleInputRef={ankleInputRef}
                feetInputRef={feetInputRef}
                neckInputRef={neckInputRef}
                eyeColorInputRef={eyeColorInputRef}
                glassesInputRef={glassesInputRef}
                noseInputRef={noseInputRef}
                hairInputRef={hairInputRef}
                earInputRef={earInputRef}
                headsetInputRef={headsetInputRef}
                setCurrentSection={setCurrentSection}
                renderWardrobeItems={renderWardrobeItems}
                renderAccessoryItems={renderAccessoryItems}
              />
            </motion.div>
          )}
          {currentSection === 'preview' && (
             <motion.div
                key="placeholder"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-8 text-center max-w-lg"
              >
                 <div className="flex flex-wrap justify-center items-start gap-4 md:gap-6">
                   {models.map((model, index) => {
                      const top = tops.find(t => t.id === model.selectedTop);
                      const bottom = bottoms.find(b => b.id === model.selectedBottom);
                      const dress = dresses.find(d => d.id === model.selectedDress);
                      const shoe = shoes.find(s => s.id === model.selectedShoe);

                      const allItems = [
                          ...tops, ...bottoms, ...dresses, ...shoes,
                          ...wristItems, ...handItems, ...fingerItems, ...ankleItems, ...feetItems,
                          ...neckItems, ...eyeColorItems, ...glassesItems, ...noseItems, ...hairItems,
                          ...earItems, ...headsetItems
                      ];

                      const visibleParts = new Set<string>();
                        switch (framing) {
                            case 'Top':
                                visibleParts.add('top').add('dress').add('head').add('neck');
                                break;
                            case 'Bottom':
                                visibleParts.add('bottom').add('shoe').add('legs');
                                break;
                            case 'portrait':
                                visibleParts.add('head');
                                break;
                            case 'neck':
                                visibleParts.add('neck');
                                break;
                            case 'left hand':
                            case 'right hand':
                                visibleParts.add('hands');
                                break;
                            case 'left leg':
                            case 'right leg':
                                visibleParts.add('legs');
                                break;
                            case 'full-body':
                            default:
                                visibleParts.add('top').add('bottom').add('dress').add('shoe').add('head').add('neck').add('hands').add('legs');
                                break;
                        }

                      const selectedAccessories = Object.entries(model.accessories)
                        .map(([slot, itemId]) => {
                            const item = allItems.find(i => i.id === itemId);
                            return { slot, item };
                        })
                        .filter((item): item is { slot: string, item: ClothingItem } => !!item.item);

                      const headAccessories = selectedAccessories.filter(({ slot }) => ['eyeColor', 'glasses', 'nose', 'hair', 'earL', 'earR', 'headset'].includes(slot));
                      const neckAccessories = selectedAccessories.filter(({ slot }) => slot === 'neck');
                      const handAccessories = selectedAccessories.filter(({ slot }) => slot.startsWith('wrist') || slot.startsWith('hand') || slot.startsWith('finger'));
                      const legAccessories = selectedAccessories.filter(({ slot }) => slot.startsWith('ankle') || slot.startsWith('feet'));

                      const accessoryGroups = [
                        { name: 'Head', accessories: headAccessories, visible: visibleParts.has('head') },
                        { name: 'Neck', accessories: neckAccessories, visible: visibleParts.has('neck') },
                        { name: 'Hands', accessories: handAccessories, visible: visibleParts.has('hands') },
                        { name: 'Legs & Feet', accessories: legAccessories, visible: visibleParts.has('legs') },
                      ];

                      return (
                          <div key={model.id} className="flex flex-col items-center gap-4 p-4 border rounded-lg max-w-sm">
                              <p className="font-bold text-lg">Model {index + 1} Preview</p>
                              <div className="flex flex-wrap justify-center gap-2">

                                  {visibleParts.has('top') && generationMode === 'custom' && userPhoto && (
                                    <div className="flex flex-col items-center gap-2">
                                      <div className="h-24 w-24 rounded-full border-2 border-dashed flex items-center justify-center bg-background/50 backdrop-blur-sm">
                                        <Image src={userPhoto.dataUri} alt="User" width={96} height={96} className="rounded-full object-cover h-full w-full" />
                                      </div>
                                    </div>
                                  )}

                                  {(visibleParts.has('top') || visibleParts.has('dress')) && (dress || top) && (
                                    <div className="flex flex-col items-center gap-2">
                                      <div className="h-24 w-24 rounded-full border-2 border-dashed flex items-center justify-center bg-background/50 backdrop-blur-sm">
                                      {dress ? <Image src={dress.dataUri} alt="Dress" width={96} height={96} className="rounded-full object-cover h-full w-full" /> : (top ? <Image src={top.dataUri} alt="Top" width={96} height={96} className="rounded-full object-cover h-full w-full" /> : <Shirt className="h-10 w-10 text-muted-foreground" />)}
                                      </div>
                                    </div>
                                  )}

                                  {visibleParts.has('bottom') && !dress && (
                                    <div className="flex flex-col items-center gap-2">
                                      <div className="h-24 w-24 rounded-full border-2 border-dashed flex items-center justify-center bg-background/50 backdrop-blur-sm">
                                        {bottom ? <Image src={bottom.dataUri} alt="Bottom" width={96} height={96} className="rounded-full object-cover h-full w-full" /> : <Swords className="h-10 w-10 text-muted-foreground -rotate-45" />}
                                      </div>
                                    </div>
                                  )}

                                  {visibleParts.has('shoe') && (
                                    <div className="flex flex-col items-center gap-2">
                                      <div className="h-20 w-20 rounded-full border-2 border-dashed flex items-center justify-center bg-background/50 backdrop-blur-sm">
                                      {shoe ? <Image src={shoe.dataUri} alt="Shoes" width={80} height={80} className="rounded-full object-cover h-full w-full" /> : <FootprintsIcon className="h-8 w-8 text-muted-foreground" />}
                                      </div>
                                    </div>
                                  )}
                              </div>

                              {accessoryGroups.map(group => group.visible && group.accessories.length > 0 && (
                                <div key={group.name} className="w-full pt-2 mt-2 border-t">
                                  <p className="text-sm font-medium mb-2">{group.name}</p>
                                  <div className="grid grid-cols-3 gap-2">
                                    {group.accessories.map(({ slot, item }) => (
                                      <div key={slot} className="flex flex-col items-center text-center">
                                        <div className="h-16 w-16 rounded-lg border-2 border-dashed flex items-center justify-center bg-background/50 backdrop-blur-sm p-1">
                                          <Image src={item.dataUri} alt={slot} width={64} height={64} className="rounded-md object-cover h-full w-full" />
                                        </div>
                                        <p className="text-xs font-bold capitalize mt-1">{slot.replace(/L$|R$/, '').replace(/_/g, ' ')}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                          </div>
                      );
                   })}
                 </div>
                <div className="flex gap-4">
                    <Button
                        size="lg"
                        onClick={() => setCurrentSection('models')}
                        variant="outline"
                    >
                        <Edit className="mr-2 h-5 w-5" /> Edit
                    </Button>
                    <Button
                      size="lg"
                      onClick={handleGenerateOutfit}
                      disabled={!isReadyToGenerate || generationsLeft === null || generationsLeft <= 0 || !!generationCountError}
                      variant="accent"
                    >
                      {renderGenerateButtonContent()}
                    </Button>
                </div>
                {!isReadyToGenerate && (
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    Please select a generation mode, model details (if applicable), and a top or dress for each model to begin.
                  </p>
                )}
                {generationsLeft !== null && generationsLeft <= 0 && (
                  <p className="text-sm text-destructive mt-2 font-semibold">
                    No generations left for today. Please try again tomorrow.
                  </p>
                )}
                {generationCountError && (
                  <p className="text-sm text-destructive mt-2 font-semibold">
                    {generationCountError}
                  </p>
                )}
              </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

    