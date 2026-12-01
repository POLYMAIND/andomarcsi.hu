import { NextResponse, type NextRequest } from 'next/server';
import { SITE_URL } from '@/lib/config';
import { COMPANY } from '@/lib/company';
import { sendEmail } from '@/lib/email';
import { FORM_TS_FIELD, tooFastSince } from '@/lib/honeypot';
import { createAdminClient } from '@/lib/supabase/server';
import { TEAM_SIZES } from '@/lib/ceges';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Vállalati oktatás – ajánlatkérés: mentés (company_inquiries) + e-mail értesítés Marcsinak.
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const name = String(form.get('name') ?? '').trim().slice(0, 120);
  const company = String(form.get('company') ?? '').trim().slice(0, 160);
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const size = String(form.get('size') ?? '').trim();
  const message = String(form.get('message') ?? '').trim().slice(0, 3000);
  const back = (q: string) => NextResponse.redirect(new URL(`/vallalati-oktatas?ajanlat=${q}#ajanlat`, SITE_URL), 303);

  if (tooFastSince(form.get(FORM_TS_FIELD))) {
    console.warn('[botvedelem] ceges');
    return back('hiba');
  }
  if (!name) return back('nev');
  if (!EMAIL.test(email) || email.length > 200) return back('email');
  if (form.get('consent') !== 'on') return back('hozzajarulas');

  const { error } = await createAdminClient()
    .from('company_inquiries')
    .insert({ name, company, email, team_size: TEAM_SIZES.includes(size) ? size : '', message, consent_at: new Date().toISOString() });
  if (error) return back('hiba');

  await sendEmail({
    to: COMPANY.email,
    subject: `Vállalati oktatás – ajánlatkérés: ${company || name}`,
    text: `Új ajánlatkérés a vállalati oktatás oldalról.\n\nNév: ${name}\nCég: ${company || '—'}\nE-mail: ${email}\nCsapat mérete: ${size || '—'}\n\nMire használnák:\n${message || '—'}\n\nAdmin: ${SITE_URL}/admin/ceges`,
  });
  return back('ok');
}
