import { validate, toMailto } from './validate.mjs';

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const errors = validate(data);
  for (const field of ['name', 'email', 'message']) {
    const input = form.elements[field];
    const msg = document.querySelector(`#err-${field}`);
    msg.textContent = errors[field] ?? '';
    input.toggleAttribute('aria-invalid', Boolean(errors[field]));
  }
  const first = Object.keys(errors)[0];
  if (first) { status.textContent = 'Please fix the highlighted fields.'; form.elements[first].focus(); return; }
  // Wire-up point: to use a form backend instead, POST `data` with fetch() here.
  status.textContent = `Opening your email app. If nothing happens, write to ${form.dataset.to} directly.`;
  window.location.href = toMailto(form.dataset.to, data);
});
