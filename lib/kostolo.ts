// Claude-kóstoló (/claude-kostolo): élő, kajás Claude-alapozó workshop a Pizzabarban.
// Az alkalom adatai egy helyen – az oldal, a jelentkezési végpont és az admin innen veszi.
export const KOSTOLO = {
  program: 'kostolo', // company_inquiries.program értéke (az /admin/ceges listában így jelenik meg)
  name: 'Claude-kóstoló',
  startsAt: '2027-01-18T09:00:00+01:00',
  endsAt: '2027-01-18T13:00:00+01:00',
  dateLabel: '2027. január 18., hétfő',
  dateShort: 'január 18., hétfő',
  timeLabel: '9:00–13:00',
  arrival: '8:45',
  venue: "Pizzabar Pomo D'oro",
  venueAddress: '1051 Budapest, Arany János utca 9.',
  priceHuf: 30000,
  priceLabel: '30 000 Ft',
  seats: 12,
  cancelUntil: 'január 11-ig',
  // Fotók a „Helyszín és menü” blokkhoz (public/kostolo/…). Amíg üres, az oldal jelölt helykitöltőt mutat.
  venuePhoto: '/kostolo/helyszin.webp',
  venueOutsidePhoto: '/kostolo/helyszin-kivul.webp',
  menuPhoto: '/kostolo/menu.webp',
} as const;

export const KOSTOLO_LABEL = `${KOSTOLO.name} – élő workshop, ${KOSTOLO.dateShort} (${KOSTOLO.priceLabel})`;

export const CLAUDE_ACCOUNT_OPTIONS = ['Igen, van fizetős fiókom', 'Csak ingyenes fiókom van', 'Még nincs fiókom'];
