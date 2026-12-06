# Runners by stack

Load when choosing or configuring a test runner. Use what the project already has; check `package.json` scripts, `Makefile`, CI config, and `scripts/detect-stack.mjs` output first. Verify flags against the installed version (`<runner> --help`) because options change between releases.

## JavaScript / TypeScript

| Runner | Choose when | Run | Notes |
|--------|-------------|-----|-------|
| Vitest | Vite-based apps, ESM/TS projects, new projects | `npx vitest run` (CI), `npx vitest` (watch) | Jest-compatible API; `--coverage` with v8/istanbul; `vi.useFakeTimers()`; browser mode available |
| Jest | Existing Jest repos, React Native, large legacy suites | `npx jest`, `--runInBand`, `--watch` | `jest.useFakeTimers()`; ESM/TS needs transform config (babel/ts-jest/swc) |
| node:test | Libraries and services with no build step, zero dependencies | `node --test` | Built in; `describe/it`, `mock`, `--test-reporter`, `--experimental-test-coverage` (check status in your Node version) |
| Playwright Test | Browser e2e and component tests | `npx playwright test` | `--ui`, `--trace on`, `--repeat-each`, `--project`, `webServer` config |
| Testing Library | Component behaviour via roles/labels | with Vitest/Jest | Query by role; avoid implementation details |
| Cypress | Existing Cypress repos | `npx cypress run` | Same principles as Playwright |

Libraries: `msw` for network mocking, `fast-check` for properties, `jest-axe`/`vitest-axe` for a11y assertions, `supertest` for HTTP handlers.

## Python

- **pytest** (default): `pytest -q`, `-x` stop on first, `-k expr`, `--lf` last failed, `-p no:randomly` to disable shuffling, `--cov` via pytest-cov. Fixtures for setup; `parametrize` for tables; `tmp_path`, `monkeypatch`, `freezegun` or `time-machine` for clocks.
- Extras: `hypothesis` (properties), `pytest-xdist` (`-n auto`), `pytest-asyncio`/`anyio`, `responses`/`respx` for HTTP, `testcontainers`, `pytest-django`.
- `unittest` only if the project already uses it (`python -m unittest`).

## Go

- `go test ./...`; `-run Name`, `-count=1` (disable cache), `-race`, `-shuffle=on`, `-cover`, `-bench .`, `-fuzz FuzzName` (native fuzzing).
- Table-driven tests with `t.Run`; `t.Helper()`, `t.Cleanup()`, `t.Parallel()`; `httptest` for handlers; `testify` only if already used.

## Rust

- `cargo test` (unit + integration in `tests/` + doctests); `-- --nocapture`, `--test-threads=1`, `cargo nextest run` if installed.
- `proptest` or `quickcheck` for properties; `cargo-llvm-cov` for coverage; `insta` for snapshots (review them).

## Java / Kotlin

- **JUnit 5** with Maven (`mvn test`, `mvn verify` for integration via Failsafe) or Gradle (`./gradlew test`). `@ParameterizedTest`, `@Nested`. Mockito or MockK for boundaries; AssertJ for assertions; Testcontainers for databases; jqwik for properties; Spring `@SpringBootTest` sparingly (slow) with slices (`@WebMvcTest`, `@DataJpaTest`).

## .NET (C#/F#)

- **xUnit** (also NUnit/MSTest if present): `dotnet test`, `--filter "FullyQualifiedName~Name"`, `--collect:"XPlat Code Coverage"`. `[Theory]`/`[InlineData]` for tables; `WebApplicationFactory` for integration; Testcontainers; FsCheck for properties.

## PHP

- **PHPUnit**: `vendor/bin/phpunit`, `--filter`, `--testdox`, `--order-by=random`. Pest if the project uses it. Laravel: `php artisan test`; use database transactions/refresh traits; Symfony: `WebTestCase`.

## Ruby

- RSpec (`bundle exec rspec`) or Minitest (`bin/rails test`); factories via FactoryBot; `webmock`/`vcr` for HTTP.

## Mobile and others

- Android: JUnit + Robolectric/Espresso; iOS: XCTest/Swift Testing (`xcodebuild test`); Flutter: `flutter test`; Elixir: `mix test`; C/C++: GoogleTest/Catch2 with CTest.

## Cross-cutting setup checklist

1. Single command to run everything locally and in CI; exit non-zero on failure.
2. Machine-readable report (JUnit XML or JSON) for CI.
3. Separate fast and slow suites by directory, tag, or project.
4. Deterministic seeds, fake clock, isolated temp dirs and ports.
5. Coverage tool configured, with report used to find gaps, not to gate blindly.
6. Pin tool versions (lockfile) so the suite is reproducible.

## Playwright quick start

```
npm i -D @playwright/test
npx playwright install --with-deps chromium
npx playwright test
```
Config essentials: `use.baseURL`, `webServer: { command, url, reuseExistingServer: !process.env.CI }`, `use.trace: 'on-first-retry'`, projects for desktop and mobile viewports, `retries` only in CI and reported.
