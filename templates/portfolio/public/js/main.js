import { ALL, allTags, filterProjects } from './filter.mjs';

const list = document.querySelector('#project-list');
const filters = document.querySelector('#filters');
const count = document.querySelector('#count');
const note = document.querySelector('#fallback');
let projects = [];
let active = ALL;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

function render() {
  const shown = filterProjects(projects, active);
  list.replaceChildren(...shown.map((p) => {
    const li = el('li', 'project');
    li.append(el('span', 'num', String(projects.indexOf(p) + 1).padStart(2, '0')));
    const body = el('div', 'body');
    const h = el('h3');
    const a = el('a', '', p.title);
    a.href = p.url;
    h.append(a);
    body.append(h, el('p', '', p.summary));
    const meta = el('p', 'meta', `${p.year} / ${p.tags.join(', ')}`);
    li.append(body, meta);
    return li;
  }));
  count.textContent = `Showing ${shown.length} of ${projects.length} projects`;
  for (const b of filters.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.tag === active));
}

function buildFilters() {
  filters.replaceChildren(...[ALL, ...allTags(projects)].map((tag) => {
    const b = el('button', 'chip', tag === ALL ? 'All' : tag);
    b.type = 'button';
    b.dataset.tag = tag;
    b.addEventListener('click', () => { active = tag; render(); });
    return b;
  }));
}

try {
  const res = await fetch('projects.json');
  if (!res.ok) throw new Error(res.status);
  projects = await res.json();
  buildFilters();
  render();
  note.hidden = true;
} catch {
  note.textContent = 'Could not load projects.json. Serve this folder over HTTP (npm start) instead of opening the file directly.';
}
