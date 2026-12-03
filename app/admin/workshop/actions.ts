'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { workshopByProgram } from '@/lib/workshops';

// A program mező mondja meg, melyik workshophoz tartozik a jelentkezés (és azt is ellenőrzi, hogy workshop-jelentkezés-e).
const target = (formData: FormData) => {
  const w = workshopByProgram(String(formData.get('program') ?? ''));
  if (!w) throw new Error('Ismeretlen workshop');
  return { w, id: String(formData.get('id')) };
};

// Hely kiosztása kézzel (pl. átutalással fizetett, vagy a várólistáról bekerül) – vagy visszavonása.
// A foglalt hely = handled_at kitöltve (lib/kostolo-seats.ts), így a nyilvános oldal szabadhely-száma is követi.
export async function toggleSeat(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { w, id } = target(formData);
  const taken = formData.get('taken') === '1';
  await supabase.from('company_inquiries').update({ handled_at: taken ? null : new Date().toISOString() }).eq('id', id).eq('program', w.program);
  revalidatePath('/admin', 'layout');
  revalidatePath(w.path);
}

// Teszt- vagy hibás jelentkezés végleges törlése.
export async function deleteEntry(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { w, id } = target(formData);
  await supabase.from('company_inquiries').delete().eq('id', id).eq('program', w.program);
  revalidatePath('/admin', 'layout');
  revalidatePath(w.path);
}
