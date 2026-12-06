# Component selection

Default: do not install a UI library. Use native elements, the project's existing components, and a few well-written local components. Add outside code only when it removes real work or risk (accessibility-heavy widgets such as comboboxes, dialogs, date pickers, menus).

## When NOT to install a library

- The project already has a component set or design system (extend it).
- You need one or two components (copy or write them).
- The need is visual flair only (a CSS effect usually does it).
- The library forces a styling system, framework or runtime the project does not use.
- Its bundle cost is large relative to the page, or it pulls many transitive dependencies.
- You cannot confirm the licence.

## Decision order

1. Native HTML (`<dialog>`, `<details>`, `popover`, `<input type=date>`, `<select>`) if sufficient and styleable.
2. Existing project component.
3. Headless primitive for hard accessibility behaviour (focus management, keyboard, ARIA).
4. Copy a single component's source (copy-in model) and adapt it.
5. Install a full library as last resort.

## Criteria checklist (record answers when adopting)

| Criterion | Question |
|---|---|
| Licence | Permissive (MIT, Apache-2.0)? Is copying source allowed, with attribution kept? Any paid or "pro" parts, or terms on a registry? |
| Accessibility | Keyboard support, focus management, roles and labels, reduced motion, contrast? Test it yourself; claims are not proof. |
| Dependencies | Count and weight of runtime deps; peer dependency conflicts; maintained? |
| Bundle | Tree-shakeable? Per-component size? Run the project's bundle analyser before and after. |
| Framework fit | Supports this project's framework version and styling method? |
| Styling control | Can you restyle fully to the art direction, or are you fighting defaults? |
| Maintenance | Recent releases, open issues, responsiveness, bus factor. |
| Visual identity | Will it make the product look like every other site using it? |
| Removability | Can you replace it later without a rewrite? |

## Copying a single component

- Confirm the licence permits copying; keep the licence header or attribution as required.
- Read the code; remove unused variants, animations and dependencies.
- Replace hard-coded colours, radii and fonts with project tokens.
- Re-test accessibility and reduced motion after edits.
- Note the origin in a short comment or a `THIRD_PARTY` note.

## Comparison (what each is, per its own description)

Framework statements below come from general knowledge of these projects and were not re-verified during authoring. Treat every "Frameworks" cell as a lead: open the project's site, confirm current support for your framework and version, and record the date. See references/resources.md for the curated, link-checked catalogue.

| Name | Model | Frameworks (confirm on site) | Styling | Good for | Cautions |
|---|---|---|---|---|---|
| shadcn/ui | Copy-in components via CLI/registry, built on headless primitives | React-based; community ports exist for other frameworks | Tailwind | Owning source, tuning to your system | Needs Tailwind; looks alike if left default; you maintain the code |
| Radix (Primitives) | Unstyled accessible primitives, installed | React | None (bring your own) | Hard a11y behaviour with full style control | React only; assemble yourself |
| Ark UI | Headless component library | Multiple frameworks (check list) | None | Same primitives across frameworks | Verify per-component parity |
| Park UI | Styled components on top of Ark UI | Follows Ark's supported frameworks | Check site | Styled starting point across frameworks | Verify current styling method |
| daisyUI | Tailwind plugin with semantic class names | Any framework that uses Tailwind and HTML | Tailwind plugin, themes | Fast themed UI with little JS | Class-based, limited behaviour; theme look is recognisable |
| Preline | Tailwind-based components with an optional JS layer | Framework-agnostic HTML | Tailwind | Admin-style UI, quick prototypes | JS plugin footprint; check licence of any premium parts |
| HyperUI | Free Tailwind HTML snippets | Any (plain HTML) | Tailwind | Copying layout starting points | Not a system; a11y and consistency are on you |
| Aceternity UI | Copy-in animated showcase components | React/Next with Tailwind and a motion library | Tailwind | Visual effects for marketing | Easy to overuse; heavy motion; check a11y and perf |
| Magic UI | Copy-in animated components | React with Tailwind and a motion library | Tailwind | Marketing effects | Same cautions as above |
| React Bits | Animated and interactive React components | React | Varies by variant | Specific creative effects | Review each effect for perf and reduced motion |
| Origin UI | Copy-in component collection on shadcn-style primitives | React with Tailwind | Tailwind | Extra variants beyond default set | Confirm project status and licence at adoption time |
| Cult UI | Copy-in React components, shadcn-style registry | React with Tailwind | Tailwind | Extra patterns and blocks | Check maintenance and licence |
| 21st.dev | Community registry of copy-in components | React-focused | Tailwind | Discovering components quickly | Quality varies per author; licence per component |
| Bits UI | Headless components | Svelte | None | Accessible primitives in Svelte | Svelte-only |
| shadcn-vue | Copy-in components, shadcn-style | Vue (Nuxt supported per its docs; confirm) | Tailwind | Vue equivalent of copy-in approach | Community port; check parity and version |

## Matching to framework

- React/Next: Radix or Ark primitives, shadcn/ui, or the project's own set.
- Vue/Nuxt: shadcn-vue, Ark UI, or Reka-style headless equivalents (confirm names on their sites).
- Svelte/SvelteKit: Bits UI or Ark UI.
- Angular: check Angular-native options (CDK primitives) before React-origin libraries.
- Astro, plain HTML: Tailwind snippet sets, daisyUI, or web components; hydrate only what needs it.
- Solid: Ark UI or Solid-native headless libraries; verify.

## Avoiding the "everyone's site" look

Libraries ship default radius, shadows and gradients. If you adopt one, replace tokens first (type, colour, radius, spacing) before building pages, and remove demo-grade effects you did not choose.

## Record the decision

Write 3 lines in the PR or notes: what was adopted, why alternatives lost, licence and size impact.
