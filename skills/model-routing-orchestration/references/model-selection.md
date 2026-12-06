# Model selection matrix

Pick the lowest profile that can succeed, then the lowest effort. Escalate on evidence, not on anxiety.

| Task | Profile | Effort | Better as a script? |
|---|---|---|---|
| Scan hundreds of files, build an inventory | fast | low | partly (`detect-stack`, `ls`, `grep`) |
| Classify research results or design references | fast | low | no |
| Validate Markdown links / frontmatter / JSON | script | - | yes |
| Summarise documentation or test logs | fast | low | no |
| Routine repeated edits across files | fast | low | often (codemod, sed) |
| Simple component or small isolated edit | fast or balanced | low/medium | no |
| Build frontend pages, components, motion | balanced | medium | no |
| Database CRUD, APIs, auth enforcement | balanced | medium | no |
| Write and run tests | balanced | medium | no |
| Debug an ordinary failure | balanced | medium | no |
| Review screenshots for visual quality | balanced | medium | no |
| Security review of a change | balanced | high | run scanners first |
| Architecture trade-off with long-term cost | reasoning | high | no |
| Cross-system bug after two failed hypotheses | reasoning | high | no |

## Escalation ladder

1. Same profile, clearer prompt and tighter scope.
2. Same profile, higher effort.
3. Next profile up, with the evidence log from steps 1-2.

De-escalate as soon as the hard part is decided: a reasoning agent produces the decision, a balanced agent implements it.

## Anti-patterns

- Starting every task on the most capable model "to be safe".
- Asking a model to count, diff or validate what a script does exactly.
- Running several agents that research the same question.
- Reasoning-tier agents reading files a fast agent could have summarised.
