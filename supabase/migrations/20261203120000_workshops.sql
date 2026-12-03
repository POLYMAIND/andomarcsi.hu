-- Élő workshopok, amelyeket az admin felületen lehet meghirdetni (/admin/workshop/uj).
-- A jelentkezések a company_inquiries táblába kerülnek, program = 'ws:' || workshops.id.
-- (A Claude-kóstoló kódban van leírva: lib/kostolo.ts, program = 'kostolo'.)
create table if not exists public.workshops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  agenda text not null default '',
  included text not null default '',
  bring text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  arrival text not null default '',
  venue text not null default '',
  venue_address text not null default '',
  seats int not null check (seats > 0),
  min_seats int not null default 5 check (min_seats > 0), -- ennyi befizetett hellyel indul (addig narancs a jelölés)
  full_price_huf int not null check (full_price_huf > 0),
  early_price_huf int check (early_price_huf is null or early_price_huf > 0),
  early_until timestamptz,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
alter table public.workshops enable row level security;
drop policy if exists "workshops: publikus olvasás" on public.workshops;
create policy "workshops: publikus olvasás" on public.workshops for select using (published);
drop policy if exists "workshops: admin kezeli" on public.workshops;
create policy "workshops: admin kezeli" on public.workshops for all using (public.is_admin()) with check (public.is_admin());
