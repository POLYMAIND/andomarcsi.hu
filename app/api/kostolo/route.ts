import { NextResponse, type NextRequest } from 'next/server';
import { gaCheckoutMeta } from '@/lib/ga';
import { COMPANY_BILLING_FIELDS } from '@/lib/company-billing';
import { SITE_URL } from '@/lib/config';
import { COMPANY } from '@/lib/company';
import { sendEmail } from '@/lib/email';
import { FORM_TS_FIELD, tooFastSince } from '@/lib/honeypot';
import { CLAUDE_ACCOUNT_OPTIONS, KOSTOLO, kostoloPrice } from '@/lib/kostolo';
import { kostoloSeatsLeft } from '@/lib/kostolo-seats';
import { hufToStripe, stripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/server';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Claude-kóstoló – helyfoglalás.
// Van szabad hely: a jelentkezést elmentjük (company_inquiries, program = 'kostolo'), és azonnal a Stripe fizetési oldalára irányítunk.
//   A fizetést a webhook / a sikeres-fizetés oldal rögzíti (lib/fulfillment.ts): ettől lesz foglalt a hely, megy a visszaigazolás és a számla.
// Megtelt: fizetés nélkül várólistára kerül, értesítéssel.
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const name = String(form.get('name') ?? '').trim().slice(0, 120);
  const company = String(form.get('company') ?? '').trim().slice(0, 160);
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const phone = String(form.get('phone') ?? '').trim().slice(0, 40);
  const accountRaw = String(form.get('account') ?? '').trim();
  const account = CLAUDE_ACCOUNT_OPTIONS.includes(accountRaw) ? accountRaw : '';
  const diet = String(form.get('diet') ?? '').trim().slice(0, 300);
  const task = String(form.get('task') ?? '').trim().slice(0, 2000);
  const back = (q: string) => NextResponse.redirect(new URL(`/claude-kostolo?jelentkezes=${q}#jelentkezes`, SITE_URL), 303);

  if (tooFastSince(form.get(FORM_TS_FIELD))) {
    console.warn('[botvedelem] kostolo');
    return back('hiba');
  }
  if (!name) return back('nev');
  if (!EMAIL.test(email) || email.length > 200) return back('email');

  const waitlist = (await kostoloSeatsLeft()) <= 0;
  // Várólistánál a kapcsolatfelvételhez kell hozzájárulás; vásárlásnál az ÁSZF és a részvételi feltételek (nem mondható le, átruházható) elfogadása.
  if (waitlist ? form.get('consent') !== 'on' : form.get('aszf') !== 'on') return back(waitlist ? 'hozzajarulas' : 'aszf');

  const details = [
    phone && `Telefon: ${phone}`,
    account && `Claude-fiók: ${account}`,
    diet && `Étkezési igény: ${diet}`,
    task && `Heti nyűg: ${task}`,
  ].filter(Boolean).join('\n');
  const consentAt = new Date().toISOString();

  const { data: row, error } = await createAdminClient()
    .from('company_inquiries')
    .insert({ program: KOSTOLO.program, name, company, email, team_size: '', message: [waitlist ? 'VÁRÓLISTA' : '[Fizetésre indult]', details].filter(Boolean).join('\n'), consent_at: consentAt })
    .select('id')
    .single();
  if (error || !row) return back('hiba');

  if (waitlist) {
    await sendEmail({
      to: COMPANY.email,
      subject: `${KOSTOLO.name} – várólista: ${name}${company ? ` · ${company}` : ''}`,
      text: `Új várólistás jelentkezés a ${KOSTOLO.name} oldalról (${KOSTOLO.dateLabel}).\n\nNév: ${name}\nCég: ${company || '—'}\nE-mail: ${email}\n\n${details || '—'}\n\nAdmin: ${SITE_URL}/admin/workshop/${KOSTOLO.slug}`,
    });
    await sendEmail({
      to: email,
      subject: `${KOSTOLO.name}: felkerültél a várólistára`,
      text: `Szia ${name}!\n\nA ${KOSTOLO.name} (${KOSTOLO.dateLabel}) megtelt, de felírtalak a várólistára. Ha felszabadul egy hely, vagy meghirdetem a következő alkalmat, neked szólok először.\n\nAndor Marcsi\n${COMPANY.email}`,
    });
    return back('varolista');
  }

  const price = kostoloPrice();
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
              name: `${KOSTOLO.name} – élő workshop, ${KOSTOLO.dateLabel}`,
              description: `${KOSTOLO.timeLabel} · ${KOSTOLO.venue} · hatfogásos menüvel${price.early ? ` · early bird ár (${KOSTOLO.earlyUntilLabel})` : ''}`,
            },
          },
        },
      ],
      metadata: { plan: 'kostolo', kostolo_inquiry_id: row.id, early_bird: price.early ? '1' : '0', consent_aszf_at: consentAt, ...gaCheckoutMeta(request.cookies) },
      custom_text: { submit: { message: 'A fizetés után e-mailben küldöm a visszaigazolást és a számlát. A helyed a fizetéssel végleges.' } },
      success_url: `${SITE_URL}/fizetes/sikeres?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/claude-kostolo?jelentkezes=megszakitva#jelentkezes`,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch (err) {
    console.error('Claude-kóstoló: Stripe session hiba', err);
    return back('hiba');
  }
}
