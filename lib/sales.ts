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
  return { fixed: t.monthly * 12, over, extra: Math.round(over * t.overRate), total: t.monthly * 12 + Math.round(over * t.overRate) };
};
