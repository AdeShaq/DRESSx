import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClothingItem, ModelConfig, AccessorySlot } from '@/lib/types';
import { CrownIcon } from '@/components/ui/CrownIcon';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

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
    <Accordion type="multiple" className="w-full space-y-2">
        <AccordionItem value="neck-main" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Neck Accessories</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => neckInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Neckwear</Button>
                </div>
                {renderAccessoryItems(neckItems, 'neck', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
    </Accordion>
  );
};
