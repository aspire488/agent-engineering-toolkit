const $ = (s) => document.querySelector(s);
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usd = (cents) => money.format(cents / 100);
const compact = (cents) => `$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(cents / 100)}`;
const NS = 'http://www.w3.org/2000/svg';

let range, points = [], products = [], sort = { key: 'revenue_cents', dir: -1 }, token = 0, active = 0;

async function get(path) {
  const res = await fetch(path);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

async function refresh() {
  const from = $('#from').value, to = $('#to').value;
  if (!from || !to) return;
  if (from > to) { $('#status').textContent = 'The start date must be on or before the end date.'; return; }
  const mine = ++token; // ignore responses that arrive after a newer request
  $('#status').textContent = 'Loading...';
  const qs = `from=${from}&to=${to}`;
  try {
    const [k, t, p] = await Promise.all([get(`/api/kpis?${qs}`), get(`/api/timeseries?${qs}`), get(`/api/top-products?${qs}&limit=12`)]);
    if (mine !== token) return;
    $('#k-revenue').textContent = usd(k.revenue_cents);
    $('#k-orders').textContent = k.orders.toLocaleString('en-US');
    $('#k-aov').textContent = usd(k.aov_cents);
    points = t.points; products = p.products; active = Math.max(0, points.length - 1);
    drawChart(); drawTable();
    $('#status').textContent = `Showing ${from} to ${to}: ${k.orders.toLocaleString('en-US')} completed orders.`;
  } catch (err) { if (mine === token) $('#status').textContent = `Could not load data: ${err.message}`; }
}

function svg(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
}

function niceMax(v) {
  const pow = 10 ** Math.floor(Math.log10(v || 1)), n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

function drawChart() {
  const box = $('#chart');
  box.replaceChildren();
  if (!points.length) { box.textContent = 'No completed orders in this range.'; return; }
  const W = box.clientWidth || 600, H = 260, m = { l: 52, r: 12, t: 12, b: 28 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const max = niceMax(Math.max(...points.map((p) => p.revenue_cents)));
  const x = (i) => m.l + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v) => m.t + ih - (v / max) * ih;
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Line chart of daily revenue, ${points.length} days, peak ${usd(Math.max(...points.map((p) => p.revenue_cents)))}` });
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i, yy = y(v);
    s.append(svg('line', { x1: m.l, x2: W - m.r, y1: yy, y2: yy, stroke: '#2b3d52', 'stroke-width': 1 }));
    s.append(svg('text', { x: m.l - 8, y: yy + 4, 'text-anchor': 'end', fill: '#a3b3c4', 'font-size': 11 }, compact(v)));
  }
  const ticks = Math.min(points.length, W < 500 ? 3 : 6);
  for (let i = 0; i < ticks; i++) {
    const idx = ticks === 1 ? 0 : Math.round((i / (ticks - 1)) * (points.length - 1));
    s.append(svg('text', { x: x(idx), y: H - 8, 'text-anchor': i === 0 ? 'start' : i === ticks - 1 ? 'end' : 'middle', fill: '#a3b3c4', 'font-size': 11 }, points[idx].date.slice(5)));
  }
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.revenue_cents).toFixed(1)}`).join('');
  s.append(svg('path', { d: `${d}L${x(points.length - 1)},${y(0)}L${x(0)},${y(0)}Z`, fill: '#f2b134', 'fill-opacity': 0.12 }));
  s.append(svg('path', { d, fill: 'none', stroke: '#f2b134', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  const mark = svg('g');
  const guide = svg('line', { y1: m.t, y2: m.t + ih, stroke: '#a3b3c4', 'stroke-dasharray': '3 3' });
  const dot = svg('circle', { r: 5, fill: '#0e1620', stroke: '#f2b134', 'stroke-width': 2 });
  mark.append(guide, dot);
  s.append(mark);
  const tip = document.createElement('div');
  tip.className = 'tip';
  box.append(s, tip);

  const focusAt = (i) => {
    active = Math.min(points.length - 1, Math.max(0, i));
    const p = points[active], px = x(active), py = y(p.revenue_cents);
    guide.setAttribute('x1', px); guide.setAttribute('x2', px);
    dot.setAttribute('cx', px); dot.setAttribute('cy', py);
    tip.textContent = `${p.date}: ${usd(p.revenue_cents)} (${p.orders} orders)`;
    tip.style.left = `${Math.min(Math.max(px, 90), W - 90)}px`; tip.style.top = `${py}px`;
  };
  s.addEventListener('pointermove', (e) => {
    const r = s.getBoundingClientRect();
    focusAt(Math.round(((e.clientX - r.left - m.l) / iw) * (points.length - 1)));
  });
  box.onkeydown = (e) => {
    if (e.key === 'ArrowRight') { focusAt(active + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { focusAt(active - 1); e.preventDefault(); }
  };
  focusAt(active);
}

function drawTable() {
  const rows = [...products].sort((a, b) => {
    const A = a[sort.key], B = b[sort.key];
    return (typeof A === 'string' ? A.localeCompare(B) : A - B) * sort.dir;
  });
  const tb = $('#top tbody');
  tb.replaceChildren(...rows.map((p) => {
    const tr = document.createElement('tr');
    [p.name, p.category, p.units, p.orders, usd(p.revenue_cents)].forEach((v, i) => {
      const td = document.createElement('td');
      td.textContent = v;
      if (i > 1) td.className = 'r';
      tr.append(td);
    });
    return tr;
  }));
  document.querySelectorAll('#top th').forEach((th) => {
    th.setAttribute('aria-sort', th.firstElementChild.dataset.key === sort.key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none');
  });
}

$('#top thead').addEventListener('click', (e) => {
  const key = e.target.closest('button')?.dataset.key;
  if (!key) return;
  sort = { key, dir: sort.key === key ? -sort.dir : (key === 'name' || key === 'category' ? 1 : -1) };
  drawTable();
});

const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
$('#filter').addEventListener('change', () => { document.querySelectorAll('.presets .btn').forEach((b) => b.setAttribute('aria-pressed', 'false')); refresh(); });
$('#filter').addEventListener('submit', (e) => e.preventDefault());
$('.presets').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const days = b.dataset.days;
  $('#to').value = range.max;
  $('#from').value = days === 'all' ? range.min : (addDays(range.max, 1 - Number(days)) < range.min ? range.min : addDays(range.max, 1 - Number(days)));
  document.querySelectorAll('.presets .btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  refresh();
});
new ResizeObserver(() => points.length && drawChart()).observe($('#chart'));

(async () => {
  range = await get('/api/range');
  for (const id of ['from', 'to']) { $(`#${id}`).min = range.min; $(`#${id}`).max = range.max; }
  $('[data-days="90"]').click();
})().catch((e) => { $('#status').textContent = e.message; });
