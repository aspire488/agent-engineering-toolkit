# Techniques by layer

Load to choose the first tools for the layer where the bug lives. Always combine with the loop in SKILL.md: reproduce, observe, hypothesise, test.

## Frontend (browser)

- **Console:** read errors and warnings first, including hydration mismatches, CSP violations, mixed content, CORS messages, and unhandled promise rejections. Preserve logs across navigation.
- **Network panel:** status, request payload, response body, headers (CORS, cache, content type, cookies with SameSite/Secure), timing waterfall, and whether the request was served from cache or a service worker. Right-click to copy as curl and replay outside the browser.
- **Elements and CSS:** inspect computed styles, box model, stacking context, overflow ancestors. Toggle rules to find the one that matters. Check media/container queries at the failing width.
- **Sources:** breakpoints, conditional breakpoints, DOM-change and event-listener breakpoints, "pause on exceptions", blackbox library frames, source maps loaded?
- **State:** inspect framework devtools (component props/state, store history, query cache). Compare state at the last good render with the first bad one.
- **Is the code you edited the code running?** Hard-reload, disable cache, unregister service workers, check the bundle hash and the dev-server HMR state.
- **Cross-browser/device:** reproduce in a second engine; use device emulation then a real device for touch, viewport units, and font rendering.
- **Rendering and layout issues:** screenshot at several widths; see `testing-qa` visual QA.
- **Performance:** Performance panel flame chart, long tasks, layout thrash; see `performance-engineering`.

## Backend services

- **Logs:** use structured logs with a request or correlation id; search by id, not by message text. Check the level and sampling in effect. Find the first error in time, not the loudest.
- **Reproduce with the exact request:** replay with curl or an HTTP file, same headers and body, against a local instance.
- **Debugger:** attach to the running process (language-native: node inspector, `pdb`/`debugpy`, `dlv`, `jdb`/IDE, `lldb`/`gdb`, Xdebug); use conditional breakpoints and watch expressions.
- **Config and environment:** diff env vars, feature flags, and secrets presence between working and failing instances; check clock, locale, timezone, file permissions, ulimits, DNS.
- **Dependencies:** verify versions actually installed (`npm ls`, `pip show`, `go list -m`, `mvn dependency:tree`), duplicate versions, and lockfile drift.
- **Error handling:** search for swallowed exceptions, generic catch blocks, and fallbacks that hide the cause; make them log the original error.

## Distributed and cross-service bugs

- Establish a trace: propagate W3C `traceparent` through every hop; use OpenTelemetry auto-instrumentation and a backend (Jaeger, Tempo, or a vendor) to see the span tree and where time or errors accumulate.
- Correlate logs, metrics, and traces by trace id; add the trace id to log lines and error responses.
- Check each boundary: request sent vs received (payload diff), timeouts and retries (are retries duplicating side effects? is the operation idempotent?), serialization and schema version skew, clock skew, ordering of events and at-least-once delivery.
- Reproduce with contract tests or a replayed captured message against one service in isolation.
- Bisect by service: stub the downstream and see whether the failure remains.
- Look at deploy history: which service changed last, and is a feature flag or schema migration half-rolled-out?

## Databases

- Capture the actual SQL (query log, ORM debug); run it by hand with the same parameters.
- `EXPLAIN` / `EXPLAIN ANALYZE` for slow or wrong-plan queries; check indexes, stale statistics, implicit casts.
- Wrong data: check transaction isolation, missing transaction boundaries, lost updates, timezone handling, collation, and NULL semantics.
- Migrations: compare schema between environments; test the migration on a copy.
- N+1 and lock contention: count queries per request; inspect lock waits and deadlock logs.

## Async, concurrency, and timing

- Suspect shared mutable state, missing awaits, unawaited promises/tasks, callbacks firing after teardown, and check-then-act sequences.
- Make it fail more: loop the repro, add artificial delays at suspected interleavings, run under load or with a single CPU, use race detectors (`go test -race`, ThreadSanitizer, Java concurrency tools), and deterministic schedulers where available.
- Log with monotonic timestamps and thread/task ids; reconstruct the ordering.
- Fix with the right primitive (lock, transaction, queue, idempotency key, atomic op), not with a sleep.

## Build, tooling, and environment

- Clean everything (build cache, `node_modules`, virtualenv, target dir) and rebuild once; if that fixes it, find why the cache was wrong rather than leaving a ritual.
- Compare local and CI: runtime versions, OS, case-sensitive file systems, line endings, locale, env, network access.
- Read the first error in the output, not the last; later errors are usually fallout.
- For "works on my machine": containerise the repro.

## Memory, CPU, and performance regressions

- Establish a baseline measurement first, then bisect commits against the metric (`git bisect run` with a benchmark script and threshold).
- Profile rather than guess: CPU flame graph, heap snapshots (two snapshots diffed to find growth), allocation profiles, query counts.
- See `performance-engineering` for tools and reporting rules.

## Native and low-level

- Reproduce under sanitizers (ASan, UBSan, TSan) and a debug build; get a core dump or crash report with symbols; use `gdb`/`lldb` backtraces; run Valgrind where available.

## Data and ML pipelines

- Check inputs before logic: schema, nulls, ranges, duplicates, encoding. Diff a good and a bad batch. Pin seeds and library versions; verify train/serve skew.

## Third-party and API behaviour

- Read the real response, not the SDK's interpretation; check rate limits, pagination, API version headers, and recent changelog. Reproduce with raw HTTP.
