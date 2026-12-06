#!/usr/bin/env node
// Single source of truth: data/resources/*.json -> docs/resource-directory.md and skills/*/references/resources.md.
// Usage: node scripts/build-resources.mjs [--check]   (--check fails if generated files are stale)
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const load = (f) => JSON.parse(readFileSync(join(ROOT, 'data/resources', f), 'utf8'));
const resources = ['design.json', 'build.json', 'quality.json'].filter((f) => existsSync(join(ROOT, 'data/resources', f))).flatMap(load);
const integrations = existsSync(join(ROOT, 'data/resources/integrations.json')) ? load('integrations.json') : [];

// Which resource slices each skill's resources.md shows.
const SKILL_SLICES = {
  'design-research': { domains: ['design'], categories: ['gallery', 'hidden-gallery', 'landing', 'product-ux', 'typography', 'studio'], integrations: /design/ },
  'frontend-engineering': { domains: ['design'], categories: ['component-library', 'motion', 'asset', 'tool'], integrations: /frontend|design|browser|library-docs/ },
  'ui-ux-design-systems': { domains: ['design'], categories: ['typography', 'product-ux', 'component-library'], integrations: /design/ },
  'backend-api-engineering': { domains: ['backend'], integrations: /library-docs|backend/ },
  'database-engineering': { domains: ['database'], integrations: /backend-database/ },
  'fullstack-app-development': { domains: ['fullstack', 'database'], integrations: /backend-database|deploy/ },
  'starter-projects': { domains: ['fullstack'], integrations: /deploy-hosting/ },
  'ai-llm-engineering': { domains: ['ai-llm'], integrations: /library-docs|web-scraping/ },
  'product-marketing-growth': { domains: ['marketing'] },
  'debugging-root-cause': { domains: ['debugging'], integrations: /error-monitoring|browser-debugging/ },
  'testing-qa': { domains: ['testing'], integrations: /browser/ },
  'application-security': { domains: ['security'], integrations: /security|source-control/ },
  'devops-deployment': { domains: ['devops'], integrations: /deploy|source-control/ },
  'performance-engineering': { domains: ['performance'], integrations: /browser-debugging/ },
  'technical-documentation': { domains: ['docs'] },
  'model-routing-orchestration': { domains: ['agent-skills'] },
};

const LABEL = { verified: 'Verified', partial: 'Partially verified', unavailable: 'Unavailable', deprecated: 'Deprecated' };
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const row = (r) => `| [${esc(r.name)}](${r.url}) | ${esc(r.category)} | ${esc(r.provides) || '_not verified_'} | ${esc(r.access)} | ${esc(r.licence)} | ${LABEL[r.status] ?? esc(r.status)} |`;
const table = (rows) => ['| Resource | Category | What it provides | Access | Licence | Status |', '|---|---|---|---|---|---|', ...rows.map(row)].join('\n');
const intTable = (rows) => ['| Integration | Transport | Auth | Access | Risks | Status |', '|---|---|---|---|---|---|',
  ...rows.map((i) => `| [${esc(i.name)}](${i.url}) | ${esc(i.transport)} | ${esc(i.auth)} | ${esc(i.access)} | ${esc(i.risks)} | ${LABEL[i.status] ?? esc(i.status)} |`)].join('\n');
const LEGEND = 'Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.';
const sortRes = (a, b) => (a.status === b.status ? a.name.localeCompare(b.name) : a.status === 'verified' ? -1 : 1);

const outputs = {};
const dates = [...new Set(resources.map((r) => r.verified).filter(Boolean))].sort();
let doc = `# Resource directory\n\n_Generated from \`data/resources/*.json\` by \`scripts/build-resources.mjs\`. Do not edit by hand. Last research date: ${dates.at(-1) ?? 'n/a'}._\n\n${LEGEND}\n`;
for (const domain of [...new Set(resources.map((r) => r.domain))]) {
  doc += `\n## ${domain}\n\n${table(resources.filter((r) => r.domain === domain).sort(sortRes))}\n`;
}
if (integrations.length) doc += `\n## Optional MCP and tool integrations\n\n${intTable(integrations)}\n\nInstall commands per host are recorded in \`data/resources/integrations.json\`. Verify them against the provider's current docs before running.\n`;
outputs['docs/resource-directory.md'] = doc;

for (const [skill, s] of Object.entries(SKILL_SLICES)) {
  if (!existsSync(join(ROOT, 'skills', skill))) continue;
  const rows = resources.filter((r) => s.domains.includes(r.domain) && (!s.categories || s.categories.includes(r.category)) && r.status !== 'deprecated').sort(sortRes);
  const ints = s.integrations ? integrations.filter((i) => s.integrations.test(i.domain)) : [];
  let md = `# Curated resources\n\n_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._\n\n${LEGEND}\n\n${rows.length ? table(rows) : '_No resources catalogued for this skill yet._'}\n`;
  if (ints.length) md += `\n## Optional integrations\n\nUse only if your host already has them configured. Never sign up or pay on the user's behalf.\n\n${intTable(ints)}\n`;
  outputs[`skills/${skill}/references/resources.md`] = md;
}

const check = process.argv.includes('--check');
let stale = 0;
for (const [rel, content] of Object.entries(outputs)) {
  const p = join(ROOT, rel);
  const current = existsSync(p) ? readFileSync(p, 'utf8') : null;
  if (current === content) continue;
  if (check) { console.error(`stale: ${rel}`); stale++; } else { writeFileSync(p, content); console.log(`wrote ${rel}`); }
}
if (stale) { console.error('Run: node scripts/build-resources.mjs'); process.exit(1); }
