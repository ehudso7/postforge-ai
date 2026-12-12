import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Pinned to the API version this SDK release (stripe@23.3.0) is typed against.
const STRIPE_API_VERSION = '2026-11-18.endive';

let stripe: Stripe | undefined;

function stripeClient(secretKey: string): Stripe {
  stripe ??= new Stripe(secretKey, { apiVersion: STRIPE_API_VERSION });
  return stripe;
}

/** Return URLs come from configuration, never from request headers a client can set. */
function appOrigin(req: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fall through to the request's own origin.
    }
  }
  return req.nextUrl.origin;
}

export async function POST(req: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const price = process.env.STRIPE_PRICE_ID_PRO;
  if (!secretKey || !price) {
    return NextResponse.json({ error: 'Checkout is not available yet.' }, { status: 503 });
  }

  try {
    const origin = appOrigin(req);
    // The price is chosen on the server only: a client-sent price ID is ignored.
    const session = await stripeClient(secretKey).checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price, quantity: 1 }],
      success_url: `${origin}/dashboard?success=true`,
      cancel_url: `${origin}/pricing?canceled=true`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error: unknown) {
    console.error('stripe.checkout_failed', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Checkout failed. Please try again.' }, { status: 502 });
  }
}
