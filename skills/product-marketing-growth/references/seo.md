# SEO and technical SEO

Load for search, content strategy and site audits. Search guidelines change; check Google Search Central for current guidance rather than relying on memory.

## Principles

- Serve search intent better than existing results; original substance beats keyword stuffing.
- Build for readers; avoid scaled low-value pages and doorway pages.
- No hidden text, paid link schemes, fake reviews or manipulative tactics.
- Results take weeks to months; set expectations and measure.

## Keyword and intent research

1. Seed from the product's jobs-to-be-done, support questions, issue titles, competitor pages.
2. Use search console data, autocomplete, "people also ask", and any keyword tool the user has. State the tool; do not invent volume numbers.
3. Classify intent: informational (how to), comparison (X vs Y, alternatives), navigational (brand), transactional (pricing, install).
4. Map one primary query per page; avoid cannibalization (two pages for the same intent).
5. Prefer specific, lower-competition developer queries (error messages, integrations, migrations) where you have real expertise.

## Content types that fit dev tools

- Docs pages and quickstarts (often the best organic pages).
- Integration pages ("X with Y") with working code.
- Error-message and troubleshooting articles.
- Comparison and alternatives pages (fair, dated).
- Templates, examples and open-source tools people link to.
- Original research or benchmarks with methodology.

## On-page checklist

- One H1 with the primary topic; logical H2/H3 structure.
- Title tag unique, descriptive, concise; meta description summarizing the page honestly.
- Answer the query early; include code, tables, examples.
- Descriptive URL slugs, stable URLs, redirects when moved.
- Internal links with descriptive anchor text; link from high-traffic pages.
- Images: alt text, appropriate size, modern formats, width/height set.
- Fresh content: update dates only when content actually changes.

## Technical SEO

- **Crawl and index**: `robots.txt` not blocking needed pages; XML sitemap submitted; canonical tags on duplicates; `noindex` for thin or private pages; check index coverage in Search Console.
- **Rendering**: critical content present in HTML (SSR/SSG) for crawlers; avoid content only after client-side fetch where possible.
- **Performance**: Core Web Vitals (LCP, INP, CLS) via PageSpeed Insights/Lighthouse and field data; optimize images, fonts, JavaScript.
- **Mobile**: responsive, tap targets, no intrusive interstitials.
- **HTTPS**, consistent canonical host (www vs apex), no redirect chains, no broken links (404 audit).
- **Structured data**: JSON-LD where valid (`SoftwareApplication`, `Article`, `FAQPage` only if content truly matches). Validate with the Rich Results Test.
- **Internationalization**: `hreflang` only if you truly have localized pages.
- **Open Graph and Twitter cards** for link previews (not a ranking factor, but drives clicks).
- **Docs sites**: versioned docs canonicalize to latest; avoid duplicate versions competing.

## GitHub and registry SEO

Repo description and topics, README keywords used naturally, package registry description, homepage link, releases. These pages rank for brand and tool-name queries.

## AI search and answer engines

Write clear, well-structured, citable pages: definitions, step lists, tables, up-to-date facts, author and date. Allow reputable crawlers unless the user chooses otherwise via `robots.txt`; a plain `llms.txt` is optional and unproven, so do not promise results.

## Link building (ethical)

Useful tools and data others cite, guest posts and talks, listing in relevant directories, integration partners, answering questions with links where rules allow. No purchased links or link exchanges at scale.

## Audit workflow

1. Crawl the site (Screaming Frog, Lighthouse CI, or `curl` spot checks).
2. Check indexing, sitemap, robots, canonicals, status codes.
3. Review top pages: intent match, titles, internal links, speed.
4. Prioritize by impact and effort; produce a ranked fix list.
5. Re-measure after changes (4-8 weeks for rankings).

## Measurement

Search Console (queries, impressions, CTR, position), analytics (organic landing pages, conversions), index coverage, backlinks (a tool of choice). Report real numbers with date ranges only.
