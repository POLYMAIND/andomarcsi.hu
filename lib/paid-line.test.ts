import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paidLine } from './paid-line.ts';

test('paidLine: összeg és Stripe-azonosító', () => {
  assert.deepEqual(paidLine('[FIZETVE 29 900 Ft · 2026. 12. 05. · cs_live_abc123]\nTelefon: 1'), { amount: 29900, session: 'cs_live_abc123' });
  assert.deepEqual(paidLine('[FIZETVE 249 000 Ft · 2026. 12. 05.]'), { amount: 249000, session: null });
  assert.equal(paidLine('VÁRÓLISTA\nTelefon: 1'), null);
  assert.equal(paidLine(null), null);
});
