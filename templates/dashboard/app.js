import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';

const PUBLIC = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'",
};

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const validDate = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; // rejects 2026-02-30
};

// Shared by every aggregate: completed orders whose timestamp falls on a day in [from, to].
const WHERE = "status = 'completed' AND ordered_at >= ? AND ordered_at < date(?, '+1 day')";
const REVENUE = 'COALESCE(SUM(o.quantity * o.unit_price_cents), 0)';

export function createServer(dbPath) {
  const db = openDb(dbPath);
  const q = {
    range: db.prepare('SELECT substr(MIN(ordered_at), 1, 10) AS min, substr(MAX(ordered_at), 1, 10) AS max FROM orders'),
    kpis: db.prepare(
      `SELECT ${REVENUE} AS revenue_cents, COUNT(*) AS orders, COALESCE(SUM(o.quantity), 0) AS units,
              CASE WHEN COUNT(*) = 0 THEN 0 ELSE CAST(ROUND(1.0 * SUM(o.quantity * o.unit_price_cents) / COUNT(*)) AS INTEGER) END AS aov_cents
       FROM orders o WHERE ${WHERE}`),
    series: db.prepare(
      `SELECT substr(ordered_at, 1, 10) AS date, ${REVENUE} AS revenue_cents, COUNT(*) AS orders
       FROM orders o WHERE ${WHERE} GROUP BY date ORDER BY date`),
    top: db.prepare(
      `SELECT p.id AS product_id, p.name, p.category, SUM(o.quantity) AS units, COUNT(*) AS orders, ${REVENUE} AS revenue_cents
       FROM orders o JOIN products p ON p.id = o.product_id WHERE ${WHERE}
       GROUP BY p.id ORDER BY revenue_cents DESC, p.id LIMIT ?`),
  };

  function dates(url) {
    const { min, max } = q.range.get();
    const from = url.searchParams.get('from') ?? min, to = url.searchParams.get('to') ?? max;
    for (const [k, v] of [['from', from], ['to', to]]) {
      if (v !== null && !validDate(v)) throw new HttpError(400, `${k} must be a valid date in YYYY-MM-DD format`);
    }
    if (from > to) throw new HttpError(400, 'from must not be after to');
    return [from ?? '1970-01-01', to ?? '1970-01-01'];
  }

  const send = (res, status, data) => {
    res.writeHead(status, { ...SECURITY, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
  };

  function api(req, res, url) {
    if (req.method !== 'GET') throw new HttpError(405, 'Method not allowed');
    switch (url.pathname) {
      case '/api/range': return send(res, 200, q.range.get());
      case '/api/kpis': { const [from, to] = dates(url); return send(res, 200, { from, to, ...q.kpis.get(from, to) }); }
      case '/api/timeseries': { const [from, to] = dates(url); return send(res, 200, { from, to, points: q.series.all(from, to) }); }
      case '/api/top-products': {
        const [from, to] = dates(url);
        const raw = url.searchParams.get('limit') ?? '10';
        if (!/^\d+$/.test(raw) || +raw < 1 || +raw > 100) throw new HttpError(400, 'limit must be an integer from 1 to 100');
        return send(res, 200, { from, to, products: q.top.all(from, to, +raw) });
      }
      default: throw new HttpError(404, 'Not found');
    }
  }

  async function serveStatic(req, res, pathname) {
    const file = join(PUBLIC, normalize(decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!file.startsWith(PUBLIC) || !TYPES[extname(file)]) throw new HttpError(404, 'Not found');
    try {
      const data = await readFile(file);
      res.writeHead(200, { ...SECURITY, 'Content-Type': TYPES[extname(file)] });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch { throw new HttpError(404, 'Not found'); }
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) return api(req, res, url);
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');
      await serveStatic(req, res, url.pathname);
    } catch (err) {
      if (err instanceof HttpError) return send(res, err.status, { error: err.message });
      console.error(err);
      send(res, 500, { error: 'Internal server error' });
    }
  });
  server.db = db;
  server.on('close', () => db.close());
  return server;
}
