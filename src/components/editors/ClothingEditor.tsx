import * as React from 'react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ModelConfig, ClothingItem } from '@/lib/types';

interface ClothingEditorProps {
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
  return (
    <div className="space-y-4">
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
    </div>
  );
};
