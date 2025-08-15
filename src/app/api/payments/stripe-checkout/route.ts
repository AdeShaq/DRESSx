import { NextResponse } from 'next/server';
import { createServer } from '@/lib/supabase/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil', // Ensure this is a version you have tested with
});

function getTierPriceInPence(tier: string): number {
    switch (tier) {
        case 'tier1': return 3000; // £30.00
        case 'tier2': return 8000; // £80.00
        case 'tier3': return 11000; // £110.00
        default: return 0;
    }
}

export async function POST(req: Request) {
    if (req.method !== 'POST') {
        return new NextResponse(null, { status: 405, statusText: 'Method Not Allowed' });
    }

    try {
        const supabase = createServer();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user || !user.email) {
            return new NextResponse(JSON.stringify({ error: 'User not found or email is missing' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        }

        const { tier } = await req.json();

        if (!tier) {
            return new NextResponse(JSON.stringify({ error: 'Tier is required' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }

        const price = getTierPriceInPence(tier);
        if (price === 0) {
            return new NextResponse(JSON.stringify({ error: 'Invalid tier specified' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }

        const origin = req.headers.get('origin') || 'http://localhost:3000';

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'gbp',
                        product_data: {
                            name: `DressX Subscription`,
                            description: `Tier ${tier.slice(-1)} weekly plan`,
                        },
                        unit_amount: price,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment', // For one-time payments. Change to 'subscription' for recurring payments.
            success_url: `${origin}/subscribe?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/subscribe?canceled=true`,
            customer_email: user.email,
            metadata: {
                userId: user.id,
                tier: tier,
            },
        });

        if (session.id) {
            return NextResponse.json({ sessionId: session.id });
        } else {
            throw new Error('Failed to create Stripe session.');
        }

    } catch (error) {
        console.error('Stripe checkout error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
        return new NextResponse(JSON.stringify({ error: errorMessage }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
}
