"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const tiers = [
  {
    name: "Free",
    price: "Free",
    monthlyGenerations: "40 generations / month",
    dailyInfo: "2 generations/day, 5 days/week",
    features: [
      "Single Product Image Upload",
      "Upper/Lower Body Previews",
      "High-Res Downloads",
      "Fast Generation (<60s)",
    ],
    buttonText: "Continue for free",
    buttonAction: "free",
  },
  {
    name: "Tier 1",
    price: "5,000 NGN/month",
    monthlyGenerations: "80 generations / month",
    dailyInfo: "4 generations/day, 5 days/week",
    features: [
      "Full Body Models",
      "Upload up to 3 Images per Generation",
      "Background Removal",
      "Marketplace Listing (48 hrs)",
      "All Free Tier features",
    ],
    buttonText: "Subscribe",
    buttonAction: "tier1",
  },
  {
    name: "Tier 2",
    price: "10,000 NGN/month",
    monthlyGenerations: "~240 generations / month",
    dailyInfo: "8 generations/day, 7 days/week",
    features: [
      "Unlimited Image Uploads",
      "Choose up to 4 Body Parts",
      "Upload Your Own Photo as Model",
      "Marketplace Listing with Links (7 days)",
      "All Tier 1 features",
    ],
    buttonText: "Subscribe",
    buttonAction: "tier2",
  },
  {
    name: "Tier 3",
    price: "30,000 NGN/month",
    monthlyGenerations: "~300 generations / month",
    dailyInfo: "10 generations/day, 30 days",
    features: [
      "3D Rotatable Models",
      "Short Product Videos",
      "All Tier 2 features",
    ],
    buttonText: "Subscribe",
    buttonAction: "tier3",
  },
];

export default function PricingPage() {
  const router = useRouter();

  const handleButtonClick = (action: string) => {
    if (action === "free") {
      // For now, just store a value in local storage and redirect
      localStorage.setItem("subscriptionTier", "free");
      router.push("/");
    } else {
      // In a real app, this would redirect to a payment gateway
      localStorage.setItem("subscriptionTier", action);
      alert(`Redirecting to payment for ${action}`);
      router.push("/");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold">Pricing</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Choose the plan that's right for you.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {tiers.map((tier) => (
          <Card
            key={tier.name}
            className={cn("flex flex-col", {
              "border-primary ring-2 ring-primary": tier.name === "Tier 1",
            })}
          >
            <CardHeader>
              <CardTitle>{tier.name}</CardTitle>
              <CardDescription>{tier.monthlyGenerations}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="text-4xl font-bold mb-4">{tier.price}</div>
              <p className="text-sm text-muted-foreground mb-6">
                {tier.dailyInfo}
              </p>
              <ul className="space-y-2">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                onClick={() => handleButtonClick(tier.buttonAction)}
              >
                {tier.buttonText}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        Need a custom plan?{" "}
        <Link href="/contact" className="underline">
          Contact us
        </Link>
      </p>
    </div>
  );
}
