# Load testing and benchmarking

Load when designing a load test, writing k6 scripts, or benchmarking commands and functions. Only test systems you own or have explicit permission to test, and prefer a production-like staging environment. Never aim load tools at third-party services.

## Choose the test type

| Type | Question | Shape |
|------|----------|-------|
| Smoke | Does the script and system work at all? | 1-2 virtual users, short |
| Load | Does it meet targets at expected traffic? | Ramp to expected peak, hold |
| Stress | Where does it break, and how? | Ramp past peak until failure, watch recovery |
| Spike | Can it absorb sudden bursts? | Sharp jump and drop |
| Soak | Does it degrade over hours (leaks, pool exhaustion)? | Moderate load, long duration |

## Design the workload

- Base it on real traffic: endpoint mix, think time, payload sizes, authentication, read/write ratio, data distribution (hot keys vs uniform). Use access logs or analytics to derive it.
- Use realistic data volumes and varied inputs so caches and indexes behave as in production; generate unique test users and clean up after.
- Define targets before running: for example error rate under a stated percentage and p95 under a stated latency at a stated rate. The numbers come from requirements, not from the test result.
- Separate the load generator from the system under test (resources and network); watch the generator's own CPU, since a saturated generator invalidates the results.
- Prefer open-model (arrival-rate) tests for public services: users arrive regardless of response time, which exposes queueing. Closed-model (fixed VUs) tests hide overload because slow responses reduce the offered load.

## k6 basics

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    steady: {
      executor: 'ramping-arrival-rate',
      startRate: 5, timeUnit: '1s',
      preAllocatedVUs: 50, maxVUs: 200,
      stages: [
        { target: 50, duration: '2m' },   // ramp
        { target: 50, duration: '5m' },   // hold
        { target: 0,  duration: '30s' },  // ramp down
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],      // placeholders: set from your requirements
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/api/items`);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
```
Run: `k6 run -e BASE_URL=https://staging.example.test script.js`. Thresholds make k6 exit non-zero, so CI can gate on them. Export with `--out json=results.json` or a metrics backend. Use `check()` for correctness so you do not benchmark error pages quickly. Keep secrets in env vars, not in scripts.

Notes: tag requests (`tags: { name: 'list-items' }`) to group URLs with ids; use `SharedArray` for large test data; use `http.batch` only when the client really batches; browser-level tests (k6 browser) are far heavier, so use them sparingly.

## Run discipline

- Warm up before measuring (JIT, caches, pools) and discard or label the warm-up window.
- Run each scenario at least 3 times; report median and spread; same environment, same data, same build.
- Monitor the server during the run: CPU, memory, GC, DB connections and slow queries, queue depth, network, error logs. Correlate latency spikes with these.
- Record: commit, config, instance sizes, data size, tool and version, script, start and end time.

## Interpreting results

- Look at percentiles and the latency distribution, not the mean. Find the knee: the arrival rate at which p95 climbs sharply or errors begin; that is the practical capacity.
- Coordinated omission: closed-model tools under-report tail latency during stalls; arrival-rate executors reduce this.
- Errors first: a fast 500 is not good performance. Check status codes and `check()` pass rates.
- Throughput plateau with low CPU suggests a bottleneck elsewhere (locks, DB, pool, downstream); profile (see backend-profiling.md).
- Compare against the same test on the previous version; use the same script as a regression check.

## CLI and build benchmarks with hyperfine

```
hyperfine --warmup 3 --runs 20 --export-json bench.json 'node build-old.js' 'node build-new.js'
```
Useful flags: `--prepare 'cmd'` (reset state or clear caches before each run), `--shell=none` for very short commands, `--parameter-scan` for sweeps, `-N` to skip shell startup. Report mean, standard deviation, min and max, and the relative comparison hyperfine prints. State cold vs warm cache. If the spread overlaps, the difference is not established.

## Function-level micro-benchmarks

Use the language harness: `go test -bench . -benchmem -count 10` (compare with `benchstat`), Criterion (Rust), JMH (Java), `pytest-benchmark`, `tinybench` or `mitata` (JS), BenchmarkDotNet (.NET). Guard against dead-code elimination (consume results), constant folding, unrealistic inputs, GC noise, and CPU frequency changes. A micro-benchmark win that does not move the end-to-end metric is not a win.

## CI usage

- Run a small smoke load on each PR against a preview; a larger scheduled run nightly or per release.
- Shared CI runners are noisy: use relative thresholds, repeated runs, or dedicated runners.
- Store results as artefacts and graph trends; fail on threshold breaches with a clear message.

## Reporting template

```
Target and thresholds (and where they come from)
Environment: instance sizes, data volume, versions, region
Workload: scenario, rate/VUs, duration, data mix
Results: achieved rate, p50/p95/p99, error rate, resource peaks (median of N runs)
Bottleneck found and evidence
Changes tested and before/after numbers
Limits: what was not tested, variance
```
