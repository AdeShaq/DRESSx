import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClothingItem, ModelConfig, AccessorySlot } from '@/lib/types';
import { CrownIcon } from '@/components/ui/CrownIcon';

interface NeckEditorProps {
  activeModel: ModelConfig;
  neckItems: ClothingItem[];
  neckInputRef: React.RefObject<HTMLInputElement>;
  handleSelectAccessory: (modelId: string, slot: AccessorySlot, itemId: string) => void;
  renderAccessoryItems: (
    items: ClothingItem[],
    slot: AccessorySlot,
    onSelect: (modelId: string, slot: AccessorySlot, itemId: string) => void,
  ) => React.ReactNode;
}

export const NeckEditor: React.FC<NeckEditorProps> = ({
  neckItems,
  neckInputRef,
  handleSelectAccessory,
  renderAccessoryItems,
}) => {
  return (
    <div className="space-y-4 p-2 border rounded-lg">
      <h3 className="text-lg font-semibold text-center flex items-center justify-center">Neck Accessories <CrownIcon /></h3>

      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Necklaces, etc.</h4><Button size="sm" variant="outline" onClick={() => neckInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(neckItems, 'neck', handleSelectAccessory)}
      </div>
    </div>
  );
};
