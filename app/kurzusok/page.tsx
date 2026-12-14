import type { Metadata } from 'next';
import Link from 'next/link';
import { CourseCard } from '@/components/CourseCard';
import { TudastarFilter } from '@/components/TudastarFilter';
import { SiteNav } from '@/components/SiteNav';
import { getCurrentUser } from '@/lib/auth';
import { courseAccessible, getCatalog, getUserAccess } from '@/lib/data';
import { ACADEMY, byPackageOrder } from '@/lib/polyakademia';
import type { Course } from '@/lib/types';
import { JsonLd } from '@/components/JsonLd';
import { COURSE_CANONICAL, ORGANIZATION, collectionPage, graph } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Tudástár – Canva, Claude, AI videókurzusok',
  description: 'Az összes kurzus egy helyen: Canva Kalauz, Claude- és AI-kurzusok, ingyenes anyagok és zsebcsomagok. Előre felvett videók, saját tempóban, magyarul.',
  alternates: { canonical: '/kurzusok' },
  openGraph: { title: 'Tudástár – Canva, Claude és AI videókurzusok', url: '/kurzusok', images: ['/opengraph-image.png'] },
};


export default async function CoursesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user, profile } = await getCurrentUser();
  const [catalog, access] = await Promise.all([getCatalog(supabase), getUserAccess(supabase, user?.id)]);
  const canUse = (c: Course) => !!user && courseAccessible(c, access, profile?.is_admin);
  // Csak ami kész és éles: a kurzusok, az ingyenes anyagok és a zsebcsomagok. A „Hamarosan” anyagok nem jelennek meg.
  // (A zsebcsomagok a szülő tanfolyamuk után, csomagsorrendben.)
  const parentOrder = new Map(catalog.courses.map((c, i) => [c.id, i]));
  const livePockets = catalog.pockets
    .filter((p) => !p.coming_soon && p.pocket_for && parentOrder.has(p.pocket_for))
    .sort((a, b) => parentOrder.get(a.pocket_for!)! - parentOrder.get(b.pocket_for!)! || byPackageOrder(a, b));
  const liveCourses = catalog.courses.filter((c) => !c.coming_soon);
  const liveLessons = liveCourses.reduce((n, c) => n + catalog.stats(c.id).count, 0);
  const available = [...catalog.courses.filter((c) => !c.coming_soon), ...livePockets];

  return (
    <div className="page">
      <JsonLd data={graph(ORGANIZATION, collectionPage('Tudástár – Canva, Claude, AI videókurzusok', '/kurzusok', [...liveCourses, ...livePockets].map((c) => ({ name: c.title, path: COURSE_CANONICAL[c.slug] ?? `/kurzusok/${c.slug}` }))))} />
      <SiteNav />
      {sp.hiba === 'nyilatkozat' && <div className="notice err">A vásárláshoz el kell fogadnod az ÁSZF-et és a nyilatkozatot.</div>}
      {available.length > 0 && (
        <section id="elerheto" className="stack" style={{ '--gap': '20px', scrollMarginTop: 24, marginTop: 12 } as React.CSSProperties}>
          <div className="row between" style={{ padding: '0 8px', alignItems: 'flex-end' } as React.CSSProperties}>
            <div className="stack" style={{ '--gap': '6px' } as React.CSSProperties}>
              <div className="eyebrow">Tudástár · {available.length} anyag · {liveLessons} videólecke</div>
              <h1 className="h2" style={{ fontSize: 'clamp(30px, 3.6vw, 44px)' }}>Minden anyag egy helyen.</h1>
            </div>
            {livePockets.length > 0 && <Link href={`${ACADEMY.path}/zsebcsomagok`} className="btn light sm">Minden zsebcsomag →</Link>}
          </div>
          <TudastarFilter />
          <div className="grid tt-list" style={{ '--min': '300px' } as React.CSSProperties}>
            {available.map((c) => {
              const s = catalog.stats(c.id);
              const kind = c.pocket_for ? (c.price_huf === 0 ? 'ingyenes' : 'zseb') : 'kurzus';
              return (
                <div key={c.id} data-tt-item="" data-kind={kind} data-q={`${c.title} ${c.subtitle ?? ''} ${c.tool}`.toLowerCase()}>
                  <CourseCard course={c} lessonCount={s.count} newCount={s.fresh} hasAccess={canUse(c)} />
                </div>
              );
            })}
          </div>
          <p className="muted tt-empty" hidden>Nincs találat erre a keresésre.</p>
        </section>
      )}

    </div>
  );
}
