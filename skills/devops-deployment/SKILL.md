---
name: devops-deployment
description: Set up and review CI/CD pipelines (GitHub Actions first), container images, deploy-target selection, environment and secrets handling, preview deploys, rollbacks, health checks and basic observability. Use when the user asks to add CI, write or shrink a Dockerfile, pick where to host an app, wire up deploys, or make releases safer. Do NOT use for application-level vulnerability review (use application-security), writing user docs (technical-documentation), or running a deploy or spending money without explicit approval.
license: MIT
metadata:
  version: "1.0.0"
  domain: ship
---

# DevOps and Deployment

Goal: the smallest pipeline and hosting setup that builds, tests, ships and recovers reliably, with no surprise cost and no leaked secrets.

## Hard rules

- Never run a deploy, create cloud resources, change DNS, or enable paid plans without explicit user approval in this conversation. Preparing files and dry runs are fine.
- Never print, commit, or log secrets. Reference them by name only.
- Prefer the platform's native feature over custom scripting.
- Show the user the exact command and target environment before any approved deploy.

## Workflow

1. **Detect the stack.** Run `node scripts/detect-stack.mjs` (from this toolkit) in the project root if available. Otherwise inspect manifests: `package.json`, `pnpm-lock.yaml`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `Gemfile`, `composer.json`, `Dockerfile`, existing `.github/workflows/`. Note language, package manager, test/build commands, runtime version, and whether it is static, SSR, API, worker or CLI.
2. **Inventory what exists.** Read current CI, Dockerfile, hosting config and README deploy notes. Extend rather than replace.
3. **Classify app shape** and pick a target using [references/deploy-targets.md](references/deploy-targets.md) (load when choosing or comparing hosts). Present 1-2 options with trade-offs and cost shape; let the user choose.
4. **CI.** Build the pipeline per [references/ci-cd.md](references/ci-cd.md) (load before writing any workflow): lint, typecheck, test, build, in that order, cheapest first.
5. **Container (only if needed).** If the target runs containers or the user asks, follow [references/containers.md](references/containers.md) (load before writing a Dockerfile).
6. **Config and secrets.** Apply the section below.
7. **Release safety.** Add health check, rollback path and preview deploys as relevant.
8. **Observability.** Add the minimum below.
9. **Verify** locally and report what is unverified.

## Environment and secrets

- Separate config (non-secret, per environment) from secrets. Config in the platform's env settings; secrets in the platform secret store or GitHub Actions secrets.
- Commit `.env.example` with every variable name and a harmless placeholder; `.gitignore` real `.env*` files.
- Validate required env vars at startup and fail fast with the variable name (never the value).
- Scope secrets to the environment (production vs preview). Preview deploys must never receive production credentials.
- Prefer short-lived OIDC federation from CI to cloud providers over long-lived keys.
- Rotating: document where each secret lives and who can rotate it. If a secret was committed, treat it as leaked: rotate first, then clean history.

## Preview deploys

- One per pull request on platforms that support it (Vercel, Netlify, Cloudflare Pages, Render, Fly via workflow).
- Use separate databases or seeded data; never point at production data.
- Auto-delete on PR close. Forks must not receive secrets: use `pull_request`, not `pull_request_target`, for untrusted code.

## Rollbacks

- Keep the previous artifact addressable: immutable image tags (git SHA), platform deployment history, or release tags.
- Document the one-line rollback for the chosen target (platform "promote previous", `fly releases` + redeploy older image, `git revert` + redeploy).
- Database migrations: expand then contract. Ship backward-compatible schema first, remove old columns in a later release, so a code rollback does not break.
- Test the rollback path at least once before relying on it.

## Health checks

- `/healthz` (liveness, no dependencies) and `/readyz` (readiness, checks DB/cache) for services. Return 200 fast; no secrets or versions of internals in the body.
- Configure the platform to use them for restarts and zero-downtime swaps.
- After a deploy, a smoke test hits the health endpoint and one real user path before declaring success.

## Basic observability

- Structured logs (JSON) to stdout; no secrets or PII in logs.
- Error tracking (Sentry or equivalent) with release/version tagging.
- Uptime check on the public URL and health endpoint.
- Four numbers to watch: request rate, error rate, latency p95, saturation (CPU/memory/queue).
- Alert on symptoms users feel (errors, downtime), not every metric. Every alert needs an owner and a first action.

## Cost awareness

- State the pricing shape (free tier limits, per-seat, per-request, always-on instance) before recommending a host.
- Set budget alerts and spend caps where the platform allows. Flag autoscaling and egress as surprise-cost sources.

## Verification

- Workflow YAML parses and passes `actionlint` if installed; every `uses:` is pinned to a full commit SHA with a version comment; `permissions:` is least-privilege.
- CI commands run locally or in a dry run and match the project's actual scripts.
- `docker build` succeeds, image runs as non-root, `.dockerignore` exists, image size is reported (if Docker is available).
- No secret values appear in any file or output (`git diff` scan).
- Health endpoint and rollback steps are documented in the README or runbook.
- State clearly what was not run (for example, the actual deploy).

## Hand-offs

- Dependency, auth, secret-scanning and header review: **application-security**.
- Test strategy and flaky-test triage feeding CI: **testing-qa**.
- Deploy runbook, README deploy section, changelog: **technical-documentation**.
- Release announcement and launch plan: **product-marketing-growth**.
- Static site build and performance budgets: **frontend-engineering**.
- Self-hosted model/LLM service deployment, eval gates in CI: **ai-llm-engineering**.
- Picking which model tier drives infra-automation agents: **model-routing-orchestration**.
