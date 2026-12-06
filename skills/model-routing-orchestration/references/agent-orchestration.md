# Agent orchestration

The toolkit ships these agents (canonical files in `agents/`, converted per host by `aet install`):

| Agent | Profile / effort | Use when | Edits files |
|---|---|---|---|
| repo-scout | fast / low | inventory, where-is-X | no |
| researcher | fast / low | bulk web/doc research and classification | no |
| docs-writer | fast / low | routine docs, changelog, formatting | yes |
| frontend-engineer | balanced / medium | UI, components, tokens, motion | yes |
| backend-engineer | balanced / medium | APIs, schema, migrations, auth enforcement | yes |
| fullstack-engineer | balanced / medium | small end-to-end apps and starters | yes |
| test-engineer | balanced / medium | writing and running tests | yes |
| visual-qa | balanced / medium | screenshot review at several widths | no |
| devops-engineer | balanced / medium | CI/CD, containers, deploy config | yes |
| security-reviewer | balanced / high | defensive review with scanner output | no |
| debugger | balanced / medium | root-cause analysis | yes |
| architecture-reviewer | reasoning / high | escalation only | no |

## Patterns

- **Scout, then build.** One fast scout inventories; balanced builders work from its note.
- **Fan-out research.** Split by topic with disjoint output files; one balanced pass synthesises.
- **Build, then verify.** Builder implements; `visual-qa` or `test-engineer` verifies; builder fixes.
- **Escalate with evidence.** Debugger or builder hands `architecture-reviewer` its log; the reviewer returns a decision; a balanced agent implements it.

## Rules

- One owner per file at a time. Write the ownership map into each prompt.
- Do not run every agent on every request; most requests need none.
- Each prompt states: goal, scope, done-criteria, output format, word limit.
- Read every subagent report critically; verify claims before repeating them to the user.
