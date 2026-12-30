import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMPANY_BILLING_FIELDS, companyBillingFrom, formatHuTaxNumber } from './company-billing.ts';

test('magyar adószám formázása', () => {
  assert.equal(formatHuTaxNumber('12345678142'), '12345678-1-42');
  assert.equal(formatHuTaxNumber('12345678-1-42'), '12345678-1-42');
  assert.equal(formatHuTaxNumber('HU12345678'), null);
  assert.equal(formatHuTaxNumber('12345678'), null);
  assert.equal(formatHuTaxNumber(null), null);
});

test('céges adatok a Stripe mezőiből', () => {
  const fields = [{ key: 'cegnev', text: { value: ' Minta Kft. ' } }, { key: 'adoszam', numeric: { value: '12345678142' } }];
  assert.deepEqual(companyBillingFrom({ custom_fields: fields }), { company: 'Minta Kft.', taxNumber: '12345678-1-42' });
  assert.deepEqual(companyBillingFrom({ custom_fields: [{ key: 'cegnev', text: { value: null } }, { key: 'adoszam', numeric: { value: null } }] }), { company: null, taxNumber: null });
  assert.deepEqual(companyBillingFrom({}), { company: null, taxNumber: null });
});

test('a mezőcímkék beleférnek a Stripe 50 karakteres korlátjába', () => {
  for (const f of COMPANY_BILLING_FIELDS) assert.ok(f.label.custom.length <= 50);
});
