# Security Policy

## Supported versions

| Version | Supported |
|---|---|
| 1.x | Yes |
| < 1.0 | No |

## Reporting a vulnerability

Please report privately using GitHub's "Report a vulnerability" button on the repository's Security tab (Security Advisories): https://github.com/aspire488/agent-engineering-toolkit/security/advisories/new. Do not open a public issue for a vulnerability. Include affected version, reproduction steps and impact. We aim to acknowledge reports promptly; this is a volunteer project and no response time is guaranteed.

## Scope

In scope:
- The `aet` installer (`bin/`, `lib/`): path handling, overwrites, manifest handling.
- Scripts in `scripts/` and `shared/scripts/`.
- Skill or agent content that instructs an agent to do something unsafe.
- Secrets accidentally committed to the repo.

Design properties (report if you find a violation):
- The installer writes files only inside the directories you choose (project dir or the platform's user skills/agents dirs) and does not overwrite unmanaged or locally modified files without `--force` (and `--yes` when not interactive).
- The toolkit makes no network calls at runtime. The only script that uses the network is `scripts/check-links.mjs`, a maintainer tool. There is no telemetry.

## Template security limitations

Templates are starters, not audited production code.
- `templates/auth-starter`: the login rate limit is in-memory (resets on restart, not shared across processes).
- `templates/crud-app`, `auth-starter`, `dashboard`: SQLite is single-node.
- `templates/supabase-starter`: Row Level Security policies are not executed against a live database in CI; add pgTAP tests before relying on them. Never put a service-role key in a `VITE_` variable.
- `templates/convex-starter`: no auth provider is configured; you must configure one. Tests use an in-memory mock, not a real deployment.

## Out of scope

- Vulnerabilities in third-party tools, MCP servers or services listed in the resource directory (report to their maintainers).
- Issues in your own deployment of a template without a demonstrated flaw in the template itself.
- Agent or model behaviour that is not caused by the repo's content.
- Reports needing an already-compromised machine or write access to your own project directory.

Never paste tokens, API keys or credentials into issues, PRs or files in this repo.
