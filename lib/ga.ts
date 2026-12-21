import type Stripe from 'stripe';

// Google Analytics 4 mérőazonosító (a CookieConsent ezzel tölti be a gtag-et).
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-2ST7B28SX7';

// A vásárlás a GA4-be szerveroldalon is bekerül (Measurement Protocol), a Stripe-webhookból.
// Így nem múlik azon, hogy a vevő böngészője visszatér-e a sikeres-fizetés oldalra, és ott lefut-e a gtag.
// Csak akkor küldjük, ha a vevő a fizetés indításakor már elfogadta a sütiket (van _ga sütije):
// a pénztár indításakor a _ga és a munkamenet-süti azonosítóját a Stripe-munkamenet metaadatába tesszük.
// Beállítás: GA4 → Adatfolyamok → Measurement Protocol API-titkok → létrehozás → GA_API_SECRET környezeti változó.
export const gaServerEnabled = () => !!process.env.GA_API_SECRET;

type CookieGetter = { get(name: string): { value: string } | undefined };

// Stripe-metaadat a pénztár indításához: { ga_client_id, ga_session_id }, ha van hozzájárulás (_ga süti).
export function gaCheckoutMeta(cookies: CookieGetter): Record<string, string> {
  // _ga = GA1.1.<véletlen>.<időbélyeg> → client_id = <véletlen>.<időbélyeg>
  const ga = cookies.get('_ga')?.value.match(/^GA\d\.\d+\.(\d+\.\d+)$/)?.[1];
  if (!ga) return {};
  // _ga_<ID> = GS1.1.<session_id>.… (régi) vagy GS2.1.s<session_id>$o…$… (új formátum)
  const raw = cookies.get(`_ga_${GA_ID.replace(/^G-/, '')}`)?.value ?? '';
  const sid = raw.match(/^GS2\.\d+\.s(\d+)/)?.[1] ?? raw.match(/^GS1\.\d+\.(\d+)\./)?.[1];
  return { ga_client_id: ga, ...(sid ? { ga_session_id: sid } : {}) };
}

// A sikeres-fizetés oldal ebből tudja, hogy a webhook küldi a purchase eseményt (ne menjen kétszer).
export const gaServerHandles = (session: Stripe.Checkout.Session) => gaServerEnabled() && !!session.metadata?.ga_client_id;

// A GA4 e-kereskedelmi jelentéseihez kell legalább egy tétel.
export function gaItemId(session: Pick<Stripe.Checkout.Session, 'metadata' | 'mode'>, courseSlug?: string | null) {
  const plan = session.metadata?.plan;
  if (courseSlug) return courseSlug;
  if (plan === 'kostolo') return 'claude-kostolo';
  if (plan === 'workshop') return `workshop-${session.metadata?.workshop_id ?? ''}`.replace(/-$/, '');
  if (plan === 'mentor') return 'mentorprogram';
  if (session.mode === 'subscription') return 'tudastar-tagsag';
  return plan || 'vasarlas';
}

export async function sendGaPurchase(session: Stripe.Checkout.Session, courseSlug?: string | null) {
  const secret = process.env.GA_API_SECRET;
  const clientId = session.metadata?.ga_client_id;
  if (!secret || !clientId) return;
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return;
  const itemId = gaItemId(session, courseSlug);
  const sessionId = Number(session.metadata?.ga_session_id);
  const body = {
    client_id: clientId,
    ...(session.metadata?.user_id ? { user_id: session.metadata.user_id } : {}),
    events: [
      {
        name: 'purchase',
        params: {
          transaction_id: session.id,
          // A Stripe a HUF-ot fillérben adja vissza (lásd hufToStripe).
          value: (session.amount_total ?? 0) / 100,
          currency: (session.currency ?? 'huf').toUpperCase(),
          items: [{ item_id: itemId, item_name: session.metadata?.workshop_name || itemId, price: (session.amount_total ?? 0) / 100, quantity: 1 }],
          // a munkamenet-azonosítóval a vásárlás az eredeti forráshoz (pl. Instagram) kerül, nem a stripe.com hivatkozáshoz
          ...(sessionId ? { session_id: sessionId } : {}),
          engagement_time_msec: 1,
        },
      },
    ],
  };
  try {
    await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${GA_ID}&api_secret=${encodeURIComponent(secret)}`, {
      method: 'POST',
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error('GA4 purchase (Measurement Protocol) hiba:', (err as Error).message);
  }
}
