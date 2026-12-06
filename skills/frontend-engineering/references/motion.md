# Motion

Motion must explain something: a state change, a spatial relationship, a cause and effect, or a moment of delight that the product earns. Otherwise skip it.

## Technology ladder (use the first that works)

1. **No animation**: static is often right.
2. **CSS transitions and keyframes**: hover, focus, open and close, small entrances. Animate `transform` and `opacity`; avoid animating layout properties (width, height, top, left).
3. **Modern CSS**: `@starting-style`, `transition-behavior: allow-discrete`, view transitions, scroll-driven animations (`animation-timeline`). Check browser support for your target and provide a graceful fallback.
4. **Web Animations API**: imperative control without a library.
5. **A motion library** (Motion for React/Vue/JS, GSAP, or the framework's built-in transitions): layout animations, shared-element transitions, gesture-driven or sequenced timelines, scroll orchestration. Add only if levels 2 to 4 cannot do it. Check licence and bundle size first.
6. **Canvas, WebGL, Lottie, video**: for genuinely visual or data-driven effects. Highest cost: load lazily, pause offscreen, provide a static fallback.

## Tokens

Define a few durations and easings, reuse them everywhere:

- Instant feedback: 80 to 120 ms
- Standard UI: 150 to 250 ms
- Larger transitions (panels, pages): 250 to 400 ms
- Ease-out for entering, ease-in for exiting, ease-in-out for moving between positions. A gentle custom curve is fine if used consistently.

Larger movement may take longer, but keep UI feedback fast; users should not wait for animation.

## Rules

- Respect `prefers-reduced-motion: reduce`: remove movement, parallax, auto-play and large transforms; keep short opacity or colour changes if useful. Implement it once at the token level (set durations to near zero) or per component.
- Never block functionality: content readable and controls usable before, during and without animation; no gated scroll or "wait for the intro".
- Never auto-play loops that cannot be paused; provide pause for anything moving longer than 5 seconds.
- No flashing more than three times per second.
- Keep motion off the main thread where possible; avoid layout thrash; use `will-change` sparingly and remove it when done.
- Stagger carefully: small offsets (20 to 60 ms), limited items, so total time stays short.
- Scroll effects: prefer reveal-once over scrubbing; do not hijack scroll; test with a trackpad, a mouse wheel and keyboard.
- Focus management matters more than animation: moving elements must not move focus unexpectedly.

## Useful patterns

- State feedback: button pressed, toggle slide, input error shake kept subtle and short.
- Enter and exit of overlays: fade plus small translate from the trigger's direction.
- Layout change: animate list reorder or expand with layout transitions so users track objects.
- Page and route transitions: cross-fade or shared-element, short, skippable.
- Skeletons and progress: communicate loading honestly; avoid fake progress.
- Data and charts: animate on first render only; keep values readable immediately.

## Performance and verification

- Test on a throttled CPU; target smooth frames and no long tasks during animation.
- Check the layers and repaint areas in devtools for any animated element that triggers layout.
- Confirm reduced motion by toggling the OS setting or emulating the media feature.
- Confirm the page works with JavaScript animation libraries failing to load.
- Measure bundle impact before adding a library; lazy-load heavy effects.

## Smells

Every element animates in; same distance and delay everywhere; infinite loops; long easing on small controls; animation that hides slow data; effects that make text hard to read; 3D or particles with no content purpose.
