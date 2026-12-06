import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, writeFileSync, rmSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, validSkillName } from '../lib/frontmatter.mjs';
import { detectStack } from '../shared/scripts/detect-stack.mjs';
import { scanText } from '../scripts/secret-scan.mjs';

const CLI = fileURLToPath(new URL('../bin/aet.mjs', import.meta.url));
const aet = (args, opts = {}) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', ...opts });
const tmp = () => mkdtempSync(join(tmpdir(), 'aet-'));

test('frontmatter parser handles scalars, lists, quotes and nested maps', () => {
  const { data, body } = parseFrontmatter('---\nname: x\ndescription: a: b\ntools: [a, "b"]\nmetadata:\n  version: "1.0.0"\n---\nhello');
  assert.deepEqual(data, { name: 'x', description: 'a: b', tools: ['a', 'b'], metadata: { version: '1.0.0' } });
  assert.equal(body, 'hello');
  assert.throws(() => parseFrontmatter('---\n- nope\n---\n'));
});

test('skill name rule follows the Agent Skills spec', () => {
  for (const ok of ['a', 'testing-qa', 'x1-y2']) assert.ok(validSkillName(ok), ok);
  for (const bad of ['-a', 'a-', 'a--b', 'A', 'a_b', 'a'.repeat(65)]) assert.ok(!validSkillName(bad), bad);
});

test('list shows 16 skills and the agents', () => {
  const r = aet(['list', '--json']);
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.equal(j.skills.length, 16);
  assert.ok(j.agents.some((a) => a.name === 'architecture-reviewer' && a.profile === 'reasoning'));
});

test('install one skill for claude writes skill + related agents and a manifest', () => {
  const dir = tmp();
  const r = aet(['install', 'testing-qa', '--agent', 'claude', '--dir', dir]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(dir, '.claude/skills/testing-qa/SKILL.md')));
  assert.ok(existsSync(join(dir, '.claude/skills/testing-qa/scripts/detect-stack.mjs')), 'shared script travels with the skill');
  const agent = readFileSync(join(dir, '.claude/agents/test-engineer.md'), 'utf8');
  assert.match(agent, /^model: sonnet$/m);
  assert.match(agent, /^effort: medium$/m);
  assert.doesNotMatch(agent, /^profile:/m);
  assert.ok(!existsSync(join(dir, '.claude/agents/researcher.md')), 'unrelated agents are not installed');
  const m = JSON.parse(readFileSync(join(dir, '.aet/manifest.json'), 'utf8'));
  assert.ok(m.entries['claude:skill:testing-qa']);
  rmSync(dir, { recursive: true, force: true });
});

test('install --all --agent all writes every host format without duplicating skill dirs', () => {
  const dir = tmp();
  const r = aet(['install', '--all', '--agent', 'all', '--dir', dir]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(readdirSync(join(dir, '.claude/skills')).length, 16);
  assert.equal(readdirSync(join(dir, '.agents/skills')).length, 16, 'codex path');
  for (const p of ['.gemini/skills', '.opencode/skills', '.github/skills']) assert.ok(!existsSync(join(dir, p)), `${p} would duplicate a dir the host already reads`);
  assert.match(r.stdout, /not duplicated/);
  const toml = readFileSync(join(dir, '.codex/agents/researcher.toml'), 'utf8');
  assert.match(toml, /^name = "researcher"$/m);
  assert.match(toml, /^model_reasoning_effort = "low"$/m);
  assert.match(toml, /^developer_instructions = '''/m);
  assert.doesNotMatch(toml, /^model = /m, 'no unverified model id for codex');
  const copilot = readFileSync(join(dir, '.github/agents/security-reviewer.agent.md'), 'utf8');
  assert.match(copilot, /^tools: \[read, search, execute\]$/m);
  assert.match(readFileSync(join(dir, '.opencode/agents/debugger.md'), 'utf8'), /^mode: subagent$/m);
  assert.ok(existsSync(join(dir, '.gemini/agents/visual-qa.md')));
  rmSync(dir, { recursive: true, force: true });
});

test('model overrides map profiles for non-Claude hosts', () => {
  const dir = tmp();
  writeFileSync(join(dir, 'aet.models.json'), JSON.stringify({ codex: { fast: 'small-model' } }));
  assert.equal(aet(['install', 'design-research', '--agent', 'codex', '--dir', dir]).status, 0);
  assert.match(readFileSync(join(dir, '.codex/agents/researcher.toml'), 'utf8'), /^model = "small-model"$/m);
  rmSync(dir, { recursive: true, force: true });
});

test('dry-run changes nothing; unmanaged files are not overwritten without --force', () => {
  const dir = tmp();
  const dry = aet(['install', 'testing-qa', '--dir', dir, '--dry-run']);
  assert.equal(dry.status, 0);
  assert.match(dry.stdout, /would write/);
  assert.match(dry.stdout, /dry run: [1-9]\d* written/, 'dry-run summary counts the planned writes');
  assert.ok(!existsSync(join(dir, '.claude')));
  mkdirSync(join(dir, '.claude/skills/testing-qa'), { recursive: true });
  writeFileSync(join(dir, '.claude/skills/testing-qa/SKILL.md'), 'mine');
  const r = aet(['install', 'testing-qa', '--dir', dir, '--no-agents']);
  assert.equal(r.status, 3);
  assert.equal(readFileSync(join(dir, '.claude/skills/testing-qa/SKILL.md'), 'utf8'), 'mine');
  const forced = aet(['install', 'testing-qa', '--dir', dir, '--no-agents', '--force'], { input: '' });
  assert.equal(forced.status, 1, '--force without --yes is refused when not interactive');
  assert.equal(aet(['install', 'testing-qa', '--dir', dir, '--no-agents', '--force', '--yes']).status, 0);
  assert.notEqual(readFileSync(join(dir, '.claude/skills/testing-qa/SKILL.md'), 'utf8'), 'mine');
  rmSync(dir, { recursive: true, force: true });
});

test('update restores managed files, skips local edits; uninstall removes; doctor reports', () => {
  const dir = tmp();
  aet(['install', 'testing-qa', '--dir', dir]);
  rmSync(join(dir, '.claude/skills/testing-qa'), { recursive: true });
  assert.match(aet(['doctor', '--dir', dir]).stdout, /FAIL .*missing/);
  assert.equal(aet(['update', '--dir', dir]).status, 0);
  assert.ok(existsSync(join(dir, '.claude/skills/testing-qa/SKILL.md')));
  writeFileSync(join(dir, '.claude/agents/debugger.md'), 'edited');
  const up = aet(['update', '--dir', dir]);
  assert.match(up.stdout, /modified locally/);
  assert.equal(readFileSync(join(dir, '.claude/agents/debugger.md'), 'utf8'), 'edited');
  const doc = aet(['doctor', '--dir', dir]);
  assert.match(doc.stdout, /valid frontmatter/);
  assert.equal(aet(['uninstall', '--all', '--dir', dir]).status, 0);
  assert.ok(!existsSync(join(dir, '.claude/skills/testing-qa')));
  assert.ok(existsSync(join(dir, '.claude/agents/debugger.md')), 'locally modified file is kept');
  rmSync(dir, { recursive: true, force: true });
});

test('errors: unknown skill, unknown agent, cursor is manual', () => {
  assert.match(aet(['install', 'nope']).stderr, /Unknown skill/);
  assert.match(aet(['install', '--all', '--agent', 'vim']).stderr, /Unknown agent/);
  const c = aet(['install', '--all', '--agent', 'cursor', '--dry-run']);
  assert.equal(c.status, 1);
  assert.match(c.stderr, /could not be verified/);
});

test('detect-stack identifies common stacks', () => {
  const dir = tmp();
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { next: '1', react: '1' }, devDependencies: { vitest: '1', typescript: '5', tailwindcss: '4' } }));
  writeFileSync(join(dir, 'pnpm-lock.yaml'), '');
  writeFileSync(join(dir, 'pyproject.toml'), '[project]\ndependencies=["fastapi","pytest"]');
  writeFileSync(join(dir, 'go.mod'), 'module x');
  const s = detectStack(dir);
  assert.deepEqual(s.languages.sort(), ['go', 'python', 'typescript']);
  for (const f of ['nextjs', 'react', 'fastapi']) assert.ok(s.frameworks.includes(f), f);
  assert.equal(s.packageManager, 'pnpm');
  assert.ok(s.testRunners.includes('vitest') && s.testRunners.includes('pytest'));
  assert.ok(s.styling.includes('tailwindcss'));
  rmSync(dir, { recursive: true, force: true });
});

test('secret scan catches tokens and honours the allow marker', () => {
  assert.equal(scanText('token: ghp_' + 'a'.repeat(36)).length, 1);
  assert.equal(scanText('-----BEGIN PRIVATE KEY-----').length, 1); // secret-scan:allow (test fixture)
  assert.equal(scanText('key = "ghp_' + 'a'.repeat(36) + '" # secret-scan:allow').length, 0);
  assert.equal(scanText('VITE_SUPABASE_URL=').length, 0);
});

test('validate script passes on the repository', () => {
  const out = execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/validate.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.match(out, /0 error\(s\)/);
});

test('uninstall and doctor ignore manifest entries that point outside install paths', () => {
  const dir = tmp();
  const victim = join(dir, 'precious');
  mkdirSync(victim);
  writeFileSync(join(victim, 'data.txt'), 'keep me');
  mkdirSync(join(dir, '.aet'));
  writeFileSync(join(dir, '.aet/manifest.json'), JSON.stringify({ version: '1.0.0', entries: { 'claude:skill:testing-qa': { dest: victim, hash: 'x' } } }));
  const r = aet(['uninstall', '--all', '--force', '--yes', '--dir', dir]);
  assert.match(r.stdout, /not where aet installs it/);
  assert.ok(existsSync(join(victim, 'data.txt')), 'file outside install paths was not deleted');
  assert.match(aet(['doctor', '--dir', dir]).stdout, /outside the expected install path/);
  rmSync(dir, { recursive: true, force: true });
});
