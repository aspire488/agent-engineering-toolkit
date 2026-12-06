<!-- DRAFT. Not posted. Read current Show HN guidelines first. Post manually; do not ask anyone to upvote. -->

# Show HN draft

**Title (pick one):**
- Show HN: Agent Engineering Toolkit – portable skills for AI coding agents
- Show HN: A modular skills library for Claude Code, Codex, Gemini CLI and others

**URL:** https://github.com/aspire488/agent-engineering-toolkit

**First comment (author):**

Hi HN, I'm the author. I built this because I kept rewriting the same instructions for coding agents (how to debug, how to write a CI file, how to review for security) and each tool wanted them in a different place.

What it is: 16 skills in one canonical `skills/` directory, using the Agent Skills format (a `SKILL.md` plus reference files that load only when needed). A small zero-dependency CLI, `aet`, installs them where Claude Code, Codex, Gemini CLI, OpenCode or Copilot expect them (Cursor is manual for now, its docs could not be verified). Skills are grouped as design, build, quality, ship and orchestration. There is also guidance for routing work to fast, balanced or reasoning-tier models, and a few runnable starter templates.

What I tried to get right:
- Short bodies and progressive disclosure so skills do not eat the context window.
- Each skill says when to use it and when not to, with trigger/non-trigger prompts in `evals/`.
- Safety defaults: no deploys, spending or posting without explicit approval.

Limits, honestly:
- Skills are instructions; results depend on the host and model. I have not benchmarked agent quality.
- Host support is uneven; Claude Code is the one I use most.
- It is v1.0.0 and opinionated. Some skills will be wrong for your stack.

I would like feedback on: which skills are missing, which instructions are wrong, and how loading behaves in hosts I use less.

<!-- Stay available for several hours after posting to answer questions. -->
