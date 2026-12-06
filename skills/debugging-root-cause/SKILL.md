---
name: debugging-root-cause
description: Systematic root-cause debugging. Reproduce first, minimise, hypothesise, instrument, bisect, read the real error, check recent changes, fix once at the source, add a regression test. Covers frontend, backend, cross-service bugs, flaky tests and performance regressions. Use when something fails, crashes, regresses, behaves unexpectedly or a test is red or intermittent. Not for building new features, writing a test plan from scratch (use testing-qa), pure profiling work with no defect (use performance-engineering), or security review (use application-security).
license: MIT
metadata:
  version: "1.0.0"
  domain: quality
---

# Debugging: root cause, not symptoms

A fix is done only when you can explain WHY the bug happened, show the failure before and the pass after, and a test would catch it coming back. Guessing, retrying, or adding a sleep/try-catch until output goes green is not a fix.

## Workflow

1. **Capture the failure verbatim.** Copy the exact error, stack trace, failing command, input, environment, and version. Read the whole message and the first frame in your own code. Do not paraphrase from memory.
2. **Reproduce.** Get a deterministic command or click-path that fails. Run it at least twice. If you cannot reproduce, say so and gather evidence (logs, traces, user environment) instead of speculating. For intermittent failures load [flaky tests](references/flaky-tests.md).
3. **Minimise.** Shrink to the smallest input, config, and code path that still fails: remove features, mock dependencies, cut data. A smaller repro often reveals the cause by itself.
4. **Check what changed.** `git log` / `git diff` since the last known-good state, dependency and lockfile bumps, config and env differences, deploys, data changes. If a good commit is known, bisect (step 6).
5. **Hypothesise, then test one at a time.** Write 2-4 candidate causes ranked by likelihood and cheapness to check. For each, state the prediction ("if X is the cause, then logging Y shows Z"). Change one variable per experiment; record the result.
6. **Narrow mechanically when guesses stall.** `git bisect run <repro-command>` to find the first bad commit; binary-search the input or pipeline stage; comment out halves of the code; compare a working and failing run side by side (diff the logs, requests, env).
7. **Instrument, do not assume.** Add temporary logging, assertions, breakpoints, or traces at boundaries (inputs and outputs of each stage) to see actual values. Remove the instrumentation after, or keep the useful parts as proper logs.
8. **Identify the root cause.** Ask "why" until you reach a cause that, if removed, makes the whole class of failure impossible (five-whys). A null check around a null you do not understand is a symptom patch.
9. **Fix once, in the shared place.** Grep every caller and every similar pattern. Fix at the source (the function, schema, contract, or config), not at each call site. Keep the diff small and on the cause.
10. **Add a regression test** that fails without the fix and passes with it (watch it fail first). Prefer the lowest layer that expresses the bug; see the `testing-qa` skill for runner choice.
11. **Verify broadly.** Re-run the original repro, the new test, the surrounding suite, and one adjacent scenario. Confirm no new warnings.
12. **Write up** in 3-5 lines: symptom, root cause, fix, test, anything left unresolved.

## Rules that prevent wasted hours

- Never "retry until green", raise timeouts blindly, add arbitrary sleeps, or skip/quarantine a test without a tracked reason and owner.
- Do not change several things at once; you will not know which one worked.
- Do not trust a hypothesis that you have not tested, including your own confident ones.
- Separate observation from inference in notes: "the response is 500" (observed) vs "the DB is down" (inferred).
- If three hypotheses in a row are falsified, stop and re-read the evidence and the assumptions; question the environment, the build artefact actually running (stale cache, wrong branch, old bundle), and the tool itself.
- Check the boring causes early: wrong environment or branch, stale build or cache, unsaved file, differing versions, clock/timezone/locale, permissions, missing env var.
- A fix you cannot explain is a coincidence. Say so and keep investigating.
- Never debug by pasting production secrets or personal data into logs, issues, or prompts; redact first.

## Pick the technique by layer

Load [techniques-by-layer.md](references/techniques-by-layer.md) when the bug is in a specific area: browser UI, network, backend services, databases, async/concurrency, build tooling, performance regression, or spans several services (tracing with OpenTelemetry). It lists the first tools to reach for in each layer.

Load [method.md](references/method.md) for the detailed method: minimal-repro recipes, hypothesis log template, bisect procedures, five-whys, and the write-up template.

Load [flaky-tests.md](references/flaky-tests.md) when a test or job passes and fails without code changes: classification of causes, how to reproduce them (looping, seeds, shuffling, resource limits), and correct fixes.

## Stack detection

Run `node scripts/detect-stack.mjs` (from the toolkit root) to get JSON listing languages, frameworks, and test runners, so you use the right debugger and test command. If the script is missing, read the manifests (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, `composer.json`, `*.csproj`) and the CI config.

## Escalation to a stronger reasoning model

Escalate (see `model-routing-orchestration`) when: three or more falsified hypotheses with no new evidence; the failure involves concurrency, memory ordering, distributed consistency, or compiler/runtime behaviour; the bug crosses many files and context is large; or the cost of a wrong fix is high (data loss, money, security). Hand over the minimal repro, the hypothesis log with results, and exact versions; do not hand over only "it is broken".

## Verification

Before declaring done, confirm and report with evidence:
- The original failure was reproduced and its exact output recorded.
- The root cause is stated in one sentence and is supported by an observation, not only reasoning.
- A regression test failed before the fix and passes after (show both outcomes).
- The original repro and the surrounding suite pass; state which commands were run.
- Similar call sites and patterns were searched and handled or ruled out.
- No retries, sleeps, broad catch-alls, or skipped tests were introduced to get green.
- Anything not verified (could not reproduce in production, no test possible) is stated plainly.

## Hand-offs

- **testing-qa**: design the regression test, pick the runner, add browser or accessibility checks.
- **performance-engineering**: the "bug" is slowness or resource use; profile and measure there.
- **application-security**: the defect is exploitable or touches auth, input handling, or secrets.
- **devops-deployment**: the cause is in CI, build, containers, infra, or rollout; also rollback decisions.
- **frontend-engineering**: the fix needs component, state, or rendering redesign.
- **model-routing-orchestration**: escalate hard or high-stakes diagnosis to a reasoning-tier model, or split independent investigations across agents.
