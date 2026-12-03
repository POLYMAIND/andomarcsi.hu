import { KOSTOLO } from '@/lib/kostolo';
import { createAdminClient } from '@/lib/supabase/server';

// Szabad helyek: csak a visszaigazolt (fizetéskor automatikusan, vagy az /admin/workshop/<slug> oldalon kézzel „Helyet adok”) jelentkezők
// foglalnak helyet. Így egy be nem fizetett vagy kamu jelentkezés nem viszi el a helyet.
export async function kostoloSeatsLeft(): Promise<number> {
  try {
    const { count, error } = await createAdminClient()
      .from('company_inquiries')
      .select('id', { count: 'exact', head: true })
      .eq('program', KOSTOLO.program)
      .not('handled_at', 'is', null);
    if (error) return KOSTOLO.seats;
    return Math.max(0, KOSTOLO.seats - (count ?? 0));
  } catch {
    return KOSTOLO.seats;
  }
}
