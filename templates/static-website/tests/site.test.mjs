import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.mjs';

const PAGES = ['/', '/about.html', '/contact.html'];
let base;
before(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.closeAllConnections(); server.close(); });

const get = async (p) => { const r = await fetch(base + p); return { status: r.status, text: await r.text() }; };
const raw = (path) => new Promise((ok, fail) => http.get(
  { host: '127.0.0.1', port: server.address().port, path },
  (r) => { let b = ''; r.on('data', (d) => (b += d)); r.on('end', () => ok({ status: r.statusCode, body: b })); },
).on('error', fail));

for (const page of PAGES) {
  test(`${page}: 200, landmarks, one h1, img alt`, async () => {
    const { status, text } = await get(page);
    assert.equal(status, 200);
    assert.match(text, /<main[\s>]/);
    assert.match(text, /<nav[\s>]/);
    assert.equal((text.match(/<h1[\s>]/g) ?? []).length, 1, 'exactly one h1');
    for (const img of text.match(/<img\b[^>]*>/g) ?? []) assert.match(img, /\salt="/, img);
  });

  test(`${page}: internal links and assets resolve`, async () => {
    const { text } = await get(page);
    const refs = [...text.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1])
      .filter((u) => !/^(https?:|mailto:|tel:|\/\/)/.test(u));
    for (const ref of refs) {
      const url = new URL(ref, base + page);
      const { status, text: body } = await get(url.pathname);
      assert.equal(status, 200, `${ref} on ${page}`);
      if (url.hash && url.pathname.endsWith('.html') || url.hash && url.pathname === '/')
        assert.ok(body.includes(`id="${url.hash.slice(1)}"`), `anchor ${ref} on ${page}`);
    }
  });
}

test('path traversal is refused', async () => {
  for (const p of ['/../package.json', '/%2e%2e/package.json', '/..%2fpackage.json', '/..%5cpackage.json']) {
    const r = await raw(p);
    assert.ok([400, 403, 404].includes(r.status), `${p} -> ${r.status}`);
    assert.ok(!r.body.includes('"scripts"'), `${p} leaked package.json`);
  }
});
