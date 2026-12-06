#!/usr/bin/env node
// Deterministic repository validation: skills (Agent Skills spec), agents, evals, plugin metadata,
// templates and generated-file drift. Exit 1 on any error. Usage: node scripts/validate.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, validSkillName } from '../lib/frontmatter.mjs';
import { PROFILES, EFFORTS, PLATFORMS } from '../lib/adapters.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const errors = []; const warnings = [];
const err = (m) => errors.push(m); const warn = (m) => warnings.push(m);
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

// Skills
const skills = readdirSync(join(ROOT, 'skills')).filter((d) => statSync(join(ROOT, 'skills', d)).isDirectory());
for (const s of skills) {
  const base = join(ROOT, 'skills', s);
  if (!existsSync(join(base, 'SKILL.md'))) { err(`skills/${s}: missing SKILL.md`); continue; }
  const text = read(`skills/${s}/SKILL.md`);
  let fm;
  try { fm = parseFrontmatter(text); } catch (e) { err(`skills/${s}: ${e.message}`); continue; }
  const d = fm.data;
  if (!d) { err(`skills/${s}: no frontmatter`); continue; }
  if (!validSkillName(d.name)) err(`skills/${s}: invalid name "${d.name}"`);
  if (d.name !== s) err(`skills/${s}: name "${d.name}" does not match directory`);
  if (!d.description || d.description.length > 1024) err(`skills/${s}: description must be 1-1024 chars (has ${d.description?.length ?? 0})`);
  if (d.description && !/\buse (when|for|this|it)\b/i.test(d.description)) warn(`skills/${s}: description should say when to use it`);
  if (d.license !== 'MIT') err(`skills/${s}: license must be MIT`);
  if (!d.metadata?.version || !d.metadata?.domain) err(`skills/${s}: metadata.version and metadata.domain required`);
  const allowed = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
  for (const k of Object.keys(d)) if (!allowed.has(k)) err(`skills/${s}: frontmatter key "${k}" is not in the Agent Skills spec`);
  const lines = text.split('\n').length;
  if (lines > 500) err(`skills/${s}: SKILL.md has ${lines} lines (max 500)`); else if (lines > 300) warn(`skills/${s}: SKILL.md has ${lines} lines`);
  if (!existsSync(join(base, 'references/resources.md'))) err(`skills/${s}: references/resources.md missing (run npm run resources)`);
  // Every relative link and scripts/ reference must resolve inside the skill (skills are installed standalone).
  for (const f of walk(base).filter((f) => f.endsWith('.md'))) {
    const body = readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const [, link] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(link)) continue;
      const target = resolve(dirname(f), link.split('#')[0]);
      if (relative(base, target).startsWith('..')) err(`${relative(ROOT, f)}: link "${link}" leaves the skill directory`);
      else if (!existsSync(target)) err(`${relative(ROOT, f)}: broken link "${link}"`);
    }
  }
  for (const [, p] of text.matchAll(/`(?:node |python3? )?(scripts\/[\w./-]+)/g)) if (!existsSync(join(base, p))) err(`skills/${s}: references ${p} which does not exist`);
  // Evals
  const ev = `evals/${s}.json`;
  if (!existsSync(join(ROOT, ev))) err(`${ev}: missing`);
  else {
    try {
      const e = JSON.parse(read(ev));
      if (e.skill !== s) err(`${ev}: skill field mismatch`);
      if ((e.should_trigger?.length ?? 0) < 3 || (e.should_not_trigger?.length ?? 0) < 2 || (e.tasks?.length ?? 0) < 2) err(`${ev}: needs >=3 should_trigger, >=2 should_not_trigger, >=2 tasks`);
    } catch (x) { err(`${ev}: ${x.message}`); }
  }
}

// Duplicate descriptions are a sign of overlapping triggers.
const descs = skills.map((s) => existsSync(join(ROOT, 'skills', s, 'SKILL.md')) && parseFrontmatter(read(`skills/${s}/SKILL.md`)).data?.description);
descs.forEach((d, i) => descs.forEach((e, j) => { if (i < j && d && d === e) err(`skills ${skills[i]} and ${skills[j]} share a description`); }));

// Agents
const CLAUDE_TOOLS = new Set(['Read', 'Grep', 'Glob', 'Edit', 'Write', 'Bash', 'WebFetch', 'WebSearch']);
for (const f of readdirSync(join(ROOT, 'agents')).filter((f) => f.endsWith('.md'))) {
  const { data: a } = parseFrontmatter(read(`agents/${f}`));
  const where = `agents/${f}`;
  if (!a) { err(`${where}: no frontmatter`); continue; }
  if (a.name !== f.replace(/\.md$/, '')) err(`${where}: name must match filename`);
  if (!a.description) err(`${where}: description required`);
  if (!PROFILES.includes(a.profile)) err(`${where}: profile must be one of ${PROFILES.join(', ')}`);
  if (a.model !== PLATFORMS.claude.models[a.profile]) err(`${where}: model "${a.model}" must be "${PLATFORMS.claude.models[a.profile]}" for profile ${a.profile}`);
  if (!EFFORTS.includes(a.effort)) err(`${where}: effort must be one of ${EFFORTS.join(', ')}`);
  if (a.tools) for (const t of a.tools.split(',').map((x) => x.trim())) if (!CLAUDE_TOOLS.has(t)) err(`${where}: unknown tool "${t}"`);
  for (const s of a.skills ?? []) if (!skills.includes(s)) err(`${where}: references unknown skill "${s}"`);
}

// Plugin metadata
for (const p of ['.claude-plugin/plugin.json', '.claude-plugin/marketplace.json']) {
  if (!existsSync(join(ROOT, p))) { err(`${p}: missing`); continue; }
  try { const j = JSON.parse(read(p)); if (!j.name) err(`${p}: name required`); } catch (e) { err(`${p}: ${e.message}`); }
}
const pkg = JSON.parse(read('package.json'));
const plugin = existsSync(join(ROOT, '.claude-plugin/plugin.json')) ? JSON.parse(read('.claude-plugin/plugin.json')) : {};
if (plugin.version && plugin.version !== pkg.version) err(`plugin.json version ${plugin.version} != package.json ${pkg.version}`);

// Templates
for (const t of readdirSync(join(ROOT, 'templates'))) {
  const base = `templates/${t}`;
  if (!statSync(join(ROOT, base)).isDirectory()) continue;
  if (!existsSync(join(ROOT, base, 'README.md'))) err(`${base}: README.md missing`);
  if (!existsSync(join(ROOT, base, 'package.json'))) { err(`${base}: package.json missing`); continue; }
  if (!JSON.parse(read(`${base}/package.json`)).scripts?.test) err(`${base}: no test script`);
}

// Generated files must be current.
for (const script of ['sync-shared.mjs', 'build-resources.mjs']) {
  try { execFileSync(process.execPath, [join(ROOT, 'scripts', script), '--check'], { stdio: 'pipe' }); }
  catch (e) { err(`${script} --check: ${String(e.stderr).trim()}`); }
}

warnings.forEach((w) => console.log(`warn  ${w}`));
errors.forEach((e) => console.error(`error ${e}`));
console.log(`${skills.length} skills, ${readdirSync(join(ROOT, 'agents')).length} agents checked: ${errors.length} error(s), ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
