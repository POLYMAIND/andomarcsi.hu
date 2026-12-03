-- Értékes érdeklődők (mentorprogram, vállalati oktatás) kezelése az adminban: pipeline-szakasz, jegyzet, érték, következő lépés.
-- A handled_at marad a menü számlálójához: csak az „Új” szakaszban lévők számítanak elintézetlennek.
alter table public.mentor_applications
  add column if not exists stage text not null default 'uj',
  add column if not exists note text not null default '',
  add column if not exists value_huf integer,
  add column if not exists next_step_at date,
  add column if not exists stage_at timestamptz;
alter table public.mentor_applications drop constraint if exists mentor_applications_stage_check;
alter table public.mentor_applications add constraint mentor_applications_stage_check check (stage in ('uj', 'kapcsolat', 'ajanlat', 'nyert', 'elveszett'));
update public.mentor_applications set stage = 'kapcsolat', stage_at = handled_at where handled_at is not null and stage = 'uj';

alter table public.company_inquiries
  add column if not exists stage text not null default 'uj',
  add column if not exists note text not null default '',
  add column if not exists value_huf integer,
  add column if not exists next_step_at date,
  add column if not exists stage_at timestamptz;
alter table public.company_inquiries drop constraint if exists company_inquiries_stage_check;
alter table public.company_inquiries add constraint company_inquiries_stage_check check (stage in ('uj', 'kapcsolat', 'ajanlat', 'nyert', 'elveszett'));
update public.company_inquiries set stage = 'kapcsolat', stage_at = handled_at
  where handled_at is not null and stage = 'uj' and program <> 'kostolo' and program not like 'ws:%';
