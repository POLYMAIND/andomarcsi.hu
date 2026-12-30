import { NextResponse, type NextRequest } from 'next/server';
import { gaCheckoutMeta } from '@/lib/ga';
import { getCurrentUser } from '@/lib/auth';
import { COMPANY_BILLING_FIELDS } from '@/lib/company-billing';
import { SITE_URL } from '@/lib/config';
import { FORM_TS_FIELD, tooFastSince } from '@/lib/honeypot';
import { MENTOR_TOPICS } from '@/lib/polyakademia';
import { createAdminClient } from '@/lib/supabase/server';
import { forwardToPolyos } from '@/lib/waitlist';
import { sendPolyosLead } from '@/lib/polyos-leads';
import { ACADEMY_PRICES } from '@/lib/polyakademia';
import { hufToStripe, stripe } from '@/lib/stripe';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mentorprogram-jelentkezés (249 000 Ft, 10 online konzultációs óra, legfeljebb két választott témakörre bontva – egyedi fejlesztést nem tartalmaz):
// Két út: „Jelentkezem” = jelentkezés, utána egyeztetés; „Megveszem” (intent=buy) = ugyanez + azonnali Stripe-fizetés.
// A fizetést a webhook (lib/fulfillment.ts) rögzíti a jelentkezésnél, és számlát állít ki.
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const name = String(form.get('name') ?? '').trim().slice(0, 120);
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const phone = String(form.get('phone') ?? '').trim().slice(0, 40) || null;
  const topic = String(form.get('topic') ?? '').trim();
  const topic2 = String(form.get('topic2') ?? '').trim();
  const note = String(form.get('business') ?? '').trim().slice(0, 2000);
  const consent = form.get('consent') === 'on';
  const buy = form.get('intent') === 'buy';
  const back = (q: string) => NextResponse.redirect(new URL(`/mentorprogram?mentor=${q}#mentor`, SITE_URL), 303);

  if (tooFastSince(form.get(FORM_TS_FIELD))) {
    console.warn('[botvedelem] mentor');
    return back('hiba');
  }
  if (!name) return back('nev');
  if (!EMAIL.test(email) || email.length > 200) return back('email');
  if (!MENTOR_TOPICS.some(([t]) => t === topic)) return back('tema');
  // A 10 óra legfeljebb két témakörre bontható (2×5 óra); a második nem kötelező.
  if (topic2 && (topic2 === topic || !MENTOR_TOPICS.some(([t]) => t === topic2))) return back('tema');
  if (!consent) return back('hozzajarulas');
  // Vásárlásnál: ÁSZF + kifejezett kérés, hogy a szolgáltatás az elállási határidőn belül elkezdődhessen.
  if (buy && (form.get('aszf') !== 'on' || form.get('service') !== 'on')) return back('aszf');
  // A választott témakör a leírás elejére kerül (külön oszlop nélkül is látszik az adminban és a PolyOS-ben).
  const business = `${topic2 ? `Témakörök: ${topic} + ${topic2} (2×5 óra)` : `Témakör: ${topic} (10 óra)`}${note ? `\n\n${note}` : ''}`;

  const { user } = await getCurrentUser();
  const consentAt = new Date().toISOString();
  const { data: row, error } = await createAdminClient()
    .from('mentor_applications')
    .insert({ name, email, phone, business: buy ? `[Fizetésre indult] ${business}` : business, user_id: user?.id ?? null, consent_at: consentAt })
    .select('id')
    .single();
  if (error || !row) return back('hiba');

  await forwardToPolyos({ event: 'mentor.application', email, name, phone, business: buy ? `[Megveszem – fizetésre indult] ${business}` : business, consent_at: consentAt, source: 'web' });
  // PolyOS pipeline (mentorprogram): a jelentkezés leadként bekerül.
  await sendPolyosLead('mentor', {
    name,
    email,
    phone,
    source: buy ? 'andormarcsi.hu · mentorprogram · Megveszem (fizetésre indult)' : 'andormarcsi.hu · mentorprogram · jelentkezés',
    // A PolyOS a forrást „Website”-ra írja át, ezért a vásárlási szándék a megjegyzésbe is bekerül.
    note: `${buy ? 'MEGVESZEM – fizetésre indult\n' : ''}${business}`,
  });
  if (!buy) return back('ok');

  try {
    const session = await stripe().checkout.sessions.create({
      mode: 'payment',
      locale: 'hu',
      customer_email: email,
      customer_creation: 'always',
      invoice_creation: { enabled: true },
      billing_address_collection: 'required',
      custom_fields: COMPANY_BILLING_FIELDS,
      allow_promotion_codes: true,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'huf',
            unit_amount: hufToStripe(ACADEMY_PRICES.mentor),
            product_data: {
              name: 'PolySuli mentorprogram – 10 online konzultációs óra',
              description: (topic2 ? `${topic} + ${topic2} (2×5 óra)` : `${topic} (10 óra)`) + ' · egyedi fejlesztést nem tartalmaz',
            },
          },
        },
      ],
      metadata: { plan: 'mentor', mentor_application_id: row.id, ...(user ? { user_id: user.id } : {}), consent_aszf_at: consentAt, consent_service_at: consentAt, ...gaCheckoutMeta(request.cookies) },
      custom_text: { submit: { message: 'A fizetés után e-mailben keresni foglak, és egyeztetjük az online órák időpontjait.' } },
      success_url: `${SITE_URL}/fizetes/sikeres?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/mentorprogram?mentor=megszakitva#mentor`,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch {
    return back('hiba');
  }
}
