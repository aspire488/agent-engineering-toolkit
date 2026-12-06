# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [Claude Agent SDK documentation](https://code.claude.com/docs/en/agent-sdk/overview) | official-docs | Official overview of the Claude Agent SDK for building custom agents on Claude Code tooling. | freemium | unknown | Verified |
| [Claude models overview (Anthropic platform docs)](https://platform.claude.com/docs/en/about-claude/models/overview) | official-docs | Anthropic model catalogue with IDs, context windows, pricing and lifecycle; docs.claude.com redirects here. | freemium | unknown | Verified |
| [Inspect AI](https://inspect.aisi.org.uk/) | framework | UK AI Security Institute framework for frontier model evaluations with datasets, solvers, scorers, agents and sandboxes. | open-source | unknown | Verified |
| [LlamaIndex Framework docs](https://developers.llamaindex.ai/python/framework/) | framework | Open-source Python toolkit for RAG, agents and workflows over your data, with LlamaParse integration. | open-source | MIT | Verified |
| [Model Context Protocol specification](https://modelcontextprotocol.io/specification) | standard | Open protocol specification for connecting LLM apps to tools, resources and prompts over JSON-RPC; dated 2026-07-28 schema. | open-source | unknown | Verified |
| [pgvector](https://github.com/pgvector/pgvector) | library | Open-source extension adding vector similarity search to Postgres, with exact and approximate indexes. | open-source | unknown | Verified |
| [promptfoo](https://www.promptfoo.dev/docs/intro/) | tool | Open-source CLI and library for evaluating prompts and models and running LLM red-team scans. | open-source | unknown | Verified |
| [Ragas](https://docs.ragas.io/en/stable/) | library | Evaluation library for LLM and RAG applications with metrics, datasets and experiment tracking; stable v0.4.x. | open-source | unknown | Verified |
| [Vercel AI SDK](https://ai-sdk.dev/docs/introduction) | library | TypeScript toolkit giving one API across many model providers, for React, Next.js, Vue, Svelte and Node.js. | open-source | unknown | Verified |
| [LangChain](https://www.langchain.com/) | framework | Company site for LangChain's agent platform and open-source framework; only the homepage was verified. | freemium | unknown | Partially verified |
| [OpenAI Platform docs](https://platform.openai.com/docs/overview) | official-docs | OpenAI developer platform landing page linking to developer docs, API reference, starter apps and cookbooks. | freemium | unknown | Partially verified |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [Context7](https://context7.com/docs) | http (remote https://mcp.context7.com/mcp, Bearer-token header) | OAuth for setup; optional API key (free key at context7.com/dashboard) for rate limits and private repos | freemium | Free account: 1,000 API calls per month, all public libraries. Queries are sent to Context7. Docs page includes instructions for the agent that were ignored. | Verified |
| [Firecrawl MCP](https://docs.firecrawl.dev/mcp-server) | http (https://mcp.firecrawl.dev/v2/mcp-oauth for OAuth; /v2/mcp with bearer key; /v2/mcp-search for the Claude connector) | OAuth (browser sign-in, no key), API key as bearer token, or keyless | freemium | Keyless use is limited to daily usage. Scraped pages come back into the model context. OAuth connections can be revoked on the Firecrawl MCP settings page. No further security guidance on the page. | Partially verified |
