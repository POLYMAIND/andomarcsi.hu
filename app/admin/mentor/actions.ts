'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';

// Teszt- vagy hibás jelentkezés végleges törlése (a menü számlálója is frissül).
export async function deleteEntry(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from('mentor_applications').delete().eq('id', String(formData.get('id')));
  revalidatePath('/admin', 'layout');
}
