# README guide

Load when creating or auditing a README. Goal: a visitor decides in 30 seconds whether this is for them and reaches first success in minutes.

## Structure (top to bottom)

1. **Name + one-line description.** What it is and who it is for, in plain words.
2. **Badges (optional, few).** CI status, version, license. Skip decorative ones.
3. **Demo.** A short code sample, terminal output, or screenshot/GIF that shows the result. Only real output.
4. **Why / what problem.** 2-4 sentences or bullets. Include honest limits ("not for X").
5. **Install.** The shortest working command per supported platform. State requirements and versions.
6. **Quickstart.** Minimal steps to first success, with expected output. Target under five minutes.
7. **Usage / next steps.** Links to docs by type (tutorial, how-to, reference). Do not paste the whole manual.
8. **Configuration highlights.** Only the essentials; link to reference.
9. **Contributing.** Link to CONTRIBUTING.md, how to run tests locally.
10. **Support / security.** Where to ask questions, how to report vulnerabilities (SECURITY.md).
11. **License.** Name and link.

## Principles

- Write for the first-time reader, not the maintainer.
- Every command copy-pastes and works on a clean machine. Test it.
- Put install and quickstart before architecture, history, or philosophy.
- Be specific: say what it does, not "powerful, flexible, modern".
- Be honest about status (alpha, beta, stable), supported platforms, and known gaps.
- No fabricated stats, logos of companies not using it, or testimonials.
- Keep it scannable: headings, short paragraphs, tables for comparisons.
- Link relative paths for in-repo docs so they work in forks and offline.
- Keep length proportional; long READMEs move detail to docs/ with a table of contents.

## Quickstart test

Spin up a clean directory or container. Follow the README literally. Every place you had to guess or fix is a bug in the README. Record the OS and tool versions used.

## Audit checklist

- Can a stranger tell what this is in one sentence?
- Is the first runnable command visible without scrolling far?
- Prerequisites and versions stated?
- Expected output shown for the quickstart?
- Links all resolve (run a link checker)?
- Stale badges, screenshots, versions removed?
- Contributing, license, security paths present?
- No claims that cannot be verified?

## Templates

Library or CLI:

```markdown
# project-name
One sentence: what it does and for whom.

## Install
<command>

## Quickstart
<minimal example>
<expected output>

## Documentation
- Tutorial: docs/tutorials/getting-started.md
- How-to guides: docs/how-to/
- Reference: docs/reference/

## Contributing / Security / License
```

Application or service: add Requirements, Run locally, Configuration (env vars table with names, purpose, default, required), Deploy link.

## Related files

CONTRIBUTING.md (setup, tests, PR process), CODE_OF_CONDUCT.md, SECURITY.md, CHANGELOG.md (Keep a Changelog), LICENSE, issue and PR templates.

## Common failures

- Install steps assume tools the reader lacks.
- Screenshots of outdated UI.
- A feature list instead of a use case.
- Marketing adjectives with no demonstration.
- Docs link to pages that do not exist yet.
