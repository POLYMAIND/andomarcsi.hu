import { KOSTOLO } from '@/lib/kostolo';
import { createAdminClient } from '@/lib/supabase/server';

// Élő workshopok. Kétféle forrásból jönnek:
//  - kódban leírt, egyedi oldalas workshop: a Claude-kóstoló (lib/kostolo.ts, /claude-kostolo, program = 'kostolo');
//  - az admin felületen meghirdetett workshopok (workshops tábla, /workshop/<slug>, program = 'ws:<id>').
// A jelentkezések mindkét esetben a company_inquiries táblában vannak, a `program` oszlop köti őket a workshophoz.
export type Workshop = {
  source: 'code' | 'db';
  id: string | null; // workshops.id (csak az adminban létrehozottaknál)
  program: string;
  slug: string; // admin: /admin/workshop/<slug>
  path: string; // nyilvános oldal
  name: string;
  subtitle: string;
  description: string;
  agenda: string;
  included: string;
  bring: string;
  startsAt: string;
  endsAt: string;
  arrival: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  venueAddress: string;
  seats: number;
  minSeats: number; // ennyi foglalt hellyel indul
  fullPriceHuf: number;
  earlyPriceHuf: number | null;
  earlyUntil: string | null;
  earlyUntilLabel: string;
  published: boolean;
};

export type WorkshopRow = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  agenda: string;
  included: string;
  bring: string;
  starts_at: string;
  ends_at: string;
  arrival: string;
  venue: string;
  venue_address: string;
  seats: number;
  min_seats: number;
  full_price_huf: number;
  early_price_huf: number | null;
  early_until: string | null;
  published: boolean;
};

export const WORKSHOP_DB_PREFIX = 'ws:';
export const WORKSHOP_CODE_PROGRAMS: string[] = [KOSTOLO.program];
// PostgREST-szűrőkhöz (vállalati ajánlatkérések = minden, ami nem workshop): .not('program', 'in', …).not('program', 'like', 'ws:%')
export const WORKSHOP_CODE_PROGRAMS_IN = `(${WORKSHOP_CODE_PROGRAMS.join(',')})`;
export const isWorkshopProgram = (p: string) => WORKSHOP_CODE_PROGRAMS.includes(p) || p.startsWith(WORKSHOP_DB_PREFIX);
// A kódban lévő workshopok slugja foglalt (és az „uj” az új workshop űrlapja).
export const RESERVED_SLUGS: string[] = ['uj', KOSTOLO.slug];

const TZ = 'Europe/Budapest';
const KOSTOLO_WS: Workshop = {
  source: 'code',
  id: null,
  program: KOSTOLO.program,
  slug: KOSTOLO.slug,
  path: KOSTOLO.path,
  name: KOSTOLO.name,
  subtitle: 'Élő Claude-alapozó vállalkozóknak. Pizzával.',
  description: '',
  agenda: '',
  included: '',
  bring: '',
  startsAt: KOSTOLO.startsAt,
  endsAt: KOSTOLO.endsAt,
  arrival: KOSTOLO.arrival,
  dateLabel: KOSTOLO.dateLabel,
  timeLabel: KOSTOLO.timeLabel,
  venue: KOSTOLO.venue,
  venueAddress: KOSTOLO.venueAddress,
  seats: KOSTOLO.seats,
  minSeats: KOSTOLO.minSeats,
  fullPriceHuf: KOSTOLO.fullPriceHuf,
  earlyPriceHuf: KOSTOLO.earlyPriceHuf,
  earlyUntil: KOSTOLO.earlyUntil,
  earlyUntilLabel: KOSTOLO.earlyUntilLabel,
  published: true,
};

const bpTime = (iso: string) => new Date(iso).toLocaleTimeString('hu-HU', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });

export function fromRow(r: WorkshopRow): Workshop {
  return {
    source: 'db',
    id: r.id,
    program: `${WORKSHOP_DB_PREFIX}${r.id}`,
    slug: r.slug,
    path: `/workshop/${r.slug}`,
    name: r.name,
    subtitle: r.subtitle,
    description: r.description,
    agenda: r.agenda,
    included: r.included,
    bring: r.bring,
    startsAt: r.starts_at,
    endsAt: r.ends_at,
    arrival: r.arrival,
    dateLabel: new Date(r.starts_at).toLocaleDateString('hu-HU', { timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }),
    timeLabel: `${bpTime(r.starts_at)}–${bpTime(r.ends_at)}`,
    venue: r.venue,
    venueAddress: r.venue_address,
    seats: r.seats,
    minSeats: r.min_seats,
    fullPriceHuf: r.full_price_huf,
    earlyPriceHuf: r.early_price_huf,
    earlyUntil: r.early_until,
    earlyUntilLabel: r.early_until ? `${new Date(r.early_until).toLocaleDateString('hu-HU', { timeZone: TZ, month: 'long', day: 'numeric' }).replace(/\.$/, '')}-ig` : '',
    published: r.published,
  };
}

const COLS = 'id, slug, name, subtitle, description, agenda, included, bring, starts_at, ends_at, arrival, venue, venue_address, seats, min_seats, full_price_huf, early_price_huf, early_until, published';

// Minden workshop (a vázlatokat csak drafts: true mellett adja vissza). Szerveren fut, service role-lal.
export async function loadWorkshops(opts: { drafts?: boolean } = {}): Promise<Workshop[]> {
  let q = createAdminClient().from('workshops').select(COLS);
  if (!opts.drafts) q = q.eq('published', true);
  const { data } = await q.returns<WorkshopRow[]>();
  return [KOSTOLO_WS, ...(data ?? []).map(fromRow)];
}

export async function loadWorkshop(by: { slug?: string; id?: string; program?: string }, opts: { drafts?: boolean } = {}): Promise<Workshop | null> {
  if (by.slug === KOSTOLO.slug || by.program === KOSTOLO.program) return KOSTOLO_WS;
  const id = by.id ?? (by.program?.startsWith(WORKSHOP_DB_PREFIX) ? by.program.slice(WORKSHOP_DB_PREFIX.length) : undefined);
  if (!by.slug && !id) return null;
  let q = createAdminClient().from('workshops').select(COLS);
  q = by.slug ? q.eq('slug', by.slug) : q.eq('id', id!);
  if (!opts.drafts) q = q.eq('published', true);
  const { data } = await q.maybeSingle<WorkshopRow>();
  return data ? fromRow(data) : null;
}

const huf = (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Ft`;

// Az éppen érvényes ár (early bird a megadott időpontig, ha van).
export function workshopPrice(w: Pick<Workshop, 'fullPriceHuf' | 'earlyPriceHuf' | 'earlyUntil'>, now: number = Date.now()) {
  const early = !!(w.earlyPriceHuf && w.earlyUntil && now <= Date.parse(w.earlyUntil));
  const n = early ? w.earlyPriceHuf! : w.fullPriceHuf;
  return { early, huf: n, label: huf(n), fullLabel: huf(w.fullPriceHuf), earlyLabel: w.earlyPriceHuf ? huf(w.earlyPriceHuf) : '' };
}

// Szabad helyek: csak a visszaigazolt (befizetett vagy kézzel „Helyet adok”) jelentkezők foglalnak helyet (handled_at kitöltve).
export async function workshopSeatsTaken(program: string): Promise<number> {
  try {
    const { count, error } = await createAdminClient().from('company_inquiries').select('id', { count: 'exact', head: true }).eq('program', program).not('handled_at', 'is', null);
    return error ? 0 : count ?? 0;
  } catch {
    return 0;
  }
}

// Jelölés színe: amíg nincs meg az induláshoz szükséges létszám, narancs; utána zöld.
export const seatTone = (seated: number, w: Pick<Workshop, 'minSeats'>) => (seated >= w.minSeats ? 'go' : 'low');
