# Working on agent-engineering-toolkit

Instructions for any coding agent editing this repository.

- Canonical sources: `skills/`, `agents/`, `shared/scripts/`, `data/`. Never hand-edit generated files: `skills/*/references/resources.md`, `docs/resource-directory.md`, or `skills/*/scripts/detect-stack.mjs` (copied from `shared/scripts`).
- After changing data or shared scripts: `npm run resources` and `npm run sync`.
- Before finishing: `npm run validate && npm test && npm run secrets`. If you touched a template, run its own `npm test`.
- Skills follow the Agent Skills spec: `name` equals the directory, description says what + when + when not, `license: MIT`, `metadata.version` and `metadata.domain` (design | build | quality | ship | orchestration). Keep SKILL.md short; put detail in `references/`; links must stay inside the skill folder.
- Skills stay host-neutral: no host-specific tool names in skill bodies. Host specifics live in `lib/adapters.mjs`, sourced in `data/platforms/platforms-research.md`.
- Agents: `profile` (fast | balanced | reasoning) must match `model` (haiku | sonnet | opus); tools use Claude names and are mapped per host.
- Never invent model IDs, statistics, prices or platform features. Mark unverified facts as unverified.
- Use the cheapest capable model for delegated work (see `skills/model-routing-orchestration`).
