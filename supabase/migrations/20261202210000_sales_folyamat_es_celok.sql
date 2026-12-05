-- Sales folyamat (/admin/ceges) és havi célok (/admin/celok).
-- 1) A vállalati érdeklődő szakaszokon megy végig (új → hívás → ajánlat → megrendelve → megtartva / elveszett).
--    A Claude-kóstoló jelentkezői (program = 'kostolo') ugyanebben a táblában vannak, őket ez nem érinti.
alter table public.company_inquiries
  add column if not exists stage text not null default 'new',
  add column if not exists source text not null default '',
  add column if not exists next_step text not null default '',
  add column if not exists next_step_at date,
  add column if not exists deal_value_huf integer,
  add column if not exists lost_reason text not null default '',
  add column if not exists notes text not null default '',
  add column if not exists won_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'company_inquiries_stage_check') then
    alter table public.company_inquiries add constraint company_inquiries_stage_check
      check (stage in ('new', 'call_booked', 'call_done', 'offer_sent', 'follow_up', 'won', 'delivered', 'lost'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'company_inquiries_deal_value_check') then
    alter table public.company_inquiries add constraint company_inquiries_deal_value_check
      check (deal_value_huf is null or deal_value_huf >= 0);
  end if;
end $$;

-- A korábban „Elintézve” jelölt ajánlatkérések ne új érdeklődőként jelenjenek meg.
update public.company_inquiries set stage = 'call_done' where handled_at is not null and stage = 'new' and program <> 'kostolo';

-- 2) Havi célszámok termékenként (darab / fő). A hónap első napja a kulcs.
create table if not exists public.sales_targets (
  month date primary key check (extract(day from month) = 1),
  subscribers integer not null default 0 check (subscribers >= 0),
  workshop_seats integer not null default 0 check (workshop_seats >= 0),
  alapozo integer not null default 0 check (alapozo >= 0),
  skill integer not null default 0 check (skill >= 0),
  company_trainings integer not null default 0 check (company_trainings >= 0),
  company_blocks integer not null default 0 check (company_blocks >= 0),
  mentors integer not null default 0 check (mentors >= 0),
  updated_at timestamptz not null default now()
);
alter table public.sales_targets enable row level security;
drop policy if exists "celok: admin kezeli" on public.sales_targets;
create policy "celok: admin kezeli" on public.sales_targets for all using (public.is_admin()) with check (public.is_admin());

-- A 2027-es terv (2026. decemberi tervezés): felfutó előfizetői bázis, havi 1 workshop és 1 vállalati oktatás.
insert into public.sales_targets (month, subscribers, workshop_seats, alapozo, skill, company_trainings, company_blocks, mentors) values
  ('2027-01-01',  5,  8, 3,  6, 1, 0, 0),
  ('2027-02-01', 10,  8, 3,  6, 1, 0, 1),
  ('2027-03-01', 15,  8, 3,  6, 1, 0, 0),
  ('2027-04-01', 20, 10, 4,  9, 1, 0, 1),
  ('2027-05-01', 25, 10, 4,  9, 1, 1, 0),
  ('2027-06-01', 30, 10, 4,  9, 1, 1, 1),
  ('2027-07-01', 33, 12, 5, 12, 1, 1, 1),
  ('2027-08-01', 36, 12, 5, 12, 1, 1, 1),
  ('2027-09-01', 39, 12, 5, 12, 1, 1, 1),
  ('2027-10-01', 44, 12, 6, 13, 1, 1, 1),
  ('2027-11-01', 48, 12, 6, 13, 1, 1, 1),
  ('2027-12-01', 52, 12, 6, 13, 1, 1, 1)
on conflict (month) do nothing;
