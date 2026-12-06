# Project Recipes

Each recipe: minimum features, default stack, data sketch. Add only what the user asks. "Local" means browser storage with JSON export; upgrade to a database only when data must be shared across devices or users.

## Static and content

| Category | Features | Stack | Data |
|---|---|---|---|
| Landing | hero, benefits, social proof, pricing/CTA, FAQ, working signup or contact (service or serverless fn) | static HTML/CSS or a static-site framework | none; form posts to a real endpoint or mailto |
| Portfolio | intro, project grid with detail, about, contact | static site; content in JSON/Markdown | `projects[{title, summary, url, image, tags}]` |
| Portfolio with admin | the above + login-protected add/edit/delete projects | Supabase or SQLite backend with auth | `projects` + owner `user_id`; images in storage |
| Link-in-bio | avatar, name, link list, theme, optional click counts | single static page; links in JSON | `links[{label, url, order}]` |
| Blog | post list, post page, tags, RSS, SEO meta | static generator with Markdown files | frontmatter `{title, date, tags, summary}` |

## Personal productivity (local first)

| Category | Features | Stack | Data |
|---|---|---|---|
| Notes | create, edit, delete, search, pin | SPA + localStorage/IndexedDB; with accounts: Supabase | `notes[{id, title, body, pinned, updated_at}]` (+ `user_id`) |
| Todo | add, complete, edit, delete, filter, clear done | SPA + localStorage | `todos[{id, text, done, due, created_at}]` |
| Expense tracker | add expense, categories, month filter, totals, CSV export | SPA + localStorage; shared: Postgres | `expenses[{id, amount_minor, currency, category, date, note}]` |
| Habit tracker | habits, daily check-in, streak, week view | SPA + localStorage | `habits[{id, name}]`, `checkins[{habit_id, date}]` unique pair |
| Bookmarks | save URL, title fetch optional, tags, search, open | SPA + localStorage; fetching titles needs a serverless fn | `bookmarks[{id, url, title, tags, created_at}]` |
| Contacts | list, add/edit/delete, search, groups | SPA + localStorage; shared: SQL | `contacts[{id, name, email, phone, notes}]` |
| Inventory | items, quantity adjust (never negative), low-stock flag, search | SQLite or Postgres; CHECK qty >= 0 | `items[{id, sku unique, name, qty, min_qty}]`, `movements[{item_id, delta, at}]` |

## Data and dashboards

| Category | Features | Stack | Data |
|---|---|---|---|
| Mini dashboard | KPI cards, one trend chart, table with sort/filter, date range | SPA + a small chart library; data from CSV/JSON or a real API | `metrics[{date, name, value}]` |
| Analytics panel | page views, top pages, referrers, simple event collector endpoint | backend + SQL; collector validates and rate-limits | `events[{ts, path, referrer, session_hash}]`; no raw IPs stored |
| Automation UI | form to configure a job, run button, status/log view | backend with a job runner; UI polls status | `jobs[{id, params, status, started_at, log}]` |

## Apps with backend

| Category | Features | Stack | Data |
|---|---|---|---|
| CRUD app | list, create, edit, delete, validation, pagination | framework + Postgres/SQLite + ORM | one resource table with `user_id` when accounts exist |
| File upload | choose file, size/type limits, progress, list, download, delete | object storage (signed URLs) + metadata table | `files[{id, user_id, name, size, mime, storage_key}]` |
| Auth app | sign up, log in/out, protected page, profile | Supabase Auth or Better Auth | `profiles[{user_id, display_name}]` |
| API-backed app | UI + a small documented REST API with validation | backend + OpenAPI; UI uses it | resource tables as needed |
| SaaS prototype | auth, one core object, plan flag, settings; payments only if requested and via the provider's hosted checkout | full-stack framework + Postgres | `users`, `workspaces`, `memberships`, core object; no card data stored by you |
| Dev tool | focused utility (formatter, converter, regex tester, JSON diff); runs client-side | SPA, no backend | none; never send user input to a server unless required |

## Choosing between recipes and templates

If a repo template matches the category (`static-website`, `portfolio`, `landing-page`, `crud-app`, `auth-starter`, `dashboard`, `supabase-starter`, `convex-starter`), copy it and trim. Otherwise scaffold with the project's tooling, following the official setup docs for the chosen framework.

## Cross-cutting defaults

- Money in integer minor units; dates as ISO strings; ids as UUIDs or strings.
- Seed a few realistic sample rows only in dev; label them or provide a "clear sample data" action.
- Every list has an empty state, every async action a loading and error state.
- Keyboard accessible controls, labels on inputs, sufficient contrast.
- Never store secrets or tokens in local storage.
