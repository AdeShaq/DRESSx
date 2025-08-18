import * as React from 'react';
import {
  Camera,
  Move,
  Trash2,
  User,
  Users,
  ArrowRight
} from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { ClothingItem, GenerationMode, Race, BodyType, ModelConfig, Section } from '@/lib/types';
import { CrownIcon } from '@/components/ui/CrownIcon';
import { SubscriptionTier } from '@/hooks/use-subscription';

interface ModelSectionProps {
  tier: SubscriptionTier;
  generationMode: GenerationMode;
  setGenerationMode: (value: GenerationMode) => void;
  userPhoto: ClothingItem | null;
  models: ModelConfig[];
  updateModelCount: (count: number) => void;
  activeModelTab: string;
  setActiveModelTab: (id: string) => void;
  updateModelConfig: (id: string, newConfig: Partial<ModelConfig>) => void;
  removeItem: (id: string, type: 'user') => void;
  removePosePhoto: (modelId: string) => void;
  userPhotoInputRef: React.RefObject<HTMLInputElement>;
  poseInputRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  setCurrentSection: (section: Section) => void;
}

export const ModelSection: React.FC<ModelSectionProps> = ({
  tier,
  generationMode,
  setGenerationMode,
  userPhoto,
  models,
  updateModelCount,
  activeModelTab,
  setActiveModelTab,
  updateModelConfig,
  removeItem,
  removePosePhoto,
  userPhotoInputRef,
  poseInputRefs,
  setCurrentSection,
}) => {
  const isFreeTier = tier === 'free';

  return (
    <div className="space-y-6 p-1">
      <h2 className="text-3xl font-bold tracking-tight">1. Your Model(s)</h2>
      <div className="space-y-4">
        <Label className="text-lg">Generation Mode</Label>
        <RadioGroup value={generationMode} onValueChange={setGenerationMode} className="grid grid-cols-2 gap-4">
          <Label htmlFor="mode-stock" className={cn("flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-6 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", generationMode === 'stock' && "border-primary shadow-lg")}>
            <RadioGroupItem value="stock" id="mode-stock" className="sr-only" />
            <Users className="mb-3 h-8 w-8" />
            <span className="font-semibold">Stock Models</span>
          </Label>
          <Label htmlFor="mode-custom" className={cn("flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-6 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", generationMode === 'custom' && "border-primary shadow-lg", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="custom" id="mode-custom" className="sr-only" disabled={isFreeTier} />
            <Camera className="mb-3 h-8 w-8" />
            <span className="font-semibold flex items-center">Custom Photo <CrownIcon /></span>
          </Label>
        </RadioGroup>
      </div>

      {generationMode === 'custom' && (
        userPhoto ? (
          <div className="relative group w-full aspect-[4/5] rounded-lg overflow-hidden shadow-lg">
            <Image src={userPhoto.dataUri} alt="User" fill className="object-cover" />
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="destructive" onClick={() => removeItem(userPhoto.id, 'user')}>
                <Trash2 className="mr-2 h-4 w-4" /> Change Photo
              </Button>
            </div>
          </div>
        ) : (
          <button onClick={() => userPhotoInputRef.current?.click()} className="w-full aspect-[4/5] rounded-lg border-2 border-dashed flex flex-col items-center justify-center hover:border-primary/80 hover:bg-muted/50 transition-colors" disabled={isFreeTier}>
            <User className="h-16 w-16 text-muted-foreground" />
            <span className="mt-4 text-lg font-medium">Add Photo of Yourself</span>
            <span className="text-sm text-muted-foreground">Upload a clear, front-facing photo</span>
          </button>
        )
      )}

      {generationMode === 'stock' && (
        <div className="space-y-2">
          <Label className="text-lg flex items-center">Number of Models <CrownIcon /></Label>
          <Select value={String(models.length)} onValueChange={(value) => updateModelCount(Number(value))} disabled={isFreeTier}>
            <SelectTrigger className="py-6 text-base"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 Model</SelectItem>
              <SelectItem value="2">2 Models</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <Tabs value={activeModelTab} onValueChange={setActiveModelTab} className="w-full">
        {models.length > 1 && (
          <TabsList className="grid w-full grid-cols-2 h-12">
            {models.map((m, i) => (
              <TabsTrigger key={m.id} value={m.id} className="text-base">Model {i + 1}</TabsTrigger>
            ))}
          </TabsList>
        )}
        {models.map((model, index) => (
          <TabsContent key={model.id} value={model.id} className="space-y-4 pt-4">
            {generationMode === 'stock' && (
              <div className="space-y-2">
                <Label>Race (Model {index + 1})</Label>
                <Select value={model.race} onValueChange={(value: Race) => updateModelConfig(model.id, { race: value })}>
                  <SelectTrigger><SelectValue placeholder="Select race" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None</SelectItem>
                    <SelectItem value="Black American">Black American</SelectItem>
                    <SelectItem value="Black">Black</SelectItem>
                    <SelectItem value="Asian">Asian</SelectItem>
                    <SelectItem value="Indian">Indian</SelectItem>
                    <SelectItem value="White">White</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label>Gender (Model {index + 1})</Label>
              <RadioGroup value={model.gender} onValueChange={(value: 'male' | 'female') => updateModelConfig(model.id, { gender: value })} className="flex gap-4 pt-2">
                <div className="flex items-center space-x-2"><RadioGroupItem value="male" id={`m${model.id}`} /><Label htmlFor={`m${model.id}`}>Male</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="female" id={`f${model.id}`} /><Label htmlFor={`f${model.id}`}>Female</Label></div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label>Body Type (Model {index + 1})</Label>
              <Select value={model.bodyType} onValueChange={(value: BodyType) => updateModelConfig(model.id, { bodyType: value })}>
                <SelectTrigger><SelectValue placeholder="Select body type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="slim">Slim</SelectItem>
                  <SelectItem value="fit">Fit</SelectItem>
                  <SelectItem value="muscular">Muscular</SelectItem>
                  <SelectItem value="shredded">Shredded</SelectItem>
                  <SelectItem value="model">Model</SelectItem>
                  <SelectItem value="chubby">Chubby</SelectItem>
                  <SelectItem value="fat">Fat</SelectItem>
                  <SelectItem value="bulky">Bulky</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center">Pose Reference (Optional) <CrownIcon /></Label>
              {model.posePhoto ? (
                <div className="relative group w-full aspect-square rounded-lg overflow-hidden">
                  <Image src={model.posePhoto.dataUri} alt="Pose Reference" fill className="object-cover" />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="destructive" onClick={() => removePosePhoto(model.id)}><Trash2 className="mr-2 h-4 w-4" />Change Pose</Button>
                  </div>
                </div>
              ) : (
                <button onClick={() => poseInputRefs.current[model.id]?.click()} className="w-full aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center hover:border-primary/80 hover:bg-muted/50 transition-colors" disabled={isFreeTier}>
                  <Move className="h-10 w-10 text-muted-foreground" />
                  <span className="mt-2 text-sm font-medium">Add Pose</span>
                </button>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <Button
        size="lg"
        onClick={() => setCurrentSection('scene')}
        className="w-full !mt-8 py-6 text-lg"
      >
        Next: Scene & Style <ArrowRight className="ml-2 h-5 w-5" />
      </Button>
    </div>
  );
};
