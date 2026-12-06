'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { TARGET_FIELDS } from '@/lib/sales';

// Egy hónap célszámainak mentése (sales_targets). A hónap 'YYYY-MM' alakban jön, az első napja a kulcs.
export async function saveTarget(formData: FormData) {
  const { supabase } = await requireAdmin();
  const ym = String(formData.get('month') ?? '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ym)) redirect('/admin/celok?hiba=honap');
  const counts = Object.fromEntries(
    TARGET_FIELDS.map((f) => {
      const n = parseInt(String(formData.get(f.key) ?? '0'), 10);
      return [f.key, Number.isFinite(n) && n > 0 ? Math.min(n, 100000) : 0];
    }),
  ) as Record<(typeof TARGET_FIELDS)[number]['key'], number>;
  const ev = String(formData.get('ev') ?? '');
  const year = /^\d{4}$/.test(ev) ? ev : ym.slice(0, 4);
  const row = { month: `${ym}-01`, updated_at: new Date().toISOString(), ...counts };
  const { error } = await supabase.from('sales_targets').upsert(row, { onConflict: 'month' });
  revalidatePath('/admin/celok');
  redirect(`/admin/celok?ev=${year}&${error ? 'hiba=mentes' : `ok=${ym}`}#h-${ym}`);
}
