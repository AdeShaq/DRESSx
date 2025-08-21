import * as React from 'react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ModelConfig, ClothingItem } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

import { Framing } from '@/lib/types';

interface ClothingEditorProps {
  activeModel: ModelConfig;
  tops: ClothingItem[];
  bottoms: ClothingItem[];
  dresses: ClothingItem[];
  shoes: ClothingItem[];
  framing: Framing;
  handleSelectTop: (id: string, modelId: string) => void;
  handleSelectBottom: (id: string, modelId: string) => void;
  handleSelectDress: (id: string, modelId: string) => void;
  handleSelectShoe: (id: string, modelId: string) => void;
  topInputRef: React.RefObject<HTMLInputElement>;
  bottomInputRef: React.RefObject<HTMLInputElement>;
  dressInputRef: React.RefObject<HTMLInputElement>;
  shoeInputRef: React.RefObject<HTMLInputElement>;
  renderWardrobeItems: (
    items: ClothingItem[],
    selectedId: string | null,
    onSelect: (id: string, modelId: string) => void,
    type: 'top' | 'bottom' | 'dress' | 'shoe'
  ) => React.ReactNode;
}

export const ClothingEditor: React.FC<ClothingEditorProps> = ({
  activeModel,
  tops,
  bottoms,
  dresses,
  shoes,
  framing,
  handleSelectTop,
  handleSelectBottom,
  handleSelectDress,
  handleSelectShoe,
  topInputRef,
  bottomInputRef,
  dressInputRef,
  shoeInputRef,
  renderWardrobeItems
}) => {
  const visibleSections = React.useMemo(() => {
    const sections = new Set<string>();
    switch (framing) {
      case 'Top':
        sections.add('tops').add('dresses');
        break;
      case 'Bottom':
        sections.add('bottoms').add('shoes');
        break;
      case 'full-body':
        sections.add('tops').add('bottoms').add('dresses').add('shoes');
        break;
      default:
        // For other framings like portrait, neck, etc., ClothingEditor might be shown
        // but it should be empty. Or we can show all for flexibility.
        // Let's default to showing all if the framing isn't 'Top' or 'Bottom'.
        sections.add('tops').add('bottoms').add('dresses').add('shoes');
        break;
    }
    return sections;
  }, [framing]);

  return (
    <Accordion type="multiple" className="w-full space-y-2" defaultValue={['clothing-tops']}>
      {visibleSections.has('tops') && (
        <AccordionItem value="clothing-tops" className="border rounded-lg p-2">
          <AccordionTrigger className="text-lg font-semibold">Tops</AccordionTrigger>
          <AccordionContent className="pt-4">
            <div className="flex justify-end mb-2">
              <Button size="sm" variant="outline" onClick={() => topInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Tops</Button>
            </div>
            {renderWardrobeItems(tops, activeModel.selectedTop, handleSelectTop, 'top')}
          </AccordionContent>
        </AccordionItem>
      )}

      {visibleSections.has('bottoms') && (
        <AccordionItem value="clothing-bottoms" className="border rounded-lg p-2">
          <AccordionTrigger className="text-lg font-semibold">Bottoms</AccordionTrigger>
          <AccordionContent className="pt-4">
            <div className="flex justify-end mb-2">
              <Button size="sm" variant="outline" onClick={() => bottomInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Bottoms</Button>
            </div>
            {renderWardrobeItems(bottoms, activeModel.selectedBottom, handleSelectBottom, 'bottom')}
          </AccordionContent>
        </AccordionItem>
      )}

      {visibleSections.has('dresses') && (
        <AccordionItem value="clothing-dresses" className="border rounded-lg p-2">
          <AccordionTrigger className="text-lg font-semibold">Dresses</AccordionTrigger>
          <AccordionContent className="pt-4">
            <div className="flex justify-end mb-2">
              <Button size="sm" variant="outline" onClick={() => dressInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Dresses</Button>
            </div>
            {renderWardrobeItems(dresses, activeModel.selectedDress, handleSelectDress, 'dress')}
          </AccordionContent>
        </AccordionItem>
      )}

      {visibleSections.has('shoes') && (
        <AccordionItem value="clothing-shoes" className="border rounded-lg p-2">
          <AccordionTrigger className="text-lg font-semibold">Shoes (Optional)</AccordionTrigger>
          <AccordionContent className="pt-4">
            <div className="flex justify-end mb-2">
              <Button size="sm" variant="outline" onClick={() => shoeInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Shoes</Button>
            </div>
            {renderWardrobeItems(shoes, activeModel.selectedShoe, handleSelectShoe, 'shoe')}
          </AccordionContent>
        </AccordionItem>
      )}
    </Accordion>
  );
};
