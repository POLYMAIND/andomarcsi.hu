'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { isPipelineKind, isStage, PIPELINE_TABLES } from '@/lib/pipeline';

const PATH = { mentor: '/admin/mentor', ceges: '/admin/ceges' } as const;

// Szakaszváltás. A handled_at a menü számlálójához kell: csak az „Új” szakasz számít elintézetlennek.
export async function moveLead(formData: FormData) {
  const { supabase } = await requireAdmin();
  const kind = formData.get('kind');
  const stage = formData.get('stage');
  if (!isPipelineKind(kind) || !isStage(stage)) return;
  const now = new Date().toISOString();
  await supabase
    .from(PIPELINE_TABLES[kind])
    .update({ stage, stage_at: now, handled_at: stage === 'uj' ? null : now })
    .eq('id', String(formData.get('id')));
  revalidatePath('/admin', 'layout');
}

// Jegyzet, várható érték (Ft) és a következő lépés dátuma.
export async function saveLead(formData: FormData) {
  const { supabase } = await requireAdmin();
  const kind = formData.get('kind');
  if (!isPipelineKind(kind)) return;
  const value = Number(String(formData.get('value_huf') ?? '').replace(/\D/g, ''));
  const next = String(formData.get('next_step_at') ?? '');
  await supabase
    .from(PIPELINE_TABLES[kind])
    .update({
      note: String(formData.get('note') ?? '').slice(0, 4000),
      value_huf: value > 0 ? Math.min(value, 100_000_000) : null,
      next_step_at: /^\d{4}-\d{2}-\d{2}$/.test(next) ? next : null,
    })
    .eq('id', String(formData.get('id')));
  revalidatePath(PATH[kind]);
}
