# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [Chrome DevTools docs](https://developer.chrome.com/docs/devtools) | official-docs | Official guide to Chrome DevTools for debugging, performance, network and resource inspection. | free | unknown | Partially verified |
| [git bisect docs](https://git-scm.com/docs/git-bisect) | official-docs | Binary search over commit history to find the commit that introduced a bug. | free | unknown | Partially verified |
| [Node.js debugger docs](https://nodejs.org/api/debugger.html) | official-docs | Built-in node inspect CLI debugger with stepping, inspection and V8 Inspector integration. | free | unknown | Partially verified |
| [OpenTelemetry docs](https://opentelemetry.io/docs/) | official-docs | Vendor-neutral toolkit and docs for traces, metrics and logs, with SDKs and Collector. | open-source | unknown | Partially verified |
| [rr (record-replay debugger)](https://rr-project.org/) | tool | Lightweight Linux record-and-replay debugger that replays failing runs deterministically, with reverse execution under gdb. | open-source | unknown | Partially verified |
| [Sentry JavaScript SDKs](https://github.com/getsentry/sentry-javascript) | library | Official Sentry SDKs for error monitoring and crash reporting across browsers, Node.js and frameworks. | open-source | unknown (page links LICENSE file, name not shown) | Partially verified |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | stdio (npx) | none documented | free | Exposes browser contents to the MCP client (may include sensitive data). Only Chrome and Chrome for Testing officially supported. Sends trace URLs to Google CrUX API unless --no-performance-crux. Usage statistics on by default (--no-usage-statistics). Checks npm for updates by default. | Partially verified |
| [Sentry MCP](https://mcp.sentry.dev/) | http (https://mcp.sentry.dev/mcp, optionally scoped to /mcp/{organizationSlug}/{projectSlug}) | OAuth (first connection triggers sign-in) | unknown | Scoping to a project is recommended; unscoped connections expose more discovery tools. Experimental flag may be unstable. Plan requirement not stated. Exposes issue and event data. | Partially verified |
