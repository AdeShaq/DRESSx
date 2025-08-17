import * as React from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { ModelConfig, ClothingItem, Section } from '@/lib/types';

interface WardrobeSectionProps {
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

export const WardrobeSection: React.FC<WardrobeSectionProps> = ({
  models,
  activeModel,
  tops,
  bottoms,
  dresses,
  shoes,
  handleSelectTop,
  handleSelectBottom,
  handleSelectDress,
  handleSelectShoe,
  topInputRef,
  bottomInputRef,
  dressInputRef,
  shoeInputRef,
  setCurrentSection,
  renderWardrobeItems
}) => {
  return (
    <motion.div
      className="space-y-6 p-1"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-3xl font-bold tracking-tight">3. Your Wardrobe {models.length > 1 ? `(for Model ${models.indexOf(activeModel) + 1})` : ''}</h2>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Tops</h3>
          <Button size="sm" variant="outline" onClick={() => topInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button>
        </div>
        {renderWardrobeItems(tops, activeModel.selectedTop, handleSelectTop, 'top')}
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Bottoms</h3>
          <Button size="sm" variant="outline" onClick={() => bottomInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button>
        </div>
        {renderWardrobeItems(bottoms, activeModel.selectedBottom, handleSelectBottom, 'bottom')}
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Dresses</h3>
          <Button size="sm" variant="outline" onClick={() => dressInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button>
        </div>
        {renderWardrobeItems(dresses, activeModel.selectedDress, handleSelectDress, 'dress')}
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Shoes (Optional)</h3>
          <Button size="sm" variant="outline" onClick={() => shoeInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button>
        </div>
        {renderWardrobeItems(shoes, activeModel.selectedShoe, handleSelectShoe, 'shoe')}
      </div>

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
