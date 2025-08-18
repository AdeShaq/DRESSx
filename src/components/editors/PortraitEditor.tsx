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
    <Accordion type="multiple" className="w-full space-y-2">
        <AccordionItem value="portrait-hair" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Hair Style</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => hairInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Hair</Button>
                </div>
                {renderAccessoryItems(hairItems, 'hair', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="portrait-eyes" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Eyes</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => eyeColorInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Eye Color</Button>
                </div>
                {renderAccessoryItems(eyeColorItems, 'eyeColor', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="portrait-glasses" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Glasses</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => glassesInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Glasses</Button>
                </div>
                {renderAccessoryItems(glassesItems, 'glasses', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="portrait-ears" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Ears (Earrings, etc.)</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => earInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Earrings</Button>
                </div>
                {renderAccessoryItems(earItems, 'earL', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="portrait-headset" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Headset/Headphones</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => headsetInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Headset</Button>
                </div>
                {renderAccessoryItems(headsetItems, 'headset', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="portrait-nose" className="border rounded-lg p-2">
            <AccordionTrigger className="text-lg font-semibold">Nose (Rings, etc.)</AccordionTrigger>
            <AccordionContent className="pt-4">
                <div className="flex justify-end mb-2">
                    <Button size="sm" variant="outline" onClick={() => noseInputRef.current?.click()}><Plus className="h-4 w-4 mr-2" />Add Nose Ring</Button>
                </div>
                {renderAccessoryItems(noseItems, 'nose', handleSelectAccessory)}
            </AccordionContent>
        </AccordionItem>
    </Accordion>
  );
};
