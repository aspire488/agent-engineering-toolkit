---
name: testing-qa
description: Test strategy and QA for software. Choose the unit/integration/e2e mix by risk, pick the runner for the detected stack (Vitest, Jest, node:test, pytest, go test, cargo test, JUnit, xUnit, PHPUnit), write Playwright browser tests, check RENDERED pages with screenshots at mobile/tablet/desktop, test accessibility with axe-core/Pa11y plus a keyboard walkthrough, cover loading/empty/error states, property-based tests, Lighthouse smoke checks. Use when adding tests, reviewing coverage, setting up CI tests, or verifying UI before release. Not for diagnosing a specific failure (use debugging-root-cause), load or speed measurement (use performance-engineering) or security review (use application-security).
license: MIT
metadata:
  version: "1.0.0"
  domain: quality
---

# Testing and QA

Goal: evidence that the software works for real users, at a cost proportional to risk. Tests are a means; confidence is the product. Report only what you actually ran and observed.

## Workflow

1. **Detect the stack.** Run `node scripts/detect-stack.mjs` (toolkit root) for languages, frameworks, and existing test runners. Fallback: read manifests (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`/`build.gradle`, `*.csproj`, `composer.json`) and CI config. Use the runner already in the project; do not add a second one.
2. **Find the risk.** List what would hurt most if broken: money, auth, data loss, core user journey, complex logic, integrations, recently changed code. Weight tests there. See [test strategy](references/test-strategy.md).
3. **Run the existing suite first** to get a baseline (pass/fail counts, time). Record pre-existing failures so you do not claim them or hide them.
4. **Choose the layer** for each behaviour (below), write the smallest test that would fail if the behaviour broke, and watch it fail once for the right reason before trusting it.
5. **Cover states**, not just the happy path: loading, empty, error, partial data, slow network, offline, long text, permission denied, and boundary values.
6. **For UI changes, look at the rendered page** (below). Passing unit tests do not show an overflowing layout or an unreadable colour.
7. **Run everything again**, including lint/type checks the project uses, and report the commands and results.

## Layer choice (pyramid by risk, not dogma)

- **Unit**: pure logic, parsing, calculations, validation, reducers. Fast, many, no I/O.
- **Integration**: module with its real collaborators: DB, queue, HTTP handler with real routing, component with its store. Best value per test for most apps. Use real databases in containers over heavy mocks where feasible.
- **Contract**: between services or against a third-party API; prevents drift without full e2e.
- **End-to-end**: a few critical journeys (sign up, checkout, core task) in a real browser. Slow and costly, so keep them few and stable.
- **Property-based**: invariants over many generated inputs (round-trips, idempotence, ordering, "never throws on any string"). Tools: Hypothesis (Python), fast-check (JS/TS), jqwik (Java), proptest (Rust), `testing/quick` or gopter (Go).
- Mock at system boundaries (network, clock, randomness, payment), not inside your own modules.

Pick a runner and conventions: [runners by stack](references/runners-by-stack.md).

## Test quality rules

- Assert behaviour a user or caller observes, not private implementation or call counts.
- One reason to fail per test; name tests as sentences ("rejects expired token").
- Deterministic: inject clock and seed; no sleeps; independent data per test; any order.
- A test you never saw fail is unverified. Break the code, see red, restore.
- Coverage is a flashlight, not a goal: use it to find untested code, not to certify quality. Never write assertion-free tests to raise a number.
- Fix flaky tests at the cause (see `debugging-root-cause`), do not retry blindly.

## Browser tests (Playwright)

- Prefer user-facing locators (`getByRole`, `getByLabel`, `getByText`), then test ids. Avoid CSS/XPath chains tied to layout.
- Rely on auto-waiting and web-first assertions (`await expect(locator).toBeVisible()`); never `waitForTimeout` as synchronisation.
- Isolate: fresh context per test, API/setup for state instead of clicking through login every time (store `storageState`).
- Stub third-party and nondeterministic calls with network routing; keep one unmocked smoke path.
- Capture traces, screenshots, and video on first retry; run across the engines you support.
- Set the base URL from config, start the app via the config's `webServer`, and run headless in CI.

## Visual QA of rendered pages

Do this for any UI work; details in [visual-qa](references/visual-qa.md).

1. Start the app and open the real page (not a mock or screenshot of code).
2. Run `node scripts/visual-qa.mjs <url>`: screenshots at 375, 768, and 1440 px, horizontal overflow report, console errors, and an axe scan if `@axe-core/playwright` is installed. It exits 2 with install instructions if Playwright is missing. If you cannot install it, use the host's browser tool or Playwright manually for the same checks.
3. Look at every screenshot. Check overflow and clipping, text legibility and contrast, tap targets, image sizing, sticky/fixed elements, long content, and empty/error/loading states.
4. Tab through the page: focus visible, logical order, no traps, skip link, modal focus management.
5. Fix, re-run, and compare. Do not call it verified from the script's exit code alone.

## Accessibility testing

Automated tools find only part of the problems. Combine them: axe-core (via `@axe-core/playwright`, jest-axe, or cypress-axe) or Pa11y in CI, a manual keyboard-only walkthrough, a zoom/reflow check at 200-400%, reduced-motion and forced-colours spot checks, and a screen-reader pass on key flows when stakes warrant. **Never claim WCAG conformance without evidence** from audits covering the success criteria; report "no axe violations on pages X, Y at date Z, plus manual checks A, B" and list what was not tested. See [accessibility testing](references/accessibility-testing.md).

## Lighthouse as a smoke check

Run Lighthouse (CLI or CI action) against a built, served page to catch regressions in accessibility, best practices, SEO, and performance. Treat scores as a smoke signal: lab data, variable between runs, and not proof of real-user speed or compliance. For performance work, hand off to `performance-engineering`.

## References

- [test-strategy.md](references/test-strategy.md): load when planning coverage, risk analysis, CI gates, test data, mocks vs real, or reviewing a weak suite.
- [runners-by-stack.md](references/runners-by-stack.md): load when choosing or configuring a runner, or needing commands, flags, and idioms for a stack.
- [visual-qa.md](references/visual-qa.md): load for UI verification procedure, viewport matrix, and the review checklist.
- [accessibility-testing.md](references/accessibility-testing.md): load for a11y test setup, the keyboard walkthrough, and what to report.

## Verification

- State the exact commands run and their results (counts, failures, duration); include pre-existing failures separately.
- New tests were seen to fail before the code or fix, and pass after.
- Happy path, error path, and at least one boundary were covered for each changed behaviour; UI states checked.
- For UI: screenshots at three widths were inspected, overflow and console errors reported, keyboard walkthrough done.
- Accessibility claims are limited to what was tested; untested areas are listed.
- Nothing was skipped, quarantined, or loosened to get green without saying so.

## Hand-offs

- **debugging-root-cause**: a test fails and the cause is unknown, or a test is flaky.
- **performance-engineering**: load tests, Web Vitals, benchmarks, profiling.
- **application-security**: security test cases, SAST/DAST, dependency scanning.
- **devops-deployment**: wire tests into CI, containers for test databases, preview environments, release gates.
- **frontend-engineering**: component design changes needed to make UI testable or accessible.
- **model-routing-orchestration**: delegate parallel test authoring or escalate a hard flaky or concurrency issue to a reasoning-tier model.
