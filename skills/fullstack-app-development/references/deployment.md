# Deployment

Pick the host that matches the architecture, then verify steps against the host's current official docs. Pricing and free-tier limits change: read the vendor's pricing page before promising a cost.

## Matching host to app

| App shape | Typical hosts |
|---|---|
| Static site / SPA | any static host or CDN (Vercel, Netlify, Cloudflare Pages, GitHub Pages) |
| Frontend + serverless functions | Vercel, Netlify, Cloudflare Workers/Pages |
| Full-stack framework (Next, Remix, SvelteKit, Nuxt, Django, Rails, Laravel) | the framework's recommended adapter/host, or a container platform |
| Long-running server, SQLite, queues | container platform or a VPS with a persistent volume (Fly.io, Railway, Render, a small VPS) |
| Supabase / Convex / Neon backend | their managed service plus a frontend host |

Serverless filesystems are ephemeral: do not keep SQLite files or uploads there.

## Pre-deploy checklist

1. Clean install and production build succeed locally (`install`, `build`, `test`).
2. All environment variables listed in `.env.example` and README; set in the host's secret store, separately for preview and production.
3. Public vs secret variables checked (no secret behind a public prefix).
4. Database: production instance created; migrations run through the migration tool as a deploy step or a one-off command, not by hand; backup enabled where the provider offers it.
5. Auth: production URL added to allowed redirect/callback lists and to CORS origins; cookies Secure.
6. Domain and HTTPS configured; `www` and apex redirect decided.
7. Rate limits, upload limits and body limits configured.
8. Error tracking or at least log access; a health endpoint if the host needs one.

## Deploy steps (generic)

1. Push to the git remote; connect the repo to the host.
2. Set build command, output/start command and Node/Python version explicitly.
3. Set environment variables.
4. Run migrations against the production database (with approval; backup first).
5. Deploy; open the URL.

## Post-deploy checks

- [ ] Home page loads over HTTPS; no console errors; no mixed content.
- [ ] Sign up/log in/out works on the production URL; session cookie is Secure and HttpOnly.
- [ ] Create, read, update, delete one record; refresh persists it.
- [ ] Second account cannot see the first account's data.
- [ ] File upload and download work (if present).
- [ ] 404 and error pages behave; no stack traces.
- [ ] Logs show requests; no secrets appear.

## Preview and rollback

Use preview deployments for branches with a separate database or branch (never the production DB). Keep the previous deployment available for instant rollback; remember a rollback does not undo a migration, which is why migrations are expand-contract.

## CI

Minimal pipeline: install, lint/typecheck, test, build, optional migration check against a throwaway database. Hand off to `devops-deployment` for anything beyond that (containers, infrastructure as code, monitoring).

## README deploy section

Include: chosen host, build/start commands, every env var (name, purpose, public/secret), migration command, how to roll back, and how to verify.
