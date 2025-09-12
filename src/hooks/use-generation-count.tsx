"use client";

import { useState, useEffect, useCallback } from 'react';

const GENERATION_DATA_KEY = 'dressx_user_generations_v2';

const TIER_LIMITS: { [key: string]: number } = {
  free: 2,
  tier1: 4,
  tier2: 8,
  tier3: 10,
};

interface GenerationData {
  count: number;
  resetsAt: number; // timestamp
}

export const useGenerationCount = () => {
    const [generationsLeft, setGenerationsLeft] = useState<number | null>(null);
    const [resetsAt, setResetsAt] = useState<Date | null>(null);
    const [error, setError] = useState<string | null>(null);

    const getTier = () => {
        if (typeof window === 'undefined') return 'free';
        return localStorage.getItem('subscriptionTier') || 'free';
    }

    const updateGenerationData = useCallback(() => {
        try {
            const tier = getTier();
            const dailyLimit = TIER_LIMITS[tier] || 2;
            const now = new Date();

            let data: GenerationData;
            const savedData = localStorage.getItem(GENERATION_DATA_KEY);

            if (savedData) {
                data = JSON.parse(savedData);
                const resetDate = new Date(data.resetsAt);

                if (now > resetDate) {
                    // Time to reset
                    const nextReset = new Date();
                    nextReset.setHours(24, 0, 0, 0); // Reset at midnight
                    data = {
                        count: dailyLimit,
                        resetsAt: nextReset.getTime(),
                    };
                }
            } else {
                // No data, create it
                const nextReset = new Date();
                nextReset.setHours(24, 0, 0, 0); // Reset at midnight
                data = {
                    count: dailyLimit,
                    resetsAt: nextReset.getTime(),
                };
            }

            localStorage.setItem(GENERATION_DATA_KEY, JSON.stringify(data));
            setGenerationsLeft(data.count);
            setResetsAt(new Date(data.resetsAt));
            setError(null);
        } catch (e) {
            console.error("Error managing generation count:", e);
            setError("Could not retrieve generation data from local storage.");
            setGenerationsLeft(null);
            setResetsAt(null);
        }
    }, []);

    useEffect(() => {
        updateGenerationData();
        // Add an event listener to update if the tab is open when the data changes
        const handleStorageChange = (event: StorageEvent) => {
            if (event.key === GENERATION_DATA_KEY) {
                updateGenerationData();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [updateGenerationData]);

    // This effect will re-run the logic if the tier changes
    useEffect(() => {
        const handleTierChange = () => {
            updateGenerationData();
        };
        window.addEventListener('storage', handleTierChange);
        return () => {
            window.removeEventListener('storage', handleTierChange);
        };
    }, [updateGenerationData]);


    return { generationsLeft, resetsAt, error };
};
