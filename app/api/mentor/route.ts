import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { SITE_URL } from '@/lib/config';
import { FORM_TS_FIELD, tooFastSince } from '@/lib/honeypot';
import { ACADEMY, MENTOR_TOPICS } from '@/lib/polyakademia';
import { createAdminClient } from '@/lib/supabase/server';
import { forwardToPolyos } from '@/lib/waitlist';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mentorprogram-jelentkezés (249 000 Ft, 10 online konzultációs óra, legfeljebb két választott témakörre bontva – egyedi fejlesztést nem tartalmaz):
// nem fizetés, hanem jelentkezés – utána egyeztetés.
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const name = String(form.get('name') ?? '').trim().slice(0, 120);
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const phone = String(form.get('phone') ?? '').trim().slice(0, 40) || null;
  const topic = String(form.get('topic') ?? '').trim();
  const topic2 = String(form.get('topic2') ?? '').trim();
  const note = String(form.get('business') ?? '').trim().slice(0, 2000);
  const consent = form.get('consent') === 'on';
  const back = (q: string) => NextResponse.redirect(new URL(`${ACADEMY.path}?mentor=${q}#mentor`, SITE_URL), 303);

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
  // A választott témakör a leírás elejére kerül (külön oszlop nélkül is látszik az adminban és a PolyOS-ben).
  const business = `${topic2 ? `Témakörök: ${topic} + ${topic2} (2×5 óra)` : `Témakör: ${topic} (10 óra)`}${note ? `\n\n${note}` : ''}`;

  const { user } = await getCurrentUser();
  const consentAt = new Date().toISOString();
  const { error } = await createAdminClient()
    .from('mentor_applications')
    .insert({ name, email, phone, business, user_id: user?.id ?? null, consent_at: consentAt });
  if (error) return back('hiba');

  await forwardToPolyos({ event: 'mentor.application', email, name, phone, business, consent_at: consentAt, source: 'web' });
  return back('ok');
}
