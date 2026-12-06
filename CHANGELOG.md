# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.2] - 2026-12-06

### Fixed
- `aet install --dry-run` now reports how many files it would write instead of `0 written`.

## [1.0.1] - 2026-12-06

### Security
- `aet uninstall` and `aet doctor` no longer trust paths stored in `.aet/manifest.json`; they act only on the path aet would have installed to, so an edited manifest cannot cause deletion outside install directories.
- `auth-starter`: login attempts are counted before password verification, so concurrent requests cannot bypass the rate limit.
- `crud-app`: state-changing API requests require `Content-Type: application/json` and refuse cross-site origins.

### Fixed
- Launch drafts no longer claim automatic Cursor support.

## [1.0.0] - 2026-12-06

### Added
- 16 canonical Agent Skills across design, build, quality, ship and orchestration, each with references, a generated resource list and evals.
- 12 agent definitions on three routing profiles (fast, balanced, reasoning), each with reasoning effort and least-privilege tools.
- `aet` installer CLI (zero dependencies): `list`, `platforms`, `install`, `update`, `uninstall`, `doctor`, with `--dry-run`, `--force --yes`, project and user scope, model overrides, and a manifest that protects files it did not create.
- Platform adapters for Claude Code, OpenAI Codex, Gemini CLI, OpenCode and GitHub Copilot. Cursor is documented as manual setup because its docs could not be verified.
- Claude Code plugin and marketplace manifests.
- Shared `detect-stack.mjs` stack detector, copied into the skills that use it.
- Eight runnable starter templates: static website, portfolio, landing page, CRUD app, auth starter, dashboard, Supabase starter, Convex starter.
- Research data: 230+ catalogued resources and 19 MCP integrations with verification status, plus a generated resource directory.
- Validation, secret-scan and link-check scripts; GitHub Actions for validation, template tests and a weekly link check.
- Launch drafts in `docs/launch/` (not published).

[1.0.2]: https://github.com/aspire488/agent-engineering-toolkit/releases/tag/v1.0.2
[1.0.1]: https://github.com/aspire488/agent-engineering-toolkit/releases/tag/v1.0.1
[1.0.0]: https://github.com/aspire488/agent-engineering-toolkit/releases/tag/v1.0.0
