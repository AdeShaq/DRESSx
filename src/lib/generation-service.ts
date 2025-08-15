'use server';

import { createServerSupabaseClient } from './supabase/client';

/**
 * Decrements the generation credits for a given user.
 * This function should be called from a secure, server-side environment.
 * @param userId The ID of the user whose credits are to be decremented.
 * @returns An object indicating success or failure, with an optional error message.
 */
export async function decrementGenerationCredits(userId: string): Promise<{ success: boolean; error?: string }> {
  if (!userId) {
    return { success: false, error: 'User is not authenticated.' };
  }

  const supabase = createServerSupabaseClient();

  try {
    // We can use an RPC function in Supabase to handle this atomically
    // but for simplicity, we'll use a transaction-like approach here.
    const { data: profile, error: fetchError } = await supabase
      .from('profiles')
      .select('current_generation_credits')
      .eq('id', userId)
      .single();

    if (fetchError || !profile) {
      console.error('Failed to fetch user credits:', fetchError);
      return { success: false, error: 'Could not retrieve user profile.' };
    }

    if (profile.current_generation_credits <= 0) {
      return { success: false, error: 'No generations left.' };
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ current_generation_credits: profile.current_generation_credits - 1 })
      .eq('id', userId);

    if (updateError) {
      console.error('Failed to decrement credits:', updateError);
      return { success: false, error: 'Failed to update generation credits.' };
    }

    return { success: true };
  } catch (error) {
    console.error("Error decrementing generation count:", error);
    if (error instanceof Error) {
        return { success: false, error: error.message };
    }
    return { success: false, error: "An unknown error occurred while updating generation count." };
  }
}

/**
 * Retrieves the remaining generation credits and reset date for a given user.
 * @param userId The ID of the user.
 * @returns An object with the user's credits and reset date, or an error.
 */
export async function getRemainingGenerations(userId: string): Promise<{ credits: number | null; resetsAt: Date | null; error?: string }> {
    if (!userId) {
        return { credits: null, resetsAt: null, error: 'User is not authenticated.' };
    }

    const supabase = createServerSupabaseClient();

    const { data: profile, error } = await supabase
        .from('profiles')
        .select('current_generation_credits, credits_reset_at')
        .eq('id', userId)
        .single();

    if (error || !profile) {
        console.error('Failed to fetch remaining generations:', error);
        return { credits: null, resetsAt: null, error: 'Could not retrieve generation data.' };
    }

    return {
        credits: profile.current_generation_credits,
        resetsAt: profile.credits_reset_at ? new Date(profile.credits_reset_at) : null
    };
}
