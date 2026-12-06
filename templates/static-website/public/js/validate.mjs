// Pure validation so it can be unit tested. Returns { field: message } for each problem.
export function validate({ name = '', email = '', message = '' }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Please enter a valid email address.';
  if (message.trim().length < 10) errors.message = 'Please write at least 10 characters.';
  return errors;
}

export function toMailto(to, { name, email, message }) {
  const body = `${message.trim()}\n\n${name.trim()} <${email.trim()}>`;
  return `mailto:${to}?subject=${encodeURIComponent('Enquiry from ' + name.trim())}&body=${encodeURIComponent(body)}`;
}
