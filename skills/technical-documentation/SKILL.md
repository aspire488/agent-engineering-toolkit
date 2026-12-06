---
name: technical-documentation
description: Write and review technical docs using the Diataxis framework: READMEs that reach first success fast, tutorials, how-to guides, API/reference pages, explanations, ADRs, Keep a Changelog files, code comments that explain why, and docs-as-code checks (Vale, markdownlint, link checking). Use when the user asks to write, restructure, audit or automate documentation for code. Do NOT use for marketing copy or launch posts (product-marketing-growth), deploy pipelines (devops-deployment), or generating docs for behavior you have not verified.
license: MIT
metadata:
  version: "1.0.0"
  domain: ship
---

# Technical Documentation

Goal: docs a reader can act on. Every page has one job, is verified against the real code, and is cheap to keep current.

## Rules

- Never document behavior you have not read in the code or run. If unsure, say so or test it.
- Every command and code sample must be runnable as written. Run it, or mark it clearly as untested.
- Do not invent version numbers, benchmarks, flags, or API fields.
- Update existing docs in place; do not create parallel files that drift.

## Workflow

1. **Identify the reader and the job.** Who (new user, integrator, contributor, operator)? What are they trying to do? One page serves one reader and one job.
2. **Inventory.** Read the README, `docs/`, CHANGELOG, CONTRIBUTING, code entry points, scripts, package manifests, and public API. List gaps, stale parts, and duplicates.
3. **Classify each need** with Diataxis (see [references/diataxis.md](references/diataxis.md); load when planning structure or when a page mixes purposes):
   - Tutorial: learning by doing, guaranteed success path.
   - How-to: solve a specific task, assumes competence.
   - Reference: accurate, complete, neutral lookup.
   - Explanation: why and how it works, context and trade-offs.
4. **Write from the reader's first success backward.** For a README, follow [references/readme-guide.md](references/readme-guide.md) (load when creating or auditing a README).
5. **Record decisions** as ADRs using [references/adr-template.md](references/adr-template.md) (load when a significant, hard-to-reverse choice is made or discovered).
6. **Verify** by executing the steps in a clean state and checking links.
7. **Automate** the checks that keep docs honest (below).

## Page-writing rules

- Lead with the outcome. Put the most common path first; edge cases later.
- One idea per paragraph; short sentences; active voice; second person for instructions.
- Numbered steps for sequences; each step one action with expected result.
- Code blocks have a language tag, are copy-pasteable, and omit shell prompts for commands users paste.
- Show expected output after commands where it helps verify success.
- Use the same term for the same thing everywhere; define terms on first use.
- Prefer a short example over a long description. Realistic values, no `foo/bar` where a real example is clearer.
- State prerequisites and supported versions up front; link instead of repeating.
- Headings are descriptive and searchable ("Configure retries", not "Advanced"). Descriptive link text, not "click here".
- Images need alt text; do not put required information only in a screenshot.
- Admonitions sparingly: warnings for data loss or security; notes for the rest.

## API reference

- Generate from source of truth when possible (OpenAPI, TypeDoc, rustdoc, pydoc/Sphinx, godoc). Hand-written reference drifts.
- For each endpoint/function: purpose in one line, parameters (name, type, required, default, constraints), returns, errors, one minimal request and response example, auth needs, rate limits, idempotency notes.
- Document error codes and what the caller should do.
- Mark deprecations with the replacement and the removal version.
- Keep reference neutral: no tutorials inside it; link out to how-tos.

## Changelogs (Keep a Changelog)

- File `CHANGELOG.md`, newest first, `## [Unreleased]` on top, then `## [x.y.z] - YYYY-MM-DD`.
- Group under Added, Changed, Deprecated, Removed, Fixed, Security.
- Write for users: what changed for them, not commit messages. Link compare URLs at the bottom.
- Follow Semantic Versioning; call out breaking changes with migration steps.
- Never fabricate entries; derive from merged PRs and diffs.

## Code comments

- Comment the why: intent, constraints, trade-offs, non-obvious invariants, links to issues or specs.
- Do not restate what the code says. If a comment explains confusing code, consider renaming or simplifying first.
- Public APIs get doc comments (purpose, params, returns, errors, example). Keep them next to the code so they change together.
- Delete stale comments; a wrong comment is worse than none.
- TODOs carry an owner or issue link.

## Docs as code

- Docs live in the repo, reviewed in PRs, built in CI.
- **markdownlint** (`markdownlint-cli2`): consistent headings, lists, fences. Commit a config; disable rules deliberately, not globally.
- **Vale**: prose style rules (terminology, passive voice, product names). Start with a small `.vale.ini` and a vocabulary file; enforce errors, treat suggestions as warnings.
- **Link checking** (`lychee` or `markdown-link-check`): run on PRs for internal links; run external checks on a schedule to avoid flaky failures; cache results.
- **Code sample tests**: run snippets or doctests in CI (`pytest --doctest-modules`, `cargo test --doc`, example scripts).
- **Spell check** (`codespell` or `cspell`) with a project dictionary.
- Generate API docs in CI and fail on broken references.
- Add "docs updated" to the PR template; require docs changes for user-facing changes.
- Choose a site generator only if needed (plain Markdown on GitHub first; then Docusaurus, MkDocs Material, Starlight, mdBook, Sphinx fitting the stack).

## Maintenance

- Date or version-stamp pages that depend on versions; remove "latest" claims.
- Add a docs owner or CODEOWNERS entry per area.
- Review docs when the code they describe changes; search for renamed flags and APIs.

## Verification

- Follow every tutorial and quickstart from a clean checkout or fresh directory; confirm stated output.
- Run link checker and markdownlint (and Vale if configured); report results.
- Confirm every referenced file, flag, env var, and endpoint exists in the code (grep).
- Each page declares its Diataxis type by content and does not mix types.
- No invented numbers, versions, or screenshots of unverified behavior.
- State what was not verified.

## Hand-offs

- README as a launch asset, positioning, and announcement copy: **product-marketing-growth**.
- Deploy runbooks, CI docs checks, publishing docs sites: **devops-deployment**.
- Security policy (`SECURITY.md`), threat-model docs: **application-security**.
- Test documentation, example test commands: **testing-qa**.
- Component docs, Storybook, design-system pages: **frontend-engineering**.
- Docs for LLM features (prompt contracts, eval reports): **ai-llm-engineering**.
- Choosing a model tier for bulk doc generation: **model-routing-orchestration**.
