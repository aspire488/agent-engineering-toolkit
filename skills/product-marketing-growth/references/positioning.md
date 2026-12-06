# Positioning, audience, competitors, messaging

Load for positioning, audience research, competitor analysis, value props and messaging architecture.

## Audience research

Sources (public and the user's own): GitHub issues and discussions, Stack Overflow, Reddit/HN threads, Discord/Slack communities the user is in, support emails, user interviews, search suggestions, competitor reviews (G2, Reddit), job posts of target buyers.

Capture, with source links:
- Who: role, team size, stack, seniority, buyer vs user vs champion.
- Situation and trigger: what makes them look for a solution now.
- Job to be done: the progress they want.
- Current alternatives and what they dislike.
- Words they use (copy these verbatim into messaging, keep source).
- Objections and anxieties: cost, switching, security, lock-in, maintenance.

If you have no real data, say so and propose interviews (5-8 users) instead of inventing personas. Personas are hypotheses until validated.

## Competitor analysis

Frame competitors as everything a user might do instead: direct tools, adjacent tools, built-in features of their platform, scripts, spreadsheets, doing nothing.

Table per competitor (public facts only, with URL and date):
| Field | Notes |
|---|---|
| Who it is for | |
| Core promise (their words) | |
| Pricing shape | |
| Strengths | |
| Weaknesses (verified) | |
| Where we win / lose | |
| Source and date | |

Do not assert a competitor's weakness without evidence. Prefer "X does A; we do B" over disparagement. Re-check before publishing; products change.

## Positioning canvas

Answer in this order (April Dunford style, own wording):
1. Competitive alternatives: what would customers do if we did not exist?
2. Unique attributes: what do we have that alternatives lack?
3. Value: what does that enable for the customer?
4. Best-fit customers: who cares most about that value?
5. Market category: the frame of reference that makes our value obvious.

One-sentence format: "For [segment] who [situation/need], [product] is a [category] that [key benefit]. Unlike [alternative], it [differentiator]."

Test: show it to 3 people in the segment; can they restate it? Does it survive "so what?"

## Differentiation and honest trade-offs

- List 3 things you do better with proof (demo, benchmark with method, architecture fact).
- List 2-3 things you do worse or do not do. Publish a "when not to use" section: it earns credibility with developers.
- If the only difference is "cheaper" or "AI", dig deeper or be open that it is early.

## Value propositions

Structure: outcome (what changes for the user), mechanism (how), proof (evidence). Example shape: "Cut X from A to B by doing C" only with real, shown evidence.

Feature to benefit ladder: feature, what it does, why it matters, outcome the user cares about.

## Messaging architecture

```
Core promise (1 sentence)
  Pillar 1: claim -> proof -> example
  Pillar 2: claim -> proof -> example
  Pillar 3: claim -> proof -> example
Audience variants: engineer / lead / buyer (different proof and objections)
Objection handling: objection -> honest answer -> link to evidence
Tone: plain, specific, technical where the reader is technical
Words to use / avoid
```

Write messaging as a table the whole team and agent can reuse across README, site, posts and emails so claims stay consistent.

## Proof inventory

Collect only real proof: public repo activity (link, date), documented benchmarks with method and hardware, case studies with permission, testimonials with name and consent, integrations list, security audits, uptime page. Anything missing is a gap to fill, not to fake.

## Pricing and packaging notes

Only advise with user-provided data. Common developer-tool patterns: free/OSS core with paid hosting, team features, support or compliance. Say what is free forever; do not hide limits. Check competitor pricing pages on the date used.
