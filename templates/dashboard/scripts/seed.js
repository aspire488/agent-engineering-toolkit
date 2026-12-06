import { fileURLToPath } from 'node:url';
import { openDb } from '../db.js';
import { PRODUCTS, generateOrders } from './generate.js';

/** Replaces all products/orders with deterministic SAMPLE data. Returns the number of orders. */
export function seedDb(db, opts) {
  const orders = generateOrders(opts);
  const addProduct = db.prepare('INSERT INTO products (id, name, category, price_cents) VALUES (?, ?, ?, ?)');
  const addOrder = db.prepare('INSERT INTO orders (id, ordered_at, product_id, quantity, unit_price_cents, status) VALUES (?, ?, ?, ?, ?, ?)');
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM orders; DELETE FROM products;');
    for (const p of PRODUCTS) addProduct.run(p.id, p.name, p.category, p.price_cents);
    for (const o of orders) addOrder.run(o.id, o.ordered_at, o.product_id, o.quantity, o.unit_price_cents, o.status);
    db.exec('COMMIT');
  } catch (err) { db.exec('ROLLBACK'); throw err; }
  return orders.length;
}

export function seedIfEmpty(db) {
  if (db.prepare('SELECT count(*) AS n FROM orders').get().n === 0) return seedDb(db);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { process.loadEnvFile(); } catch { /* optional */ }
  const db = openDb(process.env.DATABASE_PATH ?? './data/store.db');
  console.log(`Seeded ${seedDb(db)} SAMPLE orders (fictional store, seed 42).`);
  db.close();
}
