import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, toMailto } from '../public/js/validate.mjs';

test('validate flags empty and malformed input', () => {
  assert.deepEqual(Object.keys(validate({})).sort(), ['email', 'message', 'name']);
  assert.ok(validate({ name: 'A', email: 'nope', message: 'long enough message' }).email);
  assert.deepEqual(validate({ name: 'A', email: 'a@b.co', message: 'long enough message' }), {});
});

test('toMailto encodes the body', () => {
  const url = toMailto('x@y.z', { name: 'A', email: 'a@b.co', message: 'hello there & more' });
  assert.ok(url.startsWith('mailto:x@y.z?subject='));
  assert.ok(url.includes('%26'));
});
