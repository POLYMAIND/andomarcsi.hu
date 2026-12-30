// Céges számla adatai a Stripe fizetési oldalán: cégnév és MAGYAR adószám (12345678-1-42).
// A Stripe beépített adószám-mezőjéből (tax_id_collection) magyar cégnél közösségi (HU…) adószám került a számlákra,
// amit a könyvelők belföldi számlán nem fogadnak el (2026. dec.) – ezért saját mezőket használunk.
import type Stripe from 'stripe';

const COMPANY_KEY = 'cegnev';
const TAX_KEY = 'adoszam';

export const COMPANY_BILLING_FIELDS: Stripe.Checkout.SessionCreateParams.CustomField[] = [
  { key: COMPANY_KEY, type: 'text', optional: true, label: { type: 'custom', custom: 'Cégnév (ha céges számlát kérsz)' }, text: { maximum_length: 160 } },
  // Számmező, pontosan 11 jegy: a Stripe így nem enged be HU-s vagy hiányos adószámot.
  { key: TAX_KEY, type: 'numeric', optional: true, label: { type: 'custom', custom: 'Magyar adószám, 11 számjegy, kötőjel nélkül' }, numeric: { minimum_length: 11, maximum_length: 11 } },
];

// 12345678142 → 12345678-1-42; más formátumnál null
export function formatHuTaxNumber(raw: string | null | undefined): string | null {
  const m = (raw ?? '').replace(/[\s-]/g, '').match(/^(\d{8})(\d)(\d{2})$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

type FieldValue = { key: string; text?: { value: string | null } | null; numeric?: { value: string | null } | null };

export function companyBillingFrom(session: { custom_fields?: FieldValue[] | null }): { company: string | null; taxNumber: string | null } {
  const field = (key: string) => session.custom_fields?.find((f) => f.key === key);
  return {
    company: field(COMPANY_KEY)?.text?.value?.trim() || null,
    taxNumber: formatHuTaxNumber(field(TAX_KEY)?.numeric?.value),
  };
}
