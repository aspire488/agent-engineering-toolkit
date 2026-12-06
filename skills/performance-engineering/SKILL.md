---
name: performance-engineering
description: Measure-first performance work for web and backend software. Core Web Vitals (LCP, INP, CLS) with Lighthouse and WebPageTest, bundle analysis, image and font optimisation, rendering cost, backend profiling (clinic.js, py-spy, pprof), N+1 queries, caching layers, load testing with k6, micro-benchmarks with hyperfine. Use when a page or API is slow, a metric regressed, a budget must be set, or an optimisation needs proof. Not for correctness bugs (debugging-root-cause), writing functional tests (testing-qa), or security hardening (application-security). Reports before/after numbers only from real measurements.
license: MIT
metadata:
  version: "1.0.0"
  domain: quality
---

# Performance engineering

Rule zero: **measure before optimising, and measure again after.** Never quote a speedup, score, or percentage you did not observe in a real run. If you could not measure, say "not measured" and describe the expected effect as a hypothesis.

## Workflow

1. **Define the goal.** Which user-visible or business metric, for which journey, on which device/network/data size, with what target (for example "LCP under the project budget on mid-range mobile", "p95 API latency under X ms at Y requests per second")? No target means no way to know when to stop.
2. **Detect the stack.** Run `node scripts/detect-stack.mjs` (toolkit root) for languages and frameworks; fallback: read manifests and build config. This selects the profiler and bundler tooling.
3. **Establish a baseline** under controlled, repeatable conditions: production-like build, same machine, warm vs cold stated, several runs (at least 5 for lab runs; report median and spread), fixed throttling, and a realistic dataset. Save raw outputs (JSON, trace, flame graph) to a file and note the commit.
4. **Find the bottleneck with a profiler or trace**, not intuition. Identify the largest contributor on the critical path (Amdahl: a 5% slice cannot yield a 50% gain).
5. **Form one hypothesis, change one thing,** re-measure under identical conditions. Keep it only if the metric improves beyond noise and nothing else regresses (correctness tests, memory, bundle size, other pages).
6. **Repeat** until the target is met or returns diminish. Stop; do not micro-optimise past the goal.
7. **Lock it in:** add a budget or regression check (Lighthouse CI thresholds, bundle size limit, k6 thresholds, benchmark in CI with tolerance) and record the result.
8. **Report** before/after with method, environment, sample size, and variance; separate lab data from field data.

## Web: what to measure

- **Core Web Vitals:** LCP (loading), INP (responsiveness), CLS (visual stability). Field data (CrUX, RUM via the `web-vitals` library) is the truth; lab data (Lighthouse, DevTools, WebPageTest) is for diagnosis. Thresholds and optimisation recipes are in [web-vitals.md](references/web-vitals.md): load it for any front-end performance task.
- **Lighthouse** (DevTools, CLI, or CI): a diagnostic and smoke check. Scores vary run to run; use the metrics and the trace, run multiple times, and never present a score as proof of real-user speed.
- **WebPageTest:** real devices and networks, filmstrip, waterfall, repeat views, and multi-location runs.
- **Bundle analysis:** inspect what ships (source-map-explorer, webpack-bundle-analyzer, rollup-plugin-visualizer, `vite build` reports, Next.js bundle analyzer). Remove or lazy-load heavy dependencies, split by route, drop unused polyfills, enable tree shaking, check duplicate packages.
- **Network:** compression (Brotli/gzip), HTTP caching headers with hashed filenames, CDN, HTTP/2 or 3, preconnect to critical origins, fewer third-party scripts.
- **Images and fonts:** correct dimensions, responsive `srcset`/`sizes`, modern formats (AVIF/WebP) with fallbacks, lazy-load below the fold but never the LCP image, explicit width and height; subset fonts, `font-display`, preload only the critical font, prefer WOFF2.
- **Rendering cost:** avoid layout thrash, long main-thread tasks (break up, defer, move to workers), excessive DOM size, expensive re-renders (memoise only after profiling), large lists (virtualise), animations on `transform`/`opacity`.

## Backend: what to measure

Load [backend-profiling.md](references/backend-profiling.md) for the process: pick latency percentiles (p50/p95/p99) and throughput, profile CPU and memory with the language's tool (clinic.js or `--cpu-prof` for Node, py-spy or cProfile for Python, pprof for Go, async-profiler or JFR for the JVM, `perf`/flamegraph for native), trace requests (OpenTelemetry), inspect the database (`EXPLAIN ANALYZE`, slow query log, query counts per request), and apply the right cache layer.

Common wins, in rough order of frequency: N+1 queries and missing indexes; unbounded result sets and over-fetching; repeated identical work (add caching or memoisation with an invalidation plan); synchronous calls that can be parallel or batched; serialization overhead; chatty service calls; connection pool misconfiguration; blocking the event loop; excess logging; GC pressure from allocation.

## Load testing and benchmarks

- Load test with k6 (or a similar tool) against a production-like environment you own, never a third party's service and never production without agreement. Define scenarios, thresholds (error rate, p95), ramp-up, and soak. See [load-testing.md](references/load-testing.md).
- Benchmark CLI commands or build steps with `hyperfine` (warmup, multiple runs, `--export-json`); use language benchmark harnesses (`go test -bench`, Criterion, JMH, pytest-benchmark, `tinybench`/`mitata`) for functions. Beware dead-code elimination, cold caches, noisy neighbours, thermal throttling, and shared CI runners.

## Rules

- One variable at a time; keep the environment constant between runs; report the machine, runtime versions, build mode, data size, and run count.
- Distinguish latency from throughput, median from tail, cold from warm, lab from field.
- Do not trade correctness, accessibility, security, or maintainability for small gains; do not add caching without an invalidation story and a way to disable it.
- An optimisation that is not measurably faster gets reverted, not kept "because it should help".
- Never fabricate or round up numbers. If variance overlaps the improvement, report "no significant difference".
- Do not load-test or scan systems you do not own.

## References

- [web-vitals.md](references/web-vitals.md): load for LCP/INP/CLS diagnosis, Lighthouse and WebPageTest use, bundle, image, font, and rendering fixes, and budgets.
- [backend-profiling.md](references/backend-profiling.md): load for profilers per language, tracing, database and N+1 analysis, caching layers, and memory issues.
- [load-testing.md](references/load-testing.md): load for k6 scripts, workload design, thresholds, hyperfine and micro-benchmark practice, and interpreting results.

Tool documentation links will be collected in `references/resources.md`, generated separately.

## Verification

- A baseline and an after measurement exist, taken with the same method and environment; raw outputs are saved and cited.
- Sample size and variance are stated; claimed improvements exceed noise.
- The target metric was met, or the remaining gap is stated honestly.
- Tests, lint, and type checks still pass; no regressions in other pages, memory, or bundle size.
- Any number in the report can be traced to a command or file; unmeasured claims are labelled as hypotheses.
- A budget, threshold, or monitor was added where practical.

## Hand-offs

- **debugging-root-cause**: the slowdown is a regression with an unknown cause (bisect against the metric), or hangs and leaks.
- **testing-qa**: add performance smoke checks (Lighthouse CI) and regression tests; verify rendered pages still look right.
- **application-security**: rate limiting, abuse and DoS controls, and the security cost of caching.
- **devops-deployment**: CDN, caching headers, autoscaling, infrastructure sizing, CI integration of budgets.
- **frontend-engineering**: restructuring components, code splitting, state and rendering architecture.
- **model-routing-orchestration**: escalate hard concurrency or capacity-planning analysis to a reasoning-tier model; parallelise independent profiling tasks.
