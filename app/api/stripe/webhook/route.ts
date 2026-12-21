import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { invoiceForSubscription } from '@/lib/billingo';
import { fulfillCheckoutSession, syncSubscription } from '@/lib/fulfillment';
import { ORDERS_TAG } from '@/lib/orders';
import { stripe } from '@/lib/stripe';
import { sendGaPurchase } from '@/lib/ga';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const signature = request.headers.get('stripe-signature');
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return NextResponse.json({ error: 'Hiányzó aláírás' }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await request.text(), signature, secret);
  } catch (err) {
    return NextResponse.json({ error: `Érvénytelen aláírás: ${(err as Error).message}` }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      await fulfillCheckoutSession(event.data.object);
      await gaPurchase(event.data.object);
      break;
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      await syncSubscription(event.data.object);
      break;
    case 'invoice.paid':
      // előfizetés havi díja → Billingo számla (a kurzusvásárlás számlája a checkout eseménynél készül)
      if (event.data.object.parent?.type === 'subscription_details') await invoiceForSubscription(event.data.object);
      break;
  }
  // Új fizetés vagy visszatérítés → az admin Rendelések listája a következő megnyitáskor friss legyen.
  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'invoice.paid', 'charge.refunded'].includes(event.type)) {
    revalidateTag(ORDERS_TAG, { expire: 0 });
  }
  return NextResponse.json({ received: true });
}

// GA4 purchase szerveroldalon (lib/ga.ts) – a késleltetett fizetésnél (pl. átutalás) csak a sikeres terheléskor.
async function gaPurchase(session: Stripe.Checkout.Session) {
  try {
    const courseId = session.metadata?.course_id;
    const { data } = courseId ? await createAdminClient().from('courses').select('slug').eq('id', courseId).maybeSingle() : { data: null };
    await sendGaPurchase(session, data?.slug ?? null);
  } catch (err) {
    console.error('GA4 purchase hiba:', (err as Error).message);
  }
}
