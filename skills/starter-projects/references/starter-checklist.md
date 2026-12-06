# Starter Checklist

Tick each item with evidence (command output, screenshot, or "not applicable: reason"). Report unticked items honestly.

## Scope
- [ ] One-sentence description of the app and its user.
- [ ] 3-6 features built; deferred list written down.
- [ ] No unrequested auth, database, queue, cache or framework added.

## Run
- [ ] Clean clone: install command works.
- [ ] Start command works; port and URL printed in README.
- [ ] Build command works (production build succeeds).
- [ ] Tests (if present) pass.

## Behaviour
- [ ] Every button, link and form does something real.
- [ ] Data survives reload (as promised) or the README says it does not.
- [ ] Create, read, update, delete each exercised by hand or by test.
- [ ] Invalid input shows a clear message; server rejects bad input.
- [ ] Empty, loading and error states exist.
- [ ] No lorem ipsum, placeholder images, TODO text or fake data presented as real.
- [ ] Any mock or stub is labelled in the UI and README.

## Safety
- [ ] No secrets in repo; `.env` ignored; `.env.example` lists names only.
- [ ] No service-role/admin keys in client code.
- [ ] User-owned data scoped by owner on the server; two-user test done (if accounts).
- [ ] Rate limit on login/signup/public write endpoints (if they exist).
- [ ] Uploads limited by size and type (if present).
- [ ] No user-supplied code executed in the app server.

## Quality
- [ ] Responsive at roughly 360px, 768px and 1280px; no horizontal scroll.
- [ ] Keyboard navigation and visible focus; form labels; adequate contrast.
- [ ] Console free of errors and warnings that matter; network requests succeed.
- [ ] Screenshot review done (desktop + mobile) or stated as not done.
- [ ] Page title, meta description and favicon set for web pages.

## Handover
- [ ] README complete (see readme template) and commands verified.
- [ ] Deploy steps written; deployment performed only if asked and said so.
- [ ] Known limits and next steps listed.
- [ ] Final message lists files created, how to run, what was verified, what was skipped.
