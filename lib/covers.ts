import { existsSync } from 'fs';
import path from 'path';
import { cache } from 'react';
import { createAdminClient } from '@/lib/supabase/server';
import { videoThumbUrl } from '@/lib/video-preview';

// Anyagok borítóképe: az anyag első (megjelent) videós leckéjének videóborítója – a saját
// /api/video-thumb végponton át, a YouTube-azonosító kiadása nélkül.
// Ha az anyagnak nincs videója: segédlet-borító (public/segedlet/<név>/borito.jpg), csomagnál az első
// modul borítója, zsebcsomagnál/ingyenes anyagnál a szülő tanfolyamé. Kérésenként egyszer számoljuk.
export const getCoverMap = cache(async (): Promise<Map<string, string>> => {
  const map = new Map<string, string>();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return map;
  try {
    const admin = createAdminClient();
    const [{ data: videos }, { data: courses }] = await Promise.all([
      admin.from('lesson_videos').select('lesson_id'),
      admin.from('courses').select('id, slug, pocket_for, bundle_course_ids, published'),
    ]);
    const ids = (videos ?? []).map((v) => v.lesson_id as string);
    const { data: lessons } = ids.length
      ? await admin.from('lessons').select('id, course_id, sort_order, published_at').in('id', ids)
      : { data: [] as { id: string; course_id: string; sort_order: number; published_at: string }[] };
    const now = Date.now();
    const first = new Map<string, { id: string; sort: number }>();
    for (const l of lessons ?? []) {
      if (new Date(l.published_at).getTime() > now) continue;
      const cur = first.get(l.course_id);
      if (!cur || l.sort_order < cur.sort) first.set(l.course_id, { id: l.id, sort: l.sort_order });
    }
    for (const [cid, l] of first) map.set(cid, videoThumbUrl(l.id));
    const all = courses ?? [];
    for (const c of all) {
      if (map.has(c.id)) continue;
      const dir = (c.slug as string).replace(/^ingyenes-/, '');
      const img = path.join(process.cwd(), 'public', 'segedlet', dir, 'borito.jpg');
      if (existsSync(img)) map.set(c.id, `/segedlet/${dir}/borito.jpg`);
    }
    for (const c of all) {
      if (map.has(c.id)) continue;
      const mod = ((c.bundle_course_ids as string[] | null) ?? []).find((id) => map.has(id));
      if (mod) map.set(c.id, map.get(mod)!);
      else if (c.pocket_for && map.has(c.pocket_for as string)) map.set(c.id, map.get(c.pocket_for as string)!);
    }
  } catch {
    // borító nélkül a generált márkás borító jelenik meg
  }
  return map;
});
