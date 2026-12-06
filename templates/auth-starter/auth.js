import { randomBytes, scrypt, createHash, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEYLEN = 64;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEYLEN);
  return `scrypt:${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  const [alg, salt, hash] = stored.split(':');
  if (alg !== 'scrypt') return false;
  const key = await scryptAsync(password, Buffer.from(salt, 'hex'), KEYLEN);
  return timingSafeEqual(key, Buffer.from(hash, 'hex'));
}

export const newToken = () => randomBytes(32).toString('base64url');
export const sha256 = (s) => createHash('sha256').update(s).digest('hex');

export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

export function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

// ponytail: in-memory and per-process; swap for a shared store (Redis/SQLite) before running >1 instance.
export function createLimiter({ max, windowMs, now }) {
  const hits = new Map();
  return {
    retryAfter(key) {
      const e = hits.get(key);
      if (!e || e.reset <= now()) { hits.delete(key); return 0; }
      return e.count >= max ? Math.ceil((e.reset - now()) / 1000) : 0;
    },
    fail(key) {
      if (hits.size > 10_000) for (const [k, v] of hits) if (v.reset <= now()) hits.delete(k);
      const e = hits.get(key);
      if (!e || e.reset <= now()) hits.set(key, { count: 1, reset: now() + windowMs });
      else e.count++;
    },
    clear: (key) => hits.delete(key),
  };
}
