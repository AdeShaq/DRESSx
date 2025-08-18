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
    <Accordion type="multiple" className="w-full space-y-2">
        <AccordionItem value="leg-ankle" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Ankle</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => ankleInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Ankle</Button>
                </div>
                {renderAccessoryItems(ankleItems, 'ankleL', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="leg-feet" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Feet (Socks, etc.)</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => feetInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Feet</Button>
                </div>
                {renderAccessoryItems(feetItems, 'feetL', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
    </Accordion>
  );
};
