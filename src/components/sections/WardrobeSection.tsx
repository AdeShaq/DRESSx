import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { ModelConfig, ClothingItem, Section, Framing } from '@/lib/types';
import { ClothingEditor } from '@/components/editors/ClothingEditor';
import { HandEditor } from '@/components/editors/HandEditor';
import { LegEditor } from '@/components/editors/LegEditor';
import { NeckEditor } from '@/components/editors/NeckEditor';
import { PortraitEditor } from '@/components/editors/PortraitEditor';

interface WardrobeSectionProps {
  framing: Framing;
  models: ModelConfig[];
  activeModel: ModelConfig;
  tops: ClothingItem[];
  bottoms: ClothingItem[];
  dresses: ClothingItem[];
  shoes: ClothingItem[];
  handleSelectTop: (id: string, modelId: string) => void;
  handleSelectBottom: (id: string, modelId: string) => void;
  handleSelectDress: (id: string, modelId: string) => void;
  handleSelectShoe: (id: string, modelId: string) => void;
  topInputRef: React.RefObject<HTMLInputElement>;
  bottomInputRef: React.RefObject<HTMLInputElement>;
  dressInputRef: React.RefObject<HTMLInputElement>;
  shoeInputRef: React.RefObject<HTMLInputElement>;
  setCurrentSection: (section: Section) => void;
  renderWardrobeItems: (
    items: ClothingItem[],
    selectedId: string | null,
    onSelect: (id: string, modelId: string) => void,
    type: 'top' | 'bottom' | 'dress' | 'shoe'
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
        return <HandEditor />;
      case 'left leg':
      case 'right leg':
        return <LegEditor />;
      case 'neck':
        return <NeckEditor />;
      case 'portrait':
        return <PortraitEditor />;
      case 'Top':
      case 'Bottom':
        return <ClothingEditor {...props} />;
      case 'full-body':
        return (
          <div className="space-y-8">
            <ClothingEditor {...props} />
            <PortraitEditor />
            <NeckEditor />
            <HandEditor />
            <LegEditor />
          </div>
        );
      default:
        return <ClothingEditor {...props} />;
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
