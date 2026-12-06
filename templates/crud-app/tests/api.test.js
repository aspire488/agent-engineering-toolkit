import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../app.js';
import { migrate } from '../db.js';

let server, base, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'crud-'));
  server = createServer(join(dir, 'test.db'));
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((r) => server.close(r));
  rmSync(dir, { recursive: true, force: true });
});

const call = async (method, path, body, raw) => {
  const res = await fetch(base + path, { method, headers: body || raw ? { 'content-type': 'application/json' } : {}, body: raw ?? (body && JSON.stringify(body)) });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

test('migrations are idempotent', () => {
  migrate(server.db);
  migrate(server.db);
  assert.equal(server.db.prepare('SELECT count(*) AS n FROM schema_migrations').get().n, 1);
});

test('serves the UI', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /<dialog/);
  // raw request with encoded traversal; must never reach files outside public/
  const status = await new Promise((r) => http.get({ port: server.address().port, path: '/..%2f..%2fpackage.json' }, (res) => { res.resume(); r(res.statusCode); }));
  assert.equal(status, 404);
});

test('create, read, update, delete', async () => {
  const c = await call('POST', '/api/items', { name: 'Widget', sku: 'W-1', quantity: 5, location: 'A1' });
  assert.equal(c.status, 201);
  assert.equal(c.body.quantity, 5);
  const id = c.body.id;
  assert.equal((await call('GET', `/api/items/${id}`)).body.sku, 'W-1');
  const p = await call('PATCH', `/api/items/${id}`, { quantity: 9 });
  assert.equal(p.status, 200);
  assert.equal(p.body.quantity, 9);
  assert.equal(p.body.name, 'Widget');
  assert.equal((await call('DELETE', `/api/items/${id}`)).status, 204);
  assert.equal((await call('GET', `/api/items/${id}`)).status, 404);
});

test('validation returns clear 400s', async () => {
  for (const [body, field] of [
    [{ sku: 'X' }, 'name'],
    [{ name: 'X' }, 'sku'],
    [{ name: 'X', sku: 'bad sku!' }, 'sku'],
    [{ name: 'X', sku: 'X1', quantity: -1 }, 'quantity'],
    [{ name: 'X', sku: 'X1', quantity: 1.5 }, 'quantity'],
    [{ name: 'X', sku: 'X1', quantity: '3' }, 'quantity'],
    [{ name: 'X', sku: 'X1', nope: 1 }, 'nope'],
  ]) {
    const r = await call('POST', '/api/items', body);
    assert.equal(r.status, 400, JSON.stringify(body));
    assert.ok(r.body.details[field], `details.${field}`);
  }
  assert.equal((await call('POST', '/api/items', null, '{not json')).status, 400);
  assert.equal((await call('POST', '/api/items', [])).status, 400);
  const { body } = await call('POST', '/api/items', { name: 'V', sku: 'V-1' });
  assert.equal((await call('PATCH', `/api/items/${body.id}`, {})).status, 400);
  assert.equal((await call('PATCH', `/api/items/${body.id}`, { quantity: -3 })).status, 400);
});

test('duplicate sku is 409, unknown id is 404', async () => {
  await call('POST', '/api/items', { name: 'A', sku: 'DUP' });
  const r = await call('POST', '/api/items', { name: 'B', sku: 'DUP' });
  assert.equal(r.status, 409);
  assert.equal((await call('GET', '/api/items/999999')).status, 404);
  assert.equal((await call('GET', '/api/items/abc')).status, 404);
  assert.equal((await call('PATCH', '/api/items/999999', { quantity: 1 })).status, 404);
  assert.equal((await call('DELETE', '/api/items/999999')).status, 404);
  assert.equal((await call('GET', '/api/nope')).status, 404);
});

test('search is parameterised and escapes LIKE wildcards', async () => {
  await call('POST', '/api/items', { name: 'Blue Mug', sku: 'MUG-B', location: 'Shelf 2' });
  await call('POST', '/api/items', { name: '100% Cotton', sku: 'COT-1' });
  const names = async (q) => (await call('GET', `/api/items?q=${encodeURIComponent(q)}`)).body.items.map((i) => i.name);
  assert.deepEqual(await names('mug'), ['Blue Mug']);
  assert.deepEqual(await names('shelf 2'), ['Blue Mug']);
  assert.deepEqual(await names('%'), ['100% Cotton']);
  assert.deepEqual(await names("' OR 1=1 --"), []);
  assert.ok((await names('')).length >= 3);
  // table still exists after injection attempt
  assert.equal((await call('GET', '/api/items')).status, 200);
});

test('state-changing requests refuse cross-site and non-JSON bodies', async () => {
  const form = await fetch(base + '/api/items', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{"name":"x","sku":"FORM-1","quantity":1}' });
  assert.equal(form.status, 415);
  const cross = await fetch(base + '/api/items', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: JSON.stringify({ name: 'x', sku: 'X-1', quantity: 1 }) });
  assert.equal(cross.status, 403);
  const created = await call('POST', '/api/items', { name: 'Same origin', sku: 'SAME-1', quantity: 1 });
  assert.equal(created.status, 201);
  assert.equal((await fetch(base + `/api/items/${created.body.id}`, { method: 'DELETE', headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
});
