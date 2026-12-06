# Backend profiling and optimisation

Load for slow endpoints, high CPU or memory, database load, or capacity questions. Profile in an environment you own, with production-like data volumes.

## 1. Frame the problem

- Metrics: latency percentiles (p50, p95, p99), throughput (requests per second), error rate, saturation (CPU, memory, connections, queue depth). Averages hide tail latency.
- Identify the slow path: which endpoint, which input, what data size, since when. If it is a regression, bisect commits against the metric (`git bisect run` with a script that benchmarks and exits non-zero beyond a threshold).
- Use the USE method for resources (utilisation, saturation, errors) and RED for services (rate, errors, duration).

## 2. Trace first, profile second

- **Distributed tracing with OpenTelemetry:** instrument HTTP, DB, cache, and queue calls; look at the span tree of a slow request to see where time goes (a single slow DB span, many small sequential spans, retries, a slow downstream). Add custom spans around suspect code.
- **Structured logs** with request ids and durations per stage as a cheap alternative.
- Once the slow component is known, drill in with a profiler.

## 3. Profilers by language

| Runtime | Tools | Notes |
|---------|-------|-------|
| Node.js | `node --cpu-prof`, `--inspect` with DevTools, clinic.js (`doctor`, `flame`, `bubbleprof`), `0x`, `--heap-prof`, heap snapshots | Check event-loop delay (`perf_hooks.monitorEventLoopDelay`); blocking sync work stalls all requests |
| Python | `py-spy record/top/dump` (sampling, attaches to running processes), `cProfile` + snakeviz, `scalene`, `tracemalloc`, `memray` | py-spy `dump` shows what threads are doing now; mind the GIL for CPU-bound threads |
| Go | `net/http/pprof`, `go tool pprof` (cpu, heap, goroutine, block, mutex), `go test -bench -cpuprofile`, `go tool trace` | Check goroutine leaks and allocation rate |
| JVM | JFR (Java Flight Recorder), async-profiler, VisualVM, GC logs | Tune GC only after measuring allocation |
| .NET | `dotnet-trace`, `dotnet-counters`, `dotnet-dump`, PerfView | |
| Ruby | `stackprof`, `rbspy`, `memory_profiler` | |
| PHP | Xdebug profiler, Blackfire, SPX | |
| Native (C/C++/Rust) | `perf`, flamegraph, `cargo flamegraph`, Valgrind callgrind/massif, Instruments | Build with debug symbols and optimisations |

Read flame graphs by width (time share), not height. Look for wide plateaus at the top of stacks. Profile under realistic load; short, idle profiles mislead. Sampling profilers have low overhead and are safer in staging.

## 4. Database

- Count queries per request (ORM debug logging, APM). **N+1:** a loop issuing one query per row; fix with joins or eager loading (`select_related`/`prefetch_related`, `include`, `JOIN FETCH`), batching (`WHERE id IN (...)`), or dataloader patterns.
- `EXPLAIN (ANALYZE, BUFFERS)` on slow queries (Postgres; equivalents `EXPLAIN ANALYZE` in MySQL 8, query plans in others). Look for sequential scans on big tables, row-estimate errors (stale statistics: `ANALYZE`), sorts spilling to disk, nested loops over large sets.
- Indexes: match filter and sort columns, composite order by selectivity and use, partial and covering indexes; verify writes do not suffer; drop unused indexes.
- Over-fetching: select needed columns, paginate with keyset instead of large `OFFSET`, cap result size.
- Connection pools: size to database capacity, not to request concurrency; watch wait time; use a pooler where connections are expensive.
- Long transactions and lock contention: shorten, reorder, use `SKIP LOCKED` for queues, check slow query and lock logs.
- Move heavy reporting to replicas or precomputed tables/materialised views.

## 5. Caching layers (add only with measured need)

1. HTTP/CDN caching (`Cache-Control`, `ETag`, `stale-while-revalidate`) for public or semi-static responses.
2. Application cache (in-process LRU for hot small data; Redis or Memcached for shared data).
3. Query/result caching and materialised views.
4. Memoisation of pure computations.
For each: define the key (include tenant, locale, permissions, version), TTL, invalidation trigger, stampede protection (single-flight, jittered TTL, stale-while-revalidate), size bound, and a way to bypass for debugging. Never cache per-user data under a shared key. Measure hit rate; a cache with a low hit rate is overhead.

## 6. Concurrency and I/O

- Parallelise independent I/O (`Promise.all`, `asyncio.gather`, goroutines with bounded concurrency); batch calls to downstream services; set timeouts and budgets on all calls; use circuit breakers and bounded retries with jitter.
- Do not block the event loop or an async runtime with CPU or sync I/O; offload to workers or a queue.
- Move slow non-critical work to background jobs; return early with a status endpoint.
- Streaming and pagination for large payloads; compress responses; avoid heavyweight serialisation formats on hot paths when measured as costly.

## 7. Memory

- Symptoms: steady growth, OOM kills, long GC pauses.
- Take two heap snapshots or profiles some time apart under load and diff retained objects (growth points to leaks: unbounded caches, listeners never removed, global arrays, closures holding references).
- Bound caches and queues; stream rather than buffer; reuse buffers where measured useful; check container memory limits versus runtime heap settings.

## 8. Verify the fix

Re-run the same load and profile; compare percentiles and flame graph; check that error rate, memory, and database load did not worsen; run tests. Report: environment, data size, request mix, run length, before/after p50/p95/p99 and throughput. Keep raw output files.

## 9. Capacity notes

Little's law gives a sanity check: concurrency = throughput x latency. Test beyond expected peak to find the knee where latency climbs; set alerts below it. Autoscaling hides inefficiency and cost; fix hot paths first.
