<!-- DRAFT. Not published. Verify every command against the repo before posting. Add a canonical_url if cross-posting. -->
---
title: "One skills folder for every AI coding agent"
published: false
tags: ai, opensource, devtools, productivity
---

## The problem

AI coding agents are useful, but their instructions are scattered: a `CLAUDE.md` here, an `AGENTS.md` there, rules files for each editor. Worse, the instructions grow until they crowd out the actual task.

## The idea

Agent Skills package instructions as a folder with a `SKILL.md` (name, description, short body) and optional reference files. The agent reads only descriptions up front and loads the body, then references, when a task matches. That is progressive disclosure.

Agent Engineering Toolkit applies this to engineering work: 16 skills across design, build, quality, ship and orchestration, kept in one canonical `skills/` directory.

## How it works

- **Descriptions say when to use and when not to.** That reduces wrong activations. Each skill has trigger and non-trigger prompts in `evals/`.
- **Bodies stay short.** Detail lives in `references/` files linked with a note on when to load them.
- **Safety defaults.** The deploy skill does not deploy or spend without approval. The marketing skill forbids fake social proof and auto-posting.
- **Model-tier routing.** Guidance for fast, balanced and reasoning tiers, with config names instead of model IDs that go stale.

## Installing

`aet` is a zero-dependency CLI that copies skills to the location each host expects (Claude Code, Codex, Gemini CLI, OpenCode, Copilot; Cursor is manual setup for now).

```bash
npx github:aspire488/agent-engineering-toolkit list
```


## What I got wrong first

<!-- Fill with the author's real lessons, for example description wording that failed to trigger. Do not invent. -->

## Limits

Skills are guidance. They do not make an agent equivalent to a human engineer, results vary by host and model, and I have not benchmarked output quality. Treat them as a starting point and edit them for your stack.

## Try it

Repo (MIT): https://github.com/aspire488/agent-engineering-toolkit

Issues and PRs welcome, especially for hosts I test less.
