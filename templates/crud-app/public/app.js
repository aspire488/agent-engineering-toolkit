const $ = (s) => document.querySelector(s);
const rows = $('#rows'), dlg = $('#confirm');
let pendingDelete = null;

async function api(method, path, body) {
  const res = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) {
    const detail = data.details ? Object.entries(data.details).map(([k, v]) => `${k} ${v}`).join('; ') : '';
    throw new Error(detail || data.error);
  }
  return data;
}

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

function cell(label, ...kids) {
  const td = el('td', { className: label === 'Item' ? 'item' : label === 'SKU' ? 'sku mono' : '' }, ...kids);
  td.dataset.label = label;
  return td;
}

function renderRow(item) {
  const qtyId = `qty-${item.id}`;
  const input = el('input', { id: qtyId, type: 'number', min: 0, step: 1, value: item.quantity, inputMode: 'numeric' });
  const form = el('form', { className: 'qty' },
    el('label', { htmlFor: qtyId, className: 'sr-only' }, `Quantity for ${item.name}`), input,
    el('button', { type: 'submit', className: 'btn' }, 'Save'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('PATCH', `/api/items/${item.id}`, { quantity: input.valueAsNumber });
      say(`${item.name} quantity saved`);
      await load(false);
    } catch (err) { say(`Could not save: ${err.message}`); input.setCustomValidity(err.message); input.reportValidity(); input.setCustomValidity(''); }
  });
  const low = item.quantity <= 5 ? el('span', { className: 'low' }, 'Low') : '';
  const del = el('button', { type: 'button', className: 'btn danger' }, 'Delete');
  del.setAttribute('aria-label', `Delete ${item.name}`);
  del.addEventListener('click', () => { pendingDelete = item; $('#confirm-text').textContent = `${item.name} (${item.sku}) will be removed permanently.`; dlg.showModal(); });
  const tr = el('tr', {},
    cell('Item', item.name, low), cell('SKU', item.sku), cell('Location', item.location || '-'),
    cell('Quantity', form), cell('Updated', new Date(item.updated_at).toLocaleString()), cell('', del));
  tr.lastElementChild.className = 'actions-cell';
  return tr;
}

function say(msg) { $('#status').textContent = msg; }

async function load(announce = true) {
  const { items } = await api('GET', `/api/items?q=${encodeURIComponent($('#q').value)}`);
  rows.replaceChildren(...items.map(renderRow));
  $('#count').textContent = `(${items.length})`;
  $('#empty').hidden = items.length > 0;
  if (announce) say(`${items.length} items shown`);
}

$('#create').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#create-error');
  err.textContent = '';
  try {
    await api('POST', '/api/items', { name: f.name.value, sku: f.sku.value, quantity: f.quantity.valueAsNumber || 0, location: f.location.value });
    f.reset();
    say('Item added');
    await load(false);
    f.name.focus();
  } catch (ex) { err.textContent = ex.message; }
});

let timer;
$('#q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 200); });

dlg.addEventListener('close', async () => {
  if (dlg.returnValue === 'delete' && pendingDelete) {
    try { await api('DELETE', `/api/items/${pendingDelete.id}`); say(`${pendingDelete.name} deleted`); await load(false); }
    catch (ex) { say(`Could not delete: ${ex.message}`); }
  }
  pendingDelete = null;
});

load().catch((e) => say(e.message));
