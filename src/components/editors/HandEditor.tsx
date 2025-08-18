import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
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
  return (
    <Accordion type="multiple" className="w-full space-y-2" defaultValue={['hand-wrist']}>
        <AccordionItem value="hand-wrist" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Wrist</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => wristInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Wrist</Button>
                </div>
                {renderAccessoryItems(wristItems, 'wristL', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="hand-gloves" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Hand (Gloves)</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => handInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Gloves</Button>
                </div>
                {renderAccessoryItems(handItems, 'handL', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="hand-fingers" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Fingers (Rings)</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => fingerInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Rings</Button>
                </div>
                {/* TODO: Add individual finger selection */}
                {renderAccessoryItems(fingerItems, 'fingerL_ring', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
    </Accordion>
  );
};
