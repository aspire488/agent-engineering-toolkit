import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../app.js';
import { hashPassword, verifyPassword } from '../auth.js';

let server, base, dir, clock;

async function start(opts = {}) {
  clock = { t: 1_800_000_000_000 };
  dir = mkdtempSync(join(tmpdir(), 'auth-'));
  server = createServer(join(dir, 'test.db'), { now: () => clock.t, ...opts });
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
}
beforeEach(() => start());
afterEach(async () => {
  await new Promise((r) => server.close(r));
  rmSync(dir, { recursive: true, force: true });
});

// Minimal browser: cookie jar + automatic CSRF header.
class Client {
  jar = new Map();
  last;
  async req(method, path, body, { csrf = true } = {}) {
    if (csrf && !this.jar.has('csrf')) await this.req('GET', '/api/csrf', undefined, { csrf: false });
    const headers = { cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join('; ') };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (csrf && this.jar.has('csrf')) headers['x-csrf-token'] = this.jar.get('csrf');
    const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    this.last = res.headers.getSetCookie();
    for (const c of this.last) {
      const [kv, ...attrs] = c.split('; ');
      const [k, v] = [kv.slice(0, kv.indexOf('=')), kv.slice(kv.indexOf('=') + 1)];
      if (attrs.some((a) => a === 'Max-Age=0') || v === '') this.jar.delete(k); else this.jar.set(k, v);
    }
    const text = await res.text();
    return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
  }
}
const signup = async (email, password = 'correct horse') => {
  const c = new Client();
  const r = await c.req('POST', '/api/signup', { email, password });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return c;
};

test('scrypt hashes use a random salt and verify correctly', async () => {
  const a = await hashPassword('hunter2hunter2'), b = await hashPassword('hunter2hunter2');
  assert.notEqual(a, b);
  assert.ok(await verifyPassword('hunter2hunter2', a));
  assert.ok(!(await verifyPassword('wrong-password', a)));
  assert.doesNotMatch(a, /hunter2/);
});

test('signup, me, logout, login round trip', async () => {
  const c = await signup('Ann@Example.com');
  assert.equal((await c.req('GET', '/api/me')).body.user.email, 'ann@example.com');
  assert.equal((await c.req('POST', '/api/logout')).status, 204);
  assert.equal((await c.req('GET', '/api/me')).status, 401);
  assert.equal((await c.req('POST', '/api/login', { email: 'ann@example.com', password: 'correct horse' })).status, 200);
  assert.equal((await c.req('GET', '/api/me')).status, 200);
  const dup = await new Client().req('POST', '/api/signup', { email: 'ann@example.com', password: 'another one 1' });
  assert.equal(dup.status, 409);
});

test('signup validation and password storage', async () => {
  const c = new Client();
  assert.equal((await c.req('POST', '/api/signup', { email: 'nope', password: 'short' })).status, 400);
  await c.req('POST', '/api/signup', { email: 'p@example.com', password: 'plaintext-check' });
  const row = server.db.prepare('SELECT password_hash FROM users').get();
  assert.match(row.password_hash, /^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
});

test('wrong password and unknown user both fail with 401', async () => {
  await signup('w@example.com');
  const c = new Client();
  const bad = await c.req('POST', '/api/login', { email: 'w@example.com', password: 'not the password' });
  const ghost = await c.req('POST', '/api/login', { email: 'ghost@example.com', password: 'not the password' });
  assert.equal(bad.status, 401);
  assert.equal(ghost.status, 401);
  assert.deepEqual(bad.body, ghost.body);
  assert.equal((await c.req('GET', '/api/me')).status, 401);
});

test('login is rate limited and recovers after the window', async () => {
  await signup('r@example.com');
  const c = new Client();
  for (let i = 0; i < 5; i++) assert.equal((await c.req('POST', '/api/login', { email: 'r@example.com', password: 'wrong-wrong' })).status, 401);
  const blocked = await c.req('POST', '/api/login', { email: 'r@example.com', password: 'correct horse' });
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get('retry-after')) > 0);
  clock.t += 15 * 60 * 1000 + 1;
  assert.equal((await c.req('POST', '/api/login', { email: 'r@example.com', password: 'correct horse' })).status, 200);
});

test('session cookie flags and token storage', async () => {
  const c = new Client();
  await c.req('POST', '/api/signup', { email: 'f@example.com', password: 'flags-test-1' });
  const sid = c.last.find((x) => x.startsWith('sid='));
  assert.match(sid, /HttpOnly/);
  assert.match(sid, /SameSite=Lax/);
  assert.doesNotMatch(sid, /Secure/);
  const token = c.jar.get('sid');
  assert.equal(Buffer.from(token, 'base64url').length, 32);
  const stored = server.db.prepare('SELECT token_hash FROM sessions').all().map((r) => r.token_hash);
  assert.ok(!stored.includes(token), 'raw token must not be stored');
});

test('cookies are Secure in production', async () => {
  await new Promise((r) => server.close(r));
  await start({ production: true });
  const c = new Client();
  await c.req('POST', '/api/signup', { email: 's@example.com', password: 'secure-test-1' });
  assert.match(c.last.find((x) => x.startsWith('sid=')), /; Secure/);
});

test('sessions expire server-side', async () => {
  await new Promise((r) => server.close(r));
  await start({ sessionTtlMs: 60_000 });
  const c = await signup('e@example.com');
  assert.equal((await c.req('GET', '/api/me')).status, 200);
  clock.t += 59_000;
  assert.equal((await c.req('GET', '/api/me')).status, 200);
  clock.t += 2_000;
  assert.equal((await c.req('GET', '/api/me')).status, 401);
  assert.equal(server.db.prepare('SELECT count(*) AS n FROM sessions').get().n, 0, 'expired row deleted');
  assert.equal((await c.req('GET', '/api/notes')).status, 401);
});

test('state-changing requests need a matching CSRF token', async () => {
  const c = await signup('csrf@example.com');
  const noHeader = await c.req('POST', '/api/notes', { title: 'x' }, { csrf: false });
  assert.equal(noHeader.status, 403);
  const forged = await fetch(base + '/api/notes', {
    method: 'POST',
    headers: { cookie: `sid=${c.jar.get('sid')}; csrf=${c.jar.get('csrf')}`, 'x-csrf-token': 'attacker-value', 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'x' }),
  });
  assert.equal(forged.status, 403);
  assert.equal((await c.req('POST', '/api/notes', { title: 'ok' })).status, 201);
  assert.equal((await new Client().req('POST', '/api/login', {}, { csrf: false })).status, 403);
});

test('notes CRUD and validation for the owner', async () => {
  const c = await signup('o@example.com');
  assert.equal((await c.req('POST', '/api/notes', { body: 'no title' })).status, 400);
  assert.equal((await c.req('POST', '/api/notes', { title: 'T', extra: 1 })).status, 400);
  const n = (await c.req('POST', '/api/notes', { title: 'Hello', body: 'World' })).body;
  assert.equal((await c.req('PATCH', `/api/notes/${n.id}`, { body: 'Edited' })).body.body, 'Edited');
  assert.equal((await c.req('GET', '/api/notes')).body.notes.length, 1);
  assert.equal((await c.req('DELETE', `/api/notes/${n.id}`)).status, 204);
  assert.equal((await c.req('GET', `/api/notes/${n.id}`)).status, 404);
});

test("user B cannot read, edit or delete user A's notes", async () => {
  const a = await signup('a@example.com'), b = await signup('b@example.com');
  const note = (await a.req('POST', '/api/notes', { title: 'A secret', body: 'classified' })).body;
  const url = `/api/notes/${note.id}`;

  assert.equal((await b.req('GET', url)).status, 404);
  assert.equal((await b.req('PATCH', url, { title: 'hacked' })).status, 404);
  assert.equal((await b.req('DELETE', url)).status, 404);
  assert.deepEqual((await b.req('GET', '/api/notes')).body.notes, []);

  const still = (await a.req('GET', url)).body;
  assert.equal(still.title, 'A secret');
  assert.equal(still.body, 'classified');
  assert.equal(server.db.prepare('SELECT count(*) AS n FROM notes').get().n, 1);
});

test('anonymous users cannot reach notes', async () => {
  const c = new Client();
  assert.equal((await c.req('GET', '/api/notes')).status, 401);
  assert.equal((await c.req('POST', '/api/notes', { title: 'x' })).status, 401);
});

test('serves the UI with security headers', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('concurrent login attempts cannot exceed the rate limit', async () => {
  await signup('race@example.com');
  const c = new Client();
  const results = await Promise.all(Array.from({ length: 12 }, () => c.req('POST', '/api/login', { email: 'race@example.com', password: 'wrong-wrong' })));
  const counts = results.reduce((m, r) => ({ ...m, [r.status]: (m[r.status] ?? 0) + 1 }), {});
  assert.equal(counts[401], 5, `only the allowed attempts reach password checking: ${JSON.stringify(counts)}`);
  assert.equal(counts[429], 7);
});
