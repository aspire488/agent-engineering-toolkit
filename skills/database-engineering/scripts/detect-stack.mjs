#!/usr/bin/env node
// Detects languages, frameworks, package manager, test runners and styling in a project.
// Usage: node detect-stack.mjs [dir]   -> prints JSON. Zero dependencies, read-only.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function detectStack(dir = '.') {
  const has = (f) => existsSync(join(dir, f));
  const read = (f) => { try { return readFileSync(join(dir, f), 'utf8'); } catch { return ''; } };
  const files = (() => { try { return readdirSync(dir); } catch { return []; } })();
  const out = { languages: new Set(), frameworks: new Set(), packageManager: null, testRunners: new Set(), styling: new Set(), docker: has('Dockerfile') || has('compose.yaml') || has('docker-compose.yml'), ci: has('.github/workflows') ? 'github-actions' : has('.gitlab-ci.yml') ? 'gitlab-ci' : null };

  if (has('package.json')) {
    let pkg = {};
    try { pkg = JSON.parse(read('package.json')); } catch { /* malformed package.json: still a JS project */ }
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    out.languages.add(deps.typescript || has('tsconfig.json') ? 'typescript' : 'javascript');
    out.packageManager = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : has('bun.lockb') || has('bun.lock') ? 'bun' : 'npm';
    const map = { next: 'nextjs', nuxt: 'nuxt', '@sveltejs/kit': 'sveltekit', svelte: 'svelte', astro: 'astro', '@angular/core': 'angular', 'solid-js': 'solidjs', vue: 'vue', react: 'react', express: 'express', hono: 'hono', fastify: 'fastify', '@nestjs/core': 'nestjs', '@remix-run/react': 'remix', 'react-router': 'react-router', electron: 'electron', convex: 'convex', '@supabase/supabase-js': 'supabase', 'drizzle-orm': 'drizzle', prisma: 'prisma', '@prisma/client': 'prisma', 'better-auth': 'better-auth' };
    for (const [d, f] of Object.entries(map)) if (deps[d]) out.frameworks.add(f);
    for (const t of ['vitest', 'jest', '@playwright/test', 'mocha', 'cypress']) if (deps[t]) out.testRunners.add(t.replace('@playwright/test', 'playwright'));
    if (/node --test/.test(JSON.stringify(pkg.scripts || {}))) out.testRunners.add('node:test');
    for (const s of ['tailwindcss', 'daisyui', 'styled-components', '@emotion/react', 'sass']) if (deps[s]) out.styling.add(s);
  }
  if (has('deno.json') || has('deno.jsonc')) out.languages.add('typescript'), out.frameworks.add('deno');
  const py = read('pyproject.toml') + read('requirements.txt') + read('Pipfile');
  if (py || has('setup.py')) {
    out.languages.add('python');
    for (const f of ['django', 'fastapi', 'flask', 'streamlit']) if (new RegExp(`\\b${f}\\b`, 'i').test(py)) out.frameworks.add(f);
    if (/\bpytest\b/i.test(py)) out.testRunners.add('pytest');
    out.packageManager ??= has('uv.lock') ? 'uv' : has('poetry.lock') ? 'poetry' : 'pip';
  }
  if (has('go.mod')) out.languages.add('go'), out.testRunners.add('go test');
  if (has('Cargo.toml')) out.languages.add('rust'), out.testRunners.add('cargo test');
  if (has('pom.xml')) out.languages.add('java'), out.packageManager ??= 'maven';
  const gradle = read('build.gradle') + read('build.gradle.kts');
  if (gradle) {
    out.languages.add(has('build.gradle.kts') || /kotlin/.test(gradle) ? 'kotlin' : 'java'); out.packageManager ??= 'gradle';
    if (/spring/.test(gradle)) out.frameworks.add('spring');
  }
  if (/spring-boot/.test(read('pom.xml'))) out.frameworks.add('spring');
  if (has('composer.json')) { out.languages.add('php'); if (has('artisan')) out.frameworks.add('laravel'); }
  if (has('Gemfile')) { out.languages.add('ruby'); if (/rails/.test(read('Gemfile'))) out.frameworks.add('rails'); }
  if (files.some((f) => /\.(csproj|sln|fsproj)$/.test(f))) out.languages.add('csharp'), out.frameworks.add('dotnet');
  if (has('CMakeLists.txt')) out.languages.add('c/c++'), out.packageManager ??= 'cmake';
  if (!out.languages.size && files.some((f) => f.endsWith('.html'))) out.languages.add('html/css/js');
  if (has('tailwind.config.js') || has('tailwind.config.ts')) out.styling.add('tailwindcss');

  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v instanceof Set ? [...v] : v]));
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('detect-stack.mjs')) {
  console.log(JSON.stringify(detectStack(process.argv[2] || '.'), null, 2));
}
