import { NextResponse, type NextRequest } from 'next/server';
import { gaCheckoutMeta } from '@/lib/ga';
import { COMPANY_BILLING_FIELDS } from '@/lib/company-billing';
import { SITE_URL } from '@/lib/config';
import { COMPANY } from '@/lib/company';
import { sendEmail } from '@/lib/email';
import { FORM_TS_FIELD, tooFastSince } from '@/lib/honeypot';
import { hufToStripe, stripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/server';
import { loadWorkshop, workshopPrice, workshopSeatsTaken } from '@/lib/workshops';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Az adminban meghirdetett workshopok (workshops tábla) helyfoglalása – a Claude-kóstoló végpontjának általános párja.
// Van szabad hely: a jelentkezést elmentjük (company_inquiries, program = 'ws:<id>'), és a Stripe fizetési oldalára irányítunk;
//   a fizetést a webhook / a sikeres-fizetés oldal rögzíti (lib/fulfillment.ts), ettől lesz foglalt a hely.
// Megtelt: fizetés nélkül várólistára kerül, értesítéssel.
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = await loadWorkshop({ slug });
  if (!w || w.source !== 'db') return NextResponse.redirect(new URL('/', SITE_URL), 303);
  const back = (q: string) => NextResponse.redirect(new URL(`${w.path}?jelentkezes=${q}#jelentkezes`, SITE_URL), 303);
  if (Date.parse(w.startsAt) < Date.now()) return back('lezarult');

  const form = await request.formData();
  const name = String(form.get('name') ?? '').trim().slice(0, 120);
  const company = String(form.get('company') ?? '').trim().slice(0, 160);
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const phone = String(form.get('phone') ?? '').trim().slice(0, 40);
  const diet = String(form.get('diet') ?? '').trim().slice(0, 300);
  const note = String(form.get('note') ?? '').trim().slice(0, 2000);

  if (tooFastSince(form.get(FORM_TS_FIELD))) {
    console.warn('[botvedelem] workshop', slug);
    return back('hiba');
  }
  if (!name) return back('nev');
  if (!EMAIL.test(email) || email.length > 200) return back('email');

  const waitlist = (await workshopSeatsTaken(w.program)) >= w.seats;
  if (waitlist ? form.get('consent') !== 'on' : form.get('aszf') !== 'on') return back(waitlist ? 'hozzajarulas' : 'aszf');

  const details = [phone && `Telefon: ${phone}`, diet && `Étkezési igény: ${diet}`, note && `Megjegyzés: ${note}`].filter(Boolean).join('\n');
  const consentAt = new Date().toISOString();
  const { data: row, error } = await createAdminClient()
    .from('company_inquiries')
    .insert({ program: w.program, name, company, email, team_size: '', message: [waitlist ? 'VÁRÓLISTA' : '[Fizetésre indult]', details].filter(Boolean).join('\n'), consent_at: consentAt })
    .select('id')
    .single();
  if (error || !row) return back('hiba');

  if (waitlist) {
    await sendEmail({
      to: COMPANY.email,
      subject: `${w.name} – várólista: ${name}${company ? ` · ${company}` : ''}`,
      text: `Új várólistás jelentkezés (${w.name}, ${w.dateLabel}).\n\nNév: ${name}\nCég: ${company || '—'}\nE-mail: ${email}\n\n${details || '—'}\n\nAdmin: ${SITE_URL}/admin/workshop/${w.slug}`,
    });
    await sendEmail({
      to: email,
      subject: `${w.name}: felkerültél a várólistára`,
      text: `Szia ${name}!\n\nA(z) ${w.name} (${w.dateLabel}) megtelt, de felírtalak a várólistára. Ha felszabadul egy hely, vagy meghirdetem a következő alkalmat, neked szólok először.\n\nAndor Marcsi\n${COMPANY.email}`,
    });
    return back('varolista');
  }

  const price = workshopPrice(w);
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
            unit_amount: hufToStripe(price.huf),
            product_data: {
              name: `${w.name} – élő workshop, ${w.dateLabel}`,
              description: `${w.timeLabel} · ${w.venue}${price.early ? ` · early bird ár (${w.earlyUntilLabel})` : ''}`,
            },
          },
        },
      ],
      metadata: { plan: 'workshop', workshop_id: w.id!, workshop_name: w.name.slice(0, 200), inquiry_id: row.id, early_bird: price.early ? '1' : '0', consent_aszf_at: consentAt, ...gaCheckoutMeta(request.cookies) },
      custom_text: { submit: { message: 'A fizetés után e-mailben küldöm a visszaigazolást és a számlát. A helyed a fizetéssel végleges.' } },
      success_url: `${SITE_URL}/fizetes/sikeres?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}${w.path}?jelentkezes=megszakitva#jelentkezes`,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch (err) {
    console.error('Workshop: Stripe session hiba', err);
    return back('hiba');
  }
}
