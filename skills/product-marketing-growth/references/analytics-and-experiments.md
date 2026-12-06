# Analytics and experiments

Load for metrics, funnels, instrumentation, A/B tests and reporting.

## Measurement plan

1. Goal (one sentence) and the decision the data will inform.
2. North-star or primary metric plus 2-3 guardrail metrics (for example, error rate or unsubscribe rate must not rise).
3. Funnel stages with a defined event for each.
4. Where the data comes from, who owns it, how often reviewed.

## Dev-tool funnel (example, adapt)

Awareness (visits, impressions) -> Interest (docs/readme views, demo plays) -> Trial (install, signup, first command) -> Activation (first real success event) -> Retention (return use week 1/4) -> Referral/expansion (stars, shares, team invites, upgrades).

Define the **activation event** explicitly, for example "ran first successful build" or "first API call returning 200". Track time-to-activation.

## Instrumentation

- Name events with a consistent verb_noun scheme; version your tracking plan in the repo.
- Properties: source, plan, version, platform. Never send secrets, code, or personal data without consent.
- UTM parameters on every campaign link (`utm_source`, `utm_medium`, `utm_campaign`); keep naming lowercase and consistent.
- Prefer privacy-respecting analytics; honor Do Not Track/consent where required; document telemetry for CLIs and make it opt-in or clearly disclosed.
- QA events in a staging environment before relying on them.

## Metrics worth watching

- Acquisition by channel (sessions, installs, stars as a weak signal only).
- Conversion rate per funnel step; time-to-first-success.
- Activation rate; D7/D30 retention or weekly active use.
- Docs: search queries with no results, top exit pages, quickstart completion.
- Support: repeated questions (doc gaps), issue response time.
- Vanity metrics (stars, followers) are context, not outcomes.

## Experiment design

1. Hypothesis: "Because [observation], changing [X] to [Y] will increase [metric] for [segment]."
2. Single primary metric, guardrails, segment, duration.
3. Estimate sample size needed using a calculator and your baseline rate. If traffic is too low to detect a plausible effect in reasonable time, do not run a statistical test: use qualitative methods (5-user sessions, session recordings, surveys, before/after with caveats).
4. Randomize at the user level; run full weekly cycles; do not stop on the first significant peek.
5. Change one thing per test.
6. Pre-register the decision rule: ship, iterate, or drop.
7. Record the result either way in an experiment log (hypothesis, dates, variants, numbers, decision, learning).

What to test first: headline and value proposition, primary CTA, quickstart placement, install snippet, pricing page clarity, onboarding step count. Small copy tweaks rarely matter at low traffic; prioritize big clarity changes.

## Interpreting results

- Report effect size and uncertainty (confidence/credible interval), not just "significant".
- Beware multiple comparisons, novelty effects, seasonality, bots, and sample ratio mismatch.
- Segment cautiously; post-hoc slices are hypotheses.
- Correlation is not causation; note confounders.

## Reporting template

```
Period and scope
Headline result (one sentence)
Metric table: metric, baseline, current, change, source, date range
Funnel chart or table
What we did (links)
What worked / what did not
Data quality caveats
Decisions and next experiments (owner, date)
```

Never smooth over gaps; mark "not measured". Do not include numbers without a source and date range.

## Tools (user's choice; check current options)

Analytics: Plausible, PostHog, Umami, GA4, Amplitude. Search: Search Console. Experiments: PostHog, GrowthBook, Statsig, or manual with feature flags. Surveys and sessions: Hotjar-style or user calls. Do not install trackers or create accounts without approval.
