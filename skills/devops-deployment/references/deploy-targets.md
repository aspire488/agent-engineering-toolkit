# Deploy target selection

Load when choosing or comparing hosting. Pricing and free tiers change often: tell the user to check the provider's current pricing page; do not quote numbers from memory. Never create accounts, projects or paid resources without explicit approval.

## Decide by app shape

| App shape | Good fits | Why |
|---|---|---|
| Static site / docs / SPA (no server) | GitHub Pages, Cloudflare Pages, Netlify, Vercel | CDN, previews per PR, near-zero ops |
| SSR framework (Next, Nuxt, SvelteKit, Astro SSR) | Vercel, Netlify, Cloudflare (Workers/Pages), or a container host | Framework adapters; check adapter support and runtime limits |
| API / long-running server | Fly.io, Render, Railway, Cloud Run, VPS | Persistent process, regions, scaling |
| Background workers / cron | Render workers, Railway, Fly machines, GitHub Actions schedule (light jobs) | Needs a non-request runtime |
| Database-backed app | Container host + managed Postgres (provider-native, Neon, Supabase, RDS) | Backups and connection limits matter more than compute |
| WebSockets / realtime | Fly, Render, Railway, VPS, Cloudflare Durable Objects | Serverless functions often time out or cannot hold connections |
| CLI / library / package | GitHub Releases, npm, PyPI, crates.io, Homebrew tap | Distribution, not hosting |
| Full control, many services, predictable cost | VPS (Hetzner, DigitalOcean, etc.) + Docker Compose/Caddy | Cheapest at steady load; you own patching and backups |
| Large org / compliance | AWS/GCP/Azure managed services | Only when requirements demand it |

## Questions to ask (only what is not detectable)

1. Static or does it need a server process? Any WebSockets, long jobs, or large uploads?
2. Database and where does state live?
3. Expected traffic shape (spiky vs steady) and budget ceiling.
4. Team ops appetite: zero ops vs comfortable with Linux.
5. Region/compliance/data residency needs.
6. Existing accounts or constraints.

## Trade-offs

- **Static hosts**: fastest, cheapest, hard to misconfigure. Limit: no server logic beyond edge/functions.
- **Vercel/Netlify/Cloudflare**: best DX for front-end frameworks, previews included. Watch function time limits, per-seat or bandwidth pricing, and lock-in via proprietary features.
- **Fly/Render/Railway**: container-based, simple deploys, usage-based cost. Watch always-on instance cost, idle sleeping on free tiers, and volume/DB add-ons.
- **Cloud Run / serverless containers**: scale to zero, pay per request; cold starts and connection pooling to databases need attention.
- **VPS**: lowest steady cost and full control; you handle OS updates, firewall, backups, TLS (Caddy makes TLS simple), monitoring. Harden SSH, use a non-root user, enable unattended security updates.
- **Kubernetes**: usually unjustified for small teams. Reach for it only with real multi-service scaling needs.

## Recommendation format

Give: recommended target, one alternative, why (tied to app shape), cost shape (free tier / flat / usage), main risk, and exact next steps that need approval. Example next-step list: create project, connect repo, set env vars, first deploy.

## Domains and TLS

- Use the platform's managed TLS. DNS changes are user-approved actions; show records to add, do not change registrar settings yourself.
- Lower TTL before a cutover; keep the old host until the new one is verified.
- Add `www` and apex redirects deliberately; set HSTS only after HTTPS works everywhere.

## Databases and state

- Prefer managed Postgres with automated backups and point-in-time recovery; test a restore once.
- Connection pooling for serverless (pgbouncer or provider pooler).
- Never expose a database publicly without network rules and TLS.

## Static-site specifics

- Build command and output directory (`dist`, `build`, `out`, `public`) must match the framework.
- SPA fallback: rewrite unknown paths to `index.html`.
- Cache: long-lived immutable cache for hashed assets, short/no cache for HTML.
- Base path setting for GitHub Pages project sites.

## Edge and serverless limits to verify

Execution time, memory, bundle size, supported Node APIs, request body size, outbound connections. Check the provider's current limits page before committing to the architecture.

## Migration between hosts

Containerize or keep framework-native; keep config in env vars; export data first; run both in parallel; switch DNS; keep rollback window.
