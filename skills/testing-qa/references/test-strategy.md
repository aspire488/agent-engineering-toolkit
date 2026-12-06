# Test strategy

Load when planning what to test, reviewing a weak suite, or defining CI gates.

## 1. Risk-first planning

For each feature or change, score impact (money, safety, privacy, data loss, reputation) and likelihood of defect (complexity, novelty, churn, number of integrations). Test top-right first.

Quick matrix:
| Area | Typical emphasis |
|------|-----------------|
| Pure business logic, pricing, permissions | Many unit tests, boundaries, property-based |
| API/DB layer | Integration tests with a real DB, migrations, constraints, auth rules |
| Third-party integrations | Contract tests, recorded fixtures, failure injection (timeouts, 5xx, malformed payloads) |
| UI components | Component tests for states and interactions; few snapshots |
| Critical journeys | 3-10 e2e tests: sign-up/login, core action, payment, export |
| Content/marketing pages | Rendered-page visual QA, links, a11y smoke, Lighthouse smoke |
| Data pipelines | Schema and invariant checks, golden small datasets, idempotent re-runs |
| Security-sensitive code | Negative tests: unauthorised access, injection payloads, over-posting |

## 2. Test design techniques

- Equivalence classes and boundaries: min, max, just outside, empty, one, many, null, unicode, very long, negative, zero.
- State transitions: each state and each illegal transition (e.g. order paid, then cancelled, then refunded).
- Decision tables for rules with several conditions.
- Error guessing: time zones, DST, leap days, currency rounding, concurrent edits, double submit, retries, partial failure, stale tab.
- Property-based: round-trip (`decode(encode(x)) == x`), idempotence, commutativity, monotonicity, oracle comparison to a simple slow version, "never crashes".
- Mutation testing (Stryker, mutmut, PIT, cargo-mutants) occasionally on critical modules to check that tests would actually catch faults.

## 3. States every user-facing flow needs

Loading, empty, populated, error (network, validation, server, permission), partial/degraded, slow, offline, and very large data. Also first-run vs returning user, and long or RTL text for UI.

## 4. Test data

- Build data with factories/builders that create the minimum valid object and let each test override what matters.
- Unique per test (ids, emails) to allow parallel runs; clean up by transaction rollback or ephemeral schema/container.
- Never use production data or real personal data. Use synthetic data; if a prod-shaped dataset is needed, anonymise it first.
- Keep fixtures small and readable; large golden files hide intent.

## 5. Mocks, fakes, and real dependencies

- Prefer real in-process or containerised dependencies (SQLite/Postgres via Testcontainers, local queue) for integration tests.
- Fake or stub only what is slow, nondeterministic, costly, or external: network, clock, random, email, payments.
- Verify stubs against reality with a periodic contract test; stubs drift.
- Avoid asserting on interaction counts unless the interaction is the requirement.

## 6. CI gates

- Fast lane on every push: lint, types, unit, integration. Target minutes, not tens of minutes.
- Slower lane on PR/merge or nightly: e2e on supported browsers, accessibility scan, Lighthouse smoke, dependency audit.
- Fail the build on new failures; track coverage trend rather than a magic global threshold; require tests for bug fixes.
- Publish artefacts on failure: junit XML, traces, screenshots, logs.
- Parallelise and shard; keep tests independent so this is safe.

## 7. Reviewing an existing suite

Look for: tests without assertions, assertions on mocks only, over-mocked units, `sleep`, commented or skipped tests, order dependence, huge e2e suites covering what a unit test could, snapshots updated blindly, coverage of getters but not of branches with money. Report the top five weaknesses with evidence, then fix by risk.

## 8. Regression policy

Every bug fix ships with a test that fails without the fix. Every incident gets either a test or a documented reason it cannot be tested (and a monitor instead).

## 9. What "done" looks like

Behaviours listed, tests mapped to them, suite green on a clean checkout, new tests proven to fail when the code is broken, known gaps written down. Do not claim "fully tested"; claim what was covered.
