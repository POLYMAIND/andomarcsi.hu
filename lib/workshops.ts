import { KOSTOLO } from '@/lib/kostolo';

// Meghirdetett élő workshopok – az admin Workshop menü listája ebből készül.
// Egy workshop jelentkezései a company_inquiries táblában vannak, program = a workshop `program` azonosítója.
// Új workshop: új bejegyzés ide (saját adatlap-objektummal, mint a KOSTOLO), plusz a nyilvános oldala és a jelentkezési végpontja.
export type Workshop = {
  program: string;
  slug: string; // admin útvonal: /admin/workshop/<slug>
  path: string; // nyilvános oldal
  name: string;
  startsAt: string;
  endsAt: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  seats: number;
  earlyPriceHuf: number;
  fullPriceHuf: number;
  earlyUntil: string;
  earlyUntilLabel: string;
};

export const WORKSHOPS: Workshop[] = [KOSTOLO];

export const WORKSHOP_PROGRAMS = WORKSHOPS.map((w) => w.program);
export const workshopBySlug = (slug: string) => WORKSHOPS.find((w) => w.slug === slug);
export const workshopByProgram = (program: string) => WORKSHOPS.find((w) => w.program === program);
// PostgREST „not in” szűrőhöz: (kostolo,masik)
export const WORKSHOP_PROGRAMS_IN = `(${WORKSHOP_PROGRAMS.join(',')})`;

const huf = (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Ft`;

// Az éppen érvényes ár (early bird a megadott időpontig).
export function workshopPrice(w: Workshop, now: number = Date.now()) {
  const early = now <= Date.parse(w.earlyUntil);
  const n = early ? w.earlyPriceHuf : w.fullPriceHuf;
  return { early, huf: n, label: huf(n), fullLabel: huf(w.fullPriceHuf), earlyLabel: huf(w.earlyPriceHuf) };
}
