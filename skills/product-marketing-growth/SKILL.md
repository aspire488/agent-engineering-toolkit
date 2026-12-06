---
name: product-marketing-growth
description: Plan and produce honest marketing and growth work for software, developer tools, SaaS and open source: positioning, audience and competitor research, messaging, landing page and CRO copy, SEO, content, devrel, launches (Product Hunt, Show HN, GitHub), social posts, email, activation and retention, analytics and A/B tests, launch reports. Use when the user wants to find, explain, launch or grow a product. Do NOT use for building the page UI (frontend-engineering), writing API docs (technical-documentation), or for posting, emailing or spending ad money without explicit approval.
license: MIT
metadata:
  version: "1.0.0"
  domain: ship
---

# Product Marketing and Growth

Operator for software marketing. Output is drafts, plans and measurable experiments, never autonomous publishing.

## Hard rules

- No fake social proof: no invented users, stars, testimonials, logos, reviews, benchmarks or statistics. If a number is used, cite where it came from and when. Placeholders look like `[REAL NUMBER: source]`.
- Avoid unsupported claims. Every superlative ("fastest", "best", "10x") needs evidence the user can show, or is removed. Compare competitors only on verifiable facts, with the date checked.
- No hype, clickbait, astroturfing, vote or star manipulation, sockpuppets, undisclosed affiliation, or cold-spam. Disclose that you built it.
- Do not post, send, schedule, submit, buy ads, or message anyone without explicit approval of the exact text and channel. Draft only, save to files.
- Respect each community's self-promotion rules; read them first.
- Ask before spending any money.

## Workflow: Research, Position, Differentiate, Message, Assets, Distribute, Measure, Improve

1. **Research.** Read the repo, README, docs, package listing, pricing, changelog. Identify what it does, who uses it, the job-to-be-done, and the first-success path. Interview the user for facts you cannot see: audience, traction they can legitimately state, goals, constraints. Research competitors and alternatives (including "do nothing" and DIY) from public pages; record URL and date. Mine real language: issues, discussions, forum threads, reviews.
2. **Position.** Use [references/positioning.md](references/positioning.md) (load for positioning, audience, competitor and messaging work). Output: target segment, category, key alternative, unique capability, proof, one-sentence positioning.
3. **Differentiate.** State what you do better, what you do worse, and who should not use it. Honest trade-offs build trust with developers.
4. **Message.** Build the messaging architecture: core promise, 3 supporting pillars each with proof, objections and answers, audience-specific variants.
5. **Assets.** Produce only what the goal needs: landing page copy, README hero, demo script, blog post, comparison page, launch post, social posts, email sequence. Developer-audience rules in [references/developer-marketing.md](references/developer-marketing.md) (load for devrel, content, community and social). Page UI is built by frontend-engineering.
6. **Distribute.** Choose 2-3 channels where the audience already is. Launch plans in [references/launch-playbooks.md](references/launch-playbooks.md) (load for any launch). SEO in [references/seo.md](references/seo.md) (load for search, content strategy and technical SEO).
7. **Measure.** Define metrics before launching; see [references/analytics-and-experiments.md](references/analytics-and-experiments.md) (load for analytics, funnels, A/B tests, reports).
8. **Improve.** Review results, write what was learned, change one thing at a time, repeat.

For campaign planning, fill [references/templates/campaign-brief.md](references/templates/campaign-brief.md) first.

## Landing pages and CRO

- Above the fold: who it is for, what it does, why care, one primary CTA, a real demo or code sample.
- Headline states the outcome in plain language; the subhead says how. Avoid jargon the audience does not use.
- Sections in order: hero, proof (real), how it works, key capabilities as outcomes, comparison or fit, FAQ with real objections, final CTA.
- One goal per page. Reduce friction: fewer fields, visible install command, copy button.
- Developer pages: show code, terminal output, docs and GitHub links prominently; no stock photos, no vague "AI-powered" copy.
- CRO order of ops: fix clarity, then trust, then friction, then test variations. Test only with enough traffic; otherwise do qualitative review and user sessions.

## Copywriting rules

- Specific over generic; concrete nouns and verbs; one idea per sentence.
- Customer's words over internal jargon. Benefit first, feature as proof.
- Cut adjectives you cannot demonstrate. Read aloud; remove anything a skeptical engineer would roll eyes at.
- Provide 2-3 variants for headlines, label which angle each tests.
- State reading level and tone assumptions; match the channel.

## Content strategy

- Pillar topics tied to the product's job-to-be-done; each piece answers a real question with original substance (a build log, benchmark you ran with methods, tutorial, teardown, migration guide).
- Prefer a few excellent pieces and reuse (one deep post to thread, talk, newsletter, video) over volume.
- Every piece has a goal, a reader, a next step, and a way to measure it.

## Email, PLG, activation and retention

- Map the activation event (the first moment a user gets value) and shorten the path to it: quickstart, templates, sample data, in-product prompts.
- Onboarding emails: few, useful, tied to behavior; easy unsubscribe; only to people who opted in; follow applicable law (consent, unsubscribe). Never buy lists.
- Retention: find what returning users do, remind of value, ship changelog updates, collect cancellation reasons.
- PLG loops: share links, templates, integrations, public artifacts; add only if they help users, not to spam their contacts.

## Reports

After a launch or campaign, write a report: goal, what was done (with dates and links), results with real numbers and sources, what worked, what did not, learnings, next experiments. Mark unknowns. Do not round up.

## Verification

- Every claim, number and quote maps to a source the user can show; unsupported claims removed or flagged.
- No fabricated testimonials, users, stars or stats; placeholders are visibly marked.
- Channel rules checked; disclosure of affiliation present.
- Nothing was posted, sent or purchased; drafts saved for approval.
- Competitor statements dated and verifiable.
- Metrics, success thresholds and timeframe defined before launch.

## Hand-offs

- Building and styling the landing page, accessibility, performance: **frontend-engineering**.
- README, docs, tutorials that back the claims: **technical-documentation**.
- Privacy, consent and tracking-script review: **application-security**.
- Deploy previews, domains, analytics script rollout: **devops-deployment**.
- Instrumentation tests and funnel QA: **testing-qa**.
- Marketing assistants or content-generation features inside the product: **ai-llm-engineering**.
- Choosing model tiers for bulk content drafting: **model-routing-orchestration**.
