---
name: ui-ux-design-systems
description: Designs UX flows and design systems: onboarding, forms, empty/error/loading states, navigation, tables, search, settings, plus colour, type, spacing, radius, elevation and motion tokens, semantic colours, light/dark themes, focus and accessibility states, component variants, governance and consistency audits. Adopts and extends an existing system rather than replacing it. Use when defining or auditing tokens, components, flows or UX patterns. Do not use for pure backend work, for one-off page styling (frontend-engineering), or for gathering visual inspiration (design-research).
license: MIT
metadata:
  version: "1.0.0"
  domain: design
---

# UI/UX and Design Systems

Make the product consistent, learnable and accessible by defining decisions once (tokens, components, patterns) and enforcing them. Start from what exists.

## Principles

- Single source of truth: one token file, one component per job, documented patterns. Everything else derives.
- Adopt before replace: inventory the existing system, fix gaps, migrate incrementally.
- Semantic over literal: components consume roles (`text-muted`, `surface-raised`), never raw values.
- States are part of design: hover, focus-visible, active, disabled, loading, empty, error, success.
- Flows before screens: a screen is right only if the task is completable.
- Accessibility is a token and component property, not a final pass.

## Mode selection

1. **Audit** an existing UI or system: use steps A1 to A4.
2. **Extend** an existing system for new needs: A1, then D, then component work.
3. **Create** a new system (greenfield): D then C.
4. **Design a flow or pattern**: use section F, then check against the system.

## A. Inventory and audit

- A1. Find the sources: token files, theme config, global CSS, Tailwind config, component folder, Storybook, design-tool library. Run `node scripts/detect-stack.mjs` if it exists to learn the stack.
- A2. Extract actual usage: unique colours, font sizes, spacings, radii, shadows and durations used in code; count duplicates and near-duplicates.
- A3. List components and their variants; find duplicates doing the same job.
- A4. Report drift and propose a migration path. Method and scoring in [governance and audit](references/governance-and-audit.md).

## D. Tokens

Build in layers: primitive (raw values), semantic (roles), component (optional overrides). Keep the first release small.

- Colour: neutral ramp, one or two brand ramps, status colours (success, warning, danger, info), then semantic roles for surface, text, border, accent, focus. Define light and dark by remapping semantic roles to primitives, not by inverting.
- Type: families, scale, weights, line heights, measure. See [typography](references/typography.md).
- Space: one base unit and a short scale.
- Radius, border width, elevation (few levels), z-index layers, opacity.
- Motion: durations, easings, reduced-motion behaviour.
- Breakpoints and container widths.

Details, naming, format and a worked example in [design tokens](references/design-tokens.md) and [tokens.example.json](assets/tokens.example.json). Output in the format the project uses (CSS variables, theme file, JSON); avoid creating a second source of truth.

## C. Components

- Define each component by purpose, anatomy, variants (few), sizes, states and content rules. Cap variants: if two variants differ only by colour, use a token not a variant.
- Keyboard and screen-reader behaviour specified up front (role, label, focus order, key handling).
- Compose small primitives into larger patterns; do not fork a component to change one property.
- Document with real examples including edge content (long text, zero items, error).
- Governance: owner, status (experimental, stable, deprecated), versioning, contribution rules. See [governance and audit](references/governance-and-audit.md).

## F. UX flows and patterns

For each flow write: user goal, entry points, steps, decision points, failure paths, success state, and what the system remembers. Then apply the matching pattern from [UX patterns](references/ux-patterns.md): onboarding, forms and validation, empty, error and loading states, navigation, tables and lists, search and filters, settings, confirmation and destructive actions, notifications.

Rules of thumb:

- Reduce steps and decisions; ask only for what you need now.
- Show system status; always give a next step on empty and error states.
- Validate inline, explain in plain words, keep the user's input.
- Make destructive actions reversible, or confirm with specifics.
- Keep navigation predictable; users should always know where they are and how to get back.

## Accessibility baseline (applies to every token and component)

- Text contrast: at least 4.5:1 for body text and 3:1 for large text and UI boundaries; verify in both themes.
- Visible focus indicator on every interactive element, not removed, at least 3:1 against adjacent colours.
- Target size and spacing suitable for touch; not colour alone to convey state.
- Support `prefers-reduced-motion`, `prefers-color-scheme`, forced colours, 200 percent zoom.
- Form fields have labels, errors are linked and announced.

## Working with the build

Tokens and component specs are only useful if built. After defining or changing them, hand the screens to frontend-engineering or implement in the repo, then render a kitchen-sink or sample page and inspect it in both themes and at narrow widths. A design system you have not seen rendered is unverified.

## Output

For audits: findings ranked by impact, evidence (counts, file paths), recommended token or component, migration steps. For creation: token file, component spec list, pattern notes, and a rollout order. Keep prose short; prefer tables and the actual files.

## References (load on demand)

- [Design tokens](references/design-tokens.md): layers, naming, semantic colour, themes, formats. Load for D.
- [Typography](references/typography.md): scale, pairing, measure, loading. Load when choosing or auditing type.
- [UX patterns](references/ux-patterns.md): load for F.
- [Governance and audit](references/governance-and-audit.md): load for A and C governance.
- [Example token file](assets/tokens.example.json): small, copyable starting shape; replace values with project decisions.
- See references/resources.md for the curated, link-checked catalogue of design-system documentation and tools.

## Verification

- [ ] Existing system was inventoried and reused where sound.
- [ ] One source of truth for tokens; no duplicated values introduced.
- [ ] Semantic roles exist for light and dark; contrast checked in both.
- [ ] Every component lists states, keyboard behaviour and edge content.
- [ ] Flows include failure, empty and loading paths.
- [ ] Audit findings cite evidence and a migration path.
- [ ] Output was rendered or built and viewed, or the gap is stated.

## Hand-offs

- Build or restyle screens with these decisions: **frontend-engineering**.
- Find real references before defining direction: **design-research**.
- Automated accessibility, visual regression and component tests: **testing-qa**.
- Token or CSS bloat, font loading, render cost: **performance-engineering**.
- Parallelising audits across many files or apps: **model-routing-orchestration**.
