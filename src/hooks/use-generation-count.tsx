"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { RealtimeChannel, User } from '@supabase/supabase-js';

export type SubscriptionTier = 'free' | 'tier1' | 'tier2' | 'tier3';

export const useGenerationCount = () => {
    const [generationsLeft, setGenerationsLeft] = useState<number | null>(null);
    const [resetsAt, setResetsAt] = useState<Date | null>(null);
    const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean | null>(null);

    useEffect(() => {
        // 1. Get the initial user session
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setUser(session?.user ?? null);
        };
        getSession();

        // 2. Listen for auth changes
        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        let channel: RealtimeChannel | null = null;

        if (user) {
            // 3. Fetch initial data
            const fetchInitialData = async () => {
                const { data, error: fetchError } = await supabase
                    .from('profiles')
                    .select('current_generation_credits, credits_reset_at, subscription_tier, has_completed_onboarding')
                    .eq('id', user.id)
                    .single();

                if (fetchError) {
                    console.error("Error fetching initial generation count:", fetchError);
                    setError("Could not load your generation credits.");
                    setGenerationsLeft(null);
                    setResetsAt(null);
                    setSubscriptionTier(null);
                    setHasCompletedOnboarding(null);
                } else if (data) {
                    setGenerationsLeft(data.current_generation_credits);
                    setResetsAt(data.credits_reset_at ? new Date(data.credits_reset_at) : null);
                    setSubscriptionTier(data.subscription_tier as SubscriptionTier);
                    setHasCompletedOnboarding(data.has_completed_onboarding);
                    setError(null);
                }
            };
            fetchInitialData();

            // 4. Set up real-time subscription
            channel = supabase
                .channel(`profiles:id=eq.${user.id}`)
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
                    (payload) => {
                        const updatedProfile = payload.new as { current_generation_credits: number; credits_reset_at: string; subscription_tier: SubscriptionTier; has_completed_onboarding: boolean; };
                        setGenerationsLeft(updatedProfile.current_generation_credits);
                        setResetsAt(updatedProfile.credits_reset_at ? new Date(updatedProfile.credits_reset_at) : null);
                        setSubscriptionTier(updatedProfile.subscription_tier);
                        setHasCompletedOnboarding(updatedProfile.has_completed_onboarding);
                    }
                )
                .subscribe((status, err) => {
                    if (status === 'SUBSCRIBED') {
                        // console.log('Subscribed to generation count updates!');
                    }
                    if (status === 'CHANNEL_ERROR' && err) {
                        console.error('Real-time subscription error:', err);
                        setError('Connection to live updates failed. Please refresh.');
                    }
                });

        } else {
            // No user, reset state
            setGenerationsLeft(null);
            setResetsAt(null);
            setSubscriptionTier(null);
            setError(null);
        }

        // 5. Cleanup subscription
        return () => {
            if (channel) {
                supabase.removeChannel(channel);
            }
        };
    }, [user]);

    return { user, generationsLeft, resetsAt, subscriptionTier, hasCompletedOnboarding, error };
};
