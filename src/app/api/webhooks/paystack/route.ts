import { NextResponse } from 'next/server';
import * as crypto from 'crypto';
import { createServerSupabaseClient } from '@/lib/supabase/client';

const webhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET!;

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
    const sig = req.headers.get('x-paystack-signature');

    if (!sig) {
        return new NextResponse('Missing x-paystack-signature header', { status: 400 });
    }

    const hash = crypto
        .createHmac('sha512', webhookSecret)
        .update(body)
        .digest('hex');

    if (hash !== sig) {
        console.warn('Paystack webhook signature verification failed.');
        return new NextResponse('Webhook Error: Invalid signature', { status: 401 });
    }

    const supabase = createServerSupabaseClient();
    const event = JSON.parse(body);

    try {
        if (event.event === 'charge.success') {
            const transaction = event.data;
            const { userId, tier } = transaction.metadata || {};

            if (!userId || !tier) {
                console.error('Paystack webhook received without userId or tier in metadata');
                return NextResponse.json({ received: true, error: 'Missing metadata' });
            }

            // Optional but recommended: Verify transaction status with Paystack API
            // const verificationResponse = await fetch(`https://api.paystack.co/transaction/verify/${transaction.reference}`, { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }});
            // const verificationData = await verificationResponse.json();
            // if (verificationData.data.status !== 'success') { ... }

            console.log(`Processing successful Paystack charge for user ${userId}, tier ${tier}`);

            const newCredits = getCreditsForTier(tier);
            const newResetDate = new Date();
            newResetDate.setDate(newResetDate.getDate() + 7);

            const { error: updateError } = await supabase
                .from('profiles')
                .update({
                    subscription_tier: tier,
                    current_generation_credits: newCredits,
                    credits_reset_at: newResetDate.toISOString(),
                })
                .eq('id', userId);

            if (updateError) {
                console.error(`Supabase update error for user ${userId} on Paystack webhook:`, updateError);
                return new NextResponse(JSON.stringify({ error: 'Failed to update user profile' }), { status: 500 });
            }

            console.log(`User ${userId} successfully upgraded to ${tier} via Paystack`);

        } else {
            console.log(`Unhandled Paystack event type: ${event.event}`);
        }
    } catch (error) {
        console.error('Error processing Paystack webhook event:', error);
        return new NextResponse(JSON.stringify({ error: 'Webhook handler failed' }), { status: 500 });
    }

    return NextResponse.json({ received: true });
}
