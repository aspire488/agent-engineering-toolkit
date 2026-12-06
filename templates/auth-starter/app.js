import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { hashPassword, verifyPassword, newToken, sha256, safeEqual, parseCookies, createLimiter } from './auth.js';

const PUBLIC = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; form-action 'self'",
};

class HttpError extends Error {
  constructor(status, message, details, headers) { super(message); this.status = status; this.details = details; this.headers = headers; }
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    if ((size += c.length) > 50_000) throw new HttpError(413, 'Request body too large');
    chunks.push(c);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch { throw new HttpError(400, 'Invalid JSON body'); }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Body must be a JSON object');
  return body;
}

const isStr = (v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max;

function parseNote(body, partial) {
  const errors = {}, out = {};
  for (const k of Object.keys(body)) if (k !== 'title' && k !== 'body') errors[k] = 'unknown field';
  if ('title' in body) { if (isStr(body.title.trim?.() ?? body.title, 1, 120)) out.title = body.title.trim(); else errors.title = 'must be a string of 1-120 characters'; }
  else if (!partial) errors.title = 'is required';
  if ('body' in body) { if (isStr(body.body, 0, 10_000)) out.body = body.body; else errors.body = 'must be a string of at most 10000 characters'; }
  if (partial && !Object.keys(body).length) errors._ = 'provide at least one field to update';
  if (Object.keys(errors).length) throw new HttpError(400, 'Validation failed', errors);
  return out;
}

export function createServer(dbPath, opts = {}) {
  const {
    sessionTtlMs = 7 * 24 * 3600 * 1000,
    now = Date.now,
    loginMaxAttempts = 5,
    loginWindowMs = 15 * 60 * 1000,
    production = process.env.NODE_ENV === 'production',
  } = opts;
  const db = openDb(dbPath);
  const limiter = createLimiter({ max: loginMaxAttempts, windowMs: loginWindowMs, now });
  const q = {
    userByEmail: db.prepare('SELECT id, email, password_hash FROM users WHERE email = ?'),
    addUser: db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?) RETURNING id, email'),
    addSession: db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)'),
    session: db.prepare('SELECT s.expires_at, u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?'),
    delSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
    purge: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
    list: db.prepare('SELECT id, title, body, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC, id DESC'),
    get: db.prepare('SELECT id, title, body, updated_at FROM notes WHERE id = ? AND user_id = ?'),
    add: db.prepare('INSERT INTO notes (user_id, title, body) VALUES (?, ?, ?) RETURNING id, title, body, updated_at'),
    del: db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?'),
  };
  let dummyHash; // verified against when the email is unknown, so timing does not reveal which emails exist

  const flags = () => `Path=/; SameSite=Lax${production ? '; Secure' : ''}`;
  const sessionCookie = (token, maxAgeS) => `sid=${token}; HttpOnly; Max-Age=${maxAgeS}; ${flags()}`;

  function currentUser(req) {
    const token = parseCookies(req.headers.cookie).sid;
    if (!token) return null;
    const hash = sha256(token);
    const row = q.session.get(hash);
    if (!row) return null;
    if (row.expires_at <= now()) { q.delSession.run(hash); return null; }
    return { id: row.id, email: row.email };
  }

  function startSession(userId, res) {
    q.purge.run(now());
    const token = newToken();
    q.addSession.run(sha256(token), userId, now() + sessionTtlMs);
    res.cookies.push(sessionCookie(token, Math.floor(sessionTtlMs / 1000)));
  }

  // Double-submit cookie: the csrf cookie (readable by our JS) must equal the X-CSRF-Token header.
  function checkCsrf(req) {
    const cookie = parseCookies(req.headers.cookie).csrf;
    const header = req.headers['x-csrf-token'];
    if (!cookie || !header || !safeEqual(cookie, header)) throw new HttpError(403, 'Missing or invalid CSRF token');
  }

  const send = (res, status, data, headers = {}) => {
    res.writeHead(status, {
      ...SECURITY, 'Content-Type': 'application/json; charset=utf-8', ...headers,
      ...(res.cookies.length && { 'Set-Cookie': res.cookies }),
    });
    res.end(data === undefined ? undefined : JSON.stringify(data));
  };

  const credentials = (body) => {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const errors = {};
    if (!/^[^\s@]{1,64}@[^\s@]{1,255}$/.test(email) || email.length > 254) errors.email = 'must be a valid email address';
    if (!isStr(body.password, 8, 128)) errors.password = 'must be 8-128 characters';
    return { email, password: body.password, errors };
  };

  async function api(req, res, url) {
    const path = url.pathname, method = req.method;
    if (path === '/api/csrf' && method === 'GET') {
      let token = parseCookies(req.headers.cookie).csrf;
      if (!token) { token = newToken(); res.cookies.push(`csrf=${token}; ${flags()}`); }
      return send(res, 200, { csrfToken: token });
    }
    if (method !== 'GET' && method !== 'HEAD') checkCsrf(req);

    if (path === '/api/signup' && method === 'POST') {
      const { email, password, errors } = credentials(await readJson(req));
      if (Object.keys(errors).length) throw new HttpError(400, 'Validation failed', errors);
      if (q.userByEmail.get(email)) throw new HttpError(409, 'Validation failed', { email: 'is already registered' });
      const user = q.addUser.get(email, await hashPassword(password));
      startSession(user.id, res);
      return send(res, 201, { user });
    }
    if (path === '/api/login' && method === 'POST') {
      const { email, password, errors } = credentials(await readJson(req));
      if (Object.keys(errors).length) throw new HttpError(400, 'Validation failed', errors);
      const key = `${req.socket.remoteAddress}|${email}`;
      const wait = limiter.retryAfter(key);
      if (wait) throw new HttpError(429, 'Too many login attempts. Try again later.', undefined, { 'Retry-After': String(wait) });
      // Count the attempt before any await, so concurrent requests cannot all pass the check above.
      limiter.fail(key);
      const user = q.userByEmail.get(email);
      dummyHash ??= await hashPassword('dummy-password');
      const ok = await verifyPassword(password, user?.password_hash ?? dummyHash);
      if (!user || !ok) throw new HttpError(401, 'Invalid email or password');
      limiter.clear(key);
      startSession(user.id, res);
      return send(res, 200, { user: { id: user.id, email: user.email } });
    }
    if (path === '/api/logout' && method === 'POST') {
      const token = parseCookies(req.headers.cookie).sid;
      if (token) q.delSession.run(sha256(token));
      res.cookies.push(sessionCookie('', 0));
      return send(res, 204);
    }

    const user = currentUser(req);
    if (!user) throw new HttpError(401, 'Not signed in');
    if (path === '/api/me' && method === 'GET') return send(res, 200, { user });

    const m = path.match(/^\/api\/notes(?:\/([^/]+))?$/);
    if (!m) throw new HttpError(404, 'Not found');
    if (!m[1]) {
      if (method === 'GET') return send(res, 200, { notes: q.list.all(user.id) });
      if (method === 'POST') {
        const v = parseNote(await readJson(req), false);
        return send(res, 201, q.add.get(user.id, v.title, v.body ?? ''));
      }
      throw new HttpError(405, 'Method not allowed');
    }
    // Every note query below filters on user_id, so another user's id is indistinguishable from a missing one.
    const id = /^\d+$/.test(m[1]) ? Number(m[1]) : -1;
    if (!q.get.get(id, user.id)) throw new HttpError(404, 'Note not found');
    if (method === 'GET') return send(res, 200, q.get.get(id, user.id));
    if (method === 'DELETE') { q.del.run(id, user.id); return send(res, 204); }
    if (method === 'PATCH') {
      const v = parseNote(await readJson(req), true);
      const cols = Object.keys(v); // whitelisted by parseNote
      const row = db.prepare(
        `UPDATE notes SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
         WHERE id = ? AND user_id = ? RETURNING id, title, body, updated_at`,
      ).get(...cols.map((c) => v[c]), id, user.id);
      return send(res, 200, row);
    }
    throw new HttpError(405, 'Method not allowed');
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
    res.cookies = [];
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');
      await serveStatic(req, res, url.pathname);
    } catch (err) {
      if (err instanceof HttpError) return send(res, err.status, { error: err.message, ...(err.details && { details: err.details }) }, err.headers);
      console.error(err);
      send(res, 500, { error: 'Internal server error' });
    }
  });
  server.db = db;
  server.on('close', () => db.close());
  return server;
}
