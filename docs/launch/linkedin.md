<!-- DRAFT. Not posted. Post from the author's own account; add a real screenshot or recording. -->

I use AI coding agents daily, and I noticed I was repeating myself: the same reminders about CI, tests, docs and security, pasted into a different config file for each tool.

So I built Agent Engineering Toolkit, an open-source library of modular skills for coding agents.

What it is:
- 16 skills covering design, build, quality, ship and orchestration
- One canonical skills folder that works with Claude Code (my main target), Codex, Gemini CLI, OpenCode and Copilot (Cursor: manual setup for now)
- A zero-dependency installer, `aet`
- Guidance for routing tasks to fast, balanced or reasoning-tier models
- Runnable starter templates

What I learned writing it:
- Short instructions with references loaded on demand beat one giant prompt.
- A skill needs a clear "when not to use me" as much as a "when to use me".
- Safety defaults belong in the instructions: no deploys, spending or posting without approval.

What it is not: a promise that an agent will perform like a senior engineer. Skills guide behavior; results depend on the host and model, and I have not benchmarked them.

It is MIT licensed and v1.0.0. I would value feedback from engineers using agents in real teams.

https://github.com/aspire488/agent-engineering-toolkit

#opensource #aiengineering #developertools
