import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ALL, allTags, filterProjects } from '../public/js/filter.mjs';

const data = JSON.parse(await readFile(new URL('../public/projects.json', import.meta.url), 'utf8'));

test('projects.json entries have required fields', () => {
  for (const p of data) {
    for (const k of ['title', 'summary', 'year', 'url']) assert.ok(p[k], `${p.title} missing ${k}`);
    assert.ok(Array.isArray(p.tags) && p.tags.length, `${p.title} needs tags`);
  }
});

test('allTags is unique and sorted', () => {
  assert.deepEqual(allTags([{ tags: ['b', 'a'] }, { tags: ['a', 'c'] }]), ['a', 'b', 'c']);
});

test('filterProjects: all returns everything, a tag narrows, unknown tag is empty', () => {
  assert.equal(filterProjects(data, ALL).length, data.length);
  const go = filterProjects(data, 'go');
  assert.ok(go.length > 0 && go.length < data.length);
  assert.ok(go.every((p) => p.tags.includes('go')));
  assert.deepEqual(filterProjects(data, 'nope'), []);
});
