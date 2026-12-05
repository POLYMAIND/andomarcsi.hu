-- Összefésülés: a vállalati érdeklődők (company_inquiries) a részletes sales folyamatot használják (20261202210000).
-- Az éles adatbázisban előbb egy egyszerűbb pipeline (uj/kapcsolat/ajanlat/nyert/elveszett; note, value_huf, stage_at)
-- futott le ugyanazon a táblán – ezt itt átírjuk a sales folyamat szakaszaira és oszlopaira. Friss adatbázison nem csinál semmit.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'company_inquiries' and column_name = 'stage_at') then
    alter table public.company_inquiries drop constraint if exists company_inquiries_stage_check;
    update public.company_inquiries set stage = case stage
      when 'uj' then 'new' when 'kapcsolat' then 'call_done' when 'ajanlat' then 'offer_sent'
      when 'nyert' then 'won' when 'elveszett' then 'lost' else stage end;
    update public.company_inquiries set notes = note where note <> '' and notes = '';
    update public.company_inquiries set deal_value_huf = value_huf where value_huf is not null and deal_value_huf is null;
    update public.company_inquiries set won_at = stage_at where stage = 'won' and won_at is null;
    alter table public.company_inquiries alter column stage set default 'new';
    alter table public.company_inquiries add constraint company_inquiries_stage_check
      check (stage in ('new', 'call_booked', 'call_done', 'offer_sent', 'follow_up', 'won', 'delivered', 'lost'));
    alter table public.company_inquiries drop column note, drop column value_huf, drop column stage_at;
  end if;
end $$;
