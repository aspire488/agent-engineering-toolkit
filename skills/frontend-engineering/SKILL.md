---
name: frontend-engineering
description: Builds or reshapes web UI (pages, components, dashboards, landing pages, app screens) with deliberate art direction, compact design tokens, real implementation, and visual verification in a running browser across breakpoints. Adapts to React/Next, Vue/Nuxt, Svelte/SvelteKit, Angular, Astro, Solid and plain HTML, preserves a strong existing design system, and avoids generic AI-looking output. Use when the user asks to build, style, redesign or polish a frontend. Do not use for pure backend, API, data or infrastructure work, for research-only inspiration gathering (design-research), or for defining a full design system and UX flows (ui-ux-design-systems).
license: MIT
metadata:
  version: "1.0.0"
  domain: design
---

# Frontend Engineering

Build UI that looks designed, works for real users, and has been seen running. The loop: purpose, users, art direction, tokens, composition, implement, run and screenshot, critique, refine, verify responsive.

## Principles

- Output must come from a decision, not a default. If you cannot say why a font, colour or layout was chosen for this product, choose again.
- Existing strong design system wins. Extend it; do not restyle around it.
- Smallest tech that does the job: semantic HTML, then CSS, then framework primitives, then libraries.
- Never claim a UI is done without running it and looking at screenshots.
- Accessibility and responsiveness are part of "works", not polish.

## Workflow

### 0. Detect the project
Run `node scripts/detect-stack.mjs` (prints JSON of languages, frameworks and styling) and read the result. If the script is unavailable, inspect `package.json`, lockfiles, config files (`vite`, `next`, `nuxt`, `svelte`, `astro`, `angular.json`, `tailwind`, `postcss`) and the folder layout. Then find existing design assets: tokens, theme file, global CSS, component folder, Storybook, brand guide. Decide: **greenfield**, **extend**, or **redesign**. Follow the matching framework section in [framework notes](references/framework-notes.md).

### 1. Purpose and users
Write three lines: what the product does, who uses this screen and in what situation, and the single action or understanding the screen must produce. List constraints: brand, content, performance budget, browser support, accessibility target. If critical facts are missing, ask one short batch of questions; otherwise state your assumptions and proceed.

### 2. Art direction
Choose a direction before writing code. Name it in one sentence with three qualities (for example "quiet, precise, instrument-like"). Decide: type pairing and scale, colour logic (neutral temperature plus one or two accents with roles), density, shape language (radius and borders vs shadows), imagery or illustration approach, and motion stance. If research exists from design-research, use its brief; if the product is design-sensitive and no references exist, run that skill first or inspect two or three real comparable products. Read the [anti-generic checklist](references/anti-generic-checklist.md) now.

### 3. Compact tokens
Define the minimum token set first (colour roles, type scale, spacing unit, radius, elevation, motion durations) as CSS variables or the framework's theme mechanism. Keep it to what the screen needs: usually under 40 tokens. Reuse existing tokens if present. For a full system, hand off to ui-ux-design-systems.

### 4. Composition
Sketch the structure in words before markup: sections, reading order, focal point per view, grid, rhythm of density and whitespace, where asymmetry is deliberate. Read [layout and composition](references/layout-and-composition.md). Map the mobile layout now, not later: see [responsive](references/responsive.md).

### 5. Choose components and motion
Prefer native elements and what the project already has. Before adding any library, follow [component selection](references/component-selection.md); copy a single source component only if licence, accessibility, dependencies and bundle cost check out. For animation follow [motion](references/motion.md): CSS first, motion library second, canvas or WebGL last; honour `prefers-reduced-motion`; never block functionality on an animation.

### 6. Implement
- Semantic structure first (landmarks, headings in order, buttons are buttons, links are links, labels on inputs).
- Styles via tokens, no stray magic numbers.
- Real content or realistic placeholders; never lorem ipsum in a visual review.
- Cover states: hover, focus-visible, active, disabled, loading, empty, error.
- Images sized and lazy-loaded below the fold; fonts limited and preloaded when critical; avoid layout shift.
- Match the repo's conventions (file layout, naming, styling method, lint rules).

### 7. Run and look (mandatory)
Start the dev server using the project's own command. Open the page in your browser or screenshot tool. Capture at least 1440, 1024, 768 and 390 pixels wide, plus one dense or long-content state. Check the console for errors. Do not judge from code alone. If you truly cannot run a browser, say so explicitly and list what remains unverified.

### 8. Critique
Look at each screenshot and answer: What is the focal point? Does hierarchy survive a squint? Is spacing rhythmic or random? Does anything look like a template default (run the anti-generic checklist)? Is text legible and contrast adequate? Does motion explain or just decorate? Write 3 to 7 concrete defects with locations.

### 9. Refine
Fix defects in order of impact: hierarchy, spacing, type, colour, details, motion. Re-run, re-screenshot, repeat until a pass finds no high-impact issues. Cap at 3 refine passes unless the user asks for more; report what remains.

### 10. Verify responsive and a11y
Resize continuously between 320 and 1920, not only at breakpoints. Check keyboard-only use, visible focus, zoom to 200 percent, reduced motion, and text contrast. Check [responsive](references/responsive.md) for the list.

## Choosing scope by request

- Single component: steps 0, 3 (reuse), 6, 7, 10; skip art direction unless the style is undefined.
- New page in an existing app: follow the app's system; spend effort on composition and states.
- Landing or marketing page: full loop; copy and hierarchy matter as much as visuals.
- Redesign: screenshot "before" first; keep behaviour and routes unchanged unless asked.

## Reporting

End with: direction in one sentence, files changed, what you ran, screenshots viewed (viewports), defects found and fixed, known gaps. Do not claim checks you did not perform.

## References (load on demand)

- [Anti-generic checklist](references/anti-generic-checklist.md): load at step 2 and step 8.
- [Layout and composition](references/layout-and-composition.md): load at step 4.
- [Responsive](references/responsive.md): load at steps 4 and 10.
- [Component selection](references/component-selection.md): load before installing or copying any UI library or snippet.
- [Motion](references/motion.md): load before adding animation.
- [Framework notes](references/framework-notes.md): load after step 0 for the detected framework only.
- See references/resources.md for the curated, link-checked catalogue of component libraries, tools and documentation.

## Verification

- [ ] Purpose, users and a named art direction exist before code.
- [ ] Existing design system and conventions were detected and respected.
- [ ] Tokens defined or reused; no scattered magic values.
- [ ] Page was actually run; screenshots at four widths were inspected; console clean.
- [ ] Anti-generic checklist passed; defects listed and fixed.
- [ ] Keyboard, focus, contrast, reduced motion and 200 percent zoom checked.
- [ ] Any new dependency justified (licence, a11y, deps, bundle).
- [ ] Report states what was and was not verified.

## Hand-offs

- Need references or competitor patterns first: **design-research**.
- Need a full token system, component governance, UX flows or consistency audit: **ui-ux-design-systems**.
- Need automated, regression or cross-browser test suites: **testing-qa**.
- Slow pages, large bundles, heavy animation, Core Web Vitals: **performance-engineering**.
- Splitting large UI work across several agents or choosing cheaper models for parts: **model-routing-orchestration**.
