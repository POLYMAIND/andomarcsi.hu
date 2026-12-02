import { NextResponse, type NextRequest } from 'next/server';
import { SITE_URL } from '@/lib/config';
import { COMPANY } from '@/lib/company';
import { sendEmail } from '@/lib/email';
import { FORM_TS_FIELD, tooFastSince } from '@/lib/honeypot';
import { CLAUDE_ACCOUNT_OPTIONS, KOSTOLO } from '@/lib/kostolo';
import { kostoloSeatsLeft } from '@/lib/kostolo-seats';
import { createAdminClient } from '@/lib/supabase/server';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Claude-kóstoló – helyfoglalás: mentés (company_inquiries, program = 'kostolo') + értesítés Marcsinak + visszaigazolás a jelentkezőnek.
// A hely a díjbekérő kifizetésével válik véglegessé; ha már nincs szabad hely, a jelentkezés várólistára kerül.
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
  if (form.get('consent') !== 'on') return back('hozzajarulas');

  const waitlist = (await kostoloSeatsLeft()) <= 0;
  const message = [
    waitlist && 'VÁRÓLISTA',
    phone && `Telefon: ${phone}`,
    account && `Claude-fiók: ${account}`,
    diet && `Étkezési igény: ${diet}`,
    task && `Heti nyűg: ${task}`,
  ].filter(Boolean).join('\n');

  const { error } = await createAdminClient()
    .from('company_inquiries')
    .insert({ program: KOSTOLO.program, name, company, email, team_size: '', message, consent_at: new Date().toISOString() });
  if (error) return back('hiba');

  await sendEmail({
    to: COMPANY.email,
    subject: `${KOSTOLO.name} – ${waitlist ? 'várólista' : 'helyfoglalás'}: ${name}${company ? ` · ${company}` : ''}`,
    text: `Új ${waitlist ? 'várólistás jelentkezés' : 'helyfoglalás'} a ${KOSTOLO.name} oldalról (${KOSTOLO.dateLabel}).\n\nNév: ${name}\nCég: ${company || '—'}\nE-mail: ${email}\nTelefon: ${phone || '—'}\nClaude-fiók: ${account || '—'}\nÉtkezési igény: ${diet || '—'}\n\nHeti nyűg:\n${task || '—'}\n\nTeendő: díjbekérő küldése (${KOSTOLO.priceLabel}); fizetés után az adminban „Elintézve” – ettől csökken az oldalon a szabad helyek száma.\nAdmin: ${SITE_URL}/admin/ceges`,
  });

  await sendEmail({
    to: email,
    subject: waitlist ? `${KOSTOLO.name}: felkerültél a várólistára` : `${KOSTOLO.name}: megkaptam a jelentkezésed`,
    text: waitlist
      ? `Szia ${name}!\n\nA ${KOSTOLO.name} (${KOSTOLO.dateLabel}) megtelt, de felírtalak a várólistára. Ha felszabadul egy hely, vagy meghirdetem a következő alkalmat, neked szólok először.\n\nAndor Marcsi\n${COMPANY.email}`
      : `Szia ${name}!\n\nMegkaptam a jelentkezésed a ${KOSTOLO.name}ra.\n\nMikor: ${KOSTOLO.dateLabel}, ${KOSTOLO.timeLabel} (érkezés ${KOSTOLO.arrival}-től)\nHol: ${KOSTOLO.venue}, ${KOSTOLO.venueAddress}\nRészvétel: ${KOSTOLO.priceLabel}, a menüsorral együtt\n\n1–2 munkanapon belül küldöm a díjbekérőt. A helyed a befizetéssel válik véglegessé.\n\nAmit hozz magaddal: laptop töltővel, fizetős Claude-fiók (a Pro elég), három dokumentum a cégedről (árlista, bemutatkozó szöveg, pár korábbi poszt), és egy feladat, ami minden héten viszi az idődet.\n\nHa kérdésed van, erre a levélre válaszolva elérsz.\n\nAndor Marcsi\n${COMPANY.email}`,
  });

  return back(waitlist ? 'varolista' : 'ok');
}
