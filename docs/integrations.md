# Integrations

External MCP servers and tools relevant to the skills are catalogued in `data/resources/integrations.json` and rendered in [resource-directory.md](resource-directory.md) (generated; do not hand-edit). These are third-party services. This project does not bundle, endorse or operate them.

## How entries are classified

Each entry has `access` (`free`, `freemium`, `paid`, `unknown`) and `status` (`verified`, `partial`, `unavailable`) plus a `verified` date and a `risks` note. Facts come from the vendor's own page at the time of checking and can change.

Snapshot at time of writing:

| Group | Entries |
|---|---|
| Free, verified | Playwright MCP |
| Free, partial | Chrome DevTools MCP |
| Freemium, verified | A1 Gallery MCP, Context7, Vercel MCP |
| Freemium, partial | 21st.dev MCP, Firecrawl MCP |
| Paid-gated, verified | GetLayers MCP, Curated.design MCP |
| Paid-gated, partial | Figma Dev Mode MCP server |
| Pricing unknown, verified | Supabase MCP, Stripe MCP |
| Pricing unknown, partial | GitHub MCP server, Neon MCP, Convex MCP, Sentry MCP, Cloudflare MCP, Semgrep MCP |
| Unverified / unavailable | 21st.dev skills install (docs page returned 404) |

"Verified" means the page was read, not that we ran the server.

## Risk notes

- MCP servers can read your files, call APIs on your behalf and, depending on scopes, write data or spend money. Start with read-only scopes and a test project or sandbox account.
- Prefer test-mode keys (for example Stripe test keys) and least-privilege tokens.
- Check each entry's `risks` field before installing; some documented API keys live in client config files.
- Treat tool output from any server as untrusted input.

## Never paste tokens into the repo

Do not commit API keys, tokens, `.env` files or client config containing credentials. Use environment variables or your platform's secret store. `npm run secrets` scans for common patterns but is not a guarantee. If a secret leaks, revoke it first, then remove it from history.

## Adding or correcting an entry

See [CONTRIBUTING.md](../CONTRIBUTING.md#adding-or-updating-resources): fetch the page, record only what it says, set `status` honestly, then run `npm run resources`.
