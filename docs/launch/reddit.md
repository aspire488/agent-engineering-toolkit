<!-- DRAFTS. Not posted. For each subreddit: read the sidebar rules and self-promotion policy today, use the required flair, check for a weekly self-promo thread, and post one at a time over several days. Disclose authorship. Never cross-post identical text. -->

## r/ClaudeAI

**Flair:** use the one the rules require for projects/tools.

**Title:** I built an open-source set of 16 portable skills for Claude Code (also works with Codex, Gemini CLI, etc.)

**Body:**
I'm the author. I wanted my skills to be modular and reusable instead of one giant CLAUDE.md, so I put together Agent Engineering Toolkit: skills for design, build, quality, ship and orchestration, in the Agent Skills format with progressive-disclosure references.

Claude Code is the primary target. The same `skills/` directory can be installed for other hosts with a small zero-dependency CLI (`aet`). It includes model-tier routing guidance (fast / balanced / reasoning) without hardcoded model IDs.

Caveats: skills are instructions, so behavior depends on your setup. I have not benchmarked output quality. Feedback welcome, especially on skill descriptions that fail to trigger.

Repo (MIT): https://github.com/aspire488/agent-engineering-toolkit

## r/webdev (only if rules permit, often a showcase thread or Saturday self-promo day)

**Title:** Open-source skills for AI coding agents covering CI/CD, docs, security and testing

**Body:**
Author here. If you use AI coding agents, you may have noticed they skip the boring parts: pinned CI actions, non-root containers, docs that actually run. I wrote a set of skills that encode those practices and install into Claude Code, Codex, Gemini CLI, OpenCode or Copilot (Cursor needs a manual copy for now).

It is free and MIT licensed. Not a framework, just Markdown skills and a tiny installer. Interested in what practices you would add or disagree with.

https://github.com/aspire488/agent-engineering-toolkit

## r/opensource or r/programming (check if self-promo is allowed; many require link posts to be substantial)

Lead with the problem (agent instructions fragmented across hosts), the design (one canonical dir, installer), and the limits. Do not post if the subreddit disallows project announcements.

## Other candidates (check each rulebook)

r/ChatGPTCoding, r/LocalLLaMA (only if relevant to local-model hosts), r/commandline (for `aet`).

## Reply rules

Answer criticism with specifics; accept moderator removals; do not ask for upvotes; do not use alt accounts.
