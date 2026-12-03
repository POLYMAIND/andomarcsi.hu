'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { COMPANY_PROGRAMS } from '@/lib/ceges';
import { LEAD_SOURCES, LOST_REASONS, isOpen, isStage, isWon } from '@/lib/sales';

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? '').trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Egy vállalati érdeklődő adatainak és szakaszának mentése. A handled_at a menü számlálója miatt követi a szakaszt
// (új = kezeletlen), a won_at a megrendelés napja – ebből számol a Célok oldal.
export async function updateDeal(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, 'id', 64);
  const stage = str(formData, 'stage', 32);
  if (!id || !isStage(stage)) redirect('/admin/ceges?hiba=1');
  const { data: prev } = await supabase.from('company_inquiries').select('stage, won_at, handled_at').eq('id', id).maybeSingle();
  const value = parseInt(str(formData, 'deal_value_huf', 12).replace(/\D/g, ''), 10);
  const nextAt = str(formData, 'next_step_at', 10);
  const now = new Date().toISOString();
  const lostReason = str(formData, 'lost_reason', 60);
  const source = str(formData, 'source', 60);
  const { error } = await supabase
    .from('company_inquiries')
    .update({
      stage,
      source: LEAD_SOURCES.includes(source) ? source : '',
      next_step: isOpen(stage) ? str(formData, 'next_step', 200) : '',
      next_step_at: isOpen(stage) && /^\d{4}-\d{2}-\d{2}$/.test(nextAt) ? nextAt : null,
      deal_value_huf: Number.isFinite(value) && value > 0 ? value : null,
      lost_reason: stage === 'lost' && LOST_REASONS.includes(lostReason) ? lostReason : '',
      notes: str(formData, 'notes', 3000),
      won_at: isWon(stage) ? (prev?.won_at ?? now) : null,
      handled_at: stage === 'new' ? null : (prev?.handled_at ?? now),
    })
    .eq('id', id);
  revalidatePath('/admin', 'layout');
  redirect(`/admin/ceges?${error ? 'hiba=1' : 'ok=1'}#d-${id}`);
}

// Kézzel felvett érdeklődő (telefon, ajánlás, LinkedIn) – ugyanabba a táblába, mint a weboldalas jelentkezések.
export async function addDeal(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = str(formData, 'name', 120);
  const email = str(formData, 'email', 200).toLowerCase();
  const program = str(formData, 'program', 32);
  const source = str(formData, 'source', 60);
  if (!name || (email && !EMAIL.test(email)) || !COMPANY_PROGRAMS.some((p) => p.id === program)) redirect('/admin/ceges?hiba=uj#uj');
  const { error } = await supabase.from('company_inquiries').insert({
    name,
    email,
    program,
    company: str(formData, 'company', 160),
    message: str(formData, 'message', 3000),
    source: LEAD_SOURCES.includes(source) ? source : 'Egyéb',
    stage: 'new',
    consent_at: new Date().toISOString(),
  });
  revalidatePath('/admin', 'layout');
  redirect(`/admin/ceges?${error ? 'hiba=uj#uj' : 'ok=uj'}`);
}

// Teszt- vagy hibás jelentkezés végleges törlése (a menü számlálója is frissül).
export async function deleteEntry(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from('company_inquiries').delete().eq('id', String(formData.get('id')));
  revalidatePath('/admin', 'layout');
}
