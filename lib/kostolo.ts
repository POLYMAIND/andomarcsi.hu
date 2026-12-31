// Claude-kóstoló (/claude-kostolo): élő, kajás Claude-alapozó workshop a Pizzabarban.
// Az alkalom adatai egy helyen – az oldal, a jelentkezési végpont és az admin innen veszi.
export const KOSTOLO = {
  program: 'kostolo', // company_inquiries.program értéke (az /admin/workshop oldal listázza)
  slug: 'claude-kostolo', // admin: /admin/workshop/claude-kostolo
  path: '/claude-kostolo',
  name: 'Claude-kóstoló',
  startsAt: '2027-01-12T09:00:00+01:00',
  endsAt: '2027-01-12T13:00:00+01:00',
  dateLabel: '2027. január 12., kedd',
  dateShort: 'január 12., kedd',
  dateOn: 'január 12-én, kedden',
  weekday: 'Kedd',
  timeLabel: '9:00–13:00',
  arrival: '8:45',
  venue: "Pizzabar Pomo D'oro",
  venueAddress: '1051 Budapest, Arany János utca 9.',
  // Ár: early bird december 31. végéig (budapesti idő szerint), utána a teljes ár.
  earlyPriceHuf: 29900,
  fullPriceHuf: 39900,
  earlyUntil: '2026-12-31T22:59:59.000Z',
  earlyUntilLabel: 'december 31-ig',
  seats: 12,
  minSeats: 5, // ennyi befizetett hellyel indul (az adminban addig narancs a jelölés)
  // Fotók a „Helyszín és menü” blokkhoz (public/kostolo/…). Amíg üres, az oldal jelölt helykitöltőt mutat.
  venuePhoto: '/kostolo/helyszin.webp',
  venueOutsidePhoto: '/kostolo/helyszin-kivul.webp',
  menuPhoto: '/kostolo/menu.webp',
} as const;

export const KOSTOLO_LABEL = `${KOSTOLO.name} – élő workshop, ${KOSTOLO.dateShort}`;

export const kostoloHuf = (huf: number) => `${String(Math.round(huf)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Ft`;

// Az éppen érvényes ár: az oldal és a Stripe-fizetés is ebből számol.
export function kostoloPrice(now: number = Date.now()) {
  const early = now <= Date.parse(KOSTOLO.earlyUntil);
  const huf = early ? KOSTOLO.earlyPriceHuf : KOSTOLO.fullPriceHuf;
  return { early, huf, label: kostoloHuf(huf), fullLabel: kostoloHuf(KOSTOLO.fullPriceHuf), earlyLabel: kostoloHuf(KOSTOLO.earlyPriceHuf) };
}

export const CLAUDE_ACCOUNT_OPTIONS = ['Igen, van fizetős fiókom', 'Csak ingyenes fiókom van', 'Még nincs fiókom'];

// ── Admin: a jelentkezés (company_inquiries, program = 'kostolo') szöveges mezőjének feldolgozása.
// A message első sora az állapot: „[FIZETVE 29 900 Ft · 2026. 12. 01. · cs_…]”, „[AJÁNDÉK · 2026. 12. 31.]”, „VÁRÓLISTA” vagy „[Fizetésre indult]”,
// utána „Kulcs: érték” sorok (lásd app/api/kostolo/route.ts). A handled_at jelzi, hogy a hely foglalt.
export type KostoloStatus = 'paid' | 'confirmed' | 'gift' | 'waitlist' | 'unpaid' | 'released' | 'gift_released';
// Foglalt helyet jelentő állapotok (= handled_at kitöltve).
export const isSeated = (s: KostoloStatus) => s === 'paid' || s === 'confirmed' || s === 'gift';
export type KostoloEntry = { status: KostoloStatus; amount: number | null; phone: string; account: string; diet: string; task: string };

export function parseKostoloEntry(message: string, handledAt: string | null): KostoloEntry {
  const lines = (message ?? '').split('\n');
  const head = lines[0] ?? '';
  const paid = head.match(/^\[FIZETVE ([^·]+?) Ft\b/);
  const amount = paid ? Number(paid[1].replace(/\D/g, '')) || null : null;
  const gift = head.startsWith('[AJÁNDÉK');
  const status: KostoloStatus = gift ? (handledAt ? 'gift' : 'gift_released') : handledAt ? (paid ? 'paid' : 'confirmed') : paid ? 'released' : head === 'VÁRÓLISTA' ? 'waitlist' : 'unpaid';
  const f = { phone: '', account: '', diet: '', task: '' };
  let inTask = false;
  for (const l of lines.slice(/^\[|^VÁRÓLISTA$/.test(head) ? 1 : 0)) {
    if (l.startsWith('Telefon: ')) (f.phone = l.slice(9)), (inTask = false);
    else if (l.startsWith('Claude-fiók: ')) (f.account = l.slice(13)), (inTask = false);
    else if (l.startsWith('Étkezési igény: ')) (f.diet = l.slice(16)), (inTask = false);
    else if (l.startsWith('Heti nyűg: ')) (f.task = l.slice(11)), (inTask = true);
    else if (l.startsWith('Megjegyzés: ')) (f.task = l.slice(12)), (inTask = true);
    else if (inTask) f.task += `\n${l}`;
  }
  return { status, amount, ...f };
}

export type EntryDetails = Pick<KostoloEntry, 'phone' | 'account' | 'diet' | 'task'>;

export const giftHead = (now: Date = new Date()) => `[AJÁNDÉK · ${now.toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest' })}]`;

// A jelentkezés szövege az adminban szerkesztett adatokkal. Az állapotsor (fizetés összege, Stripe-azonosító) változatlan marad,
// és azok a sorok is, amelyeket nem ismerünk fel – így szerkesztéskor nem vész el adat.
export function withEntryDetails(message: string, d: EntryDetails): string {
  const lines = (message ?? '').split('\n');
  const hasHead = /^\[|^VÁRÓLISTA$/.test(lines[0] ?? '');
  // Ajándékhelynél az állapotsor végén helykitöltő szöveg is állhat („Név és e-mail később pótlandó.”): szerkesztéskor lekerül.
  const head = hasHead ? (lines[0].startsWith('[AJÁNDÉK') ? lines[0].replace(/\].*$/, ']') : lines[0]) : '';
  const known = /^(Telefon|Claude-fiók|Étkezési igény|Heti nyűg|Megjegyzés): /;
  const taskAt = lines.findIndex((l) => /^(Heti nyűg|Megjegyzés): /.test(l));
  const rest = lines.slice(hasHead ? 1 : 0, taskAt < 0 ? undefined : taskAt).filter((l) => l.trim() && !known.test(l));
  const taskKey = taskAt >= 0 && lines[taskAt].startsWith('Heti nyűg: ') ? 'Heti nyűg' : 'Megjegyzés';
  return [
    head,
    ...rest,
    d.phone && `Telefon: ${d.phone}`,
    d.account && `Claude-fiók: ${d.account}`,
    d.diet && `Étkezési igény: ${d.diet}`,
    d.task && `${taskKey}: ${d.task}`,
  ].filter(Boolean).join('\n');
}
