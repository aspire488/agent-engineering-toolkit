# Evals

Each skill has `evals/<skill>.json`. They define what should and should not activate the skill and what a good response contains. `npm run validate` checks structure and minimum counts. It does not run a model.

## Format

```json
{
  "skill": "testing-qa",
  "should_trigger": ["Write Playwright tests for the signup flow.", "..."],
  "should_not_trigger": ["Why does this function throw a null pointer exception?", "..."],
  "tasks": [
    { "prompt": "Verify the new pricing page UI before release.", "checks": ["Runs or emulates screenshots at 375, 768 and 1440 px and views them", "..."] }
  ]
}
```

- `skill` must equal the skill name.
- `should_trigger`: at least 3 prompts that should load the skill.
- `should_not_trigger`: at least 2 prompts that belong to a neighbouring skill or to none. Make them near misses, not obvious irrelevants.
- `tasks`: at least 2 realistic prompts, each with `checks`, observable statements a reviewer can mark pass/fail.

## Running them

Activation testing is manual. There is no automated harness in this repo, and results vary by agent, model and version.

1. Install the skill into a scratch project (`aet install <skill> --dry-run`, then for real).
2. For each `should_trigger` and `should_not_trigger` prompt, start a fresh session and note whether the agent loaded the skill. Record agent and model.
3. For each `tasks` prompt, run it and mark each check pass or fail from the transcript and output.
4. If activation is wrong, edit the skill `description` (WHAT, WHEN, when not) first; descriptions drive triggering.

The `skill-creator` skill (from Anthropic's skills collection, if you have it) can help run trigger and quality evaluations against a skill. It is not a dependency of this repo.

## Honest limits

Passing `npm run validate` means the eval files are well formed, not that the skills trigger correctly. No pass rates are published here. If you run evals, include agent, model and date when sharing results.
