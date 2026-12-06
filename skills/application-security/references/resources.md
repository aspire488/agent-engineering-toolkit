# Curated resources

_Generated from the toolkit's research data; do not edit by hand. Load only when you need a concrete source._

Status: **Verified** = page fetched and described on the date shown; **Partially verified** = page reached but not fully read; **Unavailable** = could not be fetched (blocked or rate-limited), description not confirmed; **Deprecated** = the project says so. Access and licence are only filled where the source states them. Integrations are optional; nothing here requires a paid plan.

| Resource | Category | What it provides | Access | Licence | Status |
|---|---|---|---|---|---|
| [CWE Top 25](https://cwe.mitre.org/top25/) | standard | 2025 list of the most common and impactful software weaknesses. | free | Subject to MITRE website Terms of Use | Verified |
| [Dependabot alerts docs](https://docs.github.com/en/code-security/dependabot/dependabot-alerts/about-dependabot-alerts) | service | Alerts when dependencies have known vulnerabilities, so you can upgrade before risk. | free | unknown | Verified |
| [gitleaks](https://github.com/gitleaks/gitleaks) | tool | Detects secrets such as passwords, API keys and tokens in git repos and files. | open-source | MIT | Verified |
| [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) | official-docs | Brief practical application security guidance on individual topics. | free | CC BY-SA 4.0 | Verified |
| [Semgrep](https://github.com/semgrep/semgrep) | tool | Static analysis engine for finding bugs and security issues with pattern rules. | open-source | LGPL-2.1 | Verified |
| [Trail of Bits skills](https://github.com/trailofbits/skills) | skill-repo | Trail of Bits skills and plugins for AI-assisted security analysis, testing and development. | open-source | CC-BY-SA-4.0 | Verified |
| [TruffleHog](https://github.com/trufflesecurity/trufflehog) | tool | Secret scanner for finding and verifying credentials in repositories and other sources. | open-source | AGPL-3.0 | Verified |
| [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) | standard | Application Security Verification Standard listing testable security requirements. | free | unknown | Unavailable |
| [OWASP Top 10](https://owasp.org/Top10/) | standard | Ranked list of the most critical web application security risks. | free | unknown | Unavailable |
| [GitHub secret scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning) | service | Automatically detects exposed credentials in GitHub repositories so they can be rotated. | unknown | unknown | Partially verified |
| [npm audit docs](https://docs.npmjs.com/cli/v10/commands/npm-audit) | official-docs | Checks project dependencies against registry advisories and can apply fixes. | free | unknown | Partially verified |
| [OSV-Scanner](https://google.github.io/osv-scanner/) | tool | Finds known vulnerabilities in dependencies by querying the OSV database. | open-source | unknown | Partially verified |
| [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) | standard | Ranked critical security risks for LLM and generative AI applications, with mitigations. | free | unknown | Partially verified |

## Optional integrations

Use only if your host already has them configured. Never sign up or pay on the user's behalf.

| Integration | Transport | Auth | Access | Risks | Status |
|---|---|---|---|---|---|
| [GitHub MCP server](https://github.com/github/github-mcp-server) | http (remote https://api.githubcopilot.com/mcp/); stdio for the local Docker image | OAuth (default for remote and local on github.com) or GitHub PAT via Authorization: Bearer / GITHUB_PERSONAL_ACCESS_TOKEN | unknown | Write access to repos, issues, PRs and security alerts. assign_copilot_to_issue starts remediation. Use --read-only (local) or minimal-scope PATs. Remote read-only equivalent not documented. Pricing not stated on page. | Partially verified |
| [Semgrep MCP](https://github.com/semgrep/mcp) | stdio (default); streamable-http via semgrep-mcp -t streamable-http; sse legacy | none for local scans; SEMGREP_APP_TOKEN (generated in Semgrep account Settings) needed for semgrep_findings | unknown | Repository is archived and deprecated; updates moved to the main semgrep repo. Hosted endpoint is experimental and has no auth (anyone who can reach it can use it). Page does not say where scanned code is sent. Pricing not stated on page. | Partially verified |
