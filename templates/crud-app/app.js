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
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}

const rules = {
  name: [(v) => typeof v === 'string' && v.trim().length >= 1 && v.trim().length <= 100 && v.trim(), 'must be a string of 1-100 characters'],
  sku: [(v) => typeof v === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(v.trim()) && v.trim(), 'must be 1-40 characters: letters, digits, . _ -'],
  quantity: [(v) => Number.isInteger(v) && v >= 0 && v <= 1e9 ? v : false, 'must be an integer >= 0'],
  location: [(v) => typeof v === 'string' && v.trim().length <= 100 ? v.trim() : false, 'must be a string of at most 100 characters'],
};

function parseItem(body, partial) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Body must be a JSON object');
  const errors = {}, out = {};
  for (const k of Object.keys(body)) if (!(k in rules)) errors[k] = 'unknown field';
  for (const [k, [check, msg]] of Object.entries(rules)) {
    if (!(k in body)) {
      if (!partial && (k === 'name' || k === 'sku')) errors[k] = 'is required';
      continue;
    }
    const v = check(body[k]);
    if (v === false) errors[k] = msg; else out[k] = v;
  }
  if (partial && !Object.keys(body).length) errors._ = 'provide at least one field to update';
  if (Object.keys(errors).length) throw new HttpError(400, 'Validation failed', errors);
  return out;
}

async function readJson(req) {
  // A JSON-only body blocks cross-site form posts (forms cannot send application/json without CORS preflight).
  if (!/^application\/json(;|$)/i.test(req.headers['content-type'] ?? '')) throw new HttpError(415, 'Content-Type must be application/json');
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    if ((size += c.length) > 100_000) throw new HttpError(413, 'Request body too large');
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'Invalid JSON body'); }
}

const send = (res, status, data) => {
  const body = data === undefined ? '' : JSON.stringify(data);
  res.writeHead(status, { ...SECURITY, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
};

async function serveStatic(req, res, pathname) {
  const rel = normalize(decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
  const file = join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC) || !TYPES[extname(file)]) return send(res, 404, { error: 'Not found' });
  try {
    const data = await readFile(file);
    res.writeHead(200, { ...SECURITY, 'Content-Type': TYPES[extname(file)] });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { send(res, 404, { error: 'Not found' }); }
}

export function createServer(dbPath) {
  const db = openDb(dbPath);
  const q = {
    get: db.prepare('SELECT * FROM items WHERE id = ?'),
    insert: db.prepare('INSERT INTO items (name, sku, quantity, location) VALUES (?, ?, ?, ?) RETURNING *'),
    delete: db.prepare('DELETE FROM items WHERE id = ?'),
    list: db.prepare(
      `SELECT * FROM items
       WHERE ? = '' OR name LIKE ? ESCAPE '\\' OR sku LIKE ? ESCAPE '\\' OR location LIKE ? ESCAPE '\\'
       ORDER BY name COLLATE NOCASE, id LIMIT 500`),
  };

  async function api(req, res, url) {
    const m = url.pathname.match(/^\/api\/items(?:\/([^/]+))?$/);
    if (!m) throw new HttpError(404, 'Not found');
    const [, rawId] = m;
    if (!['GET', 'HEAD'].includes(req.method)) {
      const origin = req.headers.origin;
      if (req.headers['sec-fetch-site'] === 'cross-site' || (origin && new URL(origin).host !== req.headers.host)) throw new HttpError(403, 'Cross-origin request refused');
    }
    if (!rawId) {
      if (req.method === 'GET') {
        const term = (url.searchParams.get('q') ?? '').trim();
        const like = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
        return send(res, 200, { items: q.list.all(term, like, like, like) });
      }
      if (req.method === 'POST') {
        const v = parseItem(await readJson(req), false);
        return send(res, 201, q.insert.get(v.name, v.sku, v.quantity ?? 0, v.location ?? ''));
      }
      throw new HttpError(405, 'Method not allowed');
    }
    if (!/^\d+$/.test(rawId)) throw new HttpError(404, 'Item not found');
    const id = Number(rawId);
    const item = q.get.get(id);
    if (!item) throw new HttpError(404, 'Item not found');
    if (req.method === 'GET') return send(res, 200, item);
    if (req.method === 'DELETE') { q.delete.run(id); return send(res, 204); }
    if (req.method === 'PATCH') {
      const v = parseItem(await readJson(req), true);
      const cols = Object.keys(v); // keys are whitelisted by parseItem, values stay parameterised
      const row = db.prepare(
        `UPDATE items SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? RETURNING *`,
      ).get(...cols.map((c) => v[c]), id);
      return send(res, 200, row);
    }
    throw new HttpError(405, 'Method not allowed');
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');
      await serveStatic(req, res, url.pathname);
    } catch (err) {
      if (err instanceof HttpError) return send(res, err.status, { error: err.message, ...(err.details && { details: err.details }) });
      if (err?.message?.includes('UNIQUE constraint failed: items.sku')) return send(res, 409, { error: 'Validation failed', details: { sku: 'already exists' } });
      console.error(err);
      send(res, 500, { error: 'Internal server error' });
    }
  });
  server.db = db;
  server.on('close', () => db.close());
  return server;
}
