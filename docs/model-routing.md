# Model routing

Each agent declares a `profile` and an `effort`. The installer turns the profile into a concrete model per platform.

## Profiles

| Profile | Intended for | Claude Code model |
|---|---|---|
| `fast` | Read-heavy, low-risk work: repo scouting, research, docs drafting | `haiku` |
| `balanced` | Most implementation, debugging, testing, review | `sonnet` |
| `reasoning` | Hard design and architecture judgement | `opus` |

Current assignment: `fast` = repo-scout, researcher, docs-writer; `reasoning` = architecture-reviewer; the other eight agents are `balanced`. Effort is `low`, `medium` or `high` per agent (for example security-reviewer is `balanced` with `high` effort).

Only the Claude mapping is documented by its vendor, so only Claude Code gets models by default. For other platforms agents inherit the session model until you map one.

## aet.models.json

Place `aet.models.json` in the project directory (or pass `--models <file>`). Top-level keys are platform ids, values map profiles to model ids valid for your account:

```json
{
  "codex": { "fast": "<your-fast-model>", "balanced": "<your-default-model>", "reasoning": "<your-strongest-model>" },
  "opencode": { "balanced": "provider/model-id" }
}
```

Overrides also work for `claude` if you want specific model ids instead of aliases. Model ids are not validated by aet; use ids your provider accepts. Missing mappings produce a note and the agent inherits the session model.

## Effort

Effort is written only where a platform documents a per-agent setting (Claude Code `effort`, Codex `model_reasoning_effort`). Elsewhere it is stated in the agent prompt as guidance only.

## Cost note

Routing cheap work to smaller models usually reduces cost and latency, and routing hard decisions to stronger models usually improves quality, but this project has not measured savings and makes no numeric claims. Subagents also add overhead (extra context, handoffs), so the `model-routing-orchestration` skill covers when not to delegate. Check your provider's current pricing and limits.
