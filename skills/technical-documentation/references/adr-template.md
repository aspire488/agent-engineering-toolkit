# Architecture Decision Records (ADRs)

Load when a significant decision is made, proposed, or discovered undocumented. An ADR captures one decision, its context and consequences, so future maintainers know why.

## When to write one

- Hard to reverse or affects many parts (framework, database, auth model, API style, deployment target, major dependency).
- A choice among real alternatives with trade-offs.
- A decision people keep re-litigating.

Skip for trivia and easily reversible choices.

## Conventions

- Location: `docs/adr/` (or `docs/decisions/`).
- Filename: `NNNN-short-title.md`, numbered sequentially, never renumbered.
- One decision per file. Short: usually under one page.
- Immutable once accepted: to change course, write a new ADR that supersedes the old one and update the old one's status line only.
- Status values: Proposed, Accepted, Rejected, Deprecated, Superseded by NNNN.
- Review ADRs in PRs like code.
- Write in past/present tense plainly. Record real alternatives that were considered; do not invent straw men.

## Template

```markdown
# NNNN. Title in the form of the decision made

- Status: Proposed | Accepted | Rejected | Deprecated | Superseded by NNNN
- Date: YYYY-MM-DD
- Deciders: names or roles
- Tags: optional

## Context
What problem or force requires a decision? Constraints (technical, team, cost, time).
State facts; link issues, benchmarks you ran, or docs. No invented numbers.

## Decision drivers
- Driver 1 (e.g., must run on a single small VPS)
- Driver 2

## Options considered
### Option A: name
Pros / cons.
### Option B: name
Pros / cons.
### Option C: do nothing
Pros / cons.

## Decision
We will do X, because Y. State it in one or two sentences.

## Consequences
- Positive: ...
- Negative / costs: ...
- Risks and mitigations: ...
- Follow-up work: ...

## Revisit when
Conditions that should trigger reconsidering (e.g., traffic exceeds X, vendor changes pricing).

## References
Links to issues, PRs, specs, prior ADRs.
```

## Minimal variant (for small projects)

```markdown
# 0003. Use SQLite for local state
Status: Accepted (2026-03-02)
Context: single-user CLI, no server, needs transactions.
Decision: SQLite via the standard library binding.
Consequences: no concurrent multi-host writers; migrate if sync is added.
```

## Index

Keep `docs/adr/README.md` listing each ADR, status, and one-line summary. Starting point: `0001-record-architecture-decisions.md` stating that the team uses ADRs.

## Writing with an agent

- Derive context from the repo, issues, and commit history; mark inferences as such.
- Do not backdate decisions or invent deciders; leave unknowns as "TBD" for the user.
- Ask the user to confirm the decision and status before marking Accepted.

## Tooling

adr-tools, log4brains, or plain Markdown. Tooling is optional; consistency matters more.
