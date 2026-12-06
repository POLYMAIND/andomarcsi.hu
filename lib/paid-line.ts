// „[FIZETVE 29 900 Ft · 2026. 12. 05. · cs_live_…]” – a sikeres fizetés első sora a jelentkezés szövegében
// (workshop: company_inquiries.message, mentorprogram: mentor_applications.business; lásd lib/fulfillment.ts).
export function paidLine(text: string | null | undefined): { amount: number; session: string | null } | null {
  const m = (text ?? '').match(/^\[FIZETVE ([^·]+?) Ft\b[^\]]*?(cs_(?:live|test)_[A-Za-z0-9]+)?\]/);
  return m ? { amount: Number(m[1].replace(/\D/g, '')) || 0, session: m[2] ?? null } : null;
}
