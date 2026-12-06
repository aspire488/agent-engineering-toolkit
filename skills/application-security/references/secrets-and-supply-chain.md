# Secrets and supply chain

Load for secrets scanning and rotation, dependency audits, SAST, lockfiles, CI hardening, and package install risk.

## Secrets handling rules
- Keep secrets out of source, client bundles (anything with `NEXT_PUBLIC_`, `VITE_`, `REACT_APP_` prefixes is public), images, logs, error messages, URLs, screenshots, and chat.
- Local: `.env` files git-ignored, `.env.example` with placeholders committed. Production: a secrets manager or platform secret store, injected at runtime and scoped per environment.
- Minimise scope and lifetime: least-privilege keys, short-lived credentials (OIDC federation from CI to cloud instead of long-lived keys), separate keys per service and environment.
- Never print secrets while debugging; mask in CI logs; redact before pasting output anywhere.
- Add a pre-commit hook and a CI job for scanning.

## If a secret leaks
1. Revoke or rotate it at the provider immediately. Assume compromise, even if the repo is private or the commit was "removed".
2. Check provider audit logs for use during the exposure window.
3. Remove it from the working tree and, if appropriate, from history (`git filter-repo` or BFG), force-push with coordination, and have collaborators re-clone. A history rewrite does not undo exposure.
4. Add a scanner rule or allow-list entry to prevent recurrence; document the incident.

## Scanning tools (run on repos you own)
- **gitleaks**: `gitleaks detect --source . --redact` (history) and `gitleaks protect --staged` (pre-commit; newer versions may rename subcommands, check `--help`). Allow-lists in `.gitleaks.toml`.
- **trufflehog**: `trufflehog git file://. --only-verified` (verification makes live calls to providers, so use deliberately) or `trufflehog filesystem .`.
- **GitHub secret scanning and push protection**: enable in repository or organisation security settings; review alerts; add custom patterns for internal token formats.
- **detect-secrets** (baseline workflow) is an alternative.
Use redaction flags in shared output. Triage each finding as real, test fixture (replace with obviously fake values), or false positive (allow-list with a comment).

## Dependency auditing
| Ecosystem | Command | Notes |
|-----------|---------|-------|
| npm | `npm audit` (add `--omit=dev` to focus on production) | Check whether the vulnerable path is reachable; `npm audit fix` bumps versions, so run tests |
| pnpm / yarn | `pnpm audit`, `yarn npm audit` | Same triage |
| Python | `pip-audit` (or `pip-audit -r requirements.txt`) | Pin, and hash requirements where possible |
| Multi-language | `osv-scanner scan source -r .` (older versions: `osv-scanner -r .`; check `--help`) | Uses the OSV database; reads lockfiles |
| Go | `govulncheck ./...` | Reports reachable vulnerable calls |
| Rust | `cargo audit`, `cargo deny check` | |
| Java | OWASP Dependency-Check, OSV-Scanner | |
| Ruby / PHP | `bundler-audit`, `composer audit` | |
| Containers / IaC | Trivy, Grype, Checkov | Scan images and Terraform |
Triage by severity x reachability x exposure; then upgrade, replace, patch, or record an accepted risk with an expiry date. Automate updates with Dependabot or Renovate (grouped, reviewed) and schedule audits in CI.

## SAST
- **Semgrep**: `semgrep scan --config auto`, or `--config p/owasp-top-ten`, `p/javascript`, `p/python`. Check data-sharing and metrics settings (`--metrics=off`, local rule files) in sensitive environments. Write small custom rules for your risky APIs (raw SQL helper, unsafe HTML sink).
- Others: CodeQL (GitHub code scanning), Bandit (Python), gosec (Go), SpotBugs with FindSecBugs (Java), Brakeman (Rails), PHPStan/Psalm security rules, ESLint security plugins.
- SAST finds patterns, not business-logic flaws; pair it with manual review of authz and data flows. Record suppressions with a reason.

## Supply chain hygiene
- Commit lockfiles; install with `npm ci`, hashed requirements or a lock (`uv`, `pip-tools`), `go mod verify`, `cargo --locked`.
- Review new dependencies before adding: maintainers, activity, typosquat risk (check the exact name), licence, size, install scripts, transitive count. Prefer the standard library for trivial needs.
- Read `postinstall` and build scripts; use `npm install --ignore-scripts` where workable; allow-list scripts (pnpm `onlyBuiltDependencies`).
- Pin GitHub Actions to a full commit SHA (tags can move); set workflow `permissions:` to least privilege (`contents: read` by default); avoid `pull_request_target` with untrusted checkouts; never echo secrets; use environments with required reviewers for deploys; protect the default branch.
- Verify artefacts: checksums or signatures (Sigstore/cosign), npm provenance, build provenance where offered. Generate an SBOM (CycloneDX or SPDX via Syft or the ecosystem tool) for releases.
- Use a private registry or proxy and scoped registry config to prevent dependency confusion; reserve internal package names publicly.
- Containers: minimal base images pinned by digest, non-root user, no secrets in layers, regular rebuilds, image scanning.
- Keep build and deploy credentials off developer laptops where possible.

## Running unknown code or packages
Only inside a disposable sandbox (container or VM) with no mounted secrets or home directory, no cloud credentials in the environment, restricted network, resource limits, and a non-root user. Inspect `package.json` scripts, `setup.py`, `Makefile`, and CI files first. Download into a fresh empty directory and do not run an interpreter from inside it. Prefer static reading; run only what you need.

## Reporting a vulnerable dependency or leak upstream
Follow the project's `SECURITY.md`; use private advisories; include version, minimal reproduction, and impact; do not publish exploit details before a fix or the agreed disclosure window.

## Quick CI baseline (adapt to your CI)
1. Secrets scan on every push (gitleaks).
2. Dependency audit on PR and weekly (OSV-Scanner or the ecosystem tool).
3. SAST on PR (Semgrep or CodeQL).
4. Lockfile enforcement, pinned actions, least-privilege workflow permissions.
5. Image scan if containers ship.
Fail the build on new high/critical findings; require a written, dated exception otherwise.
