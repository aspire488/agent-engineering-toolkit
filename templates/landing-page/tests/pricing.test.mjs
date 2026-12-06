import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planPrice, formatMoney } from '../public/js/pricing.mjs';

test('monthly returns the list price', () => {
  assert.deepEqual(planPrice(15, 'monthly'), { perMonth: 15, billed: 15, saves: 0 });
});

test('yearly applies 20% off and reports savings', () => {
  assert.deepEqual(planPrice(15, 'yearly'), { perMonth: 12, billed: 144, saves: 36 });
  assert.deepEqual(planPrice(40, 'yearly'), { perMonth: 32, billed: 384, saves: 96 });
});

test('free plan stays free; non-round prices avoid float drift', () => {
  assert.deepEqual(planPrice(0, 'yearly'), { perMonth: 0, billed: 0, saves: 0 });
  assert.equal(planPrice(9.99, 'yearly').billed, 95.9);
});

test('unknown period throws; formatMoney', () => {
  assert.throws(() => planPrice(10, 'weekly'), RangeError);
  assert.equal(formatMoney(12), '$12');
  assert.equal(formatMoney(9.6), '$9.60');
});
