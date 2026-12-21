import { connection } from 'next/server';
import { supabaseConfigured } from '@/lib/auth';
import { getCatalog } from '@/lib/data';
import { createClient } from '@/lib/supabase/server';

// Nyilvános kurzuslista sitemaphez / llms.txt-hez. Supabase nélkül (helyi build) üres listát ad.
export async function publicCourses() {
  await connection();
  if (!supabaseConfigured()) return [];
  try {
    return (await getCatalog(await createClient())).courses;
  } catch {
    return [];
  }
}

// A teljes katalógus (kurzusok, zsebcsomagok, leckestatisztika) – a sitemaphez. Supabase nélkül null.
export async function publicCatalog() {
  await connection();
  if (!supabaseConfigured()) return null;
  try {
    return await getCatalog(await createClient());
  } catch {
    return null;
  }
}
