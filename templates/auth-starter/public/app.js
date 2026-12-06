const $ = (s) => document.querySelector(s);
let csrf = '', mode = 'login', current = null, notes = [];

const say = (m) => { $('#status').textContent = m; };
async function api(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: { 'X-CSRF-Token': csrf, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) {
    const e = new Error(data.details ? Object.entries(data.details).map(([k, v]) => `${k} ${v}`).join('; ') : data.error);
    e.status = res.status;
    throw e;
  }
  return data;
}

function setMode(m) {
  mode = m;
  $('#tab-login').setAttribute('aria-pressed', m === 'login');
  $('#tab-signup').setAttribute('aria-pressed', m === 'signup');
  $('#auth-submit').textContent = m === 'login' ? 'Sign in' : 'Create account';
  $('#a-pass').autocomplete = m === 'login' ? 'current-password' : 'new-password';
  $('#auth-error').textContent = '';
}
$('#tab-login').onclick = () => setMode('login');
$('#tab-signup').onclick = () => setMode('signup');

function show(user) {
  $('#auth').hidden = !!user;
  $('#app').hidden = !user;
  $('#who').hidden = !user;
  if (user) { $('#email').textContent = user.email; loadNotes(); (user ? $('#n-title') : $('#a-email')).focus(); }
  else { $('#a-email').focus(); }
}

$('#auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  try {
    const { user } = await api('POST', `/api/${mode}`, { email: f.email.value, password: f.password.value });
    f.reset();
    show(user);
  } catch (err) { $('#auth-error').textContent = err.message; }
});

$('#logout').onclick = async () => { await api('POST', '/api/logout'); current = null; notes = []; show(null); say('Signed out'); };

async function loadNotes() {
  try { ({ notes } = await api('GET', '/api/notes')); } catch (err) { if (err.status === 401) return show(null); throw err; }
  const list = $('#notes');
  list.replaceChildren(...notes.map((n) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button';
    if (current?.id === n.id) b.setAttribute('aria-current', 'true');
    const t = document.createElement('strong'), d = document.createElement('small');
    t.textContent = n.title;
    d.textContent = new Date(n.updated_at).toLocaleString();
    b.append(t, d);
    b.onclick = () => select(n);
    li.append(b);
    return li;
  }));
  $('#empty').hidden = notes.length > 0;
}

function select(n) {
  current = n;
  $('#edit-h').textContent = n ? 'Edit note' : 'New note';
  $('#n-title').value = n?.title ?? '';
  $('#n-body').value = n?.body ?? '';
  $('#delete').hidden = !n;
  $('#note-error').textContent = '';
  loadNotes();
}
$('#new').onclick = () => { select(null); $('#n-title').focus(); };

$('#note-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = { title: $('#n-title').value, body: $('#n-body').value };
  try {
    const saved = current ? await api('PATCH', `/api/notes/${current.id}`, payload) : await api('POST', '/api/notes', payload);
    say('Note saved');
    select(saved);
  } catch (err) { $('#note-error').textContent = err.message; }
});

$('#delete').onclick = () => { $('#confirm-text').textContent = `"${current.title}" will be removed permanently.`; $('#confirm').showModal(); };
$('#confirm').addEventListener('close', async () => {
  if ($('#confirm').returnValue !== 'delete' || !current) return;
  try { await api('DELETE', `/api/notes/${current.id}`); say('Note deleted'); select(null); }
  catch (err) { $('#note-error').textContent = err.message; }
});

(async () => {
  ({ csrfToken: csrf } = await (await fetch('/api/csrf')).json());
  try { show((await api('GET', '/api/me')).user); } catch { show(null); }
})();
