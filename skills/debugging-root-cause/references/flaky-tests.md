# Flaky tests

Load when a test or CI job fails intermittently with no relevant code change. A flaky test is a real bug: either in the test, the code under test, or the environment. Quarantine buys time; it is never the fix.

## 1. Prove and measure

- Run the single test in a loop until it fails, e.g. 50-200 times, and record the rate. Examples: `for i in $(seq 100); do <test cmd> || break; done`; `pytest --count` (pytest-repeat); `go test -count=200 -run TestX`; `vitest --repeat`/`jest --runInBand` loops; Playwright `--repeat-each=50`.
- Compare alone vs in the full suite. Passing alone and failing in suite points to shared state or ordering.
- Capture artefacts on failure (logs, screenshots, traces, DB dump). Playwright trace viewer is excellent for browser tests.

## 2. Classify

| Class | Symptoms | Typical cause |
|-------|----------|---------------|
| Order dependence | Fails only after another test, or in shuffled runs | Shared global/static state, leftover DB rows, un-reset mocks, module singletons |
| Timing/async | Fails more under load or on slow CI | Fixed sleeps, missing await, not waiting for an event or element, animation, debounce |
| Concurrency | Rare, varied failures | Races in code under test, parallel tests sharing a port, file, DB, or tmp dir |
| Time dependence | Fails near midnight, month end, DST, or certain timezones | Real clock, local timezone, `now()` comparisons |
| Randomness | Fails for some seeds | Unseeded random, unordered collections, property-based counterexample |
| Environment | Fails only on CI or one machine | Resource limits, CPU count, locale, filesystem case, network, missing fonts/browsers |
| External dependency | Fails when a service is slow or down | Real network or third-party calls in tests |
| Test-data collisions | Unique-constraint or "already exists" errors | Hardcoded ids/emails reused across parallel runs |
| Browser/UI | Click misses, element detached, stale snapshot | Racing hydration, layout shift, overlays, non-auto-waiting selectors |

## 3. Reproduce by class

- **Order:** run in random order with a printed seed (`pytest -p randomly`, `go test -shuffle=on`, JUnit random orderer, `phpunit --order-by=random`, `vitest --sequence.shuffle`); bisect the test list to find the polluter.
- **Timing:** throttle CPU/network, run with fewer cores, run many copies in parallel, or inject delays at the suspected point.
- **Concurrency:** race detectors, stress loops, single-threaded vs parallel runs.
- **Time:** freeze or set the clock to edge dates and timezones (`TZ=Pacific/Auckland`, fake timers, libfaketime).
- **Randomness:** log and replay the seed; shrink the failing example.
- **Environment:** run in the same container image and resource limits as CI.

## 4. Correct fixes

- Replace sleeps with waiting on a condition: awaited promise, event, or auto-waiting assertion (`expect(locator).toBeVisible()`, `waitFor`, polling with a deadline).
- Isolate: unique ids and data per test, transaction rollback or fresh schema per test, separate ports and temp dirs per worker, reset mocks and singletons in teardown.
- Inject the clock, random seed, and ids; do not read real time in assertions.
- Stub external services at the network boundary; keep a small contract test for the real one.
- Fix the production race when the test exposed one; do not merely serialise the test.
- Use stable selectors (role, label, test id), not layout position or text that changes.
- Make assertions order-independent when order is not guaranteed (sort or compare as sets).
- Keep timeouts generous but bounded, and as a safety net only.

## 5. What not to do

- Blanket retries that hide failures. If retries are enabled in CI for infrastructure noise, report retried-and-passed tests as a metric and still fix them.
- `skip`/`xfail` without an issue link, owner, and date.
- Increasing timeouts without knowing why the operation is slow.
- Deleting the test because it is annoying; first decide whether its behaviour matters.

## 6. Quarantine policy (when needed)

Tag the test, move it out of the blocking path, open an issue with failure rate and artefacts, set an expiry date, and keep it running in a non-blocking job so you see when it is fixed. Track the count of quarantined tests; it should only go down.

## 7. Done criteria

The test passes N consecutive runs where N is much larger than the observed failure interval (for a 1-in-20 failure, 200+ runs), in shuffled order and under parallel load, in the CI environment. State the loop count and result in the report.
