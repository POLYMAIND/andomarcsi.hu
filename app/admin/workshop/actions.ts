'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { budapestLocalToIso, slugify } from '@/lib/format';
import { giftHead, parseKostoloEntry, withEntryDetails } from '@/lib/kostolo';
import { loadWorkshop, workshopSeatsTaken, RESERVED_SLUGS, WORKSHOP_DB_PREFIX } from '@/lib/workshops';

// A program mező mondja meg, melyik workshophoz tartozik a jelentkezés (és azt is ellenőrzi, hogy workshop-jelentkezés-e).
const target = async (formData: FormData) => {
  const w = await loadWorkshop({ program: String(formData.get('program') ?? '') }, { drafts: true });
  if (!w) throw new Error('Ismeretlen workshop');
  return { w, id: String(formData.get('id')) };
};

// Hely kiosztása kézzel (pl. átutalással fizetett, vagy a várólistáról bekerül) – vagy visszavonása.
// A foglalt hely = handled_at kitöltve (lib/kostolo-seats.ts), így a nyilvános oldal szabadhely-száma is követi.
export async function toggleSeat(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { w, id } = await target(formData);
  const taken = formData.get('taken') === '1';
  await supabase.from('company_inquiries').update({ handled_at: taken ? null : new Date().toISOString() }).eq('id', id).eq('program', w.program);
  revalidatePath('/admin', 'layout');
  revalidatePath(w.path);
}

// Teszt- vagy hibás jelentkezés végleges törlése.
export async function deleteEntry(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { w, id } = await target(formData);
  await supabase.from('company_inquiries').delete().eq('id', id).eq('program', w.program);
  revalidatePath('/admin', 'layout');
  revalidatePath(w.path);
}

// Ajándékhely felvétele (id nélkül), vagy egy résztvevő adatainak szerkesztése. Levelet és számlát egyik sem küld.
export async function saveParticipant(formData: FormData) {
  const { supabase } = await requireAdmin();
  const w = await loadWorkshop({ program: s(formData, 'program') }, { drafts: true });
  if (!w) throw new Error('Ismeretlen workshop');
  const id = s(formData, 'id');
  const back = (msg: string): never => redirect(`/admin/workshop/${w.slug}/resztvevo/${id || 'uj'}?hiba=${encodeURIComponent(msg)}`);

  const name = s(formData, 'name').slice(0, 120);
  const company = s(formData, 'company').slice(0, 160);
  const email = s(formData, 'email').toLowerCase().slice(0, 200);
  const details = {
    phone: s(formData, 'phone').slice(0, 40),
    account: s(formData, 'account').slice(0, 80),
    diet: s(formData, 'diet').replace(/\s+/g, ' ').slice(0, 300),
    task: s(formData, 'task').replace(/\r\n/g, '\n').slice(0, 2000),
  };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) back('Az e-mail-cím formátuma hibás.');

  if (id) {
    const { data: row } = await supabase.from('company_inquiries').select('message, handled_at').eq('id', id).eq('program', w.program).maybeSingle();
    if (!row) return back('Ez a résztvevő már nincs meg.');
    const gift = parseKostoloEntry(row.message, row.handled_at).status.startsWith('gift');
    // Aki még fizethet, azt nem írjuk felül: közben a fizetés rögzítése ugyanezt a szöveget módosíthatja.
    if (!gift && !row.handled_at) back('Csak foglalt hely adatai szerkeszthetők.');
    if (!gift && (!name || !email)) back('A név és az e-mail-cím kötelező.');
    const { error } = await supabase
      .from('company_inquiries')
      .update({ name: name || GIFT_NAME, company, email, message: withEntryDetails(row.message, details) })
      .eq('id', id)
      .eq('program', w.program);
    if (error) back(`Nem sikerült menteni: ${error.message}`);
  } else {
    if ((await workshopSeatsTaken(w.program)) >= w.seats) back('Nincs több szabad hely.');
    const now = new Date();
    const { error } = await supabase.from('company_inquiries').insert({
      program: w.program,
      name: name || GIFT_NAME,
      company,
      email,
      message: withEntryDetails(giftHead(now), details),
      source: 'kezi',
      handled_at: now.toISOString(),
    });
    if (error) back(`Nem sikerült menteni: ${error.message}`);
  }
  revalidatePath('/admin', 'layout');
  revalidatePath(w.path);
  redirect(`/admin/workshop/${w.slug}?mentve=${id ? 'resztvevo' : 'ajandek'}`);
}

// ── Workshop meghirdetése / szerkesztése (az admin űrlapról)
const GIFT_NAME = 'Ajándékhely (név később)';
const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const n = (f: FormData, k: string) => {
  const v = parseInt(s(f, k).replace(/\s/g, ''), 10);
  return Number.isFinite(v) ? v : null;
};

export async function saveWorkshop(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = s(formData, 'id');
  const back = (msg: string) => redirect(`${id ? `/admin/workshop/${s(formData, 'current_slug')}/szerkesztes` : '/admin/workshop/uj'}?hiba=${encodeURIComponent(msg)}`);

  const name = s(formData, 'name');
  const slug = slugify(s(formData, 'slug') || name);
  const startsAt = budapestLocalToIso(s(formData, 'starts_at'));
  const endTime = s(formData, 'end_time');
  const endsAt = startsAt && /^\d{1,2}:\d{2}$/.test(endTime) ? budapestLocalToIso(`${s(formData, 'starts_at').slice(0, 10)}T${endTime.padStart(5, '0')}`) : null;
  const seats = n(formData, 'seats');
  const minSeats = n(formData, 'min_seats') ?? 5;
  const full = n(formData, 'full_price_huf');
  const early = n(formData, 'early_price_huf');
  const earlyDate = s(formData, 'early_until');
  const earlyUntil = early && /^\d{4}-\d{2}-\d{2}$/.test(earlyDate) ? budapestLocalToIso(`${earlyDate}T23:59`) : null;

  if (!name) back('A név kötelező.');
  if (!slug || RESERVED_SLUGS.includes(slug)) back('Ez az URL-név nem használható, adj meg másikat.');
  if (!startsAt) back('Add meg a kezdés dátumát és időpontját.');
  if (!endsAt || endsAt <= startsAt!) back('A befejezés időpontja legyen későbbi, mint a kezdés (pl. 13:00).');
  if (!seats || seats < 1) back('Add meg a helyek számát.');
  if (minSeats < 1 || minSeats > seats!) back('Az induló létszám 1 és a helyek száma között legyen.');
  if (!full || full < 1) back('Add meg a teljes árat.');
  if (early && (early >= full! || !earlyUntil)) back('Az early bird ár legyen kisebb a teljes árnál, és adj meg hozzá határidőt.');

  const row = {
    slug,
    name,
    subtitle: s(formData, 'subtitle'),
    description: s(formData, 'description'),
    agenda: s(formData, 'agenda'),
    included: s(formData, 'included'),
    bring: s(formData, 'bring'),
    starts_at: startsAt,
    ends_at: endsAt,
    arrival: s(formData, 'arrival'),
    venue: s(formData, 'venue'),
    venue_address: s(formData, 'venue_address'),
    seats,
    min_seats: minSeats,
    full_price_huf: full,
    early_price_huf: early || null,
    early_until: early ? earlyUntil : null,
    published: formData.get('published') === 'on',
    updated_at: new Date().toISOString(),
  };
  const { error } = id ? await supabase.from('workshops').update(row).eq('id', id) : await supabase.from('workshops').insert(row);
  if (error) back(error.code === '23505' ? 'Ilyen URL-nevű workshop már van, adj meg másikat.' : `Nem sikerült menteni: ${error.message}`);

  revalidatePath('/admin', 'layout');
  revalidatePath(`/workshop/${slug}`);
  revalidatePath('/sitemap.xml');
  redirect(`/admin/workshop/${slug}?mentve=1`);
}

// Workshop törlése – csak ha még nincs rá jelentkezés (különben a jelentkezők adatai árván maradnának).
export async function deleteWorkshop(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = s(formData, 'id');
  const slug = s(formData, 'current_slug');
  const { count } = await supabase.from('company_inquiries').select('id', { count: 'exact', head: true }).eq('program', `${WORKSHOP_DB_PREFIX}${id}`);
  if (count) redirect(`/admin/workshop/${slug}/szerkesztes?hiba=${encodeURIComponent('Erre a workshopra már van jelentkező, ezért nem törölhető. Vedd ki a pipát a „Megjelenik az oldalon” mezőből, akkor eltűnik a nyilvános oldal.')}`);
  await supabase.from('workshops').delete().eq('id', id);
  revalidatePath('/admin', 'layout');
  redirect('/admin/workshop');
}
