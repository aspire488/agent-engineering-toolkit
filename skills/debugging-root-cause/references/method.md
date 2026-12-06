# Debugging method in detail

Load when the quick workflow in SKILL.md is not enough: the bug is slow to pin down, several people or agents are involved, or you need templates.

## 1. Capture

Record, before touching code:
- Exact command, URL, input, user, and time of failure.
- Full error text and stack (do not trim the cause chain: "Caused by", "During handling of the above exception", inner exceptions).
- Versions: runtime, OS, browser, package lock hash, commit SHA, feature flags, env vars (names only, never secrets).
- Expected behaviour vs actual behaviour, in one sentence each.

## 2. Reproduce

Ladder from best to worst:
1. A failing automated test or one-line command.
2. A scripted request (curl, HTTP file) or a recorded browser flow.
3. Manual steps, written down and numbered.
4. Production-only: reproduce from logs, traces, and captured payloads in a copy of the environment; never experiment on production data.

Reproduction is also a measurement: run it N times and record the failure rate. "Fails 3 of 10" is data; it later proves the fix ("0 of 200").

## 3. Minimise

- Delete code, config, and data until the failure disappears, then put the last thing back.
- Replace real collaborators (DB, network, clock, random) with fixed fakes; if the bug survives, they were irrelevant.
- Reduce the input: halve it repeatedly (delta debugging). Keep the half that still fails.
- Start from a clean checkout or fresh container to rule out local state.
- Result: a repro under ~30 lines that someone else can run. Keep it; it often becomes the regression test.

## 4. Hypothesis log

Keep a short table in your notes (or the PR description):

| # | Hypothesis | Prediction if true | Experiment | Result |
|---|-----------|--------------------|-----------|--------|
| 1 | Cache returns stale user | Log shows old updatedAt | Log cache hit value | Falsified: fresh |
| 2 | Race between save and read | Failure rate drops with lock | Add lock in test only | Rate 3/10 -> 0/50, supports |

Rules: one change per experiment; write the prediction before running it; falsifying is progress.

## 5. Bisect

**Commits:** 
```
git bisect start
git bisect bad            # current
git bisect good <sha>     # last known good
git bisect run <cmd>      # cmd exits 0 = good, 1-124 = bad, 125 = skip (cannot test)
git bisect reset
```
The command must be deterministic and fast; wrap flaky repros in a loop that decides by majority or by "fails at least once in N". Use `git bisect skip` for commits that do not build.

**Dependencies:** bisect lockfile changes: pin half of the updated packages to old versions, test, repeat.

**Data/input:** halve the file, request batch, or record set.

**Pipeline stage:** log the value at the midpoint of the pipeline; the bug is upstream if it is already wrong there.

**Config/flags:** toggle half of the differing settings between a good and bad environment.

## 6. Read the evidence properly

- Stack traces: find the first frame in code you own; the top frame is often library internals. Then read what was passed in.
- Compare a good and a bad run: diff the logs, the request/response pair, the env, the DB rows. The first difference is the lead.
- Timestamps and ordering: sort logs by time and by correlation or trace id; many "mystery" bugs are ordering.
- Absence is evidence: a log line that should appear but does not tells you where execution diverged.
- Beware of the debugger or logging changing timing (Heisenbugs): prefer low-overhead, structured logs for races.

## 7. Five whys (stop at something you can eliminate)

Symptom: report totals are off by one day.
1. Why? Dates are bucketed in UTC. 2. Why? The query uses `date(created_at)` with server timezone. 3. Why? The session timezone is not set per tenant. 4. Why? No convention for where time is converted. Root cause: absent timezone contract at the boundary; fix there and add a test for a tenant at UTC+13.

## 8. Fixing

- Search for siblings: `grep` the same function, pattern, config key, or copy-pasted block.
- Prefer making the invalid state unrepresentable (types, constraints, validation at the boundary) over scattering checks.
- Keep behaviour changes out of the same commit as the fix unless required.
- Commit message: what was wrong, why, how verified.

## 9. Regression test checklist

- Fails on the unfixed code (run it to see it fail).
- Asserts on behaviour, not on implementation detail or on the log message.
- Deterministic: injected clock, seeded random, no sleeps; uses the minimal repro.
- Lives at the lowest layer that can express the bug; add an integration or e2e test only when the bug was in the integration.

## 10. Write-up template

```
Symptom: <what users/tests saw, with the exact error>
Impact: <who/what, since when>
Root cause: <one sentence; the why>
Evidence: <log/trace/bisect result that proves it>
Fix: <what changed and where>
Test: <name; failed before, passes after>
Follow-ups: <similar sites checked, monitoring or guard added, open questions>
```
