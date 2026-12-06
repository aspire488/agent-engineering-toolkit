# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [Chrome DevTools performance panel docs](https://developer.chrome.com/docs/devtools/performance) | official-docs | Tutorial on the Performance panel for finding runtime bottlenecks such as forced layouts. | free | unknown | Verified |
| [hyperfine](https://github.com/sharkdp/hyperfine) | tool | Command-line benchmarking tool for measuring command run time with statistics. | open-source | MIT or Apache-2.0 (dual) | Verified |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) | tool | Open-source tool auditing performance, accessibility, SEO and best practices of web pages. | open-source | Apache-2.0 | Verified |
| [PageSpeed Insights](https://pagespeed.web.dev/) | service | Google tool that analyses web pages and suggests how to make them fast on all devices. | free | unknown | Verified |
| [pprof](https://github.com/google/pprof) | tool | Tool for visualising and analysing profiling data, generating text and graphical reports. | open-source | Apache-2.0 | Verified |
| [py-spy](https://github.com/benfred/py-spy) | tool | Sampling profiler for Python that shows where a running program spends time, without code changes. | open-source | MIT | Verified |
| [web.dev Core Web Vitals](https://web.dev/articles/vitals) | official-docs | Google user-centric metrics for loading (LCP), interactivity (INP) and visual stability (CLS). | free | unknown | Verified |
| [clinic.js](https://clinicjs.org/) | tool | Node.js profiling toolkit for diagnosing CPU, memory and event-loop issues. | open-source | unknown | Unavailable |
| [WebPageTest](https://www.webpagetest.org/) | service | Web performance testing across browsers and locations with waterfall analysis. | freemium | unknown | Unavailable |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | stdio (npx) | none documented | free | Exposes browser contents to the MCP client (may include sensitive data). Only Chrome and Chrome for Testing officially supported. Sends trace URLs to Google CrUX API unless --no-performance-crux. Usage statistics on by default (--no-usage-statistics). Checks npm for updates by default. | Partially verified |
