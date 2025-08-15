import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createServerSupabaseClient } from '@/lib/supabase/client';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

function getCreditsForTier(tier: string): number {
    switch (tier) {
        case 'tier1': return 4;
        case 'tier2': return 6;
        case 'tier3': return 10;
        default: return 0;
    }
}

export async function POST(req: Request) {
    const body = await req.text();
    const sig = req.headers.get('stripe-signature');

    if (!sig) {
        return new NextResponse('Missing stripe-signature header', { status: 400 });
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        console.error(`Webhook signature verification failed: ${errorMessage}`);
        return new NextResponse(`Webhook Error: ${errorMessage}`, { status: 400 });
    }

    const supabase = createServerSupabaseClient();

    try {
        switch (event.type) {
            case 'checkout.session.completed':
                const session = event.data.object as Stripe.Checkout.Session;
                const { userId, tier } = session.metadata || {};

                if (!userId || !tier) {
                    console.error('Webhook received without userId or tier in metadata');
                    // Return 200 to Stripe so it doesn't retry, but log the error.
                    return NextResponse.json({ received: true, error: 'Missing metadata' });
                }

                console.log(`Processing successful payment for user ${userId}, tier ${tier}`);

                const newCredits = getCreditsForTier(tier);
                const newResetDate = new Date();
                newResetDate.setDate(newResetDate.getDate() + 7); // Add 7 days

                const { error: updateError } = await supabase
                    .from('profiles')
                    .update({
                        subscription_tier: tier,
                        current_generation_credits: newCredits,
                        credits_reset_at: newResetDate.toISOString(),
                    })
                    .eq('id', userId);

                if (updateError) {
                    console.error(`Supabase update error for user ${userId}:`, updateError);
                    // The webhook will be retried by Stripe if we return an error status
                    return new NextResponse(JSON.stringify({ error: 'Failed to update user profile' }), { status: 500 });
                }

                console.log(`User ${userId} successfully upgraded to ${tier}`);
                break;

            // TODO: Handle other events like subscription renewals or cancellations if needed
            // case 'customer.subscription.updated':
            // case 'customer.subscription.deleted':

            default:
                console.log(`Unhandled Stripe event type: ${event.type}`);
        }
    } catch (error) {
        console.error('Error processing webhook event:', error);
        return new NextResponse(JSON.stringify({ error: 'Webhook handler failed' }), { status: 500 });
    }

    return NextResponse.json({ received: true });
}
