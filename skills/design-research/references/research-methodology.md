# Research methodology

## 1. Reference types

| Type | Use it for | Trust level | Watch out for |
|---|---|---|---|
| Inspiration | Mood, boldness, art direction | Low for structure | Often impractical, unfinished, desktop-only |
| Production UI | Real patterns: tables, forms, navigation, states | High | Legacy constraints, internal politics baked in |
| Component example | Micro-interaction, keyboard behaviour, a11y | Medium | Isolated from context; demo data hides edge cases |
| Marketing | Narrative, hierarchy, conversion layout | Medium | Optimised for attention, not for repeat use |
| Experiment | Motion, 3D, novel input | Low | Performance and accessibility often ignored |

Label every entry with exactly one primary type.

## 2. Query design

Do not search "best website design". Build queries from the brief:

- Domain: "<product category> dashboard", "<category> pricing page", "<category> onboarding".
- Audience: "tools for <role>", "<role> workflow software".
- Constraint: "dense data UI", "calm reading interface", "mobile-first checkout".
- Adjacent: the same job in a neighbouring industry (a legal tool can learn from a finance tool).
- Contrast: one industry with the opposite personality, to stress-test your direction.
- Craft signals: "case study", "design system" plus a product name, "changelog", "engineering blog design".

Aim for 6 to 12 queries; rotate wording; read beyond page one.

## 3. Source diversity

Mix at least four of these, and never rely on a single gallery:

- Live products in the category (the most honest source).
- Curated showcases and award sites (treat as leads, not verdicts).
- Public design-system sites of well-run products (they document intent).
- Company engineering and design blogs, case studies, conference talks.
- Open-source apps with public UI code (you can verify stack and licence).
- Component directories and registries for isolated widgets.
- Portfolios of working designers for experiments.
- The web archive, to see how a site evolved and which choices survived.

Optional connectors: if the host exposes a design-gallery connector (for example A1 Gallery), a component registry (for example 21st.dev) or Figma, use them as extra sources and record that in the log. If not, browse and screenshot. Never block on a connector.

## 4. Vetting a candidate (2 minutes)

Keep it only if most answers are yes:

- Is it live and loads without errors today?
- Does it have a clear hierarchy within 3 seconds of looking?
- Is text legible (size, contrast) and is it usable by keyboard?
- Does it survive a narrow viewport without horizontal scroll?
- Is there a deliberate, consistent system (type scale, spacing rhythm)?
- Does it teach something specific you can name?

Reject sites that are only trendy, that rely on a single effect, or that look good only in a static shot.

## 5. Verifying a tech stack

Only claim a stack you can show. Evidence, in order of strength: public repository, framework markers in page source or devtools, response headers, build-asset names, a stack-detector result. Note which one you used. If none, write "unknown".

## 6. Dating and freshness

Record the date checked. Re-check anything older than about a year before leaning on it; redesigns are common. Archive snapshots do not count as current.

## 7. Building a project board

1. Cluster by lesson ("dense tables", "calm onboarding", "confident type"), not by site.
2. Choose 4 to 8 references total; at most 2 per cluster.
3. Write each lesson as a transferable principle with a testable form ("primary action is the only filled element in view").
4. Add a contrast reference and say what it breaks.
5. List anti-patterns observed, including ones in the best sites.

## 8. Parallelising

Independent searches (one per category) can go to fast subagents; each returns log entries in the template format, and one agent merges and de-duplicates. Keep synthesis in a single pass so the board stays coherent.

## 9. Ethics and licensing

Screenshots stay internal unless the licence allows sharing. Do not reuse text, imagery, illustration, icon sets, custom fonts or code without a licence. If a pattern is distinctive enough to identify the source, change it enough that it becomes your own solution to your own problem.
