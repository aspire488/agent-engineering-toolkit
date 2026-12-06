# CI/CD reference (GitHub Actions first)

Load when writing or reviewing a pipeline. Other CI systems (GitLab CI, CircleCI) follow the same principles with different syntax.

## Pipeline order

Cheapest and fastest feedback first: install, lint, typecheck, unit tests, build, integration/e2e, then publish/deploy. Fail fast; do not build artifacts for code that fails lint.

## Baseline workflow shape

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@<full-commit-sha> # vX.Y.Z
        with:
          persist-credentials: false
      - uses: actions/setup-node@<full-commit-sha> # vX.Y.Z
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

Replace the placeholders with real SHAs. Do not guess SHAs.

## Pin actions to commit SHAs

- Tags can be moved; a full 40-character commit SHA cannot. Write `uses: owner/repo@<sha> # v4.1.0`.
- Look up the SHA for the release tag with `gh api repos/OWNER/REPO/git/ref/tags/TAG --jq .object.sha` (if the tag is annotated, dereference with `gh api repos/OWNER/REPO/git/tags/SHA`), or from the release page on GitHub.
- Let Dependabot (`package-ecosystem: github-actions`) or Renovate bump pinned SHAs.
- First-party `actions/*` and `docker/*` still get pinned for consistency; at minimum pin every third-party action.
- Prefer a small number of well-known actions. Inline a shell step over importing a tiny unmaintained action.

## Least-privilege permissions

- Set top-level `permissions: contents: read`; grant more per job only where needed (`pull-requests: write` for comments, `id-token: write` for OIDC, `packages: write` for registry push).
- `persist-credentials: false` on checkout unless the job pushes.
- Never use `pull_request_target` to run code from a fork. If you need secrets for forks, use a two-workflow pattern with a trusted workflow that only consumes artifacts.
- Treat untrusted inputs (`github.event.pull_request.title`, branch names, issue bodies) as hostile: pass through `env:` variables, never interpolate `${{ }}` directly inside `run:` scripts.
- Use GitHub Environments with required reviewers for production deploy jobs.

## Caching

- Use the built-in cache of the setup action (`cache: npm | pnpm | pip | gradle`) before hand-rolled `actions/cache`.
- Key on lockfile hash; do not cache `node_modules` directly across Node versions.
- Docker layers: `docker/build-push-action` with `cache-from/cache-to: type=gha`.
- Cache is an optimization; the pipeline must pass with a cold cache.
- Do not cache build outputs that embed secrets or environment-specific data.

## Matrices only when needed

- Use a matrix only if you ship to multiple versions/platforms (a library supporting Node 20 and 22, a CLI for Windows/macOS/Linux).
- An application deployed on one runtime tests on that one runtime.
- Set `fail-fast: false` only when you want full compatibility results; cap with `max-parallel` if minutes are billed.
- Run slow e2e on one leg only.

## Other cost and speed controls

- `timeout-minutes` on every job; `concurrency` to cancel superseded runs.
- Path filters (`paths:`) for monorepos; but required checks need a fallback job so branches are not blocked.
- Reusable workflows (`workflow_call`) once the same steps appear in 3+ repos or jobs.
- Upload artifacts with short `retention-days`.

## Deploy jobs

- Separate `deploy` job with `needs: test`, `environment: production`, and `if: github.ref == 'refs/heads/main'`.
- Authenticate to clouds with OIDC (`id-token: write`) and a role scoped to that repo and branch.
- Deploy an immutable artifact built in CI (image tagged by SHA), not a rebuild on the server.
- Post-deploy: smoke test the health endpoint; fail the job and trigger rollback if it fails.
- Manual production gate via environment approval or `workflow_dispatch` unless the user wants continuous deployment.

## Release automation

- Tag-driven: `on: push: tags: ['v*']` builds, publishes, creates a GitHub Release.
- Use provenance/attestations (`actions/attest-build-provenance`) and npm `--provenance` where supported.
- Changelog from Keep a Changelog file or conventional commits; see technical-documentation.

## Supply chain and hygiene

- Enable Dependabot or Renovate for app deps and actions.
- Run dependency audit and secret scanning (see application-security); do not make them flaky blocking checks without a triage policy.
- Lint workflows with `actionlint`; scan with `zizmor` if available.

## Debugging CI

- Reproduce locally with the same commands, same runtime version.
- Enable step debug logging by re-running with "Enable debug logging"; do not leave it on.
- Flaky tests: quarantine and file an issue; do not blanket-retry the pipeline.
