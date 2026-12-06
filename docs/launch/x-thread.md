<!-- DRAFT thread. Not posted. Attach a real screen recording of `aet` installing a skill before posting; do not use mockups presented as real output. -->

1/ I kept rewriting the same instructions for coding agents: how to set up CI, write docs that run, review for security. Every tool wanted them somewhere different. So I built Agent Engineering Toolkit: modular skills in one canonical folder. [demo clip]

2/ 16 skills across design, build, quality, ship and orchestration. Each is a short SKILL.md plus reference files that load only when needed, so they do not flood the context window.

3/ It installs into Claude Code (primary), Codex, Gemini CLI, OpenCode, Copilot and Cursor using `aet`, a small CLI with zero dependencies.

4/ Safety defaults are written into the skills: the deploy skill never deploys or spends without your approval; the marketing skill forbids fake social proof and auto-posting.

5/ It also has model-tier routing guidance (fast / balanced / reasoning) with no hardcoded model IDs, plus runnable starter templates and per-skill trigger evals.

6/ Honest limits: skills are instructions, not guarantees. Results vary by host and model, and I have not benchmarked agent quality. v1.0.0, opinionated, MIT.

7/ Repo: https://github.com/aspire488/agent-engineering-toolkit
Tell me which skills are missing or wrong.
