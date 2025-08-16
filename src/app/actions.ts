"use server";

import {
  generatePhotorealisticOutfit,
  type GeneratePhotorealisticOutfitInput,
  type GeneratePhotorealisticOutfitOutput,
} from '@/ai/flows/generate-photorealistic-outfit';
import { decrementGenerationCredits } from '@/lib/generation-service';
import { createServer } from '@/lib/supabase/server';

interface GenerateActionResult {
    generatedOutfitDataUri?: string;
    error?: string;
}

async function saveImageToHistory(userId: string, imageUrl: string, input: GeneratePhotorealisticOutfitInput) {
    const supabase = createServer();

    // The input object now has a nested structure. We can pass these nested objects directly.
    const model_config = input.models;
    const scene_config = input.scene;
    // Wardrobe is now part of each model, so we can store an empty object or aggregate it if needed.
    const wardrobe_config = {};

    const { error } = await supabase.from('generated_images').insert({
        user_id: userId,
        image_url: imageUrl,
        model_config: model_config,
        scene_config: scene_config,
        wardrobe_config: wardrobe_config,
    });

    if (error) {
        console.error('Error saving generated image to Supabase:', error);
        // We won't block the user experience for this, just log it.
    }
}

export async function generateOutfitAction({ 
    input, 
}: { 
    input: GeneratePhotorealisticOutfitInput,
}): Promise<GenerateActionResult> {
  const supabase = createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in to generate an outfit." };
  }

  try {
    // Note: I'm assuming decrementGenerationCredits is the new function that takes a userId
    const decrementResult = await decrementGenerationCredits(user.id);
    if (!decrementResult.success) {
      return { error: decrementResult.error };
    }

    const output: GeneratePhotorealisticOutfitOutput = await generatePhotorealisticOutfit(input);
    
    if (output.generatedOutfitDataUri) {
        // Save to history in the background, don't wait for it
        saveImageToHistory(user.id, output.generatedOutfitDataUri, input);
    }

    return { 
        generatedOutfitDataUri: output.generatedOutfitDataUri,
    };

  } catch (error) {
    console.error("Error during generation:", error);
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
          return { error: 'Your Google API key is not valid. Please ensure the key in your .env file is correct and the "Generative Language API" or "Vertex AI API" is enabled in your Google Cloud project.' };
        }
        if (error.message.includes('permission-denied') || error.message.includes('PERMISSION_DENIED')) {
          return { error: 'Database permission denied. Please check your Firestore security rules to ensure they allow writes to the generation counter.' };
        }
        if (error.message.toLowerCase().includes('rate limit') || error.message.includes('429')) {
          return { error: 'The generation service is currently busy due to high traffic. Please try again in a moment.' };
        }
        return { error: `An error occurred during generation: ${error.message}` };
    }
    return { error: "An unknown error occurred while generating the outfit." };
  }
}

export async function deleteImageFromHistory(imageId: string): Promise<{ success: boolean; error?: string }> {
    if (!imageId) {
        return { success: false, error: 'Image ID is required.' };
    }

    const supabase = createServer();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'You must be logged in to delete images.' };
    }

    const { error } = await supabase
        .from('generated_images')
        .delete()
        .eq('id', imageId)
        .eq('user_id', user.id); // Ensure users can only delete their own images

    if (error) {
        console.error('Error deleting image from history:', error);
        return { success: false, error: 'Failed to delete image from history.' };
    }

    return { success: true };
}

export async function selectTierForOnboarding(tierId: string): Promise<{ success: boolean; error?: string }> {
    const supabase = createServer();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'You must be logged in.' };
    }

    const { error } = await supabase
        .from('profiles')
        .update({ has_completed_onboarding: true, subscription_tier: tierId })
        .eq('id', user.id);

    if (error) {
        console.error('Error selecting tier:', error);
        return { success: false, error: 'Failed to update your profile with the new tier.' };
    }

    return { success: true };
}

export async function completeOnboarding(): Promise<{ success: boolean; error?: string }> {
    const supabase = createServer();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'You must be logged in.' };
    }

    const { error } = await supabase
        .from('profiles')
        .update({ has_completed_onboarding: true })
        .eq('id', user.id);

    if (error) {
        console.error('Error completing onboarding:', error);
        return { success: false, error: 'Failed to update your profile.' };
    }

    return { success: true };
}
