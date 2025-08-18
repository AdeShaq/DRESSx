import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubscriptionCardProps {
  title: string;
  price: string;
  discountedPrice?: string;
  benefits: string;
  features: string[];
  isRecommended?: boolean;
  isCurrentPlan?: boolean;
  onChoosePlan: () => void;
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  title,
  price,
  discountedPrice,
  benefits,
  features,
  isRecommended = false,
  isCurrentPlan = false,
  onChoosePlan,
}) => {
  return (
    <Card className={cn("flex flex-col", isRecommended && "border-primary ring-2 ring-primary", isCurrentPlan && "border-muted-foreground")}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{title}</CardTitle>
          {isCurrentPlan && <Badge variant="secondary">Current Plan</Badge>}
        </div>
        <div className="flex items-baseline gap-2">
          {discountedPrice ? (
            <>
              <span className="text-4xl font-bold">{discountedPrice}</span>
              <span className="text-xl font-medium text-muted-foreground line-through">{price}</span>
            </>
          ) : (
            <span className="text-4xl font-bold">{price}</span>
          )}
          {price !== 'Free' && <span className="text-muted-foreground">/ month</span>}
        </div>
        <CardDescription>{benefits}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-2">
        <ul className="space-y-2">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full" disabled={isCurrentPlan} onClick={onChoosePlan}>
          {isCurrentPlan ? 'Your Current Plan' : (price === 'Free' ? 'Get Started' : 'Choose Plan')}
        </Button>
      </CardFooter>
    </Card>
  );
};
