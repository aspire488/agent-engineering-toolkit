#!/usr/bin/env node
// Copies shared/scripts/* into every skill whose SKILL.md references scripts/<file>, so each
// installed skill is self-contained. Usage: node scripts/sync-shared.mjs [--check]
import { readFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const check = process.argv.includes('--check');
let drift = 0;
for (const file of readdirSync(join(ROOT, 'shared/scripts'))) {
  const src = join(ROOT, 'shared/scripts', file);
  for (const skill of readdirSync(join(ROOT, 'skills'))) {
    const md = join(ROOT, 'skills', skill, 'SKILL.md');
    if (!existsSync(md) || !readFileSync(md, 'utf8').includes(`scripts/${file}`)) continue;
    const dest = join(ROOT, 'skills', skill, 'scripts', file);
    if (existsSync(dest) && readFileSync(dest).equals(readFileSync(src))) continue;
    if (check) { console.error(`out of sync: skills/${skill}/scripts/${file}`); drift++; continue; }
    mkdirSync(join(ROOT, 'skills', skill, 'scripts'), { recursive: true });
    copyFileSync(src, dest);
    console.log(`synced skills/${skill}/scripts/${file}`);
  }
}
if (drift) { console.error('Run: node scripts/sync-shared.mjs'); process.exit(1); }
