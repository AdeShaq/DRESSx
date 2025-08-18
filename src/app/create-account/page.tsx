'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { SubscriptionTier } from '@/hooks/use-subscription';

export default function CreateAccountPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [displayName, setDisplayName] = React.useState('');
  const [selectedTier, setSelectedTier] = React.useState<SubscriptionTier>('free');

  const handleContinue = () => {
    if (selectedTier !== 'free') {
      router.push('/subscription');
    } else {
      try {
        const storedCredentialsJSON = localStorage.getItem('user_credentials');
        if (storedCredentialsJSON) {
          const credentials = JSON.parse(storedCredentialsJSON);
          const updatedUserData = {
            ...credentials,
            displayName: displayName,
            tier: selectedTier,
            hasCreatedProfile: true,
          };
          localStorage.setItem('user_credentials', JSON.stringify(updatedUserData));
          toast({ title: 'Profile Created!', description: 'Welcome to DressX!' });
          router.push('/');
        } else {
          // This case should not happen in the normal flow
          toast({ variant: 'destructive', title: 'Error', description: 'Could not find user credentials. Please sign up again.' });
          router.push('/signup');
        }
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to save profile.' });
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Create Your Profile</CardTitle>
          <CardDescription>Just a few more steps to get you started.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              placeholder="Your Name or Brand"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Choose Your Starting Tier</Label>
            <RadioGroup value={selectedTier} onValueChange={(v) => setSelectedTier(v as SubscriptionTier)} className="grid grid-cols-2 gap-4">
              <Label htmlFor="tier-free" className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer data-[state=checked]:border-primary">
                <RadioGroupItem value="free" id="tier-free" />
                <span className="font-bold text-lg">Free Tier</span>
                <span className="text-sm text-muted-foreground">2 generations/week</span>
              </Label>
              <Label htmlFor="tier-paid" className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer data-[state=checked]:border-primary">
                <RadioGroupItem value="tier1" id="tier-paid" />
                <span className="font-bold text-lg">Premium Tiers</span>
                <span className="text-sm text-muted-foreground">More features & generations</span>
              </Label>
            </RadioGroup>
            <p className="text-xs text-muted-foreground text-center">You can upgrade or change your plan at any time.</p>
          </div>
          <Button onClick={handleContinue} className="w-full">
            Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
