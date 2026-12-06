# Governance and audit

## Principles

One source of truth, one owner per component, changes reviewed, deprecation not deletion, measured adoption. Adopt and improve the existing system; replace only when it cannot meet requirements and a migration is funded.

## Consistency audit

### 1. Collect evidence
Search code, not screenshots first:

- Colours: unique hex, rgb and hsl values; count usage; find ones not in tokens.
- Type: font families, sizes, weights, line heights in use.
- Spacing: margins, paddings, gaps; off-scale values.
- Radius, shadow, border, z-index, durations and easings.
- Components: list buttons, inputs, modals, cards, tables, tabs; group duplicates and near-duplicates.
- Patterns: how each flow handles empty, loading, error.

A short script or the project's own search tools is enough; record counts, not impressions.

### 2. Inspect rendered UI
Screenshot key screens in light and dark, at desktop and mobile. Note visual drift (two blues, three button heights), inconsistent states, broken focus, contrast failures.

### 3. Score
Rate each area 0 (chaotic), 1 (partial), 2 (consistent):

| Area | Evidence | Score |
|---|---|---|
| Colour tokens in use |  |  |
| Type scale in use |  |  |
| Spacing scale |  |  |
| Shape and elevation |  |  |
| Component reuse |  |  |
| State coverage |  |  |
| Accessibility basics |  |  |
| Themes |  |  |
| Documentation |  |  |
| Naming and structure |  |  |

### 4. Prioritise
Rank by user impact and effort: accessibility failures, visible inconsistency on high-traffic screens, duplicated components, token gaps, documentation. Group into small, mergeable steps.

### 5. Report
Findings with evidence (counts, file paths, screenshots), recommended token or component, migration step, risk. Distinguish facts from judgement.

## Migration approach

1. Add semantic tokens as aliases of current values (no visual change).
2. Replace raw values with tokens file by file; start with shared components.
3. Merge duplicate components behind one API; keep old one as deprecated wrapper.
4. Add lint rules or review checks to stop regressions.
5. Remove deprecated code after a stated period.
6. Re-audit and compare counts.

## Component lifecycle

| Status | Meaning | Rules |
|---|---|---|
| Experimental | Being tried | May change; not for critical flows |
| Stable | Supported | Semantic versioning or documented change policy |
| Deprecated | Replace soon | Document replacement and removal date |
| Removed | Gone | Changelog entry |

## Component spec template

Purpose; when to use and not use; anatomy; variants (justified); sizes; states; content rules; accessibility (role, keyboard, labels, focus); responsive behaviour; tokens used; examples including edge content; owner; status; changelog.

## Contribution process

1. Propose with a use case and screens that need it; check existing components first.
2. Design the minimal API; review with design and engineering.
3. Implement with tests (unit, accessibility, visual regression where available) and docs.
4. Release with changelog; announce; track adoption.

Define who decides: a small named group or role, with a clear response time. Keep the bar proportional to team size.

## Versioning and change control

Tokens and components follow a stated versioning policy; breaking changes need a migration note. Visual changes to tokens get before and after screenshots. Keep a changelog.

## Documentation

Keep docs next to code or generated from it, with live examples. Include principles, token tables, component pages, pattern guidance, accessibility notes, and a "how to contribute" page. Out-of-date docs are worse than none: date pages and assign owners.

## Testing the system

- Accessibility checks (automated plus manual keyboard and screen reader on key components).
- Visual regression for components in both themes.
- Contrast checks for every token pair.
- Build a sample page that uses every component; review after every change.

## Metrics (only if you can measure them)

Share of styles using tokens, number of unique colours and font sizes, number of duplicate components, adoption per app, open accessibility issues. Report real counts; do not estimate.

## Anti-patterns

A parallel "new" system beside the old; tokens without enforcement; components with many boolean props; one-off overrides in product code; design and code libraries drifting apart; governance heavier than the team can run.
