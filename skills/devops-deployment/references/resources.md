# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [act (local GitHub Actions runner)](https://github.com/nektos/act) | tool | Runs GitHub Actions workflows locally in Docker for testing before pushing. | open-source | MIT | Verified |
| [Docker docs](https://docs.docker.com/get-started/) | official-docs | Docker Learn guides, concept videos and tutorials for containers and sandboxes. | free | unknown | Verified |
| [Dockerfile best practices](https://docs.docker.com/build/building/best-practices/) | official-docs | Docker guidance: multi-stage builds, trusted minimal base images, pinned versions, smaller images. | free | unknown | Verified |
| [Fly.io docs](https://docs.fly.io/) | service | Fly.io docs for deploying apps and AI agents on Fly Machines, networking, Postgres and flyctl. | unknown | unknown | Verified |
| [Netlify docs](https://docs.netlify.com/) | service | Official Netlify docs for builds, serverless functions, domains, security and AI-assisted development. | unknown | unknown | Verified |
| [OpenTofu docs](https://opentofu.org/docs/) | official-docs | OpenTofu docs for defining, versioning and managing infrastructure with its IaC tool. | open-source | MPL-2.0 (docs site states MPL-2.0 for contributed materials) | Verified |
| [Railway docs](https://docs.railway.com/) | service | Railway docs for deploying frontends, backends, agents and databases, with migration guides. | unknown | unknown | Verified |
| [Render docs](https://render.com/docs) | service | Render docs for web services, databases, networking and CLI/API integrations. | unknown | unknown | Verified |
| [Cloudflare Pages docs](https://developers.cloudflare.com/pages/) | service | Set up and administer static and full-stack projects on Cloudflare Pages. | unknown | unknown | Partially verified |
| [Cloudflare Workers docs](https://developers.cloudflare.com/workers/) | service | Serverless platform for building and scaling apps on Cloudflare's global network. | unknown | unknown | Partially verified |
| [GitHub Actions docs](https://docs.github.com/en/actions) | official-docs | Documentation for automating build, test and deploy workflows in repositories. | free | unknown | Partially verified |
| [Vercel docs](https://vercel.com/docs) | service | Guides for deploying, managing and securing apps on Vercel, including CLI and AI tooling. | unknown | unknown | Partially verified |
| [Terraform docs](https://developer.hashicorp.com/terraform/docs) | official-docs | Documentation for infrastructure-as-code with Terraform. | free | BSL (per vendor, unverified in fetch) | Unavailable |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [GitHub MCP server](https://github.com/github/github-mcp-server) | http (remote https://api.githubcopilot.com/mcp/); stdio for the local Docker image | OAuth (default for remote and local on github.com) or GitHub PAT via Authorization: Bearer / GITHUB_PERSONAL_ACCESS_TOKEN | unknown | Write access to repos, issues, PRs and security alerts. assign_copilot_to_issue starts remediation. Use --read-only (local) or minimal-scope PATs. Remote read-only equivalent not documented. Pricing not stated on page. | Partially verified |
| [Cloudflare MCP](https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/) | http (Streamable HTTP): main https://mcp.cloudflare.com/mcp; also docs, containers, browser, dex, casb and agents-sdk servers | OAuth (choose permissions at consent) or Cloudflare API token as Bearer for automation | unknown | Can change live account resources, not only read them. Grant minimum scopes and API token permissions. execute acts with full connection credentials. Pricing not stated. | Partially verified |
| [Vercel MCP](https://vercel.com/docs/agent-resources/vercel-mcp) | http (Streamable HTTP, https://mcp.vercel.com) | OAuth | freemium | Available on all plans per docs (use subject to AI Product Terms). Grants the AI the same access as the user's Vercel account. Enable human confirmation for changes. Enterprise managed auth applies to teams. | Verified |
