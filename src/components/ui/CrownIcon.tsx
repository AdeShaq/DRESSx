import { Crown } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CrownIcon = ({ className }: { className?: string }) => (
  <Crown className={cn("h-4 w-4 text-green-500 ml-2", className)} />
);
