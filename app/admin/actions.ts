'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { budapestLocalToIso, slugify } from '@/lib/format';
import { parseYouTubeId } from '@/lib/youtube';
import { enrollBundleContents } from '@/lib/fulfillment';
import { ORDERS_TAG } from '@/lib/orders';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const int = (f: FormData, k: string) => {
  const n = parseInt(str(f, k), 10);
  return Number.isFinite(n) ? n : null;
};

export async function saveCourse(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, 'id');
  const title = str(formData, 'title');
  if (!title) redirect(`/admin/kurzusok/${id || 'uj'}?hiba=${encodeURIComponent('A cím kötelező.')}`);
  const back = (msg: string) => redirect(`/admin/kurzusok/${id || 'uj'}?hiba=${encodeURIComponent(msg)}`);
  // Időszakos akció: akciós ár Ft-ban VAGY kedvezmény %-ban (a % a rendes árból számol). Üresen = nincs akció.
  const listPrice = int(formData, 'price_huf');
  const pct = int(formData, 'sale_pct');
  const salePrice = pct !== null && pct > 0 && listPrice ? Math.round((listPrice * (100 - Math.min(pct, 99))) / 100) : int(formData, 'sale_price_huf');
  const saleStarts = budapestLocalToIso(str(formData, 'sale_starts_at'));
  const saleEnds = budapestLocalToIso(str(formData, 'sale_ends_at'));
  if (salePrice !== null && (!listPrice || salePrice <= 0 || salePrice >= listPrice)) back('Az akciós ár legyen több mint 0, és kevesebb, mint a rendes ár.');
  if (saleStarts && saleEnds && saleEnds <= saleStarts) back('Az akció vége legyen a kezdete után.');
  const row = {
    title,
    slug: slugify(str(formData, 'slug') || title),
    subtitle: str(formData, 'subtitle'),
    description: str(formData, 'description'),
    teaser: str(formData, 'teaser'),
    price_note: str(formData, 'price_note'),
    outcome: str(formData, 'outcome'),
    workload_min: int(formData, 'workload_min'),
    academy_level: [1, 2, 3].includes(int(formData, 'academy_level') ?? 0) ? int(formData, 'academy_level') : null,
    academy_tag: str(formData, 'academy_tag'),
    academy_keyword: str(formData, 'academy_keyword').toUpperCase(),
    pocket_for: (str(formData, 'pocket_for') && str(formData, 'pocket_for') !== id) ? str(formData, 'pocket_for') : null,
    tool: str(formData, 'tool') || 'Canva',
    level: str(formData, 'level') || 'Kezdő',
    price_huf: int(formData, 'price_huf') === null ? null : Math.max(0, int(formData, 'price_huf')!),
    sort_order: int(formData, 'sort_order') ?? 0,
    // Állapot: vázlat (rejtett) · hamarosan (látszik, de nem vásárolható) · elérhető
    published: str(formData, 'status') !== 'draft',
    coming_soon: str(formData, 'status') === 'soon',
    starts_at: budapestLocalToIso(str(formData, 'starts_at')),
    // Az akció mezői csak akkor mennek, ha van (vagy volt) akció – így a migráció előtt is menthető a kurzus.
    ...(salePrice !== null || str(formData, 'sale_had') === '1'
      ? {
          sale_price_huf: salePrice,
          sale_starts_at: salePrice === null ? null : saleStarts,
          sale_ends_at: salePrice === null ? null : saleEnds,
          sale_label: salePrice === null ? '' : str(formData, 'sale_label'),
        }
      : {}),
    bundle_course_ids: formData.getAll('bundle_course_ids').map(String).filter((v) => v && v !== id),
    // a csak tagsággal elérhető kurzus mindig az előfizetés része
    included_in_subscription: formData.get('included_in_subscription') === 'on' || int(formData, 'price_huf') === null,
  };
  const res = id
    ? await supabase.from('courses').update(row).eq('id', id).select('id').single()
    : await supabase.from('courses').insert(row).select('id').single();
  if (res.error) {
    const msg = res.error.code === '23505' ? 'Ez az URL-név (slug) már foglalt.' : res.error.message;
    redirect(`/admin/kurzusok/${id || 'uj'}?hiba=${encodeURIComponent(msg)}`);
  }
  // Zsebkurzus letöltési linkje (külön tábla: csak jogosult olvashatja)
  const downloadUrl = str(formData, 'download_url');
  if (downloadUrl && !/^https:\/\//.test(downloadUrl)) {
    redirect(`/admin/kurzusok/${res.data.id}?hiba=${encodeURIComponent('A letöltési linknek https://-sel kell kezdődnie.')}`);
  }
  const dl = downloadUrl
    ? await supabase.from('course_downloads').upsert({ course_id: res.data.id, url: downloadUrl, label: str(formData, 'download_label') || 'Letöltöm a csomagot', updated_at: new Date().toISOString() })
    : await supabase.from('course_downloads').delete().eq('course_id', res.data.id);
  if (dl.error) redirect(`/admin/kurzusok/${res.data.id}?hiba=${encodeURIComponent(dl.error.message)}`);
  // Online tananyag (külön tábla: csak belépett, jogosult felhasználó olvashatja)
  const guideMd = String(formData.get('guide_md') ?? '').trim();
  const gd = guideMd
    ? await supabase.from('course_guides').upsert({ course_id: res.data.id, body_md: guideMd, updated_at: new Date().toISOString() })
    : await supabase.from('course_guides').delete().eq('course_id', res.data.id);
  if (gd.error) redirect(`/admin/kurzusok/${res.data.id}?hiba=${encodeURIComponent(gd.error.message)}`);
  revalidatePath('/', 'layout');
  redirect(`/admin/kurzusok/${res.data.id}?ok=1`);
}

export async function deleteCourse(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from('courses').delete().eq('id', str(formData, 'id'));
  revalidatePath('/', 'layout');
  redirect('/admin');
}

export async function saveLesson(formData: FormData) {
  const { supabase } = await requireAdmin();
  const courseId = str(formData, 'course_id');
  const lessonId = str(formData, 'lesson_id');
  const back = `/admin/kurzusok/${courseId}`;
  const title = str(formData, 'title');
  const ytRaw = str(formData, 'youtube');
  const youtubeId = ytRaw ? parseYouTubeId(ytRaw) : null;
  if (!title) redirect(`${back}?hiba=${encodeURIComponent('A lecke címe kötelező.')}`);
  if (ytRaw && !youtubeId) redirect(`${back}?hiba=${encodeURIComponent('Ezt a YouTube linket nem sikerült felismerni.')}`);

  const publishedAt = budapestLocalToIso(str(formData, 'published_at')) ?? new Date().toISOString();
  const row = {
    course_id: courseId,
    title,
    description: str(formData, 'description'),
    duration_min: int(formData, 'duration_min'),
    sort_order: int(formData, 'sort_order') ?? 0,
    is_preview: formData.get('is_preview') === 'on',
    published_at: publishedAt,
  };
  const res = lessonId
    ? await supabase.from('lessons').update(row).eq('id', lessonId).select('id').single()
    : await supabase.from('lessons').insert(row).select('id').single();
  if (res.error) redirect(`${back}?hiba=${encodeURIComponent(res.error.message)}`);

  if (youtubeId) await supabase.from('lesson_videos').upsert({ lesson_id: res.data.id, youtube_id: youtubeId });
  else if (lessonId && formData.get('clear_video') === 'on') await supabase.from('lesson_videos').delete().eq('lesson_id', lessonId);

  revalidatePath('/', 'layout');
  redirect(`${back}?ok=1#leckek`);
}

export async function deleteLesson(formData: FormData) {
  const { supabase } = await requireAdmin();
  const courseId = str(formData, 'course_id');
  await supabase.from('lessons').delete().eq('id', str(formData, 'lesson_id'));
  revalidatePath('/', 'layout');
  redirect(`/admin/kurzusok/${courseId}#leckek`);
}

export async function grantAccess(formData: FormData) {
  const { supabase } = await requireAdmin();
  const email = str(formData, 'email').toLowerCase();
  const courseId = str(formData, 'course_id');
  const back = `/admin/kurzusok/${courseId}`;
  const { data: user } = await supabase.from('profiles').select('id').ilike('email', email).maybeSingle();
  if (!user) redirect(`${back}?hozzaferes_hiba=${encodeURIComponent(email)}#hozzaferes`);
  await supabase.from('enrollments').upsert({ user_id: user.id, course_id: courseId, source: 'manual', amount_huf: 0 }, { onConflict: 'user_id,course_id', ignoreDuplicates: true });
  await enrollBundleContents(user.id, courseId, 'manual');
  redirect(`${back}?hozzaferes=${encodeURIComponent(email)}#hozzaferes`);
}

// Kapcsolódó anyagok: a kurzusoldal „Amire még szükséged lehet” részében ezeket ajánljuk.
export async function saveRelated(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, 'id');
  const ids = formData.getAll('related_course_ids').map(String).filter((v) => v && v !== id);
  const { error } = await supabase.from('courses').update({ related_course_ids: ids }).eq('id', id);
  if (error) redirect(`/admin/kurzusok/${id}?hiba=${encodeURIComponent(error.message.includes('related_course_ids') ? 'Előbb futtasd a 20261116040000_kapcsolodo_anyagok.sql migrációt.' : error.message)}#kapcsolodo`);
  revalidatePath('/', 'layout');
  redirect(`/admin/kurzusok/${id}?kapcsolodo=ok#kapcsolodo`);
}

// Rendelések: a Stripe-ból gyorsítótárazott lista azonnali frissítése.
export async function refreshOrders() {
  await requireAdmin();
  updateTag(ORDERS_TAG);
}
