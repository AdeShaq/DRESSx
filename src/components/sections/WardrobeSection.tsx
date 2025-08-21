import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { ModelConfig, ClothingItem, Section, Framing, AccessorySlot } from '@/lib/types';
import { SubscriptionTier } from '@/hooks/use-subscription';
import { ClothingEditor } from '@/components/editors/ClothingEditor';
import { HandEditor } from '@/components/editors/HandEditor';
import { LegEditor } from '@/components/editors/LegEditor';
import { NeckEditor } from '@/components/editors/NeckEditor';
import { PortraitEditor } from '@/components/editors/PortraitEditor';

interface WardrobeSectionProps {
  tier: SubscriptionTier;
  framing: Framing;
  models: ModelConfig[];
  activeModel: ModelConfig;
  tops: ClothingItem[];
  bottoms: ClothingItem[];
  dresses: ClothingItem[];
  shoes: ClothingItem[];
  wristItems: ClothingItem[];
  handItems: ClothingItem[];
  fingerItems: ClothingItem[];
  ankleItems: ClothingItem[];
  feetItems: ClothingItem[];
  neckItems: ClothingItem[];
  eyeColorItems: ClothingItem[];
  glassesItems: ClothingItem[];
  noseItems: ClothingItem[];
  hairItems: ClothingItem[];
  earItems: ClothingItem[];
  headsetItems: ClothingItem[];
  handleSelectTop: (id: string, modelId: string) => void;
  handleSelectBottom: (id: string, modelId: string) => void;
  handleSelectDress: (id: string, modelId: string) => void;
  handleSelectShoe: (id: string, modelId: string) => void;
  handleSelectAccessory: (modelId: string, slot: AccessorySlot, itemId: string) => void;
  topInputRef: React.RefObject<HTMLInputElement>;
  bottomInputRef: React.RefObject<HTMLInputElement>;
  dressInputRef: React.RefObject<HTMLInputElement>;
  shoeInputRef: React.RefObject<HTMLInputElement>;
  wristInputRef: React.RefObject<HTMLInputElement>;
  handInputRef: React.RefObject<HTMLInputElement>;
  fingerInputRef: React.RefObject<HTMLInputElement>;
  ankleInputRef: React.RefObject<HTMLInputElement>;
  feetInputRef: React.RefObject<HTMLInputElement>;
  neckInputRef: React.RefObject<HTMLInputElement>;
  eyeColorInputRef: React.RefObject<HTMLInputElement>;
  glassesInputRef: React.RefObject<HTMLInputElement>;
  noseInputRef: React.RefObject<HTMLInputElement>;
  hairInputRef: React.RefObject<HTMLInputElement>;
  earInputRef: React.RefObject<HTMLInputElement>;
  headsetInputRef: React.RefObject<HTMLInputElement>;
  setCurrentSection: (section: Section) => void;
  renderWardrobeItems: (
    items: ClothingItem[],
    selectedId: string | null,
    onSelect: (id: string, modelId: string) => void,
    type: 'top' | 'bottom' | 'dress' | 'shoe'
  ) => React.ReactNode;
  renderAccessoryItems: (
    items: ClothingItem[],
    slot: AccessorySlot,
    onSelect: (modelId: string, slot: AccessorySlot, itemId: string) => void,
  ) => React.ReactNode;
}

export const WardrobeSection: React.FC<WardrobeSectionProps> = (props) => {
  const {
    framing,
    models,
    activeModel,
    setCurrentSection,
  } = props;

  const renderContent = () => {
    switch (framing) {
      case 'left hand':
      case 'right hand':
        return <HandEditor {...props} />;
      case 'left leg':
      case 'right leg':
        return <LegEditor {...props} />;
      case 'neck':
        return <NeckEditor {...props} />;
      case 'portrait':
        return <PortraitEditor {...props} />;
      case 'Top':
        return (
          <div className="space-y-8">
            <PortraitEditor {...props} />
            <NeckEditor {...props} />
            <ClothingEditor {...props} framing={framing} />
          </div>
        );
      case 'Bottom':
        return <ClothingEditor {...props} framing={framing} />;
      case 'full-body':
        return (
          <div className="space-y-8">
            <ClothingEditor {...props} framing={framing} />
            <PortraitEditor {...props} />
            <NeckEditor {...props} />
            <HandEditor {...props} />
            <LegEditor {...props} />
          </div>
        );
      default:
        return <ClothingEditor {...props} framing={framing} />;
    }
  };

  return (
    <motion.div
      className="space-y-6 p-1"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-3xl font-bold tracking-tight">3. Your Wardrobe {models.length > 1 ? `(for Model ${models.indexOf(activeModel) + 1})` : ''}</h2>

      {renderContent()}

      <Button
        size="lg"
        onClick={() => setCurrentSection('preview')}
        className="w-full !mt-8 py-6 text-lg"
      >
        Next: Preview <ArrowRight className="ml-2 h-5 w-5" />
      </Button>
    </motion.div>
  );
};
