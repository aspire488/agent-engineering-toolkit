// Minimal YAML-frontmatter parser for SKILL.md and agent files.
// ponytail: supports scalars, inline [lists], quoted strings and one level of nested maps; upgrade to a YAML lib if frontmatter grows block lists or multi-line strings.
export function parseFrontmatter(text) {
  const m = text.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: null, body: text };
  const data = {};
  let parent = null;
  for (const raw of m[1].split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const nested = /^\s+/.test(raw);
    const kv = raw.trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) throw new Error(`Unsupported frontmatter line: "${raw}"`);
    const [, key, rawVal] = kv;
    if (nested) {
      if (!parent) throw new Error(`Indented key without parent: "${raw}"`);
      data[parent][key] = scalar(rawVal);
    } else if (rawVal === '') {
      data[key] = {}; parent = key;
    } else {
      data[key] = scalar(rawVal); parent = null;
    }
  }
  return { data, body: m[2] };
}

function scalar(v) {
  v = v.trim();
  if (v.startsWith('[') && v.endsWith(']')) return v.slice(1, -1).split(',').map((s) => unquote(s.trim())).filter(Boolean);
  return unquote(v);
}
function unquote(v) {
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}

// Agent Skills spec name rule: 1-64 chars, a-z0-9 and single hyphens, no leading/trailing hyphen.
export const validSkillName = (n) => typeof n === 'string' && n.length <= 64 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(n);
