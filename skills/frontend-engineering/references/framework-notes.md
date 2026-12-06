# Framework notes

Detect first (`node scripts/detect-stack.mjs`, or read manifests). Follow the project's conventions over anything here. Check the framework's current docs for version-specific APIs.

## Universal

- Components own structure and behaviour; tokens own look. Keep styling method consistent with the repo (utility classes, CSS modules, scoped styles, CSS-in-JS, plain CSS).
- Put tokens in CSS custom properties so they work across frameworks and in dark mode.
- Keep interactive JavaScript minimal; render content and layout without it where possible.
- Name components by role, not appearance. Co-locate styles and tests per project habit.
- Run the project's lint, type-check and build after changes.

## React / Next.js

- Function components and hooks; follow the repo's state and data conventions.
- In Next, mind server vs client component boundaries: mark `"use client"` only where state, effects or browser APIs are needed; keep animation libraries and heavy widgets in client leaves.
- Use the framework's image and font helpers if the project uses them; set sizes to avoid layout shift.
- Avoid hydration mismatches (dates, random ids, `window` access, theme flash); set theme before paint.
- Styling often via Tailwind, CSS modules or CSS-in-JS; match what exists.

## Vue / Nuxt

- Single-file components; `<script setup>` if the repo uses it; scoped styles or utility classes per repo.
- Use `<Transition>` and `<TransitionGroup>` for enter and leave before adding a library.
- In Nuxt, respect auto-imports and layout conventions; guard client-only code; handle SSR for theme and media queries.

## Svelte / SvelteKit

- Scoped component CSS by default; use CSS variables for tokens.
- Built-in `transition:`, `animate:` and `in:`/`out:` cover most motion.
- Respect SSR: avoid direct `window` access outside `onMount`; follow the repo's Svelte version conventions (stores vs runes).

## Angular

- Components with templates and styles; follow the repo's module or standalone style and its change-detection approach.
- Angular animations and CDK (overlay, a11y, drag) cover many needs; check before adding libraries.
- Use view encapsulation deliberately; keep tokens global.
- Forms via the repo's chosen forms API; wire validation messages to inputs accessibly.

## Astro

- Ship zero JavaScript by default; hydrate islands only where needed (`client:*` directives chosen by need: visible, idle, load).
- Content-heavy pages suit Astro; write interactive widgets in the framework the repo already integrates.
- Scoped styles per component; global tokens in a base stylesheet.

## Solid

- Fine-grained reactivity: do not destructure props or signals in ways that lose reactivity.
- Use the repo's styling approach; CSS transitions and the Transition Group helper if present.
- Check SSR setup (SolidStart) for client-only code.

## Plain HTML / CSS / vanilla JS

- Semantic HTML first; progressive enhancement; small modules.
- Use native `<dialog>`, `<details>`, `popover`, form validation, CSS nesting and `@layer` where supported by the target browsers.
- Organise CSS with layers (reset, tokens, base, components, utilities) and keep one source of truth for tokens.
- Use web components only if the repo already does or reuse across frameworks is required.

## Styling methods

| Method | Tip |
|---|---|
| Tailwind | Map tokens into the theme config or CSS variables; extract repeated class groups into components, not `@apply` sprawl. |
| CSS modules / scoped | Share tokens via global variables; avoid duplicate values. |
| CSS-in-JS | Mind runtime cost and SSR; read tokens from a theme object that mirrors CSS variables. |
| Plain CSS | Use custom properties, layers and logical properties (`margin-inline`). |

## Tooling checks

- Dev server running and reachable; console free of errors and hydration warnings.
- Type-check, lint, unit tests and production build pass.
- Bundle size diff reviewed if dependencies changed.
- Dark mode and theme switch have no flash on load.

## Unknown or mixed stacks

If detection is inconclusive or several frameworks coexist (monorepo), ask which app the change targets and read that package's manifest. Do not introduce a new framework.
