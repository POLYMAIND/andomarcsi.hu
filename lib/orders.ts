import { companyBillingFrom } from '@/lib/company-billing';
import { unstable_cache } from 'next/cache';
import type Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/server';

// Rendelések: minden sikeres fizetés közvetlenül a Stripe-ból (ez az egyetlen hely, ahol minden fizetés megvan),
// kiegészítve a mi adatainkkal (kurzus neve, Billingo-számlaszám).
// Egyszeri fizetés: Checkout Session (mode: payment) – kurzus, csomag, mentorprogram, Claude-kóstoló.
// Előfizetés: a Stripe számlái (invoice, status: paid) – az első és minden havi terhelés.

export type OrderKind = 'course' | 'subscription' | 'mentor' | 'kostolo' | 'workshop' | 'other';
export const ORDER_KIND_LABEL: Record<OrderKind, string> = {
  course: 'Kurzus',
  subscription: 'Előfizetés',
  mentor: 'Mentorprogram',
  kostolo: 'Claude-kóstoló',
  workshop: 'Workshop',
  other: 'Egyéb',
};

export type Order = {
  id: string; // Stripe azonosító (cs_… vagy in_…)
  kind: OrderKind;
  created: string; // ISO
  name: string;
  email: string;
  company: string;
  item: string;
  amount: number; // Ft
  refunded: number; // Ft
  invoiceNumber: string | null;
  invoiceStatus: 'issued' | 'pending' | 'failed' | null;
  stripeUrl: string;
  receiptUrl: string | null;
};

const LIMIT = 500;
export const ORDERS_TAG = 'orders';
const dash = (path: string, live: boolean) => `https://dashboard.stripe.com/${live ? '' : 'test/'}${path}`;

// A Stripe-lekérés lapozva több másodperc, ezért az eredményt 5 percig gyorsítótárazzuk (utána a háttérben frissül).
// Új fizetésnél a webhook azonnal érvényteleníti (ORDERS_TAG), az oldalon pedig van „Frissítés” gomb.
export async function loadOrders(): Promise<{ orders: Order[]; fetchedAt: string | null; error: string | null }> {
  try {
    return { ...(await cachedOrders()), error: null };
  } catch (e) {
    return { orders: [], fetchedAt: null, error: (e as Error).message };
  }
}

const cachedOrders = unstable_cache(async () => ({ orders: await fetchOrders(), fetchedAt: new Date().toISOString() }), ['admin-orders-v1'], {
  revalidate: 300,
  tags: [ORDERS_TAG],
});

// Hibánál dob (nem tér vissza üres listával), hogy a hiba ne kerüljön a gyorsítótárba.
async function fetchOrders(): Promise<Order[]> {
  const s = stripe();
  const [sessions, invoices] = await Promise.all([
    s.checkout.sessions.list({ status: 'complete', limit: 100, expand: ['data.payment_intent.latest_charge'] }).autoPagingToArray({ limit: LIMIT }),
    s.invoices.list({ status: 'paid', limit: 100 }).autoPagingToArray({ limit: LIMIT }),
  ]);

  const admin = createAdminClient();
  const [{ data: courses }, { data: ours }] = await Promise.all([
    admin.from('courses').select('id, title'),
    admin.from('invoices').select('stripe_ref, invoice_number, status'),
  ]);
  const courseTitle = new Map((courses ?? []).map((c) => [c.id as string, c.title as string]));
  const ourInvoice = new Map((ours ?? []).map((i) => [i.stripe_ref as string, i]));
  const inv = (ref: string) => {
    const r = ourInvoice.get(ref);
    return { invoiceNumber: r?.status === 'issued' ? (r.invoice_number as string) : null, invoiceStatus: (r?.status as Order['invoiceStatus']) ?? null };
  };

  const orders: Order[] = [];
  for (const cs of sessions) {
    if (cs.mode !== 'payment' || cs.payment_status !== 'paid' || !(cs.amount_total && cs.amount_total > 0)) continue;
    const plan = cs.metadata?.plan;
    const kind: OrderKind = plan === 'mentor' ? 'mentor' : plan === 'kostolo' ? 'kostolo' : plan === 'workshop' ? 'workshop' : plan === 'course' || cs.metadata?.course_id ? 'course' : 'other';
    const pi = typeof cs.payment_intent === 'object' ? cs.payment_intent : null;
    const charge = pi && typeof pi.latest_charge === 'object' ? pi.latest_charge : null;
    const d = cs.customer_details;
    orders.push({
      id: cs.id,
      kind,
      created: new Date(cs.created * 1000).toISOString(),
      name: d?.name ?? '',
      email: d?.email ?? cs.customer_email ?? '',
      company: companyBillingFrom(cs).company ?? d?.business_name ?? '',
      item: kind === 'course' ? courseTitle.get(cs.metadata?.course_id ?? '') ?? 'Kurzus' : kind === 'mentor' ? 'Mentorprogram – 10 online óra' : kind === 'kostolo' ? 'Claude-kóstoló – részvételi díj' : kind === 'workshop' ? `${cs.metadata?.workshop_name || 'Workshop'} – részvételi díj` : 'Egyszeri fizetés',
      amount: Math.round(cs.amount_total / 100),
      refunded: Math.round((charge?.amount_refunded ?? 0) / 100),
      ...inv(cs.id),
      stripeUrl: pi ? dash(`payments/${pi.id}`, cs.livemode) : dash('payments', cs.livemode),
      receiptUrl: charge?.receipt_url ?? null,
    });
  }
  for (const i of invoices) {
    // Csak a valódi előfizetési terhelések. Az egyszeri fizetésekhez (kurzus, mentor, kóstoló) a Checkout is
    // kiállít egy Stripe-számlát (invoice_creation, billing_reason: manual) – azok már szerepelnek fent.
    if (!(i.amount_paid > 0) || !i.id || !i.billing_reason?.startsWith('subscription')) continue;
    const line = i.lines?.data?.[0];
    const period = line?.period
      ? ` (${new Date(line.period.start * 1000).toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest', month: 'short', day: 'numeric' })} – ${new Date(line.period.end * 1000).toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest', month: 'short', day: 'numeric' })})`
      : '';
    const paidAt = i.status_transitions?.paid_at ?? i.created;
    orders.push({
      id: i.id,
      kind: 'subscription',
      created: new Date(paidAt * 1000).toISOString(),
      name: i.customer_name ?? '',
      email: i.customer_email ?? '',
      company: '',
      item: `Tagság – havidíj${period}`,
      amount: Math.round(i.amount_paid / 100),
      refunded: 0,
      ...inv(i.id),
      stripeUrl: dash(`invoices/${i.id}`, i.livemode),
      receiptUrl: i.hosted_invoice_url ?? null,
    });
  }
  orders.sort((a, b) => b.created.localeCompare(a.created));
  return orders;
}
