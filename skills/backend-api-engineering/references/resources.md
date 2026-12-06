# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [ASP.NET Core Documentation](https://learn.microsoft.com/en-us/aspnet/core/) | official-docs | Microsoft Learn hub for ASP.NET Core covering Minimal APIs, controllers, Blazor, SignalR, gRPC and security; updated 2026-12-01. | open-source | unknown | Verified |
| [Axum](https://github.com/tokio-rs/axum) | framework | Ergonomic and modular HTTP routing and request-handling library for Rust, built on Tokio and Tower. | open-source | MIT | Verified |
| [Django Documentation](https://docs.djangoproject.com/en/stable/) | official-docs | Official documentation for the Django batteries-included Python web framework, currently showing version 6.1. | open-source | unknown | Verified |
| [Express](https://expressjs.com/) | framework | Minimalist, unopinionated web framework for Node.js; homepage shows current version 5.3.0. | open-source | unknown | Verified |
| [FastAPI](https://fastapi.tiangolo.com/) | framework | Python web framework for APIs using type hints, with automatic validation and interactive OpenAPI docs. | open-source | unknown | Verified |
| [Flask](https://flask.palletsprojects.com/) | framework | Lightweight WSGI web framework with quickstart, tutorial, patterns and API reference; version 3.1.x. | open-source | BSD-3-Clause | Verified |
| [Go net/http package](https://pkg.go.dev/net/http) | library | Go standard library reference for HTTP clients and servers, served via pkg.go.dev. | open-source | unknown | Verified |
| [Hono](https://hono.dev/) | framework | Small, fast web framework built on Web Standards that runs on many JavaScript runtimes. | open-source | unknown | Verified |
| [JSON:API](https://jsonapi.org/) | standard | Specification for building JSON APIs with shared conventions for resources, relationships and updates; latest v1.1. | open-source | unknown | Verified |
| [Laravel Documentation](https://laravel.com/docs) | official-docs | Table of contents for Laravel 13.x docs covering routing, Eloquent, queues, testing and first-party packages. | open-source | unknown | Verified |
| [Node.js Documentation](https://nodejs.org/en/docs) | official-docs | Official API reference and guides for the Node.js runtime, covering core modules and the test runner. | open-source | unknown | Verified |
| [OpenAPI Specification](https://spec.openapis.org/oas/latest.html) | standard | Language-agnostic standard for describing HTTP APIs; latest published version 3.2.1 dated 10 September 2026. | open-source | unknown | Verified |
| [Pydantic](https://pydantic.dev/docs/validation/latest/get-started/) | library | Python data validation library driven by type hints, with a Rust core, strict and lax modes, and JSON Schema output; v2.14.4. | open-source | unknown | Verified |
| [Spring Boot](https://spring.io/projects/spring-boot) | framework | Project page for Spring Boot, a way to build stand-alone, production-grade Spring applications with minimal configuration. | open-source | unknown | Verified |
| [tRPC](https://trpc.io/docs) | library | TypeScript library for end-to-end typesafe APIs without schemas or code generation. | open-source | unknown | Verified |
| [Zod](https://zod.dev/) | library | TypeScript-first schema validation library that validates data and infers static types, with zero dependencies. | open-source | unknown | Verified |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [Context7](https://context7.com/docs) | http (remote https://mcp.context7.com/mcp, Bearer-token header) | OAuth for setup; optional API key (free key at context7.com/dashboard) for rate limits and private repos | freemium | Free account: 1,000 API calls per month, all public libraries. Queries are sent to Context7. Docs page includes instructions for the agent that were ignored. | Verified |
| [Supabase MCP](https://supabase.com/docs/guides/getting-started/mcp) | http (https://mcp.supabase.com/mcp; local CLI http://localhost:54321/mcp) | OAuth (default, no PAT needed); PAT as Bearer header for CI; manual OAuth app for fixed client ID/secret | unknown | Can run SQL and change data. Prompt injection via user data is a documented risk. Runs with developer permissions; do not give to end users. Use project_ref and read_only=true, keep tool approval on, use branching for tests. Pricing not stated on page. | Verified |
| [Neon MCP](https://neon.com/docs/ai/neon-mcp-server) | http (Streamable HTTP, https://mcp.neon.tech/mcp); local stdio package @neondatabase/mcp-server-neon is deprecated | OAuth (browser on first use) or API key via Authorization: Bearer <NEON_API_KEY> | unknown | Broad DB management capability. Add ?readonly=true for read-only. Neon advises dev/test only, not production, and no PII. DDL can run on temp branches. Secrets returned by tools reach the model provider. Use ?secrets=none, ?projectId=, ?roleName= to scope. | Partially verified |
| [Convex MCP](https://docs.convex.dev/ai/convex-mcp-server) | stdio (started by command from MCP config) | Global credentials from npx convex login, or deployment key via CONVEX_DEPLOY_KEY (scoped to one deployment) | unknown | Production deployments are read-only for non-PII tools by default. --dangerously-enable-production-deployments allows production writes. --cautiously-allow-production-pii unlocks PII reads (not env vars). --project-dir is not a security boundary. Own npx convex runs use full credentials unless a deploy key is set. Pricing not stated. | Partially verified |
