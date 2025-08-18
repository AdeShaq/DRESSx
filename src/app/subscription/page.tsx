'use client';

import * as React from 'react';
import { SubscriptionCard } from '@/components/ui/SubscriptionCard';

const tiers = [
    {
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
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background p-8">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold">Choose Your Plan</h1>
                <p className="text-lg text-muted-foreground">Select the perfect tier to elevate your fashion visuals.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-7xl">
                {tiers.map((tier, index) => (
                    <SubscriptionCard key={index} {...tier} />
                ))}
            </div>
        </div>
    );
}
