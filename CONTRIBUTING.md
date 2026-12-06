# Contributing

Thanks for helping. This project is MIT licensed and aims to stay small, verifiable and honest about what it has and has not tested. Please read the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- Report a bug or a skill that triggers wrongly (use the issue templates).
- Request or propose a skill, agent or template.
- Improve a skill's instructions, references or evals.
- Add or correct a platform adapter, backed by official documentation.
- Add or re-verify an entry in the resource directory.
- Fix docs. Security problems go through [SECURITY.md](SECURITY.md), not public issues.

## Development setup

Requires Node >= 18.3. The repo has no runtime dependencies.

```bash
git clone https://github.com/aspire488/agent-engineering-toolkit
cd agent-engineering-toolkit
npm run validate   # skills, agents, evals, plugin metadata, templates, generated-file drift
npm test           # installer tests
npm run secrets    # secret scan
npm run links      # link check (only script that uses the network)
```

Each template in `templates/` has its own `npm test` (run it inside that directory).

## Repo map

| Path | Purpose |
|---|---|
| `skills/` | The 16 canonical skills (Agent Skills spec) |
| `agents/` | The 12 subagents (Claude-native frontmatter plus `profile` and `effort`) |
| `lib/`, `bin/` | The `aet` installer and platform adapters (`lib/adapters.mjs`) |
| `scripts/` | validate, sync, resources build, secret scan, link check |
| `shared/scripts/` | Shared helper scripts, copied into skills by `npm run sync` |
| `data/` | Platform research and resource JSON (source of truth) |
| `evals/` | One `<skill>.json` per skill |
| `templates/` | Runnable starter projects, each with tests |
| `docs/` | Documentation (`docs/resource-directory.md` is generated) |
| `.claude-plugin/` | Claude Code plugin and marketplace manifests |

Generated files: never hand-edit `skills/*/references/resources.md` or `docs/resource-directory.md` (run `npm run resources`), or the copies of `shared/scripts` inside skills (run `npm run sync`). `npm run validate` fails on drift.

## Adding or changing a skill

1. Create `skills/<name>/SKILL.md`.
2. Frontmatter rules (enforced by `npm run validate`):
   - `name` equals the directory name; lowercase letters, digits and hyphens; at most 64 characters.
   - `description` is 1-1024 characters and states WHAT it does, WHEN to use it, and when not to. Descriptions must be unique across skills.
   - `license: MIT`; `metadata.version` and `metadata.domain` are required.
   - Only spec keys: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`.
3. Keep `SKILL.md` under 500 lines (aim for under 300). Move detail into `references/`.
4. References are one level deep, linked with relative paths. No link may leave the skill directory, because skills are installed standalone. Any `scripts/...` path you mention must exist in the skill.
5. Add `evals/<name>.json` with at least 3 `should_trigger`, 2 `should_not_trigger` and 2 `tasks` (see [docs/evals.md](docs/evals.md)).
6. Run `npm run resources` if you touched `data/resources/*.json`, `npm run sync` if you touched `shared/scripts`, then `npm run validate && npm test`.

## Adding an agent

Create `agents/<name>.md`. The filename equals `name`. Required frontmatter: `description`, `profile` (`fast`, `balanced` or `reasoning`), `model` and `effort` (`low`, `medium` or `high`). `model` must match the Claude mapping for the profile (`fast` = `haiku`, `balanced` = `sonnet`, `reasoning` = `opus`). `tools` may only use `Read, Grep, Glob, Edit, Write, Bash, WebFetch, WebSearch`, and every entry in `skills` must be an existing skill. Give read-only agents no write tools.

## Adding a platform adapter

Edit `lib/adapters.mjs` only for facts you can cite. Record the official documentation URL and what you read in `data/platforms/platforms-research.md` (tagged `[verified: url]`). Anything you cannot verify stays `unverified` or `manual` and is left out of the adapter rather than guessed (this is why Cursor is manual). Update the capability matrix and [docs/platforms.md](docs/platforms.md), and add a test in `test/`.

## Adding or updating resources

Edit the JSON in `data/resources/` (never the generated Markdown). Fetch the actual page first and record only what it says. Set `status` to `verified` (read and confirmed), `partial` (some claims unconfirmed; say which) or `unavailable` (page missing or unreachable), set `access` honestly (`free`, `freemium`, `paid`, `unknown`) and fill `risks` and the `verified` date. Then run `npm run resources`.

## Templates

Templates must run and be tested (`npm test` inside the directory), contain no secrets, and never present fake data as real (label placeholders and fictional businesses clearly). State in the template README what was and was not verified. Do not commit `node_modules`.

## Commits and pull requests

Use [Conventional Commits](https://www.conventionalcommits.org/) such as `feat(skills): add ...`, `fix(installer): ...`, `docs: ...`. Keep PRs focused. The PR template has the checklist; at minimum `npm run validate`, `npm test` and `npm run secrets` must pass.

## Licensing

Contributions are licensed under the MIT license of this repository. Do not paste third-party text or code unless its licence is compatible and you add attribution. Do not copy proprietary documentation; summarise and link instead.
