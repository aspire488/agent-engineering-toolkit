import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../app.js';
import { seedDb } from '../scripts/seed.js';
import { PRODUCTS, generateOrders } from '../scripts/generate.js';

let server, base, dir, orders;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'dash-'));
  server = createServer(join(dir, 'test.db'));
  seedDb(server.db, { seed: 42 });
  orders = generateOrders({ seed: 42 });
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((r) => server.close(r));
  rmSync(dir, { recursive: true, force: true });
});

const get = async (path) => {
  const res = await fetch(base + path);
  return { status: res.status, body: await res.json() };
};

// Independent computation: plain JS over the generated array, no SQL, no shared helpers with the server.
function expected(from, to) {
  const rows = orders.filter((o) => o.status === 'completed' && o.ordered_at.slice(0, 10) >= from && o.ordered_at.slice(0, 10) <= to);
  const revenue = rows.reduce((s, o) => s + o.quantity * o.unit_price_cents, 0);
  return { rows, revenue, orders: rows.length, units: rows.reduce((s, o) => s + o.quantity, 0), aov: rows.length ? Math.round(revenue / rows.length) : 0 };
}

const RANGES = [['2026-01-01', '2026-06-30'], ['2026-06-01', '2026-06-07'], ['2026-03-15', '2026-03-15'], ['2026-02-27', '2026-03-02']];

test('generator is deterministic and seed-sensitive', () => {
  assert.deepEqual(generateOrders({ seed: 42 }), generateOrders({ seed: 42 }));
  assert.notDeepEqual(generateOrders({ seed: 43 }).slice(0, 20), generateOrders({ seed: 42 }).slice(0, 20));
  assert.ok(orders.length > 2000);
  assert.ok(orders.some((o) => o.status === 'cancelled'));
});

test('KPIs match an independent computation for several ranges', async () => {
  for (const [from, to] of RANGES) {
    const e = expected(from, to);
    const { status, body } = await get(`/api/kpis?from=${from}&to=${to}`);
    assert.equal(status, 200);
    assert.equal(body.revenue_cents, e.revenue, `revenue ${from}..${to}`);
    assert.equal(body.orders, e.orders, `orders ${from}..${to}`);
    assert.equal(body.units, e.units);
    assert.equal(body.aov_cents, e.aov, `aov ${from}..${to}`);
    assert.ok(e.orders > 0);
  }
});

test('default range is the full data range; empty range yields zeros', async () => {
  const range = (await get('/api/range')).body;
  assert.equal(range.min, '2026-01-02');
  assert.equal(range.max, '2026-06-30');
  const all = (await get('/api/kpis')).body;
  assert.equal(all.revenue_cents, expected(range.min, range.max).revenue);
  const none = (await get('/api/kpis?from=2020-01-01&to=2020-01-31')).body;
  assert.deepEqual([none.revenue_cents, none.orders, none.aov_cents], [0, 0, 0]);
});

test('time series sums to the KPI and matches per-day totals', async () => {
  const [from, to] = RANGES[0];
  const { points } = (await get(`/api/timeseries?from=${from}&to=${to}`)).body;
  const byDay = new Map();
  for (const o of orders.filter((o) => o.status === 'completed')) {
    const d = o.ordered_at.slice(0, 10);
    const cur = byDay.get(d) ?? { revenue_cents: 0, orders: 0 };
    cur.revenue_cents += o.quantity * o.unit_price_cents; cur.orders++;
    byDay.set(d, cur);
  }
  assert.equal(points.length, byDay.size);
  for (const p of points) assert.deepEqual({ revenue_cents: p.revenue_cents, orders: p.orders }, byDay.get(p.date), p.date);
  assert.deepEqual(points.map((p) => p.date), [...points.map((p) => p.date)].sort());
  assert.equal(points.reduce((s, p) => s + p.revenue_cents, 0), expected(from, to).revenue);
});

test('top products match an independent ranking', async () => {
  const [from, to] = RANGES[1];
  for (const [f, t] of [RANGES[0], [from, to]]) {
    const e = expected(f, t);
    const agg = PRODUCTS.map((p) => {
      const mine = e.rows.filter((o) => o.product_id === p.id);
      return { product_id: p.id, name: p.name, units: mine.reduce((s, o) => s + o.quantity, 0), orders: mine.length, revenue_cents: mine.reduce((s, o) => s + o.quantity * o.unit_price_cents, 0) };
    }).filter((p) => p.orders > 0).sort((a, b) => b.revenue_cents - a.revenue_cents || a.product_id - b.product_id);
    const { body } = await get(`/api/top-products?from=${f}&to=${t}&limit=5`);
    assert.deepEqual(body.products.map(({ product_id, name, units, orders: n, revenue_cents }) => ({ product_id, name, units, orders: n, revenue_cents })), agg.slice(0, 5));
  }
});

test('bad input returns 400, unknown routes 404', async () => {
  for (const path of ['/api/kpis?from=2026-13-01', '/api/kpis?from=2026-02-30&to=2026-03-01', '/api/kpis?from=abc',
    '/api/timeseries?from=2026-06-30&to=2026-01-01', "/api/kpis?to=2026-01-01' OR 1=1", '/api/top-products?limit=0', '/api/top-products?limit=x']) {
    assert.equal((await get(path)).status, 400, path);
  }
  assert.equal((await get('/api/nope')).status, 404);
  assert.equal((await fetch(base + '/api/kpis', { method: 'POST' })).status, 405);
});

test('serves the UI', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /SAMPLE|Sample/i);
});
