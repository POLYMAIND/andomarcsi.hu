// Vállalati oktatás (/vallalati-oktatas): közös adatok az oldalnak és a jelentkezési végpontnak.
export const TEAM_SIZES = ['1–5 fő', '6–15 fő', '16–30 fő', '30 fő felett'];
export const COMPANY_PROGRAMS = [
  { id: 'workshop', label: 'Céges workshop – 1 nap, 8 óra (bruttó 245 000 Ft)' },
  { id: 'bevezetes', label: 'Bevezetési program – 4 órás blokkok (bruttó 30 000 Ft/óra)' },
] as const;
export const programLabel = (id: string) => COMPANY_PROGRAMS.find((p) => p.id === id)?.label ?? '';
