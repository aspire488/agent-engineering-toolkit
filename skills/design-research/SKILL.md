---
name: design-research
description: Finds and analyses exceptional real websites and product UIs to extract transferable design principles (type, colour, hierarchy, layout, motion, responsive behaviour), keeps a research log, and builds project-specific reference boards. Use when starting a new UI, redesigning, choosing an art direction, or when the user asks for inspiration, references, competitor or "best in class" examples. Do not use for implementing the UI (use frontend-engineering), defining tokens (ui-ux-design-systems), or pure backend, data or infrastructure work.
license: MIT
metadata:
  version: "1.0.0"
  domain: design
---

# Design Research

Goal: replace "make it look good" with evidence. Find real, current, well-made interfaces that fit THIS product, extract principles from them, and hand a short brief to the build step. Principles transfer; layouts and assets do not.

## Hard rules

- Extract principles, never copy layouts, copy, illustrations, icons, fonts you lack a licence for, or code. Reference boards are for thinking, not for tracing.
- Do not default to the same handful of galleries. Search by the product's domain, audience and constraints (see methodology).
- Only record what you actually observed. Mark anything inferred as "inferred". Never invent tech stacks, metrics or awards; a stack is "verifiable" only if you saw it in source, headers, devtools or a detector result.
- Record the date checked. Sites change; a reference older than ~12 months needs re-checking before you rely on it.
- Respect the sites you visit: light, polite browsing; no scraping at volume, no bypassing logins or paywalls.

## Workflow

1. **Frame the brief (5 minutes).** Write: product purpose, primary users, their context (device, mood, expertise), the one feeling the UI must create, hard constraints (brand, stack, accessibility, performance), and what "better than generic" means here. If the project already has a design system, note it: research then informs extensions, not replacement.
2. **Pick categories to search.** Separate the five reference types (do not mix them in one board):
   - *Inspiration*: beautiful or bold work; may be impractical.
   - *Production UI*: real shipped products people use daily; the most trustworthy for patterns.
   - *Component examples*: isolated widgets (tables, command menus, pickers) for interaction detail.
   - *Marketing*: landing pages and storytelling; weigh conversion over craft.
   - *Experiments*: portfolios, WebGL, creative code; mine for ideas, rarely for structure.
3. **Search dynamically.** Build 6 to 12 queries from the domain (e.g. "<domain> dashboard", "<audience> onboarding", adjacent industries, one unrelated industry for contrast). Use your web search tool, curated galleries as one source among many, product changelogs, award shortlists, and real products in the category. If the host provides optional gallery or component-library connectors (for example A1 Gallery, 21st.dev) or a Figma connection, use them; otherwise browse and screenshot directly. See [methodology](references/research-methodology.md).
4. **Capture.** Open each candidate in your browser tool at desktop and mobile widths; take screenshots of first view, a mid-page section, a dense state, and a hover/focus state if cheap. Note fonts, colours and motion from devtools or computed styles when you can.
5. **Analyse.** For each site apply the screenshot checklist in [screenshot-analysis](references/screenshot-analysis.md): hierarchy, type, colour, layout grid, density, motion, interaction, responsive behaviour, and what it does badly.
6. **Log.** Add one entry per site using [research-log-template](references/research-log-template.md). Include "why useful" and "what NOT to copy"; an entry without those is incomplete.
7. **Synthesise a board.** Pick 4 to 8 references, grouped by what each teaches (not by site). For each group write 1 to 3 principles phrased so they could apply to a different layout. Add a "contrast" reference that deliberately breaks your direction, to test it.
8. **Hand off a brief.** Output: direction in 3 sentences, type and colour direction (descriptive, e.g. "warm neutral, one saturated accent", not final tokens), layout and density principles, motion stance, interaction patterns to adopt, anti-patterns to avoid, and the log. Then pass to frontend-engineering (build) or ui-ux-design-systems (tokens).

## Output format (keep it short)

```
Direction: <3 sentences>
Board:
  - <group name>: <site(s)> -> <principle>
Adopt: <patterns>   Avoid: <patterns>
Open questions: <what needs a real user or brand decision>
Log: <path or inline table>
```

Store the log in the project (for example `docs/design-research.md`) if the user wants it persisted; otherwise return inline.

## When to stop

Stop searching when new references repeat existing principles. Eight strong, well-analysed references beat thirty bookmarks. If you cannot reach a site, say so and move on; do not describe it from memory.

## References (load on demand)

- [Research methodology](references/research-methodology.md): query design, source diversity, vetting, reference types, optional connectors. Load at step 3.
- [Screenshot analysis](references/screenshot-analysis.md): what to look at and how to measure. Load at step 5.
- [Research log template](references/research-log-template.md): entry format and board template. Load at step 6.
- See references/resources.md for the curated, link-checked catalogue of galleries, inspiration and component sources.

## Verification

- [ ] Brief written (purpose, users, feeling, constraints) before searching.
- [ ] References span at least three of the five types and at least one unexpected industry.
- [ ] Every log entry has url, date checked, why useful, and what NOT to copy.
- [ ] Stack claims are marked verified or inferred.
- [ ] Board states principles, not layouts to reproduce; no assets copied.
- [ ] Brief handed off in the output format above.

## Hand-offs

- Build the interface: **frontend-engineering**.
- Turn the direction into tokens, components and UX flows: **ui-ux-design-systems**.
- Verify the built result in browsers and across devices: **testing-qa**.
- Measure load and runtime cost of motion-heavy references before adopting them: **performance-engineering**.
- Splitting research across parallel fast subagents: **model-routing-orchestration**.
