# Launch playbooks

Load for any launch. Launches amplify a ready product; they do not fix a confusing quickstart. All posting is done by the user after approving final text.

## Readiness checklist (gate)

- Quickstart works on a clean machine (tested, per technical-documentation).
- README hero, demo and install clear; license present; SECURITY.md and CONTRIBUTING.md exist.
- Issue templates, labels, a way to contact maintainers.
- Landing page or repo loads fast; analytics or UTM links in place (privacy-respecting).
- Release tagged, changelog written, package published.
- Maintainer available for 48 hours after launch to answer.
- Claims verified; no placeholder numbers left in assets.

## Timeline

- T-14 to T-7: positioning, assets, demo, beta users for real feedback and (with consent) quotes.
- T-7 to T-1: draft all posts; check community rules; schedule your own availability; prepare FAQ and objection answers; tag release.
- T-0: publish in priority order; monitor and reply.
- T+1 to T+7: respond, fix top issues fast, ship a patch release, write what you learned, thank contributors.
- T+30: report and decide next experiments.

## GitHub release

- Tag semver, release notes in Keep a Changelog style: highlights first, breaking changes with migration steps, upgrade command, links to docs.
- Attach checksums and provenance if you ship binaries.
- Pin a discussion for feedback; use topics and social preview image.

## Show HN

- Title: "Show HN: Name - what it does, plainly". No superlatives, no emojis, no marketing words.
- Link to something people can try without signup if possible (repo or demo).
- First comment by the author: why you built it, how it works, limitations, what feedback you want.
- Do not ask friends to upvote; do not post from multiple accounts; reply politely and technically.
- Read the current Show HN guidelines before posting.

## Reddit

- Pick subreddits by fit; read sidebar rules and self-promo policy; check if a weekly self-promo thread exists.
- Write a different post per community, focusing on what that community cares about.
- Disclose you are the author; offer value (the lesson, the code), not just a link.
- Do not cross-post identical text within minutes; space posts over days.
- Accept removal gracefully; never evade moderation.

## Product Hunt (optional)

- Fits products with a visual, consumer or prosumer angle; often a weaker fit for a pure CLI or library. Decide with the user whether it serves the goal.
- Prepare: tagline, description, gallery, first comment, maker availability. Follow current Product Hunt rules about vote solicitation.
- Do not run vote-trading or sockpuppet schemes.

## X, LinkedIn, Dev.to

- X thread: hook (the problem), demo clip, 3-5 concrete points, link, honest limit.
- LinkedIn: personal story, what you built and learned, one link.
- Dev.to or blog: tutorial or build log with runnable code; canonical URL if cross-posted.

## Email and newsletters

Announce to opted-in subscribers only. Pitch newsletter editors individually and relevantly; no mass cold blasts.

## Outreach (podcasts, newsletters, influencers)

Short, personalized, specific reason it fits their audience, link, no pressure. Drafts only; user sends.

## Launch report template

```
Goal and success metrics (set before launch)
What shipped, where, when (links)
Traffic and conversion by source (real numbers, tool, date range)
Installs/stars/signups and activation rate
Qualitative feedback themes (quotes with permission)
Issues found and fixed
What worked / what did not
Next three experiments
```

Report only measured numbers; label any estimate as such.
