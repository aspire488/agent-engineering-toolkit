# Diataxis reference

Load when planning docs structure, auditing a doc set, or fixing a page that tries to do too much. Diataxis (diataxis.fr) separates documentation by what the reader needs.

## The four types

| Type | Reader state | Purpose | Form |
|---|---|---|---|
| Tutorial | Learning, new | Build confidence through doing | A guided lesson with a guaranteed result |
| How-to guide | Working, competent | Achieve a specific goal | Steps to a result, no theory |
| Reference | Working, needs facts | Look up exact information | Structured, complete, neutral |
| Explanation | Studying, reflecting | Understand why | Discussion, context, trade-offs |

Two axes: practical vs theoretical, and study vs work. Tutorials and explanation serve study; how-tos and reference serve work.

## Tutorial rules

- Take the learner through one concrete project; they must succeed.
- Tell them what they will build; show visible results early and often.
- Minimize explanation; link to Explanation instead.
- No choices or branches; one path. Specify exact versions and starting state.
- Every step must work the same way every time; test it.
- Do not teach every option. Avoid "you can also...".

Skeleton: What you will build, Prerequisites, Step 1..N (action, expected result), What you learned, Next steps.

## How-to guide rules

- Title says the task: "How to rotate API keys".
- Assume the reader knows basics; do not teach.
- Steps in the order the work is done; handle realistic variations with clear conditions.
- Stay focused; no digressions about why.
- Name the end state so the reader can check they are done.

Skeleton: Goal, Before you start, Steps, Verify, Troubleshooting (short), Related.

## Reference rules

- Mirror the structure of the thing described (module tree, CLI commands, config keys).
- Be consistent: same template per item.
- Complete and accurate beats readable; generate from source where possible.
- State facts: defaults, types, ranges, errors. No opinions or instructions beyond brief usage examples.

## Explanation rules

- Discuss a topic: background, design decisions, alternatives, constraints, history.
- Admit trade-offs and limits.
- Can include opinions and comparisons. Titles like "About X", "Why X".
- Link out to tutorials and reference rather than duplicating them.

## Diagnosing a bad page

- Tutorial full of options: split out how-to and reference.
- How-to opening with three paragraphs of theory: move theory to Explanation.
- Reference with narrative instructions: move to a how-to.
- Explanation with step lists: extract a how-to.
- README doing everything: keep it as a front door that routes to each type.

## Suggested repo layout

```
README.md                 front door (see readme-guide.md)
docs/
  tutorials/getting-started.md
  how-to/
  reference/              cli.md, config.md, api/
  explanation/            architecture.md, design-decisions.md
  adr/                    0001-record-architecture-decisions.md
CHANGELOG.md
CONTRIBUTING.md
```

Small projects can start with README + one of each; split only when pages grow.

## Applying to an existing doc set

1. List every page; tag its dominant type.
2. Mark mixed pages and split them or move sections.
3. Find missing types (commonly: no tutorial, no explanation).
4. Fix navigation so each type is findable.
5. Do not rewrite everything; fix highest-traffic or most-confusing pages first.
