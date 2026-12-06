# Architecture

Three layers keep the content portable while the delivery stays platform-specific.

1. Canonical core: `skills/` (Agent Skills spec) and `agents/` (Claude-native frontmatter plus `profile` and `effort`). Written once.
2. Platform adapters: `lib/adapters.mjs` maps paths, agent file formats, model aliases and tool names per platform. Only documented facts are included.
3. Project-stack detection: `shared/scripts/detect-stack.mjs` (copied into skills by `npm run sync`) lets a skill look at the project and pick relevant guidance, such as the right test runner.

```mermaid
flowchart LR
  subgraph Core[Canonical core]
    S[skills/ 16]
    A[agents/ 12]
  end
  D[data/ platform research and resources] --> AD
  Core --> AD[Platform adapters lib/adapters.mjs]
  M[aet.models.json] --> AD
  AD --> CC[Claude Code]
  AD --> CX[Codex]
  AD --> GM[Gemini CLI]
  AD --> OC[OpenCode]
  AD --> CP[Copilot]
  SH[shared/scripts] -->|npm run sync| S
  R[data/resources/*.json] -->|npm run resources| S
  R -->|npm run resources| DOC[docs/resource-directory.md]
  S --> DET[Stack detection at use time]
```

## Build-time pipeline

- `npm run sync` copies `shared/scripts` into each skill so every skill is self-contained after install.
- `npm run resources` generates each skill's `references/resources.md` and `docs/resource-directory.md` from `data/resources/*.json`.
- `npm run validate` checks skills, agents, evals, plugin metadata, templates, and that generated files are current.

## Installer

`aet` reads the repo, plans which files to write per platform and scope, renders agents through the adapter, and records what it installed in a manifest. `update` and `doctor` use that manifest to detect drift. It refuses to overwrite files it does not manage unless forced.

## Design rules

- Skills do not link outside their directory; they must work installed alone.
- Agents are routed by cost tier (`profile`), not by hard-coded vendor model ids; see [model-routing.md](model-routing.md).
- Facts about platforms live in `data/` with sources, not in code comments.
