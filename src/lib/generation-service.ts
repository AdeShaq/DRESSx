'use server';

// This function is being deprecated in favor of a client-side implementation
// due to the use of localStorage for the credit system.
export async function decrementGenerationsLeft(): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}
