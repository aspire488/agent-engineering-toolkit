import { readFileSync, readdirSync, existsSync, mkdirSync, cpSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from './frontmatter.mjs';
import { PLATFORMS, AUTO_PLATFORMS } from './adapters.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;

export function loadSkills(root = ROOT) {
  const dir = join(root, 'skills');
  return readdirSync(dir).filter((n) => existsSync(join(dir, n, 'SKILL.md'))).sort().map((name) => {
    const { data } = parseFrontmatter(readFileSync(join(dir, name, 'SKILL.md'), 'utf8'));
    return { name, dir: join(dir, name), description: data?.description ?? '', domain: data?.metadata?.domain ?? '', data };
  });
}

export function loadAgents(root = ROOT) {
  const dir = join(root, 'agents');
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const { data, body } = parseFrontmatter(readFileSync(join(dir, f), 'utf8'));
    const tools = typeof data.tools === 'string' ? data.tools.split(',').map((t) => t.trim()).filter(Boolean) : data.tools;
    return { ...data, tools, skills: data.skills ?? [], body, file: join(dir, f) };
  });
}

const expand = (p, base) => (p.startsWith('~/') ? join(homedir(), p.slice(2)) : join(base, p));

export function hashPath(p) {
  const h = createHash('sha256');
  const walk = (x) => {
    if (statSync(x).isDirectory()) for (const f of readdirSync(x).sort()) { h.update(f); walk(join(x, f)); }
    else h.update(readFileSync(x));
  };
  walk(p);
  return h.digest('hex');
}

// The manifest is a plain file anyone can edit, so never trust its paths: recompute where aet would have written.
export function expectedDest(key, scope, base) {
  const [platform, kind, name] = key.split(':');
  const P = PLATFORMS[platform];
  if (!P || P.manual || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name ?? '')) return null;
  if (kind === 'skill') return expand(`${P.skills[scope]}/${name}`, base);
  if (kind === 'agent') return expand(`${P.agents[scope]}/${name}${P.agents.ext}`, base);
  return null;
}

function manifestPath(scope, base) { return scope === 'user' ? join(homedir(), '.aet', 'manifest.json') : join(base, '.aet', 'manifest.json'); }
export function readManifest(scope, base) {
  const p = manifestPath(scope, base);
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : { version: VERSION, entries: {} };
}
function writeManifest(scope, base, m) {
  const p = manifestPath(scope, base);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(m, null, 2) + '\n');
}

function loadModelOverrides(base, file) {
  const p = file ? resolve(file) : join(base, 'aet.models.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
}

export function resolvePlatforms(agent) {
  if (agent === 'all') return AUTO_PLATFORMS;
  const list = String(agent).split(',').map((s) => s.trim());
  for (const p of list) {
    if (!PLATFORMS[p]) throw new Error(`Unknown agent "${p}". Known: ${Object.keys(PLATFORMS).join(', ')}, all`);
    if (PLATFORMS[p].manual) throw new Error(`${PLATFORMS[p].label}: ${PLATFORMS[p].manual}`);
  }
  return list;
}

// Plans every file operation first so --dry-run and real runs share one code path.
export function plan({ skills: wanted, all, agent = 'claude', scope = 'project', dir = process.cwd(), withAgents = true, modelsFile }) {
  const base = resolve(dir);
  const allSkills = loadSkills();
  const names = all ? allSkills.map((s) => s.name) : wanted;
  if (!names?.length) throw new Error('Name at least one skill, or pass --all.');
  const unknown = names.filter((n) => !allSkills.some((s) => s.name === n));
  if (unknown.length) throw new Error(`Unknown skill(s): ${unknown.join(', ')}. Run "aet list".`);
  const overrides = loadModelOverrides(base, modelsFile);
  const agents = withAgents ? loadAgents().filter((a) => all || a.skills.some((s) => names.includes(s))) : [];
  const ops = []; const notes = []; const chosenSkillDirs = [];
  for (const p of resolvePlatforms(agent)) {
    const P = PLATFORMS[p];
    const own = P.skills[scope];
    const covering = chosenSkillDirs.find((d) => d.rel === own || P.alsoReads[scope].includes(d.rel));
    if (covering) notes.push(`${P.label}: skills already visible via ${covering.rel} (installed for ${covering.platform}); not duplicated.`);
    else {
      chosenSkillDirs.push({ rel: own, platform: P.label });
      for (const n of names) ops.push({ kind: 'skill', platform: p, name: n, src: join(ROOT, 'skills', n), dest: expand(join(own, n).replace(/\\/g, '/'), base) });
    }
    const models = { ...P.models, ...(overrides[p] || {}) };
    for (const a of agents) {
      const model = models[a.profile];
      if (!model && !P.models[a.profile]) notes.push(`${P.label}: no model mapped for profile "${a.profile}" (${a.name}); it inherits the session model. Map it in aet.models.json.`);
      ops.push({ kind: 'agent', platform: p, name: a.name, content: P.render(a, model), dest: expand(`${P.agents[scope]}/${a.name}${P.agents.ext}`, base) });
    }
  }
  return { ops, notes: [...new Set(notes)], base, scope };
}

export function apply({ ops, base, scope }, { dryRun = false, force = false, log = console.log } = {}) {
  const manifest = readManifest(scope, base);
  const result = { written: 0, skipped: 0 };
  for (const op of ops) {
    const key = `${op.platform}:${op.kind}:${op.name}`;
    const prev = manifest.entries[key];
    if (existsSync(op.dest)) {
      const managed = prev && prev.dest === op.dest;
      const modified = managed && prev.hash !== hashPath(op.dest);
      if ((!managed || modified) && !force) {
        log(`skip  ${op.dest} (${managed ? 'modified locally' : 'exists and is not managed by aet'}; use --force to overwrite)`);
        result.skipped++; continue;
      }
    }
    log(`${dryRun ? 'would write' : 'write'} ${op.dest}`);
    if (dryRun) { result.written++; continue; }
    rmSync(op.dest, { recursive: true, force: true });
    mkdirSync(dirname(op.dest), { recursive: true });
    if (op.kind === 'skill') cpSync(op.src, op.dest, { recursive: true });
    else writeFileSync(op.dest, op.content);
    manifest.entries[key] = { dest: op.dest, hash: hashPath(op.dest), version: VERSION };
    result.written++;
  }
  if (!dryRun) { manifest.version = VERSION; writeManifest(scope, base, manifest); }
  return result;
}

export function uninstall({ names, all, agent, scope = 'project', dir = process.cwd() }, { dryRun = false, force = false, log = console.log } = {}) {
  const base = resolve(dir);
  const manifest = readManifest(scope, base);
  const platforms = agent ? resolvePlatforms(agent) : null;
  let removed = 0;
  for (const [key, e] of Object.entries(manifest.entries)) {
    const [platform, kind, name] = key.split(':');
    if (platforms && !platforms.includes(platform)) continue;
    if (!all && !(names || []).includes(name)) continue;
    if (resolve(e.dest) !== expectedDest(key, scope, base)) { log(`skip  ${key}: manifest path ${e.dest} is not where aet installs it; not touching it`); continue; }
    if (existsSync(e.dest) && e.hash !== hashPath(e.dest) && !force) { log(`skip  ${e.dest} (modified locally; use --force)`); continue; }
    log(`${dryRun ? 'would remove' : 'remove'} ${e.dest} (${kind})`);
    if (!dryRun) { rmSync(e.dest, { recursive: true, force: true }); delete manifest.entries[key]; removed++; }
  }
  if (!dryRun) writeManifest(scope, base, manifest);
  return removed;
}

// Re-plans every entry recorded in the manifest from the current toolkit version.
export function updatePlan({ scope = 'project', dir = process.cwd(), modelsFile }) {
  const base = resolve(dir);
  const manifest = readManifest(scope, base);
  const byPlatform = {};
  for (const key of Object.keys(manifest.entries)) {
    const [platform, kind, name] = key.split(':');
    (byPlatform[platform] ??= { skills: new Set(), agents: new Set() })[kind === 'skill' ? 'skills' : 'agents'].add(name);
  }
  const ops = []; const notes = [];
  for (const [platform, sel] of Object.entries(byPlatform)) {
    if (!PLATFORMS[platform] || PLATFORMS[platform].manual) continue;
    const known = new Set(loadSkills().map((s) => s.name));
    const skills = [...sel.skills].filter((s) => known.has(s));
    for (const s of sel.skills) if (!known.has(s)) notes.push(`${platform}: skill "${s}" no longer exists in this version; run uninstall to remove it.`);
    // A platform can have agents but no skill entries when another platform's skill dir covered it.
    const p = plan({ skills: skills.length ? skills : undefined, all: !skills.length, agent: platform, scope, dir, withAgents: sel.agents.size > 0, modelsFile });
    ops.push(...p.ops.filter((o) => (o.kind === 'skill' && sel.skills.has(o.name)) || (o.kind === 'agent' && sel.agents.has(o.name))));
    notes.push(...p.notes);
  }
  return { ops, notes, base, scope };
}
