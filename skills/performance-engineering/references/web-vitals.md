# Web performance and Core Web Vitals

Load for any front-end performance task. Verify current thresholds and metric definitions on web.dev before quoting them in a report, since Google revises them.

## The three Core Web Vitals

Assessed at the 75th percentile of real page loads, separately for mobile and desktop.

| Metric | Measures | "Good" threshold |
|--------|----------|------------------|
| LCP, Largest Contentful Paint | When the largest visible content element renders | 2.5 s or less |
| INP, Interaction to Next Paint | Latency of interactions across the visit (replaced FID) | 200 ms or less |
| CLS, Cumulative Layout Shift | Unexpected layout movement | 0.1 or less |

Other useful metrics: TTFB (server and network start), FCP, TBT (lab proxy for responsiveness; INP needs real interaction), Speed Index, total transfer size, request count, long tasks.

## Field vs lab

- **Field (truth):** Chrome UX Report (PageSpeed Insights shows it), Search Console CWV report, and your own RUM using the `web-vitals` library sending to analytics. Needs real traffic and takes weeks to move.
- **Lab (diagnosis):** Lighthouse, DevTools Performance panel, WebPageTest. Reproducible but synthetic; cannot capture all user behaviour. Do not assert field improvements from lab runs alone; say "lab LCP improved from A to B (median of N runs)".

## Measuring procedure

1. Test the production build, served as in production (compression, CDN, caching). Incognito or a clean profile, extensions off.
2. Fix the conditions: Lighthouse mobile preset (simulated 4x CPU slowdown, throttled network) or WebPageTest with a named device, connection, and location. Run at least 5 times and report median and range; discard none silently.
3. Save the JSON report or trace: `npx lighthouse <url> --output=json --output-path=./lh-before.json` (check `--help` for current flags; add `--preset=desktop` for desktop).
4. Read the diagnostics: the LCP element and its phases (TTFB, resource load delay, load time, render delay), the long-task list, layout-shift culprits, and third-party cost.
5. Change one thing, re-run, compare.

## LCP

Phases to attribute time to: server response, resource discovery delay, resource download, render delay.
- Slow server or no CDN: cache HTML at the edge, optimise backend, avoid redirect chains, enable compression, use HTTP/2 or 3.
- Late discovery: the LCP image or font hidden behind JS or CSS `background-image`; make it a real `<img>` in the initial HTML, add `fetchpriority="high"`, and preload when needed. Never lazy-load the LCP image.
- Heavy resources: right-size and compress images (AVIF/WebP), responsive `srcset`/`sizes`, serve from a CDN.
- Render-blocking CSS and JS: inline critical CSS, defer or async scripts, remove unused CSS, split bundles.
- Client-rendered pages that fetch data before painting: server-side render or stream HTML; prefetch data.

## INP

Interaction latency = input delay + processing + presentation delay.
- Break up long tasks (over 50 ms): yield to the main thread (`scheduler.yield()` where available, `setTimeout` fallback), chunk work, move computation to Web Workers.
- Reduce JS shipped and executed on load; defer non-critical third-party scripts; lazy-load below-the-fold components.
- Avoid expensive synchronous handlers and forced layout; debounce input handlers; keep DOM size modest; virtualise long lists.
- Framework work: avoid cascading re-renders, memoise after profiling, use transitions or deferred values for non-urgent updates.
- Provide immediate visual feedback, then do the heavy work.
- Measure real interactions in DevTools (Performance panel, "Interactions" track) and with RUM attribution.

## CLS

- Reserve space: set `width`/`height` or `aspect-ratio` on images, videos, iframes, and embeds; reserve slots for ads, banners, and late content.
- Fonts: preload critical fonts, `font-display: swap` or `optional`, and use `size-adjust` and metric overrides on fallbacks to limit reflow.
- Do not inject content above existing content after load; animate with `transform`, not layout properties.
- Check shifts after interactions and during infinite scroll as well as at load.

## Bundles and JavaScript

- Analyse: `source-map-explorer`, `webpack-bundle-analyzer`, `rollup-plugin-visualizer`, Next.js and Vite analyzers; also DevTools Coverage for unused code.
- Reduce: remove unused dependencies, replace heavy libraries with lighter or native APIs, import by path or named exports that tree-shake, dynamic `import()` for routes and rarely used features, avoid shipping server-only code, target modern browsers to drop unnecessary transpilation, avoid duplicate package versions.
- Set a size budget in CI (for example `size-limit` or bundler warnings) and fail on regressions.

## Images and media

- Format and size by display size and density; compress with a build step or an image CDN; strip metadata.
- `loading="lazy"` and `decoding="async"` for below-the-fold images; explicit dimensions; `<picture>` for art direction.
- Video: avoid autoplay of large files, use poster images, appropriate codecs and streaming; prefer `preload="metadata"`.
- Icons: SVG sprites or inline SVG, not large icon fonts.

## Fonts

Self-host and subset WOFF2; limit families and weights; preload only fonts needed for LCP text; use `font-display`; consider system font stacks for body text.

## Caching and delivery

- Static assets with content hashes and `Cache-Control: public, max-age=31536000, immutable`; HTML short-lived or revalidated; ETags where useful.
- CDN with compression (Brotli); `preconnect` for critical third-party origins; remove unused third-party tags; load analytics and chat late.
- Service workers: only with a clear strategy and update path; test stale-cache behaviour.
- Back/forward cache eligibility: avoid `unload` handlers and `Cache-Control: no-store` where unnecessary.

## Rendering cost

- Profile with DevTools Performance (CPU throttling 4x or 6x to approximate mid-range phones). Look for long tasks, layout and style recalculation spikes, paint cost, and scripting time.
- Avoid layout thrash (interleaved reads and writes of layout properties), huge DOM trees, expensive selectors, large box-shadow/filter use on many elements; use `content-visibility: auto` for long off-screen sections; use `will-change` sparingly.
- Hydration cost: reduce the amount of JS hydrated (islands, partial hydration, server components) and defer non-critical hydration.

## Budgets and regression control

- Lighthouse CI with assertions on LCP, TBT, CLS, total byte weight, and script size; run on PRs against a preview build.
- Performance budget file or `size-limit` thresholds; alert on RUM p75 regressions after deploys.
- Record each budget with its rationale and the measurement conditions.

## Reporting template

```
Page/journey, device/network profile, build/commit
Tool + version, runs (N), median [min-max] before -> after for LCP, INP/TBT, CLS, transfer size
What changed (one line each) and the measured effect of each
Field data status: available / not available / unchanged yet
Caveats: lab-only, variance, not-tested devices
```
