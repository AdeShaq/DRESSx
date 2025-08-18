import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClothingItem, ModelConfig, AccessorySlot } from '@/lib/types';
import { CrownIcon } from '@/components/ui/CrownIcon';

interface PortraitEditorProps {
  activeModel: ModelConfig;
  eyeColorItems: ClothingItem[];
  glassesItems: ClothingItem[];
  noseItems: ClothingItem[];
  hairItems: ClothingItem[];
  earItems: ClothingItem[];
  headsetItems: ClothingItem[];
  eyeColorInputRef: React.RefObject<HTMLInputElement>;
  glassesInputRef: React.RefObject<HTMLInputElement>;
  noseInputRef: React.RefObject<HTMLInputElement>;
  hairInputRef: React.RefObject<HTMLInputElement>;
  earInputRef: React.RefObject<HTMLInputElement>;
  headsetInputRef: React.RefObject<HTMLInputElement>;
  handleSelectAccessory: (modelId: string, slot: AccessorySlot, itemId: string) => void;
  renderAccessoryItems: (
    items: ClothingItem[],
    slot: AccessorySlot,
    onSelect: (modelId: string, slot: AccessorySlot, itemId: string) => void,
  ) => React.ReactNode;
}

export const PortraitEditor: React.FC<PortraitEditorProps> = ({
  eyeColorItems,
  glassesItems,
  noseItems,
  hairItems,
  earItems,
  headsetItems,
  eyeColorInputRef,
  glassesInputRef,
  noseInputRef,
  hairInputRef,
  earInputRef,
  headsetInputRef,
  handleSelectAccessory,
  renderAccessoryItems,
}) => {
  return (
    <div className="space-y-4 p-2 border rounded-lg">
      <h3 className="text-lg font-semibold text-center flex items-center justify-center">Portrait & Face <CrownIcon /></h3>

      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Eye Color</h4><Button size="sm" variant="outline" onClick={() => eyeColorInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(eyeColorItems, 'eyeColor', handleSelectAccessory)}
      </div>
      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Glasses</h4><Button size="sm" variant="outline" onClick={() => glassesInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(glassesItems, 'glasses', handleSelectAccessory)}
      </div>
      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Nose Ring</h4><Button size="sm" variant="outline" onClick={() => noseInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(noseItems, 'nose', handleSelectAccessory)}
      </div>
      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Hair Style</h4><Button size="sm" variant="outline" onClick={() => hairInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(hairItems, 'hair', handleSelectAccessory)}
      </div>
      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Earrings</h4><Button size="sm" variant="outline" onClick={() => earInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(earItems, 'earL', handleSelectAccessory)}
        {/* TODO: Add right ear */}
      </div>
      <div className="space-y-2">
        <div className="flex justify-between items-center"><h4 className="text-md font-medium">Headset</h4><Button size="sm" variant="outline" onClick={() => headsetInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
        {renderAccessoryItems(headsetItems, 'headset', handleSelectAccessory)}
      </div>
    </div>
  );
};
