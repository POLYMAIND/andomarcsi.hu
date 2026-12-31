import { test } from 'node:test';
import assert from 'node:assert/strict';
import { giftHead, isSeated, kostoloPrice, parseKostoloEntry, withEntryDetails } from './kostolo.ts';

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
const none = { phone: '', account: '', diet: '', task: '' };

test('ajándékhely állapota', () => {
  const m = giftHead(new Date('2026-12-31T12:00:00Z'));
  assert.equal(parseKostoloEntry(m, '2026-12-31').status, 'gift');
  assert.equal(parseKostoloEntry(m, null).status, 'gift_released');
  assert.equal(parseKostoloEntry(m, '2026-12-31').amount, null);
  assert.ok(isSeated('gift') && !isSeated('gift_released'));
});

test('szerkesztés: a fizetési sor és az ismeretlen sorok megmaradnak', () => {
  const head = '[FIZETVE 29 900 Ft · 2026. 12. 05. · cs_live_abc]';
  const out = withEntryDetails(`${head}\nEgyéb sor\nTelefon: 1\nHeti nyűg: a\nb`, { ...none, phone: '2', diet: 'vegán', task: 'c\nd' });
  assert.equal(out, `${head}\nEgyéb sor\nTelefon: 2\nÉtkezési igény: vegán\nHeti nyűg: c\nd`);
  const p = parseKostoloEntry(out, 'x');
  assert.deepEqual([p.status, p.amount, p.phone, p.diet, p.task], ['paid', 29900, '2', 'vegán', 'c\nd']);
});

test('szerkesztés: a régi ajándékhely helykitöltő szövege lekerül', () => {
  assert.equal(withEntryDetails('[AJÁNDÉK · Marcsi, 2026. 12. 13.] Név és e-mail később pótlandó.', none), '[AJÁNDÉK · Marcsi, 2026. 12. 13.]');
});
