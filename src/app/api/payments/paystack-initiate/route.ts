import { NextResponse } from 'next/server';
import { createServer } from '@/lib/supabase/server';

function getTierPriceInKobo(tier: string): number {
    switch (tier) {
        case 'tier1': return 3000 * 100; // N3000
        case 'tier2': return 8000 * 100; // N8000
        case 'tier3': return 11000 * 100; // N11000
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

        const amount = getTierPriceInKobo(tier);
        if (amount === 0) {
            return new NextResponse(JSON.stringify({ error: 'Invalid tier specified' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }

        const origin = req.headers.get('origin') || 'http://localhost:3000';

        const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: user.email,
                amount: amount,
                callback_url: `${origin}/subscribe?success=true&provider=paystack`,
                metadata: {
                    userId: user.id,
                    tier: tier,
                    // custom_fields: [ { display_name: "User ID", variable_name: "userId", value: user.id } ] // Another way to pass metadata
                },
            }),
        });

        const responseData = await paystackResponse.json();

        if (!paystackResponse.ok || !responseData.status) {
            console.error('Paystack API Error:', responseData);
            throw new Error(responseData.message || 'Paystack initialization failed');
        }

        return NextResponse.json({ authorizationUrl: responseData.data.authorization_url });

    } catch (error) {
        console.error('Paystack initialization error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
        return new NextResponse(JSON.stringify({ error: errorMessage }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
}
