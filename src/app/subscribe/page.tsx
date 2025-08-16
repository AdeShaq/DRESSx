'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Star, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';
import { loadStripe } from '@stripe/stripe-js';
import { useToast } from '@/hooks/use-toast';
import { completeOnboarding } from '../actions';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const tiers = [
  {
    name: 'Free',
    price: '£0',
    priceId: 'free',
    features: [
      { text: '2 generations per week', included: true },
      { text: 'Single product image uploads', included: true },
      { text: 'Upper or lower body previews', included: true },
      { text: 'Basic model selection', included: true },
      { text: 'Full body model generation', included: false },
      { text: 'Multiple image uploads', included: false },
      { text: 'Advanced body part selection', included: false },
      { text: 'Self-photo upload', included: false },
      { text: '3D rotatable models', included: false },
      { text: 'Short video output', included: false },
    ],
  },
  {
    name: 'Tier 1',
    price: '£30',
    priceId: 'tier1',
    features: [
      { text: '4 generations per week', included: true },
      { text: 'Up to 3 image uploads per generation', included: true },
      { text: 'Full body model generation', included: true },
      { text: 'Background removal', included: true },
      { text: 'Advanced body part selection', included: false },
      { text: 'Self-photo upload', included: false },
      { text: '3D rotatable models', included: false },
      { text: 'Short video output', included: false },
    ],
  },
  {
    name: 'Tier 2',
    price: '£80',
    priceId: 'tier2',
    features: [
        { text: '6 generations per week', included: true },
        { text: 'Unlimited image uploads', included: true },
        { text: 'Full body model generation', included: true },
        { text: 'Background removal', included: true },
        { text: 'Advanced body part selection', included: true },
        { text: 'Self-photo upload', included: true },
        { text: '3D rotatable models', included: false },
        { text: 'Short video output', included: false },
    ],
  },
  {
    name: 'Tier 3',
    price: '£110',
    priceId: 'tier3',
    features: [
        { text: '10 generations per week', included: true },
        { text: 'All features from Tier 2', included: true },
        { text: '3D rotatable models', included: true },
        { text: 'Short video output', included: true },
    ],
    isPopular: true,
  },
];

export default function SubscribePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [currentTier, setCurrentTier] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserAndProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (user) {
            const { data: profile } = await supabase
                .from('profiles')
                .select('subscription_tier')
                .eq('id', user.id)
                .single();
            if (profile) {
                setCurrentTier(profile.subscription_tier);
            }
        }
    };

    fetchUserAndProfile();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (event === 'SIGNED_IN' && currentUser) {
             fetchUserAndProfile();
        } else if (event === 'SIGNED_OUT') {
            setCurrentTier(null);
        }
    });

    return () => {
        authListener.subscription.unsubscribe();
    };
  }, []);

  const handleChoosePlan = async (tierId: string, provider?: 'stripe' | 'paystack') => {
    setLoadingTier(tierId);
    if (!user) {
        toast({
            title: 'Please log in',
            description: 'You may need to verify your email first.',
            variant: 'destructive',
        });
        setLoadingTier(null);
        return;
    }

    try {
        if (tierId === 'free') {
            const result = await completeOnboarding();
            if (result.success) {
                toast({ title: "You're all set!", description: "Welcome to DressX." });
                router.push('/');
            } else {
                throw new Error(result.error || 'Failed to complete onboarding.');
            }
        } else if (provider === 'stripe') {
            const response = await fetch('/api/payments/stripe-checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tier: tierId, userId: user.id }),
            });

            if (!response.ok) {
                const { error } = await response.json();
                throw new Error(error || 'Failed to create Stripe checkout session.');
            }

            const { sessionId } = await response.json();
            const stripe = await stripePromise;
            if (stripe) {
                const { error } = await stripe.redirectToCheckout({ sessionId });
                if (error) {
                    toast({ title: 'Stripe Error', description: error.message, variant: 'destructive' });
                }
            }
        } else if (provider === 'paystack') {
            const response = await fetch('/api/payments/paystack-initiate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tier: tierId, userId: user.id }),
            });

            if (!response.ok) {
                const { error } = await response.json();
                throw new Error(error || 'Failed to initialize Paystack transaction.');
            }

            const { authorizationUrl } = await response.json();
            if (authorizationUrl) {
                router.push(authorizationUrl);
            } else {
                throw new Error('Could not get Paystack authorization URL.');
            }
        }
    } catch (error) {
        toast({
            title: 'Error',
            description: error instanceof Error ? error.message : 'An unexpected error occurred.',
            variant: 'destructive',
        });
    } finally {
        setLoadingTier(null);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Subscription Plans</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
          Choose a plan that fits your creative needs. Unlock more features and generations to bring your ideas to life.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full">
        {tiers.map((tier) => {
            const isCurrent = currentTier === tier.priceId;
            return (
              <Card key={tier.name} className={cn('flex flex-col', { 'border-primary ring-2 ring-primary': tier.isPopular })}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    {tier.name}
                    {tier.isPopular && <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />}
                  </CardTitle>
                  <CardDescription>{tier.price}/week</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <ul className="space-y-3">
                    {tier.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        {feature.included ? (
                          <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-5 w-5 text-muted-foreground mr-2 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={cn({ 'text-muted-foreground line-through': !feature.included })}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter className="flex flex-col gap-2">
                  {tier.priceId === 'free' ? (
                    <Button
                        className="w-full"
                        onClick={() => handleChoosePlan('free')}
                        disabled={isCurrent || loadingTier !== null}
                    >
                        {loadingTier === tier.priceId ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {isCurrent ? 'Current Plan' : 'Get Started'}
                    </Button>
                  ) : (
                    <>
                      <Button
                        className="w-full"
                        onClick={() => handleChoosePlan(tier.priceId, 'stripe')}
                        disabled={isCurrent || loadingTier !== null}
                        variant={tier.isPopular ? 'default' : 'outline'}
                      >
                        {loadingTier === tier.priceId ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {isCurrent ? 'Current Plan' : 'Pay with Stripe'}
                      </Button>
                      <Button
                        className="w-full"
                        onClick={() => handleChoosePlan(tier.priceId, 'paystack')}
                        disabled={isCurrent || loadingTier !== null}
                        variant="secondary"
                      >
                        {loadingTier === tier.priceId ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {isCurrent ? 'Current Plan' : 'Pay with Paystack'}
                      </Button>
                    </>
                  )}
                </CardFooter>
              </Card>
            )
        })}
      </div>
       <Button variant="link" onClick={() => router.push('/')} className="mt-8">
        Back to Workspace
      </Button>
    </div>
  );
}
