import type { Metadata } from 'next';
import { WorkshopForm } from '@/components/WorkshopForm';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Új workshop' };

export default async function NewWorkshopPage({ searchParams }: { searchParams: Promise<{ hiba?: string }> }) {
  const [{ hiba }] = await Promise.all([searchParams, requireAdmin()]);
  return <WorkshopForm error={hiba} />;
}
