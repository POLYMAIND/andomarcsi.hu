// Claude-kóstoló (/claude-kostolo): élő, kajás Claude-alapozó workshop a Pizzabarban.
// Az alkalom adatai egy helyen – az oldal, a jelentkezési végpont és az admin innen veszi.
export const KOSTOLO = {
  program: 'kostolo', // company_inquiries.program értéke (az /admin/ceges listában így jelenik meg)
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
