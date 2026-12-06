# Installation

The installer `aet` has no dependencies and needs Node >= 18.3. Run it with `npx`; nothing is installed globally.

```bash
npx github:aspire488/agent-engineering-toolkit <command>
```

## Commands

```bash
# Browse
npx github:aspire488/agent-engineering-toolkit list            # skills and agents (--json for machine output)
npx github:aspire488/agent-engineering-toolkit platforms       # capability matrix

# Install into the current project for Claude Code (default agent, project scope)
npx github:aspire488/agent-engineering-toolkit install --all
npx github:aspire488/agent-engineering-toolkit install testing-qa debugging-root-cause

# Per agent (comma-separated, or "all")
npx github:aspire488/agent-engineering-toolkit install --all --agent codex
npx github:aspire488/agent-engineering-toolkit install --all --agent claude,gemini,opencode,copilot
npx github:aspire488/agent-engineering-toolkit install --all --agent all

# User scope (your home directory instead of the project)
npx github:aspire488/agent-engineering-toolkit install --all --scope user

# Another project directory, skills only, preview first
npx github:aspire488/agent-engineering-toolkit install --all --dir ../my-app --no-agents --dry-run

# Re-install everything recorded in the manifest
npx github:aspire488/agent-engineering-toolkit update

# Remove
npx github:aspire488/agent-engineering-toolkit uninstall testing-qa
npx github:aspire488/agent-engineering-toolkit uninstall --all

# Check installs, drift, duplicates and host CLIs
npx github:aspire488/agent-engineering-toolkit doctor
```

Installing a skill also installs the agents that use it, unless `--no-agents`.

## Options

| Option | Meaning |
|---|---|
| `--agent <id>` | `claude`, `codex`, `gemini`, `opencode`, `copilot`, `all` (default `claude`) |
| `--scope <s>` | `project` (default) or `user` |
| `--dir <path>` | project directory (default: current directory) |
| `--no-agents` | skills only |
| `--models <file>` | model overrides (default `./aet.models.json`), see [model-routing.md](model-routing.md) |
| `--dry-run` | print what would change, change nothing |
| `--force` | overwrite files not managed by aet or modified locally (asks to confirm) |
| `--yes` | confirm `--force` without a prompt (required when not interactive) |

By default aet will not overwrite files it does not manage or that you edited. Use `--dry-run` first, then `--force` (with `--yes` in scripts) only when you mean it.

## Pin a version

Install from a tag instead of the default branch:

```bash
npx github:aspire488/agent-engineering-toolkit#v1.0.0 install --all
```

## Claude Code plugin

```
/plugin marketplace add aspire488/agent-engineering-toolkit
/plugin install agent-engineering-toolkit@agent-engineering-toolkit
```

Manifests are in `.claude-plugin/`. The plugin route installs skills and agents with Claude Code's own mechanism; it does not apply `aet.models.json` overrides.

## Manual copy

Copy `skills/<name>/` into your agent's skills folder and (for Claude Code) `agents/<name>.md` into `.claude/agents/`. Paths per platform are in [platforms.md](platforms.md). Cursor documentation could not be verified, so Cursor is manual: copy `skills/<name>` into whatever skills folder your Cursor version documents.

## Third-party alternative

The community `skills` CLI (by Vercel Labs, not part of this project and not maintained here) can install the skills only:

```bash
npx skills add aspire488/agent-engineering-toolkit --skill <name> -a claude-code
```

It does not install agents or apply model mapping. See its own documentation for behaviour.

## Troubleshooting

Run `doctor`. It reports drift from the manifest, duplicate installs (a skill visible via two folders) and whether host CLIs are found.
