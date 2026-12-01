-- Céges képzés landing (/ceges-kepzes): ajánlatkérések. Írni csak a szerver (service role) ír, olvasni az admin.
create table if not exists public.company_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null default '',
  email text not null,
  team_size text not null default '',
  message text not null default '',
  consent_at timestamptz not null default now(),
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.company_inquiries enable row level security;
drop policy if exists "ceges: admin kezeli" on public.company_inquiries;
create policy "ceges: admin kezeli" on public.company_inquiries for all using (public.is_admin()) with check (public.is_admin());

-- jelentkezés: melyik programra (Céges workshop / Bevezetési program)
alter table public.company_inquiries add column if not exists program text not null default '';
