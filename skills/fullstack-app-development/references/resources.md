# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [Astro Documentation](https://docs.astro.build/) | official-docs | Official Astro docs for content-driven sites with islands architecture; Astro v7 docs. | open-source | unknown | Verified |
| [Better Auth](https://www.better-auth.com/docs) | library | Framework-agnostic TypeScript auth library with email/password, social login, 2FA, passkeys, organizations and plugins. | open-source | unknown | Verified |
| [Clerk Pricing](https://clerk.com/pricing) | service | Clerk hosted auth pricing page listing a free tier up to 50K users and paid plans from $0 per month. | freemium | unknown | Verified |
| [Convex Documentation](https://docs.convex.dev/) | service | Docs for Convex reactive backend covering functions, database, auth, scheduling, storage, search and agents. | freemium | unknown | Verified |
| [Drizzle ORM](https://orm.drizzle.team/docs/overview) | library | Lightweight, serverless-ready TypeScript ORM offering SQL-like and relational query APIs. | open-source | unknown | Verified |
| [Firebase Documentation](https://firebase.google.com/docs) | service | Google developer docs index for Firebase products including Firestore, auth, hosting and AI guides. | freemium | unknown | Verified |
| [Neon Documentation](https://neon.com/docs/introduction) | service | Docs for Neon serverless Postgres with branching, auth, storage, functions and AI gateway features. | freemium | unknown | Verified |
| [Next.js Documentation](https://nextjs.org/docs) | official-docs | Official Next.js docs for the App Router and Pages Router, covering full-stack React rendering and guides. | open-source | unknown | Verified |
| [Nuxt Documentation](https://nuxt.com/docs) | official-docs | Official Nuxt v4 docs covering file-based routing, SSR, Nitro server engine and deployment. | open-source | unknown | Verified |
| [PostgreSQL Documentation](https://www.postgresql.org/docs/current/) | official-docs | Official PostgreSQL manual; current major version shown is 19 covering SQL, administration and internals. | open-source | unknown | Verified |
| [Prisma Documentation](https://www.prisma.io/docs) | library | Docs for the Prisma ORM with setup guides, Prisma Postgres, AI agent integration and Accelerate. | freemium | unknown | Verified |
| [React Router Documentation](https://reactrouter.com/home) | official-docs | React Router docs for declarative, data and framework modes; latest 8.5.3, successor to Remix routing. | open-source | unknown | Verified |
| [Redis Documentation](https://redis.io/docs/latest/) | official-docs | Official Redis docs covering data structures, vector search, streams, client libraries and Redis Cloud. | freemium | unknown | Verified |
| [SQLite Documentation](https://www.sqlite.org/docs.html) | official-docs | Official SQLite documentation index covering the SQL dialect, C API, CLI and internals. | open-source | unknown | Verified |
| [Supabase Row Level Security guide](https://supabase.com/docs/guides/database/postgres/row-level-security) | official-docs | Guide to Postgres Row Level Security in Supabase covering grants, policies, helper functions, pgTAP tests and performance. | freemium | unknown | Verified |
| [SvelteKit Documentation](https://svelte.dev/docs/kit) | official-docs | Official SvelteKit docs for the Svelte application framework, covering routing, SSR and prerendering. | open-source | unknown | Verified |
| [Turso Documentation](https://docs.turso.tech/introduction) | service | Turso docs for hosted libSQL (SQLite-compatible) databases with edge replicas and embedded options. | freemium | unknown | Verified |
| [Use The Index, Luke](https://use-the-index-luke.com/) | official-docs | Free vendor-neutral SQL indexing and tuning guide for developers, with notes for PostgreSQL, MySQL, Oracle and SQL Server. | free | unknown | Verified |
| [Auth.js](https://authjs.dev/) | library | Authentication library for the web with OAuth providers; site states the project is now part of Better Auth. | open-source | unknown | Partially verified |
| [better-auth/skills](https://github.com/better-auth/skills) | skill-repo | Public GitHub repo with Better Auth agent skills, containing a .claude-plugin folder and better-auth, security folders. | open-source | unknown (repo page shows no licence) | Partially verified |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [Supabase MCP](https://supabase.com/docs/guides/getting-started/mcp) | http (https://mcp.supabase.com/mcp; local CLI http://localhost:54321/mcp) | OAuth (default, no PAT needed); PAT as Bearer header for CI; manual OAuth app for fixed client ID/secret | unknown | Can run SQL and change data. Prompt injection via user data is a documented risk. Runs with developer permissions; do not give to end users. Use project_ref and read_only=true, keep tool approval on, use branching for tests. Pricing not stated on page. | Verified |
| [Neon MCP](https://neon.com/docs/ai/neon-mcp-server) | http (Streamable HTTP, https://mcp.neon.tech/mcp); local stdio package @neondatabase/mcp-server-neon is deprecated | OAuth (browser on first use) or API key via Authorization: Bearer <NEON_API_KEY> | unknown | Broad DB management capability. Add ?readonly=true for read-only. Neon advises dev/test only, not production, and no PII. DDL can run on temp branches. Secrets returned by tools reach the model provider. Use ?secrets=none, ?projectId=, ?roleName= to scope. | Partially verified |
| [Convex MCP](https://docs.convex.dev/ai/convex-mcp-server) | stdio (started by command from MCP config) | Global credentials from npx convex login, or deployment key via CONVEX_DEPLOY_KEY (scoped to one deployment) | unknown | Production deployments are read-only for non-PII tools by default. --dangerously-enable-production-deployments allows production writes. --cautiously-allow-production-pii unlocks PII reads (not env vars). --project-dir is not a security boundary. Own npx convex runs use full credentials unless a deploy key is set. Pricing not stated. | Partially verified |
| [Cloudflare MCP](https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/) | http (Streamable HTTP): main https://mcp.cloudflare.com/mcp; also docs, containers, browser, dex, casb and agents-sdk servers | OAuth (choose permissions at consent) or Cloudflare API token as Bearer for automation | unknown | Can change live account resources, not only read them. Grant minimum scopes and API token permissions. execute acts with full connection credentials. Pricing not stated. | Partially verified |
| [Vercel MCP](https://vercel.com/docs/agent-resources/vercel-mcp) | http (Streamable HTTP, https://mcp.vercel.com) | OAuth | freemium | Available on all plans per docs (use subject to AI Product Terms). Grants the AI the same access as the user's Vercel account. Enable human confirmation for changes. Enterprise managed auth applies to teams. | Verified |
