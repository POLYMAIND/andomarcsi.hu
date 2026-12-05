import type { SupabaseClient } from '@supabase/supabase-js';
import { isWorkshopProgram, loadWorkshops } from '@/lib/workshops';

export type Purchase = {
  id: string;
  user_id: string;
  course_id: string;
  source: 'free' | 'stripe' | 'manual';
  amount_huf: number;
  stripe_session_id: string | null;
  created_at: string;
  email: string;
  name: string;
  course: string;
  slug: string;
  invoice: string | null;
  fromBundle: string | null; // ha egy csomag része: a csomag neve
  kind: 'course' | 'workshop' | 'mentor'; // a workshop-jegy és a mentorprogram nem beiratkozás: nincs „Megvonás”
  href: string; // hova visz a tétel neve
};

export const SOURCE_LABEL: Record<Purchase['source'], string> = { stripe: 'Bankkártya', manual: 'Kézi', free: 'Ingyenes' };

// Minden beiratkozás (vásárlás, kézi hozzáférés, ingyenes) a vevő, a kurzus és a számlaszám adataival.
export async function loadPurchases(supabase: SupabaseClient): Promise<Purchase[]> {
  const [{ data: rows }, { data: invoices }, { data: courses }] = await Promise.all([
    supabase
      .from('enrollments')
      .select('id, user_id, course_id, source, amount_huf, stripe_session_id, created_at, profiles(email, full_name), courses(title, slug)')
      .order('created_at', { ascending: false })
      .limit(2000),
    supabase.from('invoices').select('stripe_ref, invoice_number, status'),
    supabase.from('courses').select('id, title, bundle_course_ids'),
  ]);
  const invoiceOf = new Map((invoices ?? []).map((i) => [i.stripe_ref, i.status === 'issued' ? i.invoice_number : null]));
  const bundles = (courses ?? []).filter((c) => (c.bundle_course_ids ?? []).length);
  const list = (rows ?? []) as unknown as (Omit<Purchase, 'email' | 'name' | 'course' | 'slug' | 'invoice' | 'fromBundle'> & {
    profiles: { email: string; full_name: string | null } | null;
    courses: { title: string; slug: string } | null;
  })[];
  const owned = new Set(list.map((r) => `${r.user_id}:${r.course_id}`));
  return list.map((r): Purchase => {
    // csomagból kapott modul: 0 Ft, nincs saját fizetés, és a vevőnek megvan a csomag, ami tartalmazza
    const bundle = !r.stripe_session_id && r.amount_huf === 0 && r.source !== 'free'
      ? bundles.find((b) => b.bundle_course_ids.includes(r.course_id) && owned.has(`${r.user_id}:${b.id}`))
      : undefined;
    return {
      id: r.id, user_id: r.user_id, course_id: r.course_id, source: r.source, amount_huf: r.amount_huf,
      stripe_session_id: r.stripe_session_id, created_at: r.created_at,
      email: r.profiles?.email ?? '—', name: r.profiles?.full_name ?? '',
      course: r.courses?.title ?? '—', slug: r.courses?.slug ?? '',
      invoice: r.stripe_session_id ? invoiceOf.get(r.stripe_session_id) ?? null : null,
      fromBundle: bundle?.title ?? null,
      kind: 'course',
      href: `/kurzusok/${r.courses?.slug ?? ''}`,
    };
  }).concat(await loadOtherPurchases(supabase, invoiceOf))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

// „[FIZETVE 29 900 Ft · 2026. 12. 05. · cs_live_…]” – a fizetés első sora a jelentkezés szövegében (lib/fulfillment.ts).
function paidLine(text: string): { amount: number; session: string | null } | null {
  const m = (text ?? '').match(/^\[FIZETVE ([^·]+?) Ft\b[^\]]*?(cs_(?:live|test)_[A-Za-z0-9]+)?\]/);
  return m ? { amount: Number(m[1].replace(/\D/g, '')) || 0, session: m[2] ?? null } : null;
}

// Workshop-jegyek (company_inquiries, program = workshop) és mentorprogram (mentor_applications): ezeket a Stripe-on
// fizetik, de nem kurzus-beiratkozások, ezért külön töltjük be. A vevőt az e-mail-címe köti össze a fiókjával, ha van.
async function loadOtherPurchases(supabase: SupabaseClient, invoiceOf: Map<string, string | null>): Promise<Purchase[]> {
  const [{ data: ws }, { data: mentors }, { data: profiles }, workshops] = await Promise.all([
    supabase
      .from('company_inquiries')
      .select('id, program, name, email, message, created_at')
      .like('message', '[FIZETVE%')
      .limit(2000),
    supabase.from('mentor_applications').select('id, name, email, business, created_at').like('business', '[FIZETVE%').limit(2000),
    supabase.from('profiles').select('id, email'),
    loadWorkshops({ drafts: true }).catch(() => []),
  ]);
  const userOf = new Map((profiles ?? []).filter((p) => p.email).map((p) => [String(p.email).toLowerCase(), p.id as string]));
  const wsOf = new Map(workshops.map((w) => [w.program, w]));
  const row = (id: string, email: string, name: string, at: string, text: string, kind: 'workshop' | 'mentor', course: string, slug: string, href: string): Purchase | null => {
    const pay = paidLine(text);
    if (!pay) return null;
    const mail = (email ?? '').toLowerCase();
    return {
      id, user_id: userOf.get(mail) ?? `email:${mail}`, course_id: slug, source: 'stripe', amount_huf: pay.amount,
      stripe_session_id: pay.session, created_at: at, email: mail || '—', name: name ?? '',
      course, slug, invoice: pay.session ? invoiceOf.get(pay.session) ?? null : null, fromBundle: null, kind, href,
    };
  };
  const out: (Purchase | null)[] = [];
  for (const r of (ws ?? []).filter((x) => isWorkshopProgram(x.program))) {
    const w = wsOf.get(r.program);
    out.push(row(r.id, r.email, r.name, r.created_at, r.message, 'workshop', w ? `${w.name} – workshop-jegy` : 'Workshop-jegy', `workshop:${w?.slug ?? r.program}`, w ? `/admin/workshop/${w.slug}` : '/admin/workshop'));
  }
  for (const r of mentors ?? []) out.push(row(r.id, r.email, r.name, r.created_at, r.business, 'mentor', 'Mentorprogram – 10 online óra', 'mentorprogram', '/admin/mentor'));
  return out.filter((p): p is Purchase => !!p);
}
