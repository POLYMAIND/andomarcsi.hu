import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';
import { publicCourses, publicPockets } from '@/lib/public-catalog';
import { COURSE_CANONICAL } from '@/lib/seo';
import { publicResources } from '@/lib/resources';
import { loadWorkshops } from '@/lib/workshops';

// Google Search Console: https://www.andormarcsi.hu/sitemap.xml
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, pockets, resources, workshops] = await Promise.all([publicCourses(), publicPockets(), publicResources().catch(() => []), loadWorkshops().catch(() => [])]);
  const now = new Date();
  // lastModified csak akkor, ha valódi dátumunk van: a minden lekéréskor „most” értéket a Google figyelmen kívül hagyja.
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'], lastModified?: string | null) => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
    changeFrequency,
    priority,
  });
  return [
    page('/', 1, 'weekly'),
    page('/polysuli', 0.9, 'weekly'),
    page('/polysuli/zsebcsomagok', 0.8, 'weekly'),
    page('/claude-alapozo', 0.8, 'weekly'),
    page('/kurzusok', 0.9, 'weekly'),
    page('/vallalati-oktatas', 0.8, 'monthly'),
    page('/claude-kostolo', 0.8, 'weekly'),
    page('/mentorprogram', 0.7, 'monthly'),
    page('/ingyenes', 0.7, 'weekly'),
    page('/ingyenes/claude-dashboard-motion', 0.7, 'monthly'),
    ...courses.filter((c) => !COURSE_CANONICAL[c.slug]).map((c) => page(`/kurzusok/${c.slug}`, 0.8, 'weekly')),
    // zsebcsomagok és ingyenes útmutatók (/kurzusok/zseb-…, /kurzusok/ingyenes-…): önálló, megvásárolható oldalak
    ...pockets.map((c) => page(`/kurzusok/${c.slug}`, 0.6, 'monthly')),
    ...resources.map((r) => page(`/ingyenes/${r.slug}`, 0.6, 'monthly')),
    // az adminban meghirdetett, még nem lezajlott workshopok (a Claude-kóstoló fent szerepel)
    ...workshops.filter((w) => w.source === 'db' && Date.parse(w.endsAt) > now.getTime()).map((w) => page(w.path, 0.7, 'weekly')),
    page('/aszf', 0.2, 'yearly'),
    page('/adatvedelem', 0.2, 'yearly'),
    page('/impresszum', 0.2, 'yearly'),
  ];
}
