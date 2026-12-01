import type { Metadata } from 'next';
import Link from 'next/link';
import { CourseCover } from '@/components/CourseCover';
import { FaqList } from '@/components/FaqList';
import { JsonLd } from '@/components/JsonLd';
import { PurchaseConsents } from '@/components/PurchaseConsents';
import { SiteNav } from '@/components/SiteNav';
import { TrailBall } from '@/components/kkv/TrailBall';
import { getCurrentUser } from '@/lib/auth';
import { SUBSCRIPTION } from '@/lib/config';
import { getCatalog, getUserAccess } from '@/lib/data';
import { formatHuf, priceLabel } from '@/lib/format';
import { faqPage, graph, ORGANIZATION, type Faq } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Tagság – minden anyag havi díjért',
  description: 'Havidíjas tagság: minden videólecke, zsebcsomag és skill-anyag, hetente 2 új anyag, heti online Q&A és zárt közösség. Bármikor lemondható, nincs hűségidő.',
  alternates: { canonical: '/elofizetes' },
};

const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;

const FAQ: Faq[] = [
  { q: 'Mikor mondhatom le?', a: 'Bármikor, egy kattintással a fiókodban. Nincs hűségidő: a kifizetett hónap végéig minden elérhető marad.' },
  { q: 'Mihez férek hozzá?', a: 'Minden tagsági anyaghoz: a videós kurzusokhoz, a zsebcsomagokhoz és a skill-anyagokhoz, plusz a hetente érkező új anyagokhoz, amíg tag vagy.' },
  { q: 'Kapok számlát?', a: 'Igen, minden havi díjról automatikusan, e-mailben.' },
  { q: 'Mi van, ha elakadok?', a: 'A leckék mellett AI-segéd válaszol, hetente egyszer élő online Q&A-n bármit kérdezhetsz, és ott a zárt közösség is.' },
  { q: 'Kell hozzá technikai tudás?', a: 'Nem. Ha tudsz e-mailt írni, menni fog: minden lépést megmutatok.' },
];

export default async function SubscriptionPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user } = await getCurrentUser();
  const [catalog, access] = await Promise.all([getCatalog(supabase), getUserAccess(supabase, user?.id)]);
  // A tagsággal elérhető, már élő anyagok (kurzusok + zsebcsomagok) – a „mihez férsz hozzá” sorhoz.
  const included = [...catalog.courses, ...catalog.pockets].filter((c) => !c.coming_soon && c.included_in_subscription && (c.price_huf ?? 0) > 0 && !c.bundle_course_ids?.length);
  const liveLessons = catalog.courses.filter((c) => !c.coming_soon).reduce((n, c) => n + catalog.stats(c.id).count, 0);
  const separately = included.reduce((n, c) => n + (c.price_huf ?? 0), 0);

  const buy = access.subscribed ? (
    <div className="stack" style={gap('10px')}>
      <div className="notice ok">Már tag vagy – köszönöm!</div>
      <Link href="/dashboard" className="btn block sub-cta">Irány a tanulás →</Link>
    </div>
  ) : !SUBSCRIPTION.enabled ? (
    <p className="sub-note" style={{ margin: 0 }}>A tagság hamarosan indul. Addig a kurzusokat egyesével tudod megvásárolni.</p>
  ) : (
    <form action="/api/checkout" method="post" className="stack" style={gap('12px')}>
      <input type="hidden" name="plan" value="subscription" />
      {user && <div className="sub-consents"><PurchaseConsents /></div>}
      <button className="btn block sub-cta" type="submit">{user ? `Csatlakozom – ${formatHuf(SUBSCRIPTION.priceHuf)}/hó` : 'Belépek és csatlakozom →'}</button>
      <span className="sub-note">Biztonságos, havi bankkártyás fizetés a Stripe-on. Bármikor lemondható, számlát e-mailben kapsz.</span>
    </form>
  );

  return (
    <>
      <div className="cp cp-top sub">
        <section className="card cp-hero hero-full">
          <span className="cp-hero-glow" aria-hidden="true" />
          <SiteNav dark />
          <div className="cp-hero-grid">
            <div className="stack" style={gap('20px')}>
              <span className="cp-tag" style={{ color: 'var(--acc)' }}>Tagság · {formatHuf(SUBSCRIPTION.priceHuf)} / hó</span>
              <h1 className="h1 cp-title">Kezdjük. Legyél a csapat tagja.</h1>
              <p className="lead cp-sub">
                Minden anyag egy havidíjért: {liveLessons} videólecke, hetente {SUBSCRIPTION.weeklyNew} új, letölthető skillek és útmutatók – és AI-segéd, ha elakadsz.
              </p>
              <div className="row cp-pills">
                <span className="cp-pill">Heti online Q&amp;A</span>
                <span className="cp-pill">Zárt közösség</span>
                <span className="cp-pill">Nincs hűségidő</span>
              </div>
            </div>
            <div className="sub-card" id="csatlakozom">
              <span className="mono">Havi tagság</span>
              <div className="sub-price"><strong>{formatHuf(SUBSCRIPTION.priceHuf)}</strong><span>/ hó</span></div>
              <ul>
                <li>Minden videós kurzus, zsebcsomag és skill-anyag</li>
                <li>Hetente {SUBSCRIPTION.weeklyNew} új anyag</li>
                <li>Heti 1 online Q&amp;A, bármit kérdezhetsz</li>
                <li>Zárt közösség és AI-segéd a leckék mellett</li>
              </ul>
              {buy}
            </div>
          </div>
        </section>
      </div>

      <div className="page cp sub">
        {sp.hiba === 'nyilatkozat' && <div className="notice err">A vásárláshoz el kell fogadnod az ÁSZF-et és a nyilatkozatot.</div>}
        {sp.megszakitva && <div className="notice">A fizetés megszakadt – semmit nem terheltünk.</div>}

        {/* Mit kapsz */}
        <section className="sub-section">
          <div className="stack" style={gap('10px')}>
            <span className="eyebrow">Mit kapsz a tagsággal</span>
            <h2 className="h2">Nem egy kurzus. Egy egész csapat.</h2>
          </div>
          <div className="sub-gets">
            {[
              ['01', 'Minden anyag', `${liveLessons} videólecke és az összes zsebcsomag, skill-anyag – amíg tag vagy.`],
              ['02', 'Hetente új', `Hetente ${SUBSCRIPTION.weeklyNew} új anyag érkezik: amit a héten élesben kipróbáltam, az jön.`],
              ['03', 'Kérdezhetsz', 'Heti 1 online Q&A, a leckék mellett AI-segéd. Nem maradsz egyedül kedd este.'],
              ['04', 'Közösség', 'Zárt közösség, ahol a többiek is megosztják, mi működik nekik.'],
            ].map(([n, t, d]) => (
              <article key={n} className="sub-get">
                <span className="mono">{n}</span>
                <h3 className="h3">{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Mihez férsz hozzá – borítókkal */}
        {included.length > 0 && (
          <section className="sub-section">
            <div className="row between" style={{ alignItems: 'flex-end' }}>
              <div className="stack" style={gap('10px')}>
                <span className="eyebrow">Benne van a tagságban · {included.length} anyag</span>
                <h2 className="h2">Ezekhez férsz hozzá rögtön.</h2>
              </div>
              <Link href="/kurzusok" className="btn light sm">Mind a tudástárban →</Link>
            </div>
            <div className="sub-feed">
              {included.map((c) => (
                <Link key={c.id} href={`/kurzusok/${c.slug}`} className="sub-feed-item">
                  <CourseCover course={c} />
                  <b>{c.title}</b>
                  <span className="muted">{c.pocket_for ? 'Zsebcsomag' : `${catalog.stats(c.id).count} lecke`} · külön {priceLabel(c)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Tagság vagy egyedi kurzus */}
        <section className="sub-section">
          <div className="sub-compare">
            <div className="sub-cmp featured">
              <span className="mono">Tagság</span>
              <strong>{formatHuf(SUBSCRIPTION.priceHuf)} / hó</strong>
              <p>Minden anyag, hetente új, Q&amp;A és közösség. Bármikor lemondható.</p>
              {!access.subscribed && SUBSCRIPTION.enabled && <a href="#csatlakozom" className="btn sub-cta">Csatlakozom →</a>}
            </div>
            <div className="sub-cmp">
              <span className="mono">Egyedi kurzusok</span>
              <strong>{separately > 0 ? `${formatHuf(separately)} egyben` : 'Egyszeri díj'}</strong>
              <p>Ennyi lenne a benne lévő anyagok külön megvéve. Ha csak egy témára van szükséged, egyenként is megveheted, örökös hozzáféréssel.</p>
              <Link href="/kurzusok" className="btn light">Kurzusok böngészése</Link>
            </div>
          </div>
        </section>

        <section className="sub-section">
          <div className="stack" style={gap('10px')}>
            <span className="eyebrow">GYIK</span>
            <h2 className="h2">Gyakori kérdések.</h2>
          </div>
          <FaqList items={FAQ} />
        </section>

        <TrailBall selector=".sub h1, .sub h2" fromMotion={false} color="coral" />
        <JsonLd data={graph(ORGANIZATION, faqPage(FAQ))} />
      </div>
    </>
  );
}
