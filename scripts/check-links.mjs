#!/usr/bin/env node
// Checks external URLs in data/resources/*.json and Markdown files. Network-dependent, so CI runs it
// on a schedule rather than on every push. Usage: node scripts/check-links.mjs [--json] [--strict]
// 401/403/429 count as "reachable but blocks bots", not broken. --strict fails on broken links.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'templates']);
const walk = (d) => readdirSync(d).flatMap((f) => (SKIP_DIRS.has(f) ? [] : statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

const urls = new Map(); // url -> first file seen
for (const f of walk(ROOT).filter((f) => /\.(md|json)$/.test(f) && !f.endsWith('package-lock.json'))) {
  for (const [u] of readFileSync(f, 'utf8').matchAll(/https?:\/\/[^\s)"'<>`\]|]+/g)) {
    const url = u.replace(/[.,;:\\]+$/, ''); // trailing backslash comes from JSON-escaped quotes
    if (/localhost|127\.0\.0\.1|example\.(com|org)|\.test(\/|$)|<|\{/.test(url)) continue;
    if (url.includes('github.com/aspire488/agent-engineering-toolkit')) continue; // this repo; GitHub checks itself
    if (!urls.has(url)) urls.set(url, relative(ROOT, f));
  }
}

async function check(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'agent-engineering-toolkit-linkcheck' } });
      if (res.ok) return { url, status: res.status, state: 'ok' };
      if ([401, 403, 405, 429].includes(res.status)) // 405: API endpoints such as MCP servers reject GET/HEAD
        return { url, status: res.status, state: 'blocked' };
      if (method === 'GET') return { url, status: res.status, state: 'broken' };
    } catch (e) { if (method === 'GET') return { url, status: 0, state: 'broken', error: e.cause?.code || e.name }; }
  }
}

const list = [...urls.keys()];
const results = [];
for (let i = 0; i < list.length; i += 8) results.push(...await Promise.all(list.slice(i, i + 8).map(check)));
if (process.argv.includes('--json')) console.log(JSON.stringify(results, null, 2));
else {
  for (const r of results.filter((r) => r.state !== 'ok')) console.log(`${r.state.padEnd(8)} ${String(r.status).padEnd(4)} ${r.url}  (${urls.get(r.url)})${r.error ? ` ${r.error}` : ''}`);
  const c = (s) => results.filter((r) => r.state === s).length;
  console.log(`${results.length} URLs: ${c('ok')} ok, ${c('blocked')} blocked-for-bots, ${c('broken')} broken.`);
}
process.exit(process.argv.includes('--strict') && results.some((r) => r.state === 'broken') ? 1 : 0);
