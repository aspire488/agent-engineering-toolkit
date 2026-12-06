// SAMPLE DATA ONLY. "Fern & Fable" is a fictional store; every order below comes from a seeded PRNG,
// so the same seed always yields the same orders. Nothing here is real sales data.

export const PRODUCTS = [
  { id: 1, name: 'Linen Tote', category: 'Bags', price_cents: 3400 },
  { id: 2, name: 'Canvas Backpack', category: 'Bags', price_cents: 8900 },
  { id: 3, name: 'Stoneware Mug', category: 'Home', price_cents: 1800 },
  { id: 4, name: 'Beeswax Candle', category: 'Home', price_cents: 2200 },
  { id: 5, name: 'Wool Throw', category: 'Home', price_cents: 12500 },
  { id: 6, name: 'Enamel Pin Set', category: 'Accessories', price_cents: 1200 },
  { id: 7, name: 'Leather Card Holder', category: 'Accessories', price_cents: 4500 },
  { id: 8, name: 'Silk Scarf', category: 'Accessories', price_cents: 6800 },
  { id: 9, name: 'Herbal Tea Sampler', category: 'Pantry', price_cents: 2400 },
  { id: 10, name: 'Wildflower Honey', category: 'Pantry', price_cents: 1600 },
  { id: 11, name: 'Olive Oil 500ml', category: 'Pantry', price_cents: 2900 },
  { id: 12, name: 'Notebook Trio', category: 'Stationery', price_cents: 2100 },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n) => String(n).padStart(2, '0');

/** @returns {{id:number, ordered_at:string, product_id:number, quantity:number, unit_price_cents:number, status:string}[]} */
export function generateOrders({ seed = 42, days = 180, end = '2026-06-30' } = {}) {
  const rnd = mulberry32(seed);
  const endMs = Date.parse(`${end}T00:00:00Z`);
  const orders = [];
  for (let d = 0; d < days; d++) {
    const day = new Date(endMs - (days - 1 - d) * 86_400_000);
    const date = day.toISOString().slice(0, 10);
    const weekend = [0, 6].includes(day.getUTCDay()) ? 1.35 : 1;
    const growth = 1 + (d / days) * 0.4;
    const count = Math.round(18 * weekend * growth * (0.7 + rnd() * 0.6));
    const rows = [];
    for (let i = 0; i < count; i++) {
      const product = PRODUCTS[Math.floor(rnd() ** 1.6 * PRODUCTS.length)]; // skewed: low ids sell more
      const seconds = Math.floor(rnd() * 86_400);
      rows.push({
        seconds,
        product_id: product.id,
        quantity: 1 + Math.floor(rnd() ** 2 * 4),
        unit_price_cents: rnd() < 0.15 ? Math.round(product.price_cents * 0.9) : product.price_cents,
        status: rnd() < 0.06 ? 'cancelled' : 'completed',
      });
    }
    rows.sort((a, b) => a.seconds - b.seconds);
    for (const r of rows) {
      const { seconds, ...rest } = r;
      const time = `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
      orders.push({ id: orders.length + 1, ordered_at: `${date} ${time}`, ...rest });
    }
  }
  return orders;
}
