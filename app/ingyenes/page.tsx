import type { Metadata } from 'next';
import Link from 'next/link';
import { CourseCover } from '@/components/CourseCover';
import { SiteNav } from '@/components/SiteNav';
import { getCurrentUser } from '@/lib/auth';
import { getCatalog } from '@/lib/data';
import { publicResources } from '@/lib/resources';
import { HIGGSFIELD_AFFILIATE_URL, REEL_GUIDE_PATH } from '@/lib/affiliate';
import { soonLabel } from '@/lib/types';
import { JsonLd } from '@/components/JsonLd';
import { ORGANIZATION, collectionPage, graph } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Ingyenes anyagok',
  description: 'Ingyenes Claude-útmutatók, sablonok és letölthető PDF-ek vállalkozóknak – csak az e-mail-címed kell hozzá.',
  alternates: { canonical: '/ingyenes' },
};

const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;
const shortTitle = (t: string) => t.replace(/^Ingyenes: /, '');

// Minden ingyenes anyag egy helyen: a 0 Ft-os anyagok (kurzusoldalon olvashatók) és a letölthető PDF-ek (Admin › Ingyenes anyagok).
export default async function FreeResourcesPage() {
  const { supabase } = await getCurrentUser();
  const [catalog, pdfs] = await Promise.all([getCatalog(supabase), publicResources()]);
  const free = [...catalog.pockets, ...catalog.courses]
    .filter((c) => c.price_huf === 0)
    .sort((a, b) => Number(!!a.coming_soon) - Number(!!b.coming_soon) || a.sort_order - b.sort_order);

  return (
    <div className="page">
      <JsonLd data={graph(ORGANIZATION, collectionPage('Ingyenes anyagok', '/ingyenes', [...free.filter((c) => !c.coming_soon).map((c) => ({ name: shortTitle(c.title), path: `/kurzusok/${c.slug}` })), ...pdfs.map((r) => ({ name: r.title, path: `/ingyenes/${r.slug}` }))]))} />
      <SiteNav />
      <section className="card stack" style={gap('20px')}>
        <div className="eyebrow">Ingyenes anyagok · 0 Ft</div>
        <h1 className="h1">Kóstolj bele ingyen.</h1>
        <p className="lead">Útmutatók, sablonok és kérdéssorok, amiket mi is használunk ügyfélmunkán. Add meg az e-mail-címed, és már olvashatod vagy töltheted is.</p>
        <p className="muted" style={{ margin: 0 }}>
          {free.length} ingyenes anyag{pdfs.length ? ` és ${pdfs.length} letölthető PDF` : ''} · Ha bejön, a <Link href="/polysuli" style={{ textDecoration: 'underline' }}>PolySuliban</Link> találod a folytatást.
        </p>
      </section>

      {free.length > 0 && (
        <section className="stack" style={gap('16px')}>
          <h2 className="h2" style={{ margin: '8px 0 0' }}>Ingyenes anyagok</h2>
          <div className="grid" style={{ '--min': '280px', '--gap': '16px' } as React.CSSProperties}>
            {free.map((c) => (
              <Link key={c.id} href={`/kurzusok/${c.slug}`} className="card stack ing-card" style={{ ...gap('12px'), padding: 20 }}>
                <CourseCover course={c} />
                <strong className="h3">{shortTitle(c.title)}</strong>
                {c.subtitle && <span className="muted" style={{ fontSize: 15 }}>{c.subtitle}</span>}
                {c.coming_soon ? (
                  <span className="pill" style={{ alignSelf: 'flex-start' }}>{soonLabel(c)}</span>
                ) : (
                  <span style={{ fontWeight: 700, marginTop: 'auto' }}>Kérem ingyen →</span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {pdfs.length > 0 && (
        <section className="stack" style={gap('16px')}>
          <h2 className="h2" style={{ margin: '8px 0 0' }}>Letölthető PDF-ek</h2>
          <div className="grid" style={{ '--min': '280px', '--gap': '16px' } as React.CSSProperties}>
            {HIGGSFIELD_AFFILIATE_URL && (
              <Link href={REEL_GUIDE_PATH} className="card stack ing-card" style={{ ...gap('12px'), padding: 32 }}>
                <span className="pill ok" style={{ alignSelf: 'flex-start' }}>PDF · ingyenes</span>
                <strong className="h3">Így készülnek a Reeljeim</strong>
                <span className="muted" style={{ fontSize: 15 }}>Forgatás nélküli, animált Reel öt lépésben, a promptjaimmal és a valódi költséggel. Affiliate linket tartalmaz.</span>
                <span style={{ fontWeight: 700, marginTop: 'auto' }}>Megnézem →</span>
              </Link>
            )}
            {pdfs.map((r) => (
              <Link key={r.id} href={`/ingyenes/${r.slug}`} className="card stack ing-card" style={{ ...gap('12px'), padding: 32 }}>
                <span className="pill ok" style={{ alignSelf: 'flex-start' }}>PDF · ingyenes</span>
                <strong className="h3">{r.title}</strong>
                {r.description && <span className="muted" style={{ fontSize: 15 }}>{r.description.split('\n')[0]}</span>}
                <span style={{ fontWeight: 700, marginTop: 'auto' }}>Letöltöm →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {free.length === 0 && pdfs.length === 0 && <div className="card muted">Hamarosan érkeznek az első ingyenes anyagok.</div>}
    </div>
  );
}
