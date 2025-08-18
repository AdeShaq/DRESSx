import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { ClothingItem, ModelConfig, AccessorySlot } from '@/lib/types';
import { CrownIcon } from '@/components/ui/CrownIcon';

interface HandEditorProps {
  activeModel: ModelConfig;
  wristItems: ClothingItem[];
  handItems: ClothingItem[];
  fingerItems: ClothingItem[];
  wristInputRef: React.RefObject<HTMLInputElement>;
  handInputRef: React.RefObject<HTMLInputElement>;
  fingerInputRef: React.RefObject<HTMLInputElement>;
  handleSelectAccessory: (modelId: string, slot: AccessorySlot, itemId: string) => void;
  renderAccessoryItems: (
    items: ClothingItem[],
    slot: AccessorySlot,
    onSelect: (modelId: string, slot: AccessorySlot, itemId: string) => void,
  ) => React.ReactNode;
}

export const HandEditor: React.FC<HandEditorProps> = ({
    wristItems,
    handItems,
    fingerItems,
    wristInputRef,
    handInputRef,
    fingerInputRef,
    handleSelectAccessory,
    renderAccessoryItems,
}) => {
  const [handPart, setHandPart] = React.useState('wrist');

  return (
    <div className="space-y-4 p-2 border rounded-lg">
      <h3 className="text-lg font-semibold text-center flex items-center justify-center">Hand &amp; Finger Accessories <CrownIcon /></h3>

      <RadioGroup value={handPart} onValueChange={setHandPart} className="grid grid-cols-3 gap-2">
        <Label htmlFor="hp-wrist" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground cursor-pointer text-sm", handPart === 'wrist' && "border-primary")}>
            <RadioGroupItem value="wrist" id="hp-wrist" className="sr-only" />
            Wrist
        </Label>
        <Label htmlFor="hp-hand" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground cursor-pointer text-sm", handPart === 'hand' && "border-primary")}>
            <RadioGroupItem value="hand" id="hp-hand" className="sr-only" />
            Hand
        </Label>
        <Label htmlFor="hp-fingers" className={cn("flex items-center justify-center rounded-md border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground cursor-pointer text-sm", handPart === 'fingers' && "border-primary")}>
            <RadioGroupItem value="fingers" id="hp-fingers" className="sr-only" />
            Fingers
        </Label>
      </RadioGroup>

      {handPart === 'wrist' && (
        <div className="space-y-2">
          <div className="flex justify-between items-center"><h4 className="text-md font-medium">Wrist</h4><Button size="sm" variant="outline" onClick={() => wristInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
          {renderAccessoryItems(wristItems, 'wristL', handleSelectAccessory)}
        </div>
      )}

      {handPart === 'hand' && (
        <div className="space-y-2">
          <div className="flex justify-between items-center"><h4 className="text-md font-medium">Hand (Gloves)</h4><Button size="sm" variant="outline" onClick={() => handInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add</Button></div>
          {renderAccessoryItems(handItems, 'handL', handleSelectAccessory)}
        </div>
      )}

      {handPart === 'fingers' && (
        <div className="space-y-2">
          <h4 className="text-md font-medium text-center">Fingers (Rings)</h4>
          <div className="space-y-2">
            <div className="flex justify-between items-center"><h5 className="text-sm font-medium">Thumb</h5><Button size="sm" variant="outline" onClick={() => fingerInputRef.current?.click()}><Plus className="h-3 w-3 mr-1" />Add</Button></div>
            {renderAccessoryItems(fingerItems, 'fingerL_thumb', handleSelectAccessory)}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center"><h5 className="text-sm font-medium">Index</h5><Button size="sm" variant="outline" onClick={() => fingerInputRef.current?.click()}><Plus className="h-3 w-3 mr-1" />Add</Button></div>
            {renderAccessoryItems(fingerItems, 'fingerL_index', handleSelectAccessory)}
          </div>
          {/* ... etc for other fingers */}
        </div>
      )}
    </div>
  );
};
