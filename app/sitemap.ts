import { HIGGSFIELD_AFFILIATE_URL, REEL_GUIDE_PATH } from '@/lib/affiliate';
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';
import { publicCatalog } from '@/lib/public-catalog';
import { COURSE_CANONICAL } from '@/lib/seo';
import { publicResources } from '@/lib/resources';
import { loadWorkshops } from '@/lib/workshops';

// Google Search Console: https://www.andormarcsi.hu/sitemap.xml
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [catalog, resources, workshops] = await Promise.all([publicCatalog(), publicResources().catch(() => []), loadWorkshops().catch(() => [])]);
  const courses = catalog?.courses ?? [];
  const pockets = catalog?.pockets ?? [];
  // valódi dátum: a legutóbb megjelent lecke, ennek híján a kurzus létrehozása
  const courseDate = (c: { id: string; created_at: string }) => catalog?.stats(c.id).last ?? c.created_at;
  const newest = (dates: (string | null | undefined)[]) => dates.filter(Boolean).sort().at(-1) ?? null;
  const coursesDate = newest(courses.map(courseDate));
  const freeDate = newest([...resources.map((r) => r.created_at), ...pockets.filter((c) => c.price_huf === 0).map(courseDate)]);
  const now = new Date();
  // lastModified csak akkor, ha valódi dátumunk van: a minden lekéréskor „most” értéket a Google figyelmen kívül hagyja.
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'], lastModified?: string | null) => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
    changeFrequency,
    priority,
  });
  return [
    page('/', 1, 'weekly', coursesDate),
    page('/polysuli', 0.9, 'weekly', coursesDate),
    page('/polysuli/zsebcsomagok', 0.8, 'weekly', newest(pockets.map(courseDate))),
    page('/claude-alapozo', 0.8, 'weekly', newest(courses.filter((c) => COURSE_CANONICAL[c.slug]).map(courseDate))),
    page('/kurzusok', 0.9, 'weekly', coursesDate),
    page('/vallalati-oktatas', 0.9, 'monthly', '2026-12-28'), // az oldal tartalmának utolsó érdemi módosítása
    page('/claude-kostolo', 0.8, 'weekly'),
    page('/mentorprogram', 0.7, 'monthly'),
    page('/ingyenes', 0.7, 'weekly', freeDate),
    page('/ingyenes/claude-dashboard-motion', 0.7, 'monthly'),
    ...(HIGGSFIELD_AFFILIATE_URL ? [page(REEL_GUIDE_PATH, 0.7, 'monthly')] : []),
    ...courses.filter((c) => !COURSE_CANONICAL[c.slug]).map((c) => page(`/kurzusok/${c.slug}`, 0.8, 'weekly', courseDate(c))),
    // zsebcsomagok és ingyenes útmutatók (/kurzusok/zseb-…, /kurzusok/ingyenes-…): önálló, megvásárolható oldalak
    ...pockets.map((c) => page(`/kurzusok/${c.slug}`, 0.6, 'monthly', courseDate(c))),
    ...resources.map((r) => page(`/ingyenes/${r.slug}`, 0.6, 'monthly', r.created_at)),
    // az adminban meghirdetett, még nem lezajlott workshopok (a Claude-kóstoló fent szerepel)
    ...workshops.filter((w) => w.source === 'db' && Date.parse(w.endsAt) > now.getTime()).map((w) => page(w.path, 0.7, 'weekly')),
    page('/aszf', 0.2, 'yearly'),
    page('/adatvedelem', 0.2, 'yearly'),
    page('/impresszum', 0.2, 'yearly'),
  ];
}
