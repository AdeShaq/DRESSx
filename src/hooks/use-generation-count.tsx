"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

export type SubscriptionTier = 'free' | 'tier1' | 'tier2' | 'tier3';

export const useGenerationCount = () => {
    const [generationsLeft, setGenerationsLeft] = useState<number | null>(null);
    const [resetsAt, setResetsAt] = useState<Date | null>(null);
    const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        // 1. Get the initial user session
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                setUserId(session.user.id);
            }
        };
        getSession();

        // 2. Listen for auth changes
        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            setUserId(session?.user?.id ?? null);
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        let channel: RealtimeChannel | null = null;

        if (userId) {
            // 3. Fetch initial data
            const fetchInitialData = async () => {
                const { data, error: fetchError } = await supabase
                    .from('profiles')
                    .select('current_generation_credits, credits_reset_at, subscription_tier')
                    .eq('id', userId)
                    .single();

                if (fetchError) {
                    console.error("Error fetching initial generation count:", fetchError);
                    setError("Could not load your generation credits.");
                    setGenerationsLeft(null);
                    setResetsAt(null);
                    setSubscriptionTier(null);
                } else if (data) {
                    setGenerationsLeft(data.current_generation_credits);
                    setResetsAt(data.credits_reset_at ? new Date(data.credits_reset_at) : null);
                    setSubscriptionTier(data.subscription_tier as SubscriptionTier);
                    setError(null);
                }
            };
            fetchInitialData();

            // 4. Set up real-time subscription
            channel = supabase
                .channel(`profiles:id=eq.${userId}`)
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${userId}` },
                    (payload) => {
                        const updatedProfile = payload.new as { current_generation_credits: number; credits_reset_at: string; subscription_tier: SubscriptionTier };
                        setGenerationsLeft(updatedProfile.current_generation_credits);
                        setResetsAt(updatedProfile.credits_reset_at ? new Date(updatedProfile.credits_reset_at) : null);
                        setSubscriptionTier(updatedProfile.subscription_tier);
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
    }, [userId]);

    return { generationsLeft, resetsAt, subscriptionTier, error };
};
