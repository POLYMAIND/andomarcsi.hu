import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bpMonth, dealValue, emptyTarget, isOpen, isStage, isWon, monthActual, orderKey, pct, targetRevenue, taxCap, yearTax } from './sales.ts';

test('cél bevétel a darabszámokból', () => {
  const t = { ...emptyTarget('2027-01-01'), subscribers: 5, workshop_seats: 8, alapozo: 3, skill: 6, company_trainings: 1 };
  assert.equal(targetRevenue(t), 5 * 14990 + 8 * 19900 + 3 * 69900 + 6 * 10000 + 245000);
  assert.equal(targetRevenue(emptyTarget('2027-01-01')), 0);
});

test('szakaszok', () => {
  assert.ok(isStage('offer_sent'));
  assert.ok(!isStage('akarmi'));
  assert.ok(isOpen('follow_up') && !isOpen('won') && !isOpen('lost'));
  assert.ok(isWon('delivered') && !isWon('offer_sent'));
});

test('rendelés besorolása', () => {
  const o = (kind: string, item = '') => ({ kind, item, created: '2027-01-10T10:00:00Z', amount: 1000, refunded: 0 });
  assert.equal(orderKey(o('course', 'Claude alapozó vállalkozásoknak')), 'alapozo');
  assert.equal(orderKey(o('course', 'Karusszel-gépezet')), 'skill');
  assert.equal(orderKey(o('subscription')), 'subscribers');
  assert.equal(orderKey(o('kostolo')), 'workshop_seats');
  assert.equal(orderKey(o('mentor')), 'mentors');
  assert.equal(orderKey(o('other')), null);
});

test('hónap budapesti idő szerint', () => {
  assert.equal(bpMonth('2026-12-31T23:30:00Z'), '2027-01');
  assert.equal(bpMonth('2027-01-31T22:30:00Z'), '2027-01');
});

test('havi tény: rendelések, visszatérítés, megnyert ügyletek', () => {
  const orders = [
    { kind: 'course', item: 'Claude alapozó vállalkozásoknak', created: '2027-01-05T10:00:00Z', amount: 69900, refunded: 0 },
    { kind: 'course', item: 'Vágóskill', created: '2027-01-06T10:00:00Z', amount: 19990, refunded: 19990 },
    { kind: 'subscription', item: 'Tagság', created: '2027-01-07T10:00:00Z', amount: 14990, refunded: 0 },
    { kind: 'other', item: 'Egyszeri fizetés', created: '2027-01-08T10:00:00Z', amount: 5000, refunded: 0 },
    { kind: 'course', item: 'Claude alapozó', created: '2027-02-01T10:00:00Z', amount: 69900, refunded: 0 },
  ];
  const deals = [
    { program: 'workshop', stage: 'won', deal_value_huf: null, won_at: '2027-01-20T09:00:00Z' },
    { program: 'bevezetes', stage: 'delivered', deal_value_huf: 240000, won_at: '2027-01-25T09:00:00Z' },
    { program: 'workshop', stage: 'offer_sent', deal_value_huf: 245000, won_at: null },
    { program: 'workshop', stage: 'lost', deal_value_huf: 245000, won_at: '2027-01-25T09:00:00Z' },
  ];
  const a = monthActual('2027-01', orders, deals);
  assert.equal(a.counts.alapozo, 1);
  assert.equal(a.counts.skill, 0); // teljesen visszatérítve
  assert.equal(a.counts.subscribers, 1);
  assert.equal(a.counts.company_trainings, 1);
  assert.equal(a.counts.company_blocks, 1);
  assert.equal(a.other, 5000);
  assert.equal(a.revenue, 69900 + 0 + 14990 + 5000 + 245000 + 240000);
  assert.equal(dealValue(deals[0]), 245000);
});

test('teljesülés százalékban', () => {
  assert.equal(pct(600, 1000), 60);
  assert.equal(pct(5, 0), null);
});

test('yearTax: kata 2027 – tételes adó és 40% a 22 millió felett', () => {
  const t = taxCap(2027);
  assert.deepEqual(yearTax(t, 18_974_430), { fixed: 1_200_000, over: 0, extra: 0, total: 1_200_000 });
  assert.equal(yearTax(t, 23_000_000).extra, 400_000);
  assert.equal(taxCap(2026).label, 'AAM');
  assert.equal(yearTax(taxCap(2026), 25_000_000).total, 0);
});
