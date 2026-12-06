<p align="center">
  <img src=".github/assets/banner.svg" alt="agent-engineering-toolkit: 16 portable skills, 12 model-tiered agents, 6 hosts" width="100%">
</p>

<h3 align="center">Engineering judgement for AI coding agents, in a form you can carry between them.</h3>

<p align="center">
  An open, modular, cross-platform toolkit that makes AI coding agents better at<br>
  <b>researching, designing, building, debugging, testing, securing, deploying, documenting and marketing</b> software.
</p>

<p align="center">
  <a href="https://github.com/aspire488/agent-engineering-toolkit/actions/workflows/validate.yml"><img alt="Validate" src="https://github.com/aspire488/agent-engineering-toolkit/actions/workflows/validate.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-0f1115?labelColor=0f1115&color=f2b33d"></a>
  <a href="https://agentskills.io/specification"><img alt="Agent Skills spec" src="https://img.shields.io/badge/format-Agent%20Skills-0f1115?labelColor=0f1115&color=7fb7a4"></a>
  <img alt="Zero dependencies" src="https://img.shields.io/badge/installer-zero%20deps-0f1115?labelColor=0f1115&color=e8e4da">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#model-routing">Model routing</a> ·
  <a href="#starter-templates">Templates</a> ·
  <a href="docs/installation.md">Docs</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

---

## Why this exists

Coding agents are fast. Left alone, they also produce the same purple-gradient landing page, skip ownership checks in CRUD endpoints, call compilation "verified", and run the most expensive model to rename a variable.

This toolkit packages the missing judgement as **skills**: short, focused instruction packages your agent loads only when a task needs them. Pair them with **agents** that run on the cheapest model tier able to do the job. Everything is plain Markdown in the open [Agent Skills](https://agentskills.io/specification) format, so the same files work in **Claude Code** (first-class), **OpenAI Codex**, **Gemini CLI**, **OpenCode** and **GitHub Copilot**.

It is not magic, and it does not turn a model into a senior engineer. It gives the model a better checklist, better defaults, and the habit of checking its own work.

## Quick start

```bash
# See what's available
npx github:aspire488/agent-engineering-toolkit list

# Install one skill into the current project for Claude Code
npx github:aspire488/agent-engineering-toolkit install frontend-engineering --agent claude

# Install everything, for every supported host, after a dry run
npx github:aspire488/agent-engineering-toolkit install --all --agent all --dry-run
npx github:aspire488/agent-engineering-toolkit install --all --agent all
```

Restart your agent session, then just ask: *"build me a small expense tracker"*, *"why is this test flaky?"*, *"review this PR for security issues"*. The right skill activates from its description.

<details>
<summary><b>Claude Code plugin</b></summary>

```text
/plugin marketplace add aspire488/agent-engineering-toolkit
/plugin install agent-engineering-toolkit@agent-engineering-toolkit
```
</details>

<details>
<summary><b>Manual install (any host)</b></summary>

Copy `skills/<name>/` into your host's skills folder (for example `.claude/skills/`, `.agents/skills/` or `.github/skills/`). Each skill folder is self-contained. See [docs/platforms.md](docs/platforms.md) for every path.
</details>

## What's inside

### 16 skills in five groups

| | Skill | Use it for |
|---|---|---|
| **Design** | [`design-research`](skills/design-research/SKILL.md) | Finding exceptional real sites and product UIs, extracting patterns, not copying them |
| | [`frontend-engineering`](skills/frontend-engineering/SKILL.md) | Building distinctive, responsive UI in your existing stack, verified from real screenshots |
| | [`ui-ux-design-systems`](skills/ui-ux-design-systems/SKILL.md) | UX flows, states, tokens, themes and design-system governance |
| **Build** | [`backend-api-engineering`](skills/backend-api-engineering/SKILL.md) | API design, validation at trust boundaries, auth enforcement, any server stack |
| | [`database-engineering`](skills/database-engineering/SKILL.md) | Schemas, indexes, migrations, row-level security, choosing a database |
| | [`fullstack-app-development`](skills/fullstack-app-development/SKILL.md) | Small real apps without overengineering: architecture matrix, ownership, deploy |
| | [`starter-projects`](skills/starter-projects/SKILL.md) | Clean runnable starters fast: recipes for 20 project types |
| | [`ai-llm-engineering`](skills/ai-llm-engineering/SKILL.md) | LLM features, RAG, tool use, MCP, evals, cost and safety |
| **Quality** | [`debugging-root-cause`](skills/debugging-root-cause/SKILL.md) | Reproduce, bisect, fix the cause once, add the regression test |
| | [`testing-qa`](skills/testing-qa/SKILL.md) | Test strategy, browser and visual QA, accessibility evidence |
| | [`application-security`](skills/application-security/SKILL.md) | OWASP-based review, secrets, supply chain, LLM app risks |
| | [`performance-engineering`](skills/performance-engineering/SKILL.md) | Measure-first: Core Web Vitals, profiling, load tests |
| **Ship** | [`devops-deployment`](skills/devops-deployment/SKILL.md) | CI/CD, containers, deploy targets, secrets, rollbacks |
| | [`technical-documentation`](skills/technical-documentation/SKILL.md) | Diátaxis docs, READMEs that reach first success, ADRs |
| | [`product-marketing-growth`](skills/product-marketing-growth/SKILL.md) | Positioning, launches, SEO and developer marketing with no fake claims |
| **Orchestrate** | [`model-routing-orchestration`](skills/model-routing-orchestration/SKILL.md) | Cheapest capable model, delegation rules, context hygiene |

Each skill is a `SKILL.md` under 120 lines plus `references/` that load only when needed, a generated `resources.md` of link-checked sources, and scripts where a deterministic check beats a model.

### 12 agents on three model tiers

| Tier | Claude model | Agents |
|---|---|---|
| **fast** | Haiku | `repo-scout`, `researcher`, `docs-writer` |
| **balanced** | Sonnet | `frontend-engineer`, `backend-engineer`, `fullstack-engineer`, `test-engineer`, `visual-qa`, `devops-engineer`, `security-reviewer`, `debugger` |
| **reasoning** | Opus | `architecture-reviewer`: escalation only, with evidence |

Every agent also sets a **reasoning effort** (low / medium / high) and the narrowest tool set its job needs. Read-only reviewers cannot edit files.

### Runnable starter templates

See [Starter templates](#starter-templates) below.

### Research you can reuse

[`docs/resource-directory.md`](docs/resource-directory.md) catalogues 230+ design galleries, component libraries, framework docs, security standards, testing tools, deploy targets and MCP integrations. Each entry was fetched and labelled *Verified*, *Partially verified* or *Unavailable*, with access and licence noted only where the source states them.

## How it works

```mermaid
flowchart LR
  subgraph core["Canonical core (one source of truth)"]
    S["skills/*/SKILL.md<br/>Agent Skills spec"]
    A["agents/*.md<br/>profile + effort + tools"]
    SH["shared/scripts<br/>detect-stack.mjs"]
  end
  CLI{{"aet installer<br/>zero dependencies"}}
  core --> CLI
  CLI --> C["Claude Code<br/>.claude/skills · .claude/agents"]
  CLI --> X["Codex<br/>.agents/skills · .codex/agents/*.toml"]
  CLI --> G["Gemini CLI<br/>.gemini/agents"]
  CLI --> O["OpenCode<br/>.opencode/agents"]
  CLI --> P["Copilot<br/>.github/agents/*.agent.md"]
  S -. "at runtime" .-> D["detect-stack →<br/>React · Vue · Svelte · Next · Django<br/>FastAPI · Go · Rust · Spring · Laravel · .NET …"]
```

1. **Canonical core.** Skills are written once, host-neutral. Agents carry a provider-neutral `profile` alongside Claude-native fields, so the repo is also a valid Claude Code plugin as-is.
2. **Platform adapters.** `aet` converts each agent to the host's native format (Markdown, TOML, `.agent.md`) using only fields confirmed in official docs, and installs skills where each host reads them. If a host already reads another host's folder, `aet` writes the skill once instead of twice.
3. **Stack detection.** Skills detect the project's actual stack and adapt to it. They never impose one boilerplate.

### Platform support

| | Skills | Subagents | Model per agent | Effort per agent | MCP | Hooks |
|---|---|---|---|---|---|---|
| **Claude Code** | native | native | native | native | native | native |
| **OpenAI Codex** | native | adapter | manual map | native | native | unverified |
| **Gemini CLI** | native | adapter | manual map | — | native | native |
| **OpenCode** | native | adapter | manual map | — | native | unverified |
| **GitHub Copilot** | native | adapter | manual map | — | native | native |
| **Cursor** | unverified | unverified | unverified | unverified | unverified | unverified |

*native* = built into the host. *adapter* = `aet` converts the canonical format. *manual map* = you name your models in `aet.models.json`. *unverified* = the official docs could not be confirmed on 2026-12-06, so `aet` refuses to guess. Every fact is sourced in [`data/platforms/platforms-research.md`](data/platforms/platforms-research.md). Run `aet platforms` for the live matrix.

## Model routing

The cheapest way to use an expensive model is to not use it for things a cheap one does well.

| Work | Profile | Effort |
|---|---|---|
| Inventory a repo, classify references, summarise logs | fast | low |
| Validate links, frontmatter, JSON | **a script**, not a model | — |
| Build pages, APIs, tests; debug ordinary failures | balanced | medium |
| Security review | balanced | high |
| Architecture trade-offs, cross-system bugs after two failed attempts | reasoning | high |

Claude's mapping ships by default. For other hosts, map the profiles to models your account can actually use:

```json
// aet.models.json
{ "codex": { "fast": "<small model>", "balanced": "<default model>", "reasoning": "<largest model>" } }
```

The toolkit never hardcodes a model ID it could not verify, and never reports token savings it did not measure. Read [`docs/model-routing.md`](docs/model-routing.md) for more.

## Starter templates

Small, runnable and tested. No dead buttons, and no mock backends presented as real.

| Template | Stack | Verified here |
|---|---|---|
| [`static-website`](templates/static-website) | HTML · CSS · zero deps | `npm test` |
| [`portfolio`](templates/portfolio) | HTML · CSS · JS, data-driven | `npm test` |
| [`landing-page`](templates/landing-page) | HTML · CSS · JS | `npm test` |
| [`crud-app`](templates/crud-app) | Node · `node:sqlite` · zero deps | `npm test` |
| [`auth-starter`](templates/auth-starter) | Node · scrypt · sessions · CSRF | `npm test`, incl. cross-user access tests |
| [`dashboard`](templates/dashboard) | Node · SQLite · SVG charts | `npm test` vs independent computation |
| [`supabase-starter`](templates/supabase-starter) | Vite · TS · Supabase · RLS | build + unit tests; RLS not run against a live DB |
| [`convex-starter`](templates/convex-starter) | Vite · React · Convex | build + `convex-test`; needs an auth provider |

```bash
cp -r templates/crud-app my-app && cd my-app && npm test && npm start
```

## CLI reference

```text
aet list [--json]                         List skills and agents
aet platforms                             Platform capability matrix
aet install <skill...> | --all            Install skills (+ the agents that use them)
aet update                                Re-install everything recorded in the manifest
aet uninstall <skill...> | --all          Remove what aet installed
aet doctor                                Check installs, drift, duplicates, host CLIs

--agent claude|codex|gemini|opencode|copilot|all    --scope project|user
--dry-run   --force --yes   --no-agents   --models <file>   --dir <path>
```

`aet` records what it writes in `.aet/manifest.json`. It never overwrites files it did not create, or files you edited, unless you pass `--force` and confirm. Pin a release with `npx github:aspire488/agent-engineering-toolkit#v1.0.0 …`.

## Optional integrations

The skills work without any MCP server. If your host already has one connected, the skills use it: A1 Gallery and 21st.dev for design references, Playwright MCP for browser checks, and Context7 for library docs. Free, paid-gated and unverified integrations are listed separately in [`docs/integrations.md`](docs/integrations.md). Nothing here signs up, pays or posts on your behalf.

## Repository map

```text
skills/          16 canonical skills (SKILL.md + references/ + scripts/)
agents/          12 agent definitions (profile, model, effort, tools)
bin/ lib/        aet installer and platform adapters (zero dependencies)
shared/scripts/  scripts copied into skills by `npm run sync`
data/            research data: resources, integrations, platform facts
docs/            guides, resource directory (generated), launch drafts
templates/       8 runnable starter projects
evals/           activation and task checks per skill
scripts/         validate, secret scan, link check, generators
```

## Quality bar

```bash
npm test            # installer, adapters, detect-stack, secret scanner
npm run validate    # skill spec, agents, evals, links inside skills, plugin metadata, drift
npm run secrets     # deterministic secret scan
npm run links       # external link check (scheduled weekly in CI)
```

CI runs validation, tests, the secret scan and every template's tests on each push. [`evals/`](evals) holds should-trigger, should-not-trigger and task checks for every skill. Activation testing in a live agent is still manual (see [`docs/evals.md`](docs/evals.md)).

## Roadmap

- [ ] Verified Cursor adapter, once its official docs are reachable again
- [ ] Automated activation evals against live hosts
- [ ] Python (FastAPI) and Go starter templates
- [ ] Per-skill install via the Vercel `skills` CLI, verified end to end
- [ ] More resource verification for sites that block automated fetches

Ideas and requests are welcome in [issues](https://github.com/aspire488/agent-engineering-toolkit/issues).

## Contributing

Contributions are welcome: new skills, sharper references, platform adapters, templates and research entries. Start with [CONTRIBUTING.md](CONTRIBUTING.md), which covers the skill spec rules, the PR checklist and how the generated files work. Please read the [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 aspire488 and contributors.

Third-party sites and libraries listed in the resource directory belong to their owners. This project links to them and does not redistribute them.
