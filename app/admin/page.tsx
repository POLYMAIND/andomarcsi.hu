import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminCourseTable } from '@/components/AdminCourseTable';
import { SalesChart, type SalesDay } from '@/components/SalesChart';
import { paidLine } from '@/lib/paid-line';
import { requireAdmin } from '@/lib/auth';
import { SUBSCRIPTION } from '@/lib/config';
import { ACADEMY_PRICES } from '@/lib/polyakademia';
import { parseKostoloEntry } from '@/lib/kostolo';
import { isWorkshopProgram, loadWorkshops } from '@/lib/workshops';
import { formatDate, formatHuf, formatMoney } from '@/lib/format';
import { courseStatus, soonLabel, withStartAll, type Course, type Lesson } from '@/lib/types';

export const metadata: Metadata = { title: 'Admin' };

const DAY = 864e5;

// Hétfőtől számolt hét kezdete (egyszerűsítve, UTC alapon).
function weekStart(offsetWeeks = 0) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + offsetWeeks * 7);
  return d;
}

// Budapesti naptári nap (YYYY-MM-DD)
const bpDay = (d: Date | string) => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' });

// Napi eladások az utolsó `n` napra (a grafikon az utolsó 7/30/90 napot és az előző ugyanannyit mutatja).
// Kurzuseladás: Stripe-os beiratkozások; előfizetés: a havi tagság sikeres terhelései (minden terhelésről számla-sor készül).
type Pay = { created_at: string; amount_huf: number };
function dailySales(paid: Pay[], subPays: Pay[], live: Pay[], n = 180): SalesDay[] {
  const today = bpDay(new Date());
  const base = new Date(`${today}T12:00:00Z`).getTime();
  const days: SalesDay[] = Array.from({ length: n }, (_, i) => ({
    date: new Date(base - (n - 1 - i) * DAY).toISOString().slice(0, 10),
    revenue: 0,
    orders: 0,
    subRevenue: 0,
    subPayments: 0,
    liveRevenue: 0,
    liveOrders: 0,
  }));
  const idx = new Map(days.map((d, i) => [d.date, i]));
  for (const e of paid) {
    const i = idx.get(bpDay(e.created_at));
    if (i == null || !(e.amount_huf > 0)) continue; // a csomag tartalmának 0 Ft-os sorai nem rendelések
    days[i].revenue += e.amount_huf;
    days[i].orders += 1;
  }
  for (const e of subPays) {
    const i = idx.get(bpDay(e.created_at));
    if (i == null || !(e.amount_huf > 0)) continue;
    days[i].subRevenue += e.amount_huf;
    days[i].subPayments += 1;
  }
  for (const e of live) {
    const i = idx.get(bpDay(e.created_at));
    if (i == null || !(e.amount_huf > 0)) continue;
    days[i].liveRevenue += e.amount_huf;
    days[i].liveOrders += 1;
  }
  return days;
}

type Ev = { at: string; kind: 'buy' | 'sub' | 'mentor' | 'ceges' | 'workshop' | 'news' | 'dl' | 'wait'; who: string; what: string; amount?: number; href: string };
const EV_LABEL: Record<Ev['kind'], string> = { buy: 'Vásárlás', sub: 'Előfizetés', mentor: 'Mentor', ceges: 'Vállalati', workshop: 'Workshop', news: 'Hírlevél', dl: 'Letöltés', wait: 'Értesítés' };

const MONTHS = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 6e4);
  if (m < 60) return `${Math.max(1, m)} perce`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} órája`;
  const d = Math.round(h / 24);
  return d < 31 ? `${d} napja` : formatDate(iso);
};
const pct = (now: number, prev: number) => (prev > 0 ? Math.round(((now - prev) / prev) * 100) : null);
const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;

export default async function AdminPage() {
  const { supabase } = await requireAdmin();
  const since = (d: number) => new Date(Date.now() - d * DAY).toISOString();
  const [
    { data: rawCourses }, { data: lessons }, { data: videos }, { data: enrollments }, { data: subs }, { data: profiles },
    { data: subInvoices }, { data: mentors }, { data: inquiries }, { data: news }, { data: downloads }, { data: waits }, { data: resources },
  ] = await Promise.all([
    supabase.from('courses').select('*').order('sort_order').returns<Course[]>(),
    supabase.from('lessons').select('id, course_id, title, published_at').order('published_at', { ascending: false }).returns<Lesson[]>(),
    supabase.from('lesson_videos').select('lesson_id'),
    supabase.from('enrollments').select('created_at, amount_huf, source, course_id, profiles(email, full_name)').order('created_at', { ascending: false }),
    supabase.from('subscriptions').select('status, current_period_end, cancel_at_period_end'),
    supabase.from('profiles').select('created_at'),
    supabase.from('invoices').select('created_at, amount_huf, email').eq('kind', 'subscription').gte('created_at', since(400)).order('created_at', { ascending: false }),
    supabase.from('mentor_applications').select('created_at, name, email, business, handled_at').order('created_at', { ascending: false }),
    supabase.from('company_inquiries').select('created_at, name, company, program, message, handled_at').order('created_at', { ascending: false }),
    supabase.from('newsletter_subscribers').select('created_at, email, name').gte('created_at', since(60)).order('created_at', { ascending: false }),
    supabase.from('resource_downloads').select('created_at, email, name, resource_id').gte('created_at', since(60)).order('created_at', { ascending: false }),
    supabase.from('course_waitlist').select('created_at, email, name, course_id').gte('created_at', since(60)).order('created_at', { ascending: false }),
    supabase.from('free_resources').select('id, title'),
  ]);
  // A workshopok (pl. Claude-kóstoló) jelentkezései ugyanabban a táblában vannak, mint a vállalati ajánlatkérések – itt szétválnak.
  const workshop = (inquiries ?? []).filter((e) => isWorkshopProgram(e.program));
  const companies = (inquiries ?? []).filter((e) => !isWorkshopProgram(e.program));
  const WORKSHOPS = await loadWorkshops({ drafts: true });
  const workshopByProgram = (p: string) => WORKSHOPS.find((w) => w.program === p);

  const courses = withStartAll(rawCourses);
  const now = Date.now();
  const courseById = new Map((courses ?? []).map((c) => [c.id, c]));
  const resById = new Map((resources ?? []).map((r) => [r.id as string, r.title as string]));
  type Enr = { created_at: string; amount_huf: number; source: string; course_id: string; profiles: { email: string; full_name: string | null } | null };
  const enr = (enrollments ?? []) as unknown as Enr[];
  const paid = enr.filter((e) => e.source === 'stripe' && e.amount_huf > 0);
  const mentorPaid = (mentors ?? []).filter((m) => m.business.startsWith('[FIZETVE'));
  // Workshop-jegyek és mentorprogram: a fizetés összege a jelentkezés első sorában ([FIZETVE … Ft …]).
  const livePaid: Pay[] = [
    ...workshop.map((e) => ({ created_at: e.created_at, amount_huf: paidLine(e.message)?.amount ?? 0 })),
    ...(mentors ?? []).map((e) => ({ created_at: e.created_at, amount_huf: paidLine(e.business)?.amount ?? 0 })),
  ].filter((e) => e.amount_huf > 0);

  // ── Bevétel: e hónap vs. előző hónap (kurzus + előfizetés + workshop + mentorprogram), budapesti naptári hónap szerint
  const ym = (d: string | Date) => bpDay(d).slice(0, 7);
  const thisM = ym(new Date());
  const prevDate = new Date(`${thisM}-15T12:00:00Z`);
  prevDate.setUTCMonth(prevDate.getUTCMonth() - 1);
  const prevM = ym(prevDate);
  const monthRev = (m: string) =>
    paid.filter((e) => ym(e.created_at) === m).reduce((s, e) => s + e.amount_huf, 0) +
    (subInvoices ?? []).filter((e) => ym(e.created_at) === m).reduce((s, e) => s + e.amount_huf, 0) +
    livePaid.filter((e) => ym(e.created_at) === m).reduce((s, e) => s + e.amount_huf, 0);
  const revThis = monthRev(thisM);
  const revPrev = monthRev(prevM);
  const revDelta = pct(revThis, revPrev);

  // ── Előfizetés
  const activeSubs = (subs ?? []).filter((s) => ['active', 'trialing'].includes(s.status));
  const cancelling = activeSubs.filter((s) => s.cancel_at_period_end).length;
  const mrr = activeSubs.length * SUBSCRIPTION.priceHuf;

  // ── Érdeklődők: 30 nap vs. előző 30 nap
  const inWin = (iso: string, from: number, to: number) => {
    const t = now - new Date(iso).getTime();
    return t >= from * DAY && t < to * DAY;
  };
  const leadSources = [
    { key: 'news', label: 'Hírlevél-feliratkozás', href: '/admin/hirlevel', rows: news ?? [] },
    { key: 'dl', label: 'Ingyenes anyag letöltése', href: '/admin/letoltesek', rows: downloads ?? [] },
    { key: 'wait', label: '„Értesítést kérek”', href: '/admin/ertesitesek', rows: waits ?? [] },
    { key: 'mentor', label: 'Mentorprogram-jelentkezés', href: '/admin/mentor', rows: mentors ?? [] },
    { key: 'ceges', label: 'Vállalati jelentkezés', href: '/admin/ceges', rows: companies },
    { key: 'workshop', label: 'Workshop-jelentkezés', href: '/admin/workshop', rows: workshop },
  ].map((l) => ({ ...l, n: l.rows.filter((r) => inWin(r.created_at, 0, 30)).length, prev: l.rows.filter((r) => inWin(r.created_at, 30, 60)).length }));
  const leads30 = leadSources.reduce((s, l) => s + l.n, 0);
  const leadsPrev = leadSources.reduce((s, l) => s + l.prev, 0);
  const leadMax = Math.max(1, ...leadSources.map((l) => l.n));

  // ── Felhasználók
  const users = profiles?.length ?? 0;
  const newUsers30 = (profiles ?? []).filter((p) => inWin(p.created_at, 0, 30)).length;

  // ── Mi fogy: kurzusok bevétel szerint, 90 nap
  const top = Array.from(
    paid
      .filter((e) => inWin(e.created_at, 0, 90))
      .reduce((m, e) => {
        const r = m.get(e.course_id) ?? { n: 0, sum: 0 };
        r.n += 1;
        r.sum += e.amount_huf;
        return m.set(e.course_id, r);
      }, new Map<string, { n: number; sum: number }>()),
  )
    .map(([id, r]) => ({ id, title: courseById.get(id)?.title ?? '—', ...r }))
    .sort((a, b) => b.sum - a.sum)
    .slice(0, 6);
  if (mentorPaid.some((m) => inWin(m.created_at, 0, 90))) {
    const n = mentorPaid.filter((m) => inWin(m.created_at, 0, 90)).length;
    top.push({ id: 'mentor', title: 'Mentorprogram', n, sum: n * ACADEMY_PRICES.mentor });
    top.sort((a, b) => b.sum - a.sum);
  }
  for (const w of WORKSHOPS) {
    const paidWs = workshop.filter((e) => e.program === w.program && inWin(e.created_at, 0, 90)).map((e) => parseKostoloEntry(e.message, e.handled_at)).filter((k) => k.status === 'paid');
    if (paidWs.length) top.push({ id: `workshop-${w.slug}`, title: w.name, n: paidWs.length, sum: paidWs.reduce((s, k) => s + (k.amount ?? 0), 0) });
  }
  top.sort((a, b) => b.sum - a.sum);
  const topMax = Math.max(1, ...top.map((t) => t.sum));

  // ── Leckék, heti ritmus
  const withVideo = new Set((videos ?? []).map((v) => v.lesson_id));
  const allLessons = lessons ?? [];
  const scheduled = allLessons.filter((l) => new Date(l.published_at).getTime() > now).reverse();
  const missingVideo = allLessons.filter((l) => !withVideo.has(l.id) && new Date(l.published_at).getTime() <= now + 7 * DAY).length;
  const weeks = [-3, -2, -1, 0, 1, 2].map((o) => {
    const from = weekStart(o).getTime();
    const to = from + 7 * DAY;
    const n = allLessons.filter((l) => {
      const t = new Date(l.published_at).getTime();
      return t >= from && t < to;
    }).length;
    return { label: o === 0 ? 'E hét' : o < 0 ? `${-o} hete` : `+${o} hét`, n, current: o === 0, future: o > 0 };
  });
  const maxN = Math.max(SUBSCRIPTION.weeklyNew, ...weeks.map((w) => w.n));
  const thisWeek = weeks.find((w) => w.current)!.n;

  // ── Teendők
  const mentorOpen = (mentors ?? []).filter((m) => !m.handled_at).length;
  const companyOpen = companies.filter((m) => !m.handled_at).length;
  const todos = [
    mentorOpen > 0 && { n: mentorOpen, text: 'mentor-jelentkezés vár válaszra', href: '/admin/mentor' },
    companyOpen > 0 && { n: companyOpen, text: 'vállalati jelentkezés vár válaszra', href: '/admin/ceges' },
    cancelling > 0 && { n: cancelling, text: 'előfizető lemondta a tagságot (a hónap végén lejár)', href: '/admin/elofizetok' },
    missingVideo > 0 && { n: missingVideo, text: 'élő vagy 7 napon belül induló lecke videó nélkül', href: '/admin#kurzusok' },
    thisWeek < SUBSCRIPTION.weeklyNew && { n: SUBSCRIPTION.weeklyNew - thisWeek, text: `anyag hiányzik a heti ${SUBSCRIPTION.weeklyNew}-es célhoz`, href: '/admin#kurzusok' },
  ].filter(Boolean) as { n: number; text: string; href: string }[];

  // ── Legutóbbi események
  const events: Ev[] = [
    ...paid.slice(0, 15).map((e) => ({ at: e.created_at, kind: 'buy' as const, who: e.profiles?.full_name || e.profiles?.email || '—', what: courseById.get(e.course_id)?.title ?? '—', amount: e.amount_huf, href: '/admin/vasarlok' })),
    ...(subInvoices ?? []).slice(0, 10).map((e) => ({ at: e.created_at, kind: 'sub' as const, who: e.email ?? '—', what: 'havi tagdíj', amount: e.amount_huf, href: '/admin/elofizetok' })),
    ...(mentors ?? []).slice(0, 10).map((e) => ({ at: e.created_at, kind: 'mentor' as const, who: e.name, what: e.business.startsWith('[FIZETVE') ? 'megvette a mentorprogramot' : 'jelentkezett', href: '/admin/mentor' })),
    ...workshop.slice(0, 10).map((e) => {
      const k = parseKostoloEntry(e.message, e.handled_at);
      const w = workshopByProgram(e.program);
      const what = `${k.status === 'paid' ? 'helyet foglalt' : k.status === 'waitlist' ? 'várólistára került' : k.status === 'gift' ? 'ajándékhelyet kapott' : k.status === 'gift_released' ? 'ajándékhelye visszavonva' : k.status === 'confirmed' ? 'helyet kapott' : 'jelentkezett, de nem fizetett'} · ${w?.name ?? 'workshop'}`;
      return { at: e.created_at, kind: 'workshop' as const, who: e.company ? `${e.name} · ${e.company}` : e.name, what, amount: k.status === 'paid' ? (k.amount ?? undefined) : undefined, href: w ? `/admin/workshop/${w.slug}` : '/admin/workshop' };
    }),
    ...companies.slice(0, 10).map((e) => ({ at: e.created_at, kind: 'ceges' as const, who: e.company ? `${e.name} · ${e.company}` : e.name, what: e.program === 'workshop' ? 'céges workshop' : e.program === 'bevezetes' ? 'bevezetési program' : 'jelentkezés', href: '/admin/ceges' })),
    ...(news ?? []).slice(0, 10).map((e) => ({ at: e.created_at, kind: 'news' as const, who: e.name || e.email, what: 'feliratkozott', href: '/admin/hirlevel' })),
    ...(downloads ?? []).slice(0, 10).map((e) => ({ at: e.created_at, kind: 'dl' as const, who: e.name || e.email, what: resById.get(e.resource_id) ?? 'ingyenes anyag', href: '/admin/letoltesek' })),
    ...(waits ?? []).slice(0, 10).map((e) => ({ at: e.created_at, kind: 'wait' as const, who: e.name || e.email, what: courseById.get(e.course_id)?.title ?? 'kurzus', href: '/admin/ertesitesek' })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 12);

  const delta = (d: number | null, unit = 'előző hónap') =>
    d == null ? null : <span className={`adm-delta ${d >= 0 ? 'up' : 'down'}`}>{d >= 0 ? '▲' : '▼'} {Math.abs(d)}% <span className="muted">vs. {unit}</span></span>;

  return (
    <div className="page adm">

      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <span className="eyebrow">{new Date().toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</span>
          <h1 className="h2" style={{ margin: 0 }}>Áttekintés</h1>
        </div>
        <Link href="/admin/kurzusok/uj" className="btn">+ Új kurzus</Link>
      </header>

      {todos.length > 0 ? (
        <section className="adm-todos" aria-label="Teendők">
          <span className="adm-todos-title">Teendők</span>
          {todos.map((t) => (
            <Link key={t.text} href={t.href} className="adm-todo"><b>{t.n}</b> {t.text} →</Link>
          ))}
        </section>
      ) : (
        <section className="adm-todos ok"><span className="adm-todos-title">Teendők</span><span>Minden jelentkezésre válaszoltál, a heti cél megvan. 👌</span></section>
      )}

      <section className="adm-kpis">
        <div className="adm-kpi">
          <span className="label">Bevétel · {MONTHS[Number(thisM.slice(5)) - 1]}</span>
          <span className="value">{formatMoney(revThis)}</span>
          <span className="adm-kpi-sub">{delta(revDelta) ?? <span className="muted">Előző hónap: {formatMoney(revPrev)}</span>}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Havi ismétlődő bevétel</span>
          <span className="value">{formatMoney(mrr)}</span>
          <Link href="/admin/elofizetok" className="adm-kpi-sub">{activeSubs.length} aktív előfizető{cancelling ? ` · ${cancelling} lemondta` : ''} →</Link>
        </div>
        <div className="adm-kpi">
          <span className="label">Új érdeklődő · 30 nap</span>
          <span className="value">{leads30}</span>
          <span className="adm-kpi-sub">{delta(pct(leads30, leadsPrev), 'előző 30 nap') ?? <span className="muted">Előző 30 nap: {leadsPrev}</span>}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Felhasználók</span>
          <span className="value">{users}</span>
          <Link href="/admin/vasarlok" className="adm-kpi-sub">+{newUsers30} az elmúlt 30 napban →</Link>
        </div>
      </section>

      <div className="adm-sales"><SalesChart days={dailySales(paid, subInvoices ?? [], livePaid)} /></div>

      <div className="adm-two">
        <section className="card stack" style={gap('14px')}>
          <div className="row between"><h2 className="h3" style={{ margin: 0 }}>Mi fogy? <span className="muted adm-small">· 90 nap</span></h2><Link href="/admin/vasarlok" className="adm-more">Vásárlók →</Link></div>
          {top.length === 0 && <p className="muted" style={{ margin: 0 }}>Az elmúlt 90 napban nem volt fizetős vásárlás.</p>}
          <ul className="adm-bars">
            {top.map((t) => (
              <li key={t.id}>
                <div className="adm-bar-top"><span className="adm-bar-name">{t.title}</span><span className="adm-bar-val">{formatMoney(t.sum)} <span className="muted">· {t.n} db</span></span></div>
                <div className="adm-bar"><i style={{ width: `${(t.sum / topMax) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card stack" style={gap('14px')}>
          <div className="row between"><h2 className="h3" style={{ margin: 0 }}>Honnan jönnek az érdeklődők? <span className="muted adm-small">· 30 nap</span></h2><Link href="/admin/kapcsolatok" className="adm-more">Mind →</Link></div>
          <ul className="adm-bars">
            {leadSources.map((l) => (
              <li key={l.key}>
                <Link href={l.href} className="adm-bar-top"><span className="adm-bar-name">{l.label}</span><span className="adm-bar-val">{l.n} <span className="muted">· előtte {l.prev}</span></span></Link>
                <div className="adm-bar"><i style={{ width: `${(l.n / leadMax) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card stack" style={gap('10px')}>
        <h2 className="h3" style={{ margin: 0 }}>Legutóbbi események</h2>
        {events.length === 0 && <p className="muted" style={{ margin: 0 }}>Még nincs esemény.</p>}
        <ul className="adm-feed">
          {events.map((e, i) => (
            <li key={i}>
              <Link href={e.href}>
                <span className={`adm-chip k-${e.kind}`}>{EV_LABEL[e.kind]}</span>
                <span className="adm-feed-main"><b>{e.who}</b> <span className="muted">{e.what}</span></span>
                {e.amount ? <span className="adm-feed-amt">{formatMoney(e.amount)}</span> : <span />}
                <span className="adm-feed-time">{ago(e.at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="layout-sidebar" id="kurzusok">
        <section className="card stack" style={gap('16px')}>
          <h2 className="h3" style={{ margin: 0 }}>Kurzusok</h2>
          <AdminCourseTable
            courses={(courses ?? []).map((c) => ({
              id: c.id,
              title: c.title,
              tool: c.tool,
              lessons: allLessons.filter((l) => l.course_id === c.id).length,
              price: c.was_price_huf != null ? `${formatHuf(c.price_huf)} · akció (${formatHuf(c.was_price_huf)})` : formatHuf(c.price_huf),
              status: courseStatus(c),
              soonLabel: soonLabel(c),
            }))}
          />
        </section>

        <aside className="stack" style={gap('16px')}>
          <section className="card stack" style={gap('14px')}>
            <h2 className="h3" style={{ margin: 0 }}>Heti ritmus</h2>
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>Cél: heti {SUBSCRIPTION.weeklyNew} új anyag.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, alignItems: 'end', height: 120 }} role="img" aria-label="Megjelent és ütemezett leckék hetente">
              {weeks.map((w) => (
                <div key={w.label} className="stack" style={{ '--gap': '6px', alignItems: 'center', height: '100%', justifyContent: 'flex-end' } as React.CSSProperties}>
                  <span className="mono" style={{ fontSize: 12 }}>{w.n}</span>
                  <div
                    title={`${w.label}: ${w.n}`}
                    style={{
                      width: '100%',
                      height: `${Math.max(4, (w.n / maxN) * 70)}px`,
                      borderRadius: 6,
                      background: w.future ? 'transparent' : w.n >= SUBSCRIPTION.weeklyNew ? 'var(--ink)' : 'var(--amber)',
                      border: w.future ? '2px dashed var(--muted)' : 'none',
                    }}
                  />
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
              {weeks.map((w) => (
                <span key={w.label} className="mono muted" style={{ fontSize: 10, textAlign: 'center', fontWeight: w.current ? 500 : 400 }}>{w.label}</span>
              ))}
            </div>
          </section>

          <section className="card stack" style={gap('12px')}>
            <h2 className="h3" style={{ margin: 0 }}>Ütemezett anyagok</h2>
            {scheduled.length === 0 && <p className="muted" style={{ margin: 0 }}>Nincs előre ütemezett lecke.</p>}
            <ul className="lesson-list">
              {scheduled.slice(0, 8).map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/kurzusok/${l.course_id}#leckek`} className="lesson-item" style={{ gridTemplateColumns: '1fr auto' }}>
                    <span className="stack" style={gap('2px')}>
                      <strong style={{ fontSize: 14 }}>{l.title}</strong>
                      <span className="muted" style={{ fontSize: 12 }}>{courseById.get(l.course_id)?.title}</span>
                    </span>
                    <span className="mono" style={{ fontSize: 12 }}>{formatDate(l.published_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
