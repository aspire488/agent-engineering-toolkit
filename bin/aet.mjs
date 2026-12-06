#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { execFileSync } from 'node:child_process';
import { PLATFORMS, CAPABILITIES, CAPABILITY_COLUMNS, AUTO_PLATFORMS } from '../lib/adapters.mjs';
import { VERSION, loadSkills, loadAgents, plan, apply, uninstall, updatePlan, readManifest, hashPath, expectedDest } from '../lib/toolkit.mjs';
import { parseFrontmatter } from '../lib/frontmatter.mjs';

const HELP = `agent-engineering-toolkit (aet) v${VERSION}

Usage:
  aet list [--json]                         List skills and agents
  aet platforms                             Show the platform capability matrix
  aet install <skill...> [options]          Install skills (and the agents that use them)
  aet install --all [options]               Install every skill and agent
  aet update [options]                      Re-install everything recorded in the manifest
  aet uninstall <skill...>|--all [options]  Remove installed skills/agents
  aet doctor [options]                      Check installs, drift, duplicates and host CLIs

Options:
  --agent <id>      ${AUTO_PLATFORMS.join(' | ')} | all  (comma-separated ok; default: claude)
  --scope <s>       project (default) | user
  --dir <path>      project directory (default: current directory)
  --no-agents       install skills only
  --models <file>   model overrides (default: ./aet.models.json)
  --dry-run         print what would change, change nothing
  --force           overwrite files not managed by aet or modified locally (asks to confirm)
  --yes             confirm --force without a prompt (required when not interactive)
  -h, --help        show this help
Pin a version by running a tagged release, e.g. npx github:aspire488/agent-engineering-toolkit#v1.0.0 install --all`;

async function main(argv) {
  const { values: o, positionals } = parseArgs({
    args: argv, allowPositionals: true, options: {
      agent: { type: 'string', default: 'claude' }, scope: { type: 'string', default: 'project' }, dir: { type: 'string', default: process.cwd() },
      all: { type: 'boolean' }, 'no-agents': { type: 'boolean' }, models: { type: 'string' }, 'dry-run': { type: 'boolean' },
      force: { type: 'boolean' }, yes: { type: 'boolean' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' },
    },
  });
  const [cmd, ...rest] = positionals;
  if (o.version) return console.log(VERSION);
  if (o.help || !cmd) return console.log(HELP);
  if (!['project', 'user'].includes(o.scope)) throw new Error('--scope must be project or user');
  if (o.force && !o.yes && !o['dry-run']) await confirmForce();
  const run = { dryRun: o['dry-run'], force: o.force };
  const common = { agent: o.agent, scope: o.scope, dir: o.dir, modelsFile: o.models };

  switch (cmd) {
    case 'list': {
      const skills = loadSkills(); const agents = loadAgents();
      if (o.json) return console.log(JSON.stringify({ skills: skills.map(({ name, domain, description }) => ({ name, domain, description })), agents: agents.map(({ name, profile, effort, skills }) => ({ name, profile, effort, skills })) }, null, 2));
      console.log(`Skills (${skills.length}):`);
      for (const s of skills) console.log(`  ${s.name.padEnd(30)} ${s.domain.padEnd(14)} ${s.description.split('. ')[0].slice(0, 90)}`);
      console.log(`\nAgents (${agents.length}):`);
      for (const a of agents) console.log(`  ${a.name.padEnd(24)} ${`${a.profile}/${a.effort}`.padEnd(18)} ${a.skills.join(', ')}`);
      return;
    }
    case 'platforms': {
      console.log(['platform', ...CAPABILITY_COLUMNS].join(' | '));
      for (const [p, caps] of Object.entries(CAPABILITIES)) console.log([PLATFORMS[p].label, ...caps].join(' | '));
      console.log('\nnative = built in; adapter = aet converts the canonical format; manual = you configure it; unverified = docs could not be confirmed.');
      return;
    }
    case 'install': {
      const p = plan({ ...common, skills: rest, all: o.all, withAgents: !o['no-agents'] });
      const r = apply(p, run);
      p.notes.forEach((n) => console.log(`note  ${n}`));
      console.log(`${o['dry-run'] ? 'dry run: ' : ''}${r.written} written, ${r.skipped} skipped. Restart your agent session to load new skills.`);
      return r.skipped && !o['dry-run'] ? 3 : 0;
    }
    case 'update': {
      const p = updatePlan(common);
      if (!p.ops.length) return console.log('Nothing installed with aet here. Run "aet install" first.');
      const r = apply(p, run);
      p.notes.forEach((n) => console.log(`note  ${n}`));
      console.log(`${r.written} updated, ${r.skipped} skipped.`);
      return 0;
    }
    case 'uninstall': {
      if (!rest.length && !o.all) throw new Error('Name skills to remove or pass --all.');
      const n = uninstall({ ...common, names: rest, all: o.all, agent: argv.includes('--agent') ? o.agent : null }, run);
      console.log(`${n} removed.`);
      return 0;
    }
    case 'doctor': return doctor(common);
    default: throw new Error(`Unknown command "${cmd}". See aet --help.`);
  }
}

function doctor({ scope, dir }) {
  let problems = 0;
  const ok = (m) => console.log(`ok    ${m}`); const bad = (m) => { problems++; console.log(`FAIL  ${m}`); }; const warn = (m) => console.log(`warn  ${m}`);
  const [maj, min] = process.versions.node.split('.').map(Number);
  (maj > 18 || (maj === 18 && min >= 3)) ? ok(`Node ${process.versions.node}`) : bad(`Node ${process.versions.node}: need >= 18.3`);
  for (const p of AUTO_PLATFORMS) {
    try { execFileSync(process.platform === 'win32' ? 'where' : 'which', [PLATFORMS[p].cli], { stdio: 'ignore' }); ok(`${PLATFORMS[p].label} CLI found`); }
    catch { console.log(`info  ${PLATFORMS[p].label} CLI not on PATH (only needed if you use it)`); }
  }
  const m = readManifest(scope, dir);
  const entries = Object.entries(m.entries);
  if (!entries.length) return void console.log(`info  no aet installs recorded for ${scope} scope in ${dir}`), problems ? 1 : 0;
  if (m.version !== VERSION) warn(`installed with v${m.version}, this CLI is v${VERSION}: run "aet update"`);
  const seen = {};
  for (const [key, e] of entries) {
    const [, kind, name] = key.split(':');
    if (resolve(e.dest) !== expectedDest(key, scope, resolve(dir))) { bad(`${key}: manifest points outside the expected install path (${e.dest}); ignoring it`); continue; }
    if (!existsSync(e.dest)) { bad(`${key}: missing ${e.dest}`); continue; }
    if (hashPath(e.dest) !== e.hash) warn(`${key}: modified locally (${e.dest})`);
    if (kind === 'skill') {
      const { data } = parseFrontmatter(readFileSync(join(e.dest, 'SKILL.md'), 'utf8'));
      data?.name === name && data.description ? ok(`${key}: valid frontmatter`) : bad(`${key}: invalid SKILL.md frontmatter`);
      (seen[name] ??= []).push(e.dest);
    }
  }
  for (const [name, dests] of Object.entries(seen)) if (dests.length > 1) console.log(`info  ${name} is installed in ${dests.length} host dirs (identical content; hosts that read several dirs may list it twice)`);
  console.log(problems ? `${problems} problem(s).` : 'All checks passed.');
  return problems ? 1 : 0;
}

async function confirmForce() {
  if (!process.stdin.isTTY) throw new Error('--force overwrites files; pass --yes to confirm in non-interactive mode.');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const a = await rl.question('--force will overwrite existing or locally modified files. Continue? [y/N] ');
  rl.close();
  if (!/^y(es)?$/i.test(a.trim())) throw new Error('Aborted.');
}

main(process.argv.slice(2)).then((code) => process.exit(code ?? 0), (err) => { console.error(`error: ${err.message}`); process.exit(1); });
