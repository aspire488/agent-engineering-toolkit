#!/usr/bin/env node
// Deterministic secret scan over git-tracked (or, outside git, all) text files.
// Add "secret-scan:allow" on a line to allow a documented false positive.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const PATTERNS = [
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['Private key', /-----BEGIN (RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
  ['Stripe live key', /\b[sr]k_live_[A-Za-z0-9]{20,}/],
  ['Anthropic key', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI key', /\bsk-(proj-)?[A-Za-z0-9_-]{32,}/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['JWT (e.g. service_role key)', /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}/],
  ['Generic assigned secret', /\b(api[_-]?key|secret|password|token)\s*[:=]\s*["'][A-Za-z0-9_\-\/+=]{24,}["']/i],
];
const SKIP = /(^|\/)(node_modules|\.git|dist|\.aet)\/|package-lock\.json$|\.(png|jpe?g|gif|webp|ico|woff2?|ttf|db)$/;

function files() {
  try { return execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean); }
  catch {
    const out = []; const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); const r = relative(ROOT, p).split('\\').join('/'); if (SKIP.test(r + '/')) continue; statSync(p).isDirectory() ? walk(p) : out.push(r); } };
    walk(ROOT); return out;
  }
}

export function scanText(text) {
  const hits = [];
  text.split('\n').forEach((line, i) => {
    if (line.includes('secret-scan:allow')) return;
    for (const [name, re] of PATTERNS) if (re.test(line)) hits.push({ line: i + 1, name });
  });
  return hits;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let found = 0;
  for (const f of files()) {
    if (SKIP.test(f)) continue;
    let text; try { text = readFileSync(join(ROOT, f), 'utf8'); } catch { continue; }
    for (const h of scanText(text)) { console.error(`${f}:${h.line}: possible ${h.name}`); found++; }
  }
  console.log(found ? `${found} possible secret(s) found.` : 'No secrets found.');
  process.exit(found ? 1 : 0);
}
