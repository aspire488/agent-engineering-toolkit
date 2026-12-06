---
name: starter-projects
description: Generate small, clean, runnable starter projects fast - landing page, portfolio, link-in-bio, blog, notes, todo, expense or habit tracker, bookmarks, inventory, contacts, mini dashboard, analytics panel, file upload, CRUD app, SaaS prototype, dev tool, API-backed app, auth app, automation UI. Follows idea to minimum features to stack to build to run to screenshot review to README, with real interactions and no fake backends. Can copy the repo's runnable templates (static-website, portfolio, landing-page, crud-app, auth-starter, dashboard, supabase-starter, convex-starter) when installed from the repo. Use for "make me a quick X app/site". Not for large existing codebases, production hardening (application-security, devops-deployment) or visual polish of existing UIs (frontend-engineering).
license: MIT
metadata:
  version: "1.0.0"
  domain: build
---

# Starter Projects

Produce a small project that installs, runs, looks intentional and does what it says. Speed comes from picking the smallest recipe, not from skipping verification.

## Workflow

1. **Idea.** Restate it in one sentence. Match it to a category in [project recipes](references/project-recipes.md). If it needs accounts, shared data or a backend, also load `fullstack-app-development`.
2. **Minimum useful features.** 3-6 features that make it genuinely usable; list deferred ideas separately. Each feature must be real: persisted, clickable, working.
3. **Detect available tools.** Run `scripts/detect-stack.mjs` (prints JSON of languages, frameworks, package manager); fallback: check `node -v`, `python --version`, `git --version`, package managers, and any existing manifest in the target folder. Ask only if the target folder is non-empty.
4. **Select the stack.** Smallest that works: plain HTML/CSS/JS for static pages; a Vite-style SPA or the user's framework for interactive apps; add a backend only if data must be shared or secrets are required. If the repo templates exist (see below), prefer copying one over scaffolding from scratch.
5. **Concise architecture.** A short list: folders, data model sketch (from the recipe), where data lives, what runs where. Under ten lines.
6. **Design direction.** Hand off to `frontend-engineering` for visual system, typography, spacing, states and accessibility. If unavailable, apply: one font pair, 8px spacing scale, a restrained palette with one accent, visible focus states, responsive from 360px, empty/loading/error states.
7. **Frontend first, then backend if needed.** Build the interface with real state and persistence (local storage or database) so every control works.
8. **Real interactions only.** No dead buttons, no lorem ipsum left in, no mock API presented as real. If something is a placeholder, mark it in the UI and README.
9. **Tests.** Add the smallest meaningful set: logic unit tests (totals, validation) and, when a server exists, one ownership/validation test. Use the project's test runner; add none if none is cheap and say so.
10. **Run it.** Install, start, exercise every feature, check the console and network for errors. Fix before reporting.
11. **Screenshot review.** Capture desktop and mobile widths with a browser tool if available; check alignment, contrast, overflow, empty states. If no browser tool exists, say the visual check was not done.
12. **README.** Use [readme template](references/readme-template.md): what it is, features, stack, setup, scripts, env vars, deploy, limits.
13. **Checklist.** Walk [starter checklist](references/starter-checklist.md) before handing over.

## Repo templates

When installed from the toolkit repo, runnable templates live under `templates/`: `static-website`, `portfolio`, `landing-page`, `crud-app`, `auth-starter`, `dashboard`, `supabase-starter`, `convex-starter`. Copy the closest one into the target folder, rename, trim features the user did not ask for, then continue from step 7. If `templates/` is absent (skill installed alone), scaffold directly from the recipe.

## Rules

- Smallest working version first; name what was skipped.
- No auth, database or backend unless the recipe says the feature needs it.
- Secrets in environment variables; commit `.env.example`, never `.env`; no service keys in client code.
- Validate input on the server whenever a server exists; ownership checks for user-owned data.
- Never run untrusted code inside the app server; use an isolated sandbox if truly needed.
- Do not claim deployment, tests or screenshots that were not done.
- Prefer few dependencies; pin via the lockfile; check the official docs for current setup commands rather than recalling them.
- Do not overwrite files in a non-empty target folder without confirming.

## References (load when needed)

- [Project recipes](references/project-recipes.md): per category features, stack, data model sketch.
- [Starter checklist](references/starter-checklist.md): final pre-handover checks.
- [README template](references/readme-template.md): README skeleton.
- A generated `references/resources.md` will list official docs.

## Verification

- [ ] Fresh install and start work with README commands only.
- [ ] Every control does something real; data persists as stated.
- [ ] Console and network show no errors; empty, loading and error states exist.
- [ ] Mobile and desktop widths reviewed (or stated as not reviewed).
- [ ] Tests (if any) pass; results reported.
- [ ] No secrets committed; `.env.example` present when env vars exist.
- [ ] README accurate, including known limits and what was skipped.

## Hand-offs

- Visual design and polish: `frontend-engineering`.
- Accounts, data ownership, architecture choice: `fullstack-app-development`.
- Endpoints and contracts: `backend-api-engineering`; schema and migrations: `database-engineering`.
- Security review: `application-security`; tests: `testing-qa`; hosting and CI: `devops-deployment`.
- Parallelizing build steps across agents: `model-routing-orchestration`.
