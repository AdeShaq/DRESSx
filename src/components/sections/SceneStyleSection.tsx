import * as React from 'react';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { View, ViewAngle, Framing, Background, Effect, Section } from '@/lib/types';
import { CrownIcon } from '@/components/ui/CrownIcon';
import { SubscriptionTier } from '@/hooks/use-subscription';

interface SceneStyleSectionProps {
  tier: SubscriptionTier;
  view: View;
  setView: (value: View) => void;
  viewAngle: ViewAngle;
  setViewAngle: (value: ViewAngle) => void;
  framing: Framing;
  setFraming: (value: Framing) => void;
  background: Background;
  setBackground: (value: Background) => void;
  effect: Effect;
  setEffect: (value: Effect) => void;
  isFramingDisabled: boolean;
  setCurrentSection: (section: Section) => void;
}

export const SceneStyleSection: React.FC<SceneStyleSectionProps> = ({
  tier,
  view,
  setView,
  viewAngle,
  setViewAngle,
  framing,
  setFraming,
  background,
  setBackground,
  effect,
  setEffect,
  isFramingDisabled,
  setCurrentSection,
}) => {
  const isFreeTier = tier === 'free';

  return (
    <div className="space-y-6 p-1">
      <h2 className="text-3xl font-bold tracking-tight">2. Scene & Style</h2>

      <div className="space-y-2">
        <Label className="text-lg">View Direction</Label>
        <RadioGroup value={view} onValueChange={setView} className="grid grid-cols-3 gap-2">
          <Label htmlFor="v1" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", view === 'front' && "border-primary")}>
            <RadioGroupItem value="front" id="v1" className="sr-only" />Front
          </Label>
          <Label htmlFor="v2" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", view === 'back' && "border-primary")}>
            <RadioGroupItem value="back" id="v2" className="sr-only" />Back
          </Label>
          <Label htmlFor="v3" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", view === 'three-quarters' && "border-primary")}>
            <RadioGroupItem value="three-quarters" id="v3" className="sr-only" />3/4 View
          </Label>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label className={cn("text-lg flex items-center", isFramingDisabled && "text-muted-foreground/80")}>Framing <CrownIcon /></Label>
        <RadioGroup value={framing} onValueChange={(v: Framing) => !isFramingDisabled && setFraming(v)} className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <Label htmlFor="f1" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'full-body' && "border-primary", isFramingDisabled && "text-muted-foreground/50", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="full-body" id="f1" className="sr-only" disabled={isFramingDisabled || isFreeTier} />
            Full Body
          </Label>
          <Label htmlFor="f-top" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'Top' && "border-primary", isFramingDisabled && "text-muted-foreground/50")}>
            <RadioGroupItem value="Top" id="f-top" className="sr-only" disabled={isFramingDisabled} />
            Top
          </Label>
          <Label htmlFor="f-bottom" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'Bottom' && "border-primary", isFramingDisabled && "text-muted-foreground/50")}>
            <RadioGroupItem value="Bottom" id="f-bottom" className="sr-only" disabled={isFramingDisabled} />
            Bottom
          </Label>
          <Label htmlFor="f3" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'portrait' && "border-primary", isFramingDisabled && "text-muted-foreground/50", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="portrait" id="f3" className="sr-only" disabled={isFramingDisabled || isFreeTier} />
            Portrait
          </Label>
          <Label htmlFor="f-lh" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'left hand' && "border-primary", isFramingDisabled && "text-muted-foreground/50", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="left hand" id="f-lh" className="sr-only" disabled={isFramingDisabled || isFreeTier} />
            Left Hand
          </Label>
          <Label htmlFor="f-rh" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'right hand' && "border-primary", isFramingDisabled && "text-muted-foreground/50", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="right hand" id="f-rh" className="sr-only" disabled={isFramingDisabled || isFreeTier} />
            Right Hand
          </Label>
          <Label htmlFor="f-ll" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'left leg' && "border-primary", isFramingDisabled && "text-muted-foreground/50", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="left leg" id="f-ll" className="sr-only" disabled={isFramingDisabled || isFreeTier} />
            Left Leg
          </Label>
          <Label htmlFor="f-rl" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'right leg' && "border-primary", isFramingDisabled && "text-muted-foreground/50", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="right leg" id="f-rl" className="sr-only" disabled={isFramingDisabled || isFreeTier} />
            Right Leg
          </Label>
          <Label htmlFor="f-neck" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all", framing === 'neck' && "border-primary", isFramingDisabled && "text-muted-foreground/50", isFreeTier && "opacity-50 cursor-not-allowed")}>
            <RadioGroupItem value="neck" id="f-neck" className="sr-only" disabled={isFramingDisabled || isFreeTier} />
            Neck
          </Label>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label className="text-lg flex items-center">Background <CrownIcon /></Label>
        <Select value={background} onValueChange={setBackground} disabled={isFreeTier}>
          <SelectTrigger className="py-6 text-base"><SelectValue placeholder="Select background" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Neutral Gray Studio">Neutral Gray Studio</SelectItem>
            <SelectItem value="Black Studio">Black Studio</SelectItem>
            <SelectItem value="Outdoor City Street">Outdoor City Street</SelectItem>
            <SelectItem value="Beach Sunset">Beach Sunset</SelectItem>
            <SelectItem value="Forest Path">Forest Path</SelectItem>
            <SelectItem value="Cozy Cafe">Cozy Cafe</SelectItem>
            <SelectItem value="Urban Rooftop">Urban Rooftop</SelectItem>
            <SelectItem value="Minimalist White Room">Minimalist White Room</SelectItem>
            <SelectItem value="Vibrant Graffiti Wall">Vibrant Graffiti Wall</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-lg flex items-center">Camera Angle <CrownIcon /></Label>
        <Select value={viewAngle} onValueChange={setViewAngle} disabled={isFreeTier}>
          <SelectTrigger className="py-6 text-base"><SelectValue placeholder="Select view angle" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Eye-Level">Eye-Level</SelectItem>
            <SelectItem value="Low Angle">Low Angle</SelectItem>
            <SelectItem value="High Angle">High Angle</SelectItem>
            <SelectItem value="Worm's-Eye View">Worm's-Eye View</SelectItem>
            <SelectItem value="Overhead Shot">Overhead Shot</SelectItem>
            <SelectItem value="Fisheye Lens">Fisheye Lens</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-lg flex items-center">Effect <CrownIcon /></Label>
        <Select value={effect} onValueChange={setEffect} disabled={isFreeTier}>
          <SelectTrigger className="py-6 text-base"><SelectValue placeholder="Select effect" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="None">None</SelectItem>
            <SelectItem value="Movie-Like">Movie-Like</SelectItem>
            <SelectItem value="Golden Hour">Golden Hour</SelectItem>
            <SelectItem value="Dreamy">Dreamy</SelectItem>
            <SelectItem value="VHS">VHS</SelectItem>
            <SelectItem value="Black & White">Black & White</SelectItem>
            <SelectItem value="Sepia Tone">Sepia Tone</SelectItem>
            <SelectItem value="High Contrast">High Contrast</SelectItem>
            <SelectItem value="Infrared Glow">Infrared Glow</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        size="lg"
        onClick={() => setCurrentSection('wardrobe')}
        className="w-full !mt-8 py-6 text-lg"
      >
        Next: Your Wardrobe <ArrowRight className="ml-2 h-5 w-5" />
      </Button>
    </div>
  );
};
