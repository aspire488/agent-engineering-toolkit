# UX patterns

Short, practical rules. Adapt to the product's users and the existing system.

## Onboarding

- Goal: first success quickly. Identify the one action that proves value and shorten the path to it.
- Ask only what you need now; defer profile completion. Allow skipping non-essential steps.
- Prefer progressive, in-context guidance over a long upfront tour. If a tour exists, keep it skippable and re-openable.
- Show progress for multi-step setup; save state so users can return.
- Provide sample data or templates to avoid blank starts.
- Measure completion and drop-off per step if analytics exist; do not invent numbers.

## Forms

- One column, labels above or clearly associated with inputs; placeholders are not labels.
- Mark optional fields rather than asterisking everything; remove unnecessary fields.
- Correct input types, `autocomplete`, `inputmode`; allow paste; do not block password managers.
- Validate on blur or submit (not on every keystroke); show errors next to the field in plain language that says how to fix it; summarise at top for long forms and move focus to the first error.
- Keep user input after errors. Disable submit only if you explain why; prefer enabled button plus clear errors.
- Show loading state on submit; prevent double submit; confirm success visibly.
- Group related fields; use sensible defaults; support keyboard flow and Enter to submit.

## Empty states

Explain what belongs here, why it is empty, and give one primary action. Differentiate first-use empty, no-results and cleared states. Use illustration sparingly; clarity beats decoration.

## Loading states

- Under about a second: no spinner needed, or a subtle indicator. Longer: skeletons that match the final layout, or progress when known.
- Keep layout stable; avoid spinner-only full pages; show partial content early.
- Long operations: say what is happening, allow cancel or background, notify on completion.
- Never fake progress.

## Error states

- Say what happened, why if known, and what to do next. Avoid blame and codes alone (offer a reference code for support).
- Preserve user work; offer retry; degrade gracefully (show cached data with a notice).
- Distinguish field, page, network, permission and not-found errors; each has its own recovery.
- Announce errors to assistive technology (`role="alert"` or live regions) without stealing focus unnecessarily.

## Navigation

- Match structure to the model: few top-level destinations (top bar, tabs or bottom bar), deep trees (sidebar with groups), content sites (header plus footer).
- Always show current location (active state, breadcrumbs for depth) and a way back.
- Keep names consistent with user vocabulary; limit top-level items; avoid mystery icons without labels.
- Search is a navigation tool: expose it prominently when content is large; add a command palette for power users when many actions exist.
- Keyboard-reachable; skip link; logical focus order; menus follow standard patterns.

## Tables and lists

- Choose table for comparison across attributes; list or cards for browsing single items.
- Align text left, numbers right; consistent units; sticky header for long tables; row height by density.
- Sorting and filtering with visible state; pagination or virtualisation for large sets; keep selection and scroll position on refresh.
- Row actions discoverable (visible or on focus, not hover-only); bulk actions appear when rows are selected.
- Narrow screens: priority columns, horizontal scroll with sticky identifier, or card transformation.
- Empty and loading states inside the table frame.

## Search and filters

- Search box visible, with clear affordance and recent or suggested queries when helpful. Tolerate typos; show result counts and what was searched.
- Filters: show active filters as removable chips, provide "clear all", keep results updating predictably (instant or with an Apply button, consistently).
- No results: suggest relaxing filters or alternate queries.
- Preserve query in the URL for sharing and back button.

## Settings

- Group by user concept, not by implementation; searchable if large.
- Apply immediately with feedback for toggles, or use explicit Save for related groups; be consistent and visible about which.
- Explain consequences near the control; safe defaults; allow reset.
- Separate account, preferences, notifications, security, danger zone.
- Reflect saved state after reload.

## Confirmation and destructive actions

Prefer undo over confirm for reversible actions. For irreversible ones, name the object and the consequence in the dialog, make the destructive button label specific ("Delete project"), require typing the name only for severe cases, and place the safe option as default focus.

## Feedback and notifications

Use inline messages for field and section context, toasts for transient confirmation (auto-dismiss with enough time, pausable, never the only place for critical info), banners for persistent system status. Keep notification volume low and user-controllable.

## Permissions and auth

Explain why access is requested at the moment of need. Make sign-in, recovery and session expiry paths clear; return users to where they were.

## Content and microcopy

Use specific verbs, consistent terms, sentence case, plain language, and the same wording across flows. Write errors and empty states as part of the design, not afterwards.

## Review checklist per flow

Entry, steps, success, empty, loading, error, offline or slow, permission denied, long content, mobile, keyboard-only, screen reader, undo or recovery.
