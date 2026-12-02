import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kostoloPrice, parseKostoloEntry } from './kostolo.ts';

test('Claude-kóstoló: early bird ár december 31. végéig (budapesti idő)', () => {
  assert.deepEqual([kostoloPrice(Date.parse('2026-12-02T10:00:00+01:00')).huf, kostoloPrice(Date.parse('2026-12-02T10:00:00+01:00')).early], [29900, true]);
  assert.equal(kostoloPrice(Date.parse('2026-12-31T23:59:00+01:00')).huf, 29900);
  assert.equal(kostoloPrice(Date.parse('2026-12-31T23:59:00+01:00')).label, '29 900 Ft');
});

test('Claude-kóstoló: január 1-jétől a teljes ár', () => {
  const p = kostoloPrice(Date.parse('2027-01-01T00:00:01+01:00'));
  assert.deepEqual([p.huf, p.early, p.label], [39900, false, '39 900 Ft']);
});


test('parseKostoloEntry: fizetett, várólistás, megszakadt', () => {
  const p = parseKostoloEntry('[FIZETVE 29 900 Ft · 2026. 12. 01. · cs_test_1]\nTelefon: +36 1\nClaude-fiók: Még nincs fiókom\nÉtkezési igény: vega\nHeti nyűg: ajánlatok\nés e-mailek', '2026-12-01');
  assert.equal(p.status, 'paid');
  assert.equal(p.amount, 29900);
  assert.equal(p.phone, '+36 1');
  assert.equal(p.diet, 'vega');
  assert.equal(p.task, 'ajánlatok\nés e-mailek');
  assert.equal(parseKostoloEntry('VÁRÓLISTA\nTelefon: 1', null).status, 'waitlist');
  assert.equal(parseKostoloEntry('[Fizetésre indult]', null).status, 'unpaid');
  assert.equal(parseKostoloEntry('[Fizetésre indult]', '2026-12-01').status, 'confirmed');
  assert.equal(parseKostoloEntry('[FIZETVE 39 900 Ft · x · y]', null).status, 'released');
});
