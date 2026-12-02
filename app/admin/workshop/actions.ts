'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { KOSTOLO } from '@/lib/kostolo';

// Hely kiosztása kézzel (pl. átutalással fizetett, vagy a várólistáról bekerül) – vagy visszavonása.
// A foglalt hely = handled_at kitöltve (lib/kostolo-seats.ts), így a nyilvános oldal szabadhely-száma is követi.
export async function toggleSeat(formData: FormData) {
  const { supabase } = await requireAdmin();
  const taken = formData.get('taken') === '1';
  await supabase
    .from('company_inquiries')
    .update({ handled_at: taken ? null : new Date().toISOString() })
    .eq('id', String(formData.get('id')))
    .eq('program', KOSTOLO.program);
  revalidatePath('/admin', 'layout');
  revalidatePath('/claude-kostolo');
}

// Teszt- vagy hibás jelentkezés végleges törlése.
export async function deleteEntry(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from('company_inquiries').delete().eq('id', String(formData.get('id'))).eq('program', KOSTOLO.program);
  revalidatePath('/admin', 'layout');
  revalidatePath('/claude-kostolo');
}
