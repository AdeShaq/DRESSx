import { createClient } from '@supabase/supabase-js';

// For client-side operations (e.g., fetching public data, user auth)
export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// For server-side operations (e.g., API routes, webhooks needing service role)
// This should only be used in secure environments (Next.js API routes)
export const createServerSupabaseClient = () => createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);
