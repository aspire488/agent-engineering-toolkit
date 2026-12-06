<!-- DRAFT. Not published. Review facts against the repo before creating the release. -->

# Agent Engineering Toolkit v1.0.0

An open, modular, cross-platform toolkit of Agent Skills that helps AI coding agents research, design, build, debug, test, secure, deploy, document and market software.

## What it is

16 skills across design, build, quality, ship and orchestration, written once in a canonical `skills/` directory following the Agent Skills format. Each skill is a concise `SKILL.md` with progressive-disclosure references, so the agent loads detail only when the task needs it.

## Highlights

- **Portable**: one `skills/` directory works with Claude Code (primary target), Codex, Gemini CLI, OpenCode and GitHub Copilot. Cursor is manual setup until its docs can be verified.
- **Installer CLI `aet`**: zero dependencies; installs skills into the location each host expects.
- **Model-tier routing**: guidance for sending work to fast, balanced or reasoning-tier models, with no hardcoded model IDs.
- **Runnable starter templates** you can copy and run.
- **Per-skill evals**: trigger and non-trigger prompts plus task checks in `evals/`.
- **Honest by design**: the marketing skill forbids fake social proof and auto-posting; the deploy skill never deploys or spends without approval.

## Install

```bash
# check the README for the exact command for your host
npx github:aspire488/agent-engineering-toolkit list
```

<!-- Verify the install command and package name before publishing. -->

## Skills

Design, build, quality, ship, orchestration. Examples: `devops-deployment`, `technical-documentation`, `product-marketing-growth`, `ai-llm-engineering`, `application-security`, `testing-qa`, `frontend-engineering`, `model-routing-orchestration`. See the README for the full list.

## Known limitations

- Skills are guidance for agents, not guarantees; agent behavior varies by host and model.
- Host support is tested to the extent described in the README; report gaps.
- Evals check trigger behavior and task criteria; they are not a benchmark of agent quality.

## Feedback

Issues and PRs welcome: https://github.com/aspire488/agent-engineering-toolkit/issues

## Full changelog

See CHANGELOG.md.
