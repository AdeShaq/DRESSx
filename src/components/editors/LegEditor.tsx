import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClothingItem, ModelConfig, AccessorySlot } from '@/lib/types';
import { CrownIcon } from '@/components/ui/CrownIcon';

interface LegEditorProps {
  activeModel: ModelConfig;
  ankleItems: ClothingItem[];
  feetItems: ClothingItem[];
  ankleInputRef: React.RefObject<HTMLInputElement>;
  feetInputRef: React.RefObject<HTMLInputElement>;
  handleSelectAccessory: (modelId: string, slot: AccessorySlot, itemId: string) => void;
  renderAccessoryItems: (
    items: ClothingItem[],
    slot: AccessorySlot,
    onSelect: (modelId: string, slot: AccessorySlot, itemId: string) => void,
  ) => React.ReactNode;
}

export const LegEditor: React.FC<LegEditorProps> = ({
  ankleItems,
  feetItems,
  ankleInputRef,
  feetInputRef,
  handleSelectAccessory,
  renderAccessoryItems,
}) => {
  return (
    <div className="space-y-4 p-2 border rounded-lg">
      <h3 className="text-lg font-semibold text-center flex items-center justify-center">Leg &amp; Feet Accessories <CrownIcon /></h3>

      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Ankle</h4><Button size="sm" variant="outline" onClick={() => ankleInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(ankleItems, 'ankleL', handleSelectAccessory)}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Feet (Socks, etc.)</h4><Button size="sm" variant="outline" onClick={() => feetInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(feetItems, 'feetL', handleSelectAccessory)}
      </div>
    </div>
  );
};
