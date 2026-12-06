// Sales folyamat és havi célok – közös adatok és számítások az /admin/celok és az /admin/ceges oldalnak.
// Szándékosan nincs benne '@/…' import, hogy az egységtesztek (node --test) közvetlenül be tudják tölteni.

// ── Vállalati érdeklődő szakaszai (company_inquiries.stage)
export const STAGES = [
  { id: 'new', label: 'Új érdeklődő' },
  { id: 'call_booked', label: 'Hívás lefoglalva' },
  { id: 'call_done', label: 'Hívás megtartva' },
  { id: 'offer_sent', label: 'Ajánlat kiküldve' },
  { id: 'follow_up', label: 'Utánkövetés' },
  { id: 'won', label: 'Megrendelve' },
  { id: 'delivered', label: 'Megtartva' },
  { id: 'lost', label: 'Elveszett' },
] as const;
export type StageId = (typeof STAGES)[number]['id'];
export const isStage = (v: string): v is StageId => STAGES.some((s) => s.id === v);
export const stageLabel = (id: string) => STAGES.find((s) => s.id === id)?.label ?? id;
export const OPEN_STAGES: StageId[] = ['new', 'call_booked', 'call_done', 'offer_sent', 'follow_up'];
export const WON_STAGES: StageId[] = ['won', 'delivered'];
export const isOpen = (stage: string) => (OPEN_STAGES as string[]).includes(stage);
export const isWon = (stage: string) => (WON_STAGES as string[]).includes(stage);

export const LOST_REASONS = ['Ár', 'Időzítés', 'Nincs döntéshozó', 'Nem válaszolt', 'Mást választott', 'Egyéb'];
export const LEAD_SOURCES = ['Weboldal', 'Hirdetés', 'Instagram', 'LinkedIn', 'Ajánlás', 'Meglévő ügyfél', 'Egyéb'];

// A vállalati programok listaára (bruttó = nettó, alanyi adómentes). A megnyert ügylet értéke ebből jön, ha nincs kézzel megadva.
export const COMPANY_DEAL_PRICE: Record<string, number> = { workshop: 245_000, bevezetes: 120_000 };
export const dealValue = (d: { program: string; deal_value_huf: number | null }) => d.deal_value_huf ?? COMPANY_DEAL_PRICE[d.program] ?? 0;

// ── Havi célok (sales_targets): darabszámok termékenként, az árral szorozva adják a cél bevételt.
export const TARGET_FIELDS = [
  { key: 'subscribers', label: 'Aktív előfizető', unit: 'fő', price: 14_990 },
  { key: 'workshop_seats', label: 'Workshop résztvevő', unit: 'fő', price: 19_900 },
  { key: 'alapozo', label: 'Claude alapozó', unit: 'db', price: 69_900 },
  { key: 'skill', label: 'Skill-anyag, kisebb kurzus', unit: 'db', price: 10_000 },
  { key: 'company_trainings', label: 'Vállalati oktatás (1 nap)', unit: 'db', price: 245_000 },
  { key: 'company_blocks', label: 'Céges 4 órás blokk', unit: 'db', price: 120_000 },
  { key: 'mentors', label: 'Új mentorált', unit: 'fő', price: 249_000 },
] as const;
export type TargetKey = (typeof TARGET_FIELDS)[number]['key'];
export type SalesTarget = { month: string } & Record<TargetKey, number>;

// Havi szintek és az éves keret (a 2027-es tervezésből). Ha változik a terv, itt kell átírni.
export const SALES_LEVELS = {
  survival: 840_000, // ennyi kell megtakarítás és hirdetés nélkül
  needed: 1_140_000, // ennyi kell minden törlesztéshez, a havi 200 ezer megtakarításhoz és a költségekhez
  kataCap: 22_000_000, // kata- és alanyi áfamentességi keret 2027-ben (éves)
};

// Az adott év adózási kerete. 2026: alanyi adómentesség (AAM), 20 millió. 2027-től az új kata: 22 milliós keret,
// felette 40% különadó; tételes adó főállásban havi 100 000 Ft (a 2026. őszi törvényjavaslat szerint – ha a végleges
// szabály más, itt kell átírni). Az AAM-határ 2027-ben szintén 22 millió.
export type TaxRegime = { label: string; cap: number; monthly: number; overRate: number };
export const taxCap = (year: number): TaxRegime =>
  year <= 2026
    ? { label: 'AAM', cap: 20_000_000, monthly: 0, overRate: 0 }
    : { label: 'Kata', cap: SALES_LEVELS.kataCap, monthly: 100_000, overRate: 0.4 };

// Becsült éves adó egy éves bevételre: tételes adó 12 hónapra + különadó a keret feletti részre.
export const yearTax = (t: TaxRegime, revenue: number) => {
  const over = Math.max(0, revenue - t.cap);
  const extra = Math.round(over * t.overRate);
  return { fixed: t.monthly * 12, over, extra, total: t.monthly * 12 + extra };
};

export const emptyTarget = (month: string): SalesTarget => ({ month, subscribers: 0, workshop_seats: 0, alapozo: 0, skill: 0, company_trainings: 0, company_blocks: 0, mentors: 0 });
export const targetRevenue = (t: SalesTarget) => TARGET_FIELDS.reduce((s, f) => s + (t[f.key] ?? 0) * f.price, 0);

// ── Tényszámok: a Stripe-rendelésekből (lib/orders.ts) és a megnyert vállalati ügyletekből.
export type OrderLike = { kind: string; created: string; item: string; amount: number; refunded: number };
export type DealLike = { program: string; stage: string; deal_value_huf: number | null; won_at: string | null };
export type MonthActual = { revenue: number; other: number; counts: Record<TargetKey, number>; byKey: Record<TargetKey, number> };

const TZ = 'Europe/Budapest';
// 'YYYY-MM' budapesti idő szerint (a szerver UTC-ben fut).
export const bpMonth = (iso: string | Date) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: TZ }).slice(0, 7);
export const monthsOfYear = (year: number) => Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`);
export const monthName = (ym: string) => new Date(`${ym}-15T12:00:00Z`).toLocaleDateString('hu-HU', { month: 'long', timeZone: 'UTC' });

const zero = (): Record<TargetKey, number> => ({ subscribers: 0, workshop_seats: 0, alapozo: 0, skill: 0, company_trainings: 0, company_blocks: 0, mentors: 0 });

// Melyik célsorba számít egy rendelés. A kurzusok közül az „alapozó” külön sor, minden más kurzus a skill-anyagokhoz megy.
export function orderKey(o: OrderLike): TargetKey | null {
  if (o.kind === 'subscription') return 'subscribers';
  if (o.kind === 'kostolo' || o.kind === 'workshop') return 'workshop_seats';
  if (o.kind === 'mentor') return 'mentors';
  if (o.kind === 'course') return /alapoz/i.test(o.item) ? 'alapozo' : 'skill';
  return null;
}

// Egy hónap ('YYYY-MM') tényszámai. A teljesen visszatérített rendelés nem számít darabnak.
export function monthActual(ym: string, orders: OrderLike[], deals: DealLike[]): MonthActual {
  const counts = zero();
  const byKey = zero();
  let other = 0;
  for (const o of orders) {
    if (bpMonth(o.created) !== ym) continue;
    const net = o.amount - o.refunded;
    const key = orderKey(o);
    if (!key) {
      other += net;
      continue;
    }
    byKey[key] += net;
    if (net > 0) counts[key] += 1;
  }
  for (const d of deals) {
    if (!isWon(d.stage) || !d.won_at || bpMonth(d.won_at) !== ym) continue;
    const key: TargetKey = d.program === 'bevezetes' ? 'company_blocks' : 'company_trainings';
    counts[key] += 1;
    byKey[key] += dealValue(d);
  }
  const revenue = other + TARGET_FIELDS.reduce((s, f) => s + byKey[f.key], 0);
  return { revenue, other, counts, byKey };
}

export const pct = (actual: number, target: number) => (target > 0 ? Math.round((actual / target) * 100) : null);
