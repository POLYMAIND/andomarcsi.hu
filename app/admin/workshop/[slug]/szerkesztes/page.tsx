import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { WorkshopForm } from '@/components/WorkshopForm';
import { requireAdmin } from '@/lib/auth';
import { loadWorkshop } from '@/lib/workshops';

export const metadata: Metadata = { title: 'Workshop szerkesztése' };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ hiba?: string }> };

export default async function EditWorkshopPage({ params, searchParams }: Props) {
  const [{ slug }, { hiba }] = await Promise.all([params, searchParams]);
  await requireAdmin();
  const w = await loadWorkshop({ slug }, { drafts: true });
  if (!w) notFound();
  // A kódban leírt workshop (Claude-kóstoló) adatai a lib/kostolo.ts-ben vannak, itt nem szerkeszthető.
  if (w.source === 'code') redirect(`/admin/workshop/${slug}`);
  return <WorkshopForm w={w} error={hiba} />;
}
