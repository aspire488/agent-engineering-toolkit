# Host mapping

`aet install` converts the canonical agents in `agents/` per host. Facts below were checked against official docs on 2026-12-06; see `data/platforms/platforms-research.md` in the repository for sources.

| Host | Agent file | Model field | Effort field | Default profile mapping |
|---|---|---|---|---|
| Claude Code | `.claude/agents/<name>.md` | `model` (haiku, sonnet, opus, fable, inherit, or full ID) | `effort` (low…max) | fast=haiku, balanced=sonnet, reasoning=opus |
| OpenAI Codex | `.codex/agents/<name>.toml` | `model` | `model_reasoning_effort` | none shipped: set in `aet.models.json` |
| Gemini CLI | `.gemini/agents/<name>.md` | `model` (default inherit) | not documented per agent | none shipped |
| OpenCode | `.opencode/agents/<name>.md` | `model` as `provider/model` | via model variant | none shipped |
| GitHub Copilot | `.github/agents/<name>.agent.md` | `model` | not documented | none shipped |
| Cursor | unverified | unverified | unverified | manual setup |

Only the Claude mapping is shipped, because only Claude's aliases were verified as stable names. For other hosts create `aet.models.json` in the project root with model names your account can actually use:

```json
{
  "codex":    { "fast": "<small model>", "balanced": "<default model>", "reasoning": "<largest model>" },
  "opencode": { "fast": "<provider/model>", "balanced": "<provider/model>", "reasoning": "<provider/model>" }
}
```

Unmapped profiles inherit the session model; `aet install` prints a note for each.

Do not assume equal price or capability across providers. Check each provider's current model list before mapping.
