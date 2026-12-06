---
name: model-routing-orchestration
description: Routes work to the cheapest model tier and reasoning effort that can do it well, decides when (and when not) to delegate to subagents, and keeps context small. Use when planning a multi-step task, before spawning subagents, when choosing between fast/balanced/reasoning models, when a session is getting long or expensive, or when the user asks to save tokens or cost. Do not use for a single small edit or a conversational question; just do those directly.
license: MIT
metadata:
  version: "1.0.0"
  domain: orchestration
---

# Model routing and orchestration

Spend expensive reasoning only where it changes the outcome. A small task stays small.

## Profiles

The toolkit uses three provider-neutral profiles. Hosts map them to real models (see [host mapping](references/host-mapping.md)).

| Profile | Use for | Default effort | Claude mapping |
|---|---|---|---|
| fast | high-volume, low-judgement work: inventories, search, classification, link and metadata checks, log summaries, routine docs edits | low | haiku |
| balanced | most engineering: features, components, APIs, tests, debugging ordinary failures, reviews, research synthesis | medium | sonnet |
| reasoning | escalation only: hard architecture trade-offs, cross-system or concurrency bugs after balanced attempts failed, security design of trust boundaries | high | opus |

Effort is a second dial, independent of the model. Raise effort before raising the tier when a balanced agent is close but sloppy; lower it for mechanical work. See [model selection](references/model-selection.md) for the full decision matrix.

## Before a task

1. **Classify.** Mechanical, routine engineering, or genuinely hard? Write it down in one line.
2. **Prefer a script.** If the check is deterministic (validate frontmatter, find broken links, count, diff, lint), run or write a script. Models are for judgement.
3. **Minimum context.** List only the files the task needs. Inventory a repository once (a fast `repo-scout` agent) and reuse that note; do not re-read the same files or docs.
4. **Pick the lowest profile that can succeed**, then the lowest effort.
5. **Delegate only independent work.** Parallel agents must not edit the same files. One focused research agent beats three overlapping ones.

## Delegation rules

- Delegate when the work is independent, context-heavy (would flood the main conversation), or repetitive across many items. Do it inline when it is small or tightly coupled to what you are doing.
- Give each subagent: the goal, exact scope (files/dirs it owns), what "done" means, the output format, and a word limit for the report. Ask for summaries, not file dumps.
- Assign disjoint file ownership up front. Sequence agents that touch shared files.
- Never start a reasoning-profile agent for routine work. Escalate with evidence: what was tried, what failed, the exact error. See [agent orchestration](references/agent-orchestration.md).
- No nested delegation unless a subagent's own subtask is large and independent.

## The model cannot switch itself

A skill cannot change the model of the running session. Routing happens through documented mechanisms: per-subagent `model`/effort settings, or the user switching models. Say which mechanism you are using. Never change global user settings without explicit approval.

## Context hygiene

Follow [context management](references/context-management.md): save research to files instead of repeating it, load skill references only when needed, keep handoff notes compact, and summarise long tool output instead of carrying it.

## Reporting cost honestly

Report token or cost figures only when the host exposes real numbers. Never estimate savings as if measured. Never trade away correctness for tokens: if the cheap path fails verification, escalate.

## Verification

- [ ] Each delegated task has a profile, an effort level and a one-line reason.
- [ ] No two parallel agents own the same file.
- [ ] Deterministic checks used scripts, not model calls.
- [ ] Any reasoning-tier use cites the failure or complexity that justified it.
- [ ] Final report separates measured numbers from estimates.

## Hand-offs

- Inventory or "where is X": `repo-scout` agent (fast).
- Bugs: `debugging-root-cause`. Tests: `testing-qa`. Design: `frontend-engineering`.
- Architecture decisions after evidence is gathered: `architecture-reviewer` agent (reasoning).
