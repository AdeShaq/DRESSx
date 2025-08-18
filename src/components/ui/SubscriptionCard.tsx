import * as React from 'react';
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
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  title,
  price,
  discountedPrice,
  benefits,
  features,
  isRecommended = false,
}) => {
  return (
    <Card className={cn("flex flex-col", isRecommended && "border-primary ring-2 ring-primary")}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <div className="flex items-baseline gap-2">
          {discountedPrice ? (
            <>
              <span className="text-4xl font-bold">{discountedPrice}</span>
              <span className="text-xl font-medium text-muted-foreground line-through">{price}</span>
            </>
          ) : (
            <span className="text-4xl font-bold">{price}</span>
          )}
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
        <Button className="w-full">{price === 'Free' ? 'Get Started' : 'Choose Plan'}</Button>
      </CardFooter>
    </Card>
  );
};
