# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [axe-core](https://github.com/dequelabs/axe-core) | library | Accessibility testing engine for web UIs, run in tests or browsers. | open-source | MPL-2.0 | Verified |
| [Stryker Mutator](https://stryker-mutator.io/docs/) | tool | Mutation testing: inserts bugs into code and checks whether unit tests catch them. | open-source | Apache-2.0 | Verified |
| [fast-check](https://fast-check.dev/) | library | Property-based testing library for JS and TS that works with Jest, Mocha or Vitest. | open-source | unknown | Partially verified |
| [Hypothesis](https://hypothesis.readthedocs.io/en/latest/) | library | Property-based testing library for Python that generates inputs, including edge cases. | open-source | unknown | Partially verified |
| [Jest](https://jestjs.io/docs/getting-started) | framework | JavaScript testing framework installed via npm, Yarn, pnpm or Bun. | open-source | unknown (OpenJS Foundation copyright shown, licence not named) | Partially verified |
| [k6](https://grafana.com/docs/k6/latest/) | tool | Open-source performance tool for load, browser and synthetic monitoring, with CI integration. | open-source | unknown (page did not state licence) | Partially verified |
| [Pa11y](https://pa11y.org/) | tool | Free open-source CLI, dashboard, webservice and CI tool for checking page accessibility. | open-source | unknown (site content is CC-BY-NC 4.0; tool licence not stated) | Partially verified |
| [Playwright](https://playwright.dev/docs/intro) | framework | End-to-end test framework bundling a test runner, assertions and browser tooling. | open-source | unknown | Partially verified |
| [pytest](https://docs.pytest.org/en/stable/) | framework | Python testing framework for small readable tests that scale to functional suites. | open-source | unknown (page links separate License page) | Partially verified |
| [Storybook](https://storybook.js.org/docs) | framework | Open-source tool to build, test and document UI components in isolation. | open-source | unknown | Partially verified |
| [Testing Library](https://testing-library.com/docs/) | library | Family of packages for testing UI components the way users interact with them. | open-source | unknown | Partially verified |
| [Vitest](https://vitest.dev/guide/) | framework | Vite-powered test framework that reuses Vite config and plugins. | open-source | unknown | Partially verified |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) | stdio (default, via npx); http with --port | none (browser state via --storage-state or user data dir) | free | Apache-2.0, Node 20+. Not a security boundary. browser_run_code_unsafe is RCE-equivalent. Persistent profiles keep logged-in sessions. --host 0.0.0.0 exposes it on all interfaces. --allow-unrestricted-file-access lifts file limits. | Verified |
| [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | stdio (npx) | none documented | free | Exposes browser contents to the MCP client (may include sensitive data). Only Chrome and Chrome for Testing officially supported. Sends trace URLs to Google CrUX API unless --no-performance-crux. Usage statistics on by default (--no-usage-statistics). Checks npm for updates by default. | Partially verified |
