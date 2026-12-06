# Platforms

Skills follow the open Agent Skills spec, so they are canonical on every platform. The adapters in `lib/adapters.mjs` translate agents (subagents) and place files. Every path and field is sourced in [`data/platforms/platforms-research.md`](../data/platforms/platforms-research.md), last researched 2026-12-06. Anything unverified is left out rather than guessed.

Run `aet platforms` for the matrix from your installed version.

## Install paths

| Agent id | Skills (project / user) | Agents (project / user) | Format |
|---|---|---|---|
| `claude` | `.claude/skills` / `~/.claude/skills` | `.claude/agents` / `~/.claude/agents` | `.md` |
| `codex` | `.agents/skills` / `~/.agents/skills` | `.codex/agents` / `~/.codex/agents` | `.toml` |
| `gemini` | `.gemini/skills` / `~/.gemini/skills` | `.gemini/agents` / `~/.gemini/agents` | `.md` |
| `opencode` | `.opencode/skills` / `~/.config/opencode/skills` | `.opencode/agents` / `~/.config/opencode/agents` | `.md` |
| `copilot` | `.github/skills` / `~/.copilot/skills` | `.github/agents` / `~/.copilot/agents` | `.agent.md` |
| Cursor | manual | manual | docs unverified |

## Capability matrix

`native` = documented built-in support. `adapter` = aet translates to the platform's format. `manual` = you configure it. `unsupported` = no documented support. `unverified` = not confirmed from official docs.

| | skills | instructions | subagents | model per agent | effort per agent | MCP | hooks | plugins |
|---|---|---|---|---|---|---|---|---|
| Claude Code | native | CLAUDE.md | native | native | native | native | native | native |
| Codex | native | AGENTS.md | adapter | manual | native | native | unverified | unverified |
| Gemini CLI | native | GEMINI.md (unverified default) | adapter | manual | unsupported | native | native | unverified |
| OpenCode | native | AGENTS.md (unverified) | adapter | manual | unsupported | native | unverified | unverified |
| GitHub Copilot | native | .github/copilot-instructions.md, AGENTS.md | adapter | manual | unsupported | native | native | unverified |
| Cursor | unverified | unverified | unverified | unverified | unverified | unverified | unverified | unverified |

Only Claude Code has a documented model alias set (`haiku`, `sonnet`, `opus`), so only it gets models mapped by default. For the others, set models in `aet.models.json` ([model-routing.md](model-routing.md)); until then agents inherit the session model.

## Dedupe behaviour

Some platforms also read other platforms' skill folders (OpenCode reads `.claude/skills` and `.agents/skills`; Copilot reads `.claude/skills` and `.agents/skills` in a project; Gemini reads `.agents/skills`). When you install for several agents, aet skips a skill copy if another chosen folder is already read by that platform, to avoid duplicates. `aet doctor` reports duplicates that remain.

## Notes per platform

- Claude Code: full frontmatter (`model`, `effort`, `tools`, `skills`) is written.
- Codex: agents become TOML with `developer_instructions`; `sandbox_mode`, `approval_policy` and MCP are not honoured in agent files per the docs, so they are not written.
- Gemini, OpenCode, Copilot: tool scope and routing profile are stated in the agent prompt (Copilot tool aliases are mapped); effort is not written because no per-agent setting is documented.

## Sources

Official docs read during research: code.claude.com, agentskills.io, learn.chatgpt.com (Codex), github.com/google-gemini/gemini-cli docs, opencode.ai/docs, docs.github.com (Copilot). Full URLs and the list of things we could not verify are in `data/platforms/platforms-research.md`. Corrections with documentation links are welcome (see the platform support issue template).
