'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { SubscriptionCard } from '@/components/ui/SubscriptionCard';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { SubscriptionTier } from '@/hooks/use-subscription';

const tiers = [
    {
        tierIdentifier: 'free' as SubscriptionTier,
        title: "Free Tier",
        price: "Free",
        benefits: "Test the Waters. 2 AI Previews/Week.",
        features: [
            "Single Product Image Upload",
            "Upper/Lower Body Previews",
            "High-Res Downloads",
            "Fast Generation (<60s)",
        ],
        isCurrentPlan: true,
    },
    {
        tierIdentifier: 'tier1' as SubscriptionTier,
        title: "Tier 1 (Small Seller Boost)",
        price: "₦5000",
        discountedPrice: "₦3000",
        benefits: "Create Versatile Marketing Images. 4 AI Previews/Week.",
        features: [
            "Full Body Models",
            "Upload up to 3 Images per Generation",
            "Background Removal",
            "Marketplace Listing (48 hrs)",
            "Plus all Free Tier features",
        ],
        isRecommended: true,
    },
    {
        tierIdentifier: 'tier2' as SubscriptionTier,
        title: "Tier 2 (Growing Store Pro)",
        price: "₦11000",
        discountedPrice: "₦8000",
        benefits: "Detailed Product Shots & Personalised Previews. 6 AI Previews/Week.",
        features: [
            "Unlimited Image Uploads",
            "Choose up to 4 Body Parts",
            "Upload Your Own Photo as Model",
            "Marketplace Listing with Links (7 days)",
            "Plus all Tier 1 features",
        ],
    },
    {
        tierIdentifier: 'tier3' as SubscriptionTier,
        title: "Tier 3 (High-End Brand Elite)",
        price: "₦15000",
        discountedPrice: "₦11000",
        benefits: "Immersive 3D & Video Product Experiences. 10 AI Previews/Week.",
        features: [
            "3D Rotatable Models",
            "Short Product Videos",
            "Plus all Tier 2 features",
        ],
    },
];

export default function SubscriptionPage() {
    const router = useRouter();
    const { toast } = useToast();

    const handleChoosePlan = (tier: SubscriptionTier) => {
        try {
            const storedCredentialsJSON = localStorage.getItem('user_credentials');
            if (storedCredentialsJSON) {
                const credentials = JSON.parse(storedCredentialsJSON);
                const updatedUserData = { ...credentials, tier: tier };
                localStorage.setItem('user_credentials', JSON.stringify(updatedUserData));
                toast({ title: `Successfully subscribed to ${tier}!`});
                router.push('/');
            } else {
                toast({ variant: 'destructive', title: 'Error', description: 'Could not find user credentials. Please sign up again.' });
                router.push('/signup');
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to update subscription.' });
        }
    };

    const handleSkip = () => {
        router.push('/');
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background p-8">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold">Choose Your Plan</h1>
                <p className="text-lg text-muted-foreground">Select the perfect tier to elevate your fashion visuals.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-7xl">
                {tiers.map((tier, index) => (
                    <SubscriptionCard key={index} {...tier} onChoosePlan={() => handleChoosePlan(tier.tierIdentifier)} />
                ))}
            </div>
            <div className="mt-8">
                <Button variant="ghost" onClick={handleSkip}>Skip for now &rarr;</Button>
            </div>
        </div>
    );
}
