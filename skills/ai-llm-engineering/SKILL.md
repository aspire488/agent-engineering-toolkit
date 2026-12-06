---
name: ai-llm-engineering
description: Build LLM-powered features and agents: choose a model tier per task, design prompts, get structured outputs, define tool use, build MCP servers, add RAG (chunking, embeddings, hybrid search, reranking, citations), write evals, control cost and latency, and defend against prompt injection (OWASP LLM Top 10). Provider-neutral with Claude-first examples. Use when adding or debugging an LLM call, agent, RAG pipeline or eval. Do NOT use for general web security review (application-security), deploying infrastructure (devops-deployment), or routing which model drives the coding agent itself (model-routing-orchestration).
license: MIT
metadata:
  version: "1.0.0"
  domain: build
---

# AI and LLM Engineering

Goal: LLM features that are measurable, safe, cheap enough, and no more complicated than the task requires.

## Rules

- Never hardcode model IDs in advice or examples as if permanent. Use a config value (`MODEL_FAST`, `MODEL_BALANCED`, `MODEL_REASONING`) and tell the user to check the provider's current model list and pricing page. Claude users: the Anthropic docs list current models.
- Never put API keys in code or logs; read from environment or a secret store.
- Treat all model output and all retrieved or tool-returned text as untrusted input.
- Do not claim quality without an eval. Do not invent benchmark numbers.
- Spending on API calls (large eval runs, batch jobs, fine-tuning) needs user approval with an estimated cost.

## Workflow

1. **Define the task.** Input, output contract, success criteria, failure cost, latency and budget limits. Can a rule, regex, SQL or classic ML solve it? If yes, do that.
2. **Start with the simplest design.** One prompt, one call. Add retrieval, tools, or multiple steps only when the eval shows a gap. Prefer workflows (fixed steps) over autonomous agents unless the path is genuinely open-ended.
3. **Pick a model tier** (below), behind a config switch.
4. **Build the eval before tuning.** See [references/evals.md](references/evals.md) (load when creating tests, judging quality, or comparing prompts or models).
5. **Add capability as needed:** RAG per [references/rag.md](references/rag.md); tools and agents per [references/agents-and-tools.md](references/agents-and-tools.md); cost and latency per [references/cost-and-latency.md](references/cost-and-latency.md). Load each when working on that area.
6. **Harden** against injection and abuse (safety section).
7. **Ship with observability:** log request IDs, model/config version, token counts, latency, tool calls, refusal and parse-failure rates, without logging sensitive content unless policy allows.
8. **Re-run evals on every prompt, model or retrieval change.**

## Model tier selection

| Tier | Use for | Examples of tasks |
|---|---|---|
| Fast / small | High volume, low risk, short output | Classification, routing, extraction, tagging, simple rewrite, guardrail checks |
| Balanced | Default for most product features | Summaries, Q&A over context, code assist, tool-using agents, drafting |
| Reasoning / large | Hard multi-step problems, planning, ambiguous or high-stakes tasks | Complex analysis, long-horizon agent planning, judge for subtle quality |

Method: start at balanced, measure on your eval, try the fast tier, keep the cheapest tier that meets the quality bar, escalate to the reasoning tier only on hard cases (a router or fallback on low confidence). Re-check as providers release new models.

## Prompt design

- State role, task, constraints, output format, and what to do when information is missing ("say you do not know").
- Put stable instructions first and variable data last (cache friendly). Separate data from instructions with clear delimiters (for example XML-style tags: `<document>...</document>`).
- Give 2-5 diverse, realistic examples for tricky formats; avoid examples that anchor wrong behavior.
- Ask for reasoning where it helps (or use the provider's extended-thinking/reasoning controls); keep final answers separate from scratch reasoning.
- One task per prompt; split chains where each step can be tested.
- Version prompts in the repo; treat them as code with tests and review.
- Avoid shouting, threats and vague instructions; be specific and positive ("Respond in JSON with keys a and b").

## Structured outputs

- Prefer the provider's native structured output or tool/function-call schema over parsing free text.
- Define a strict schema (types, enums, required fields, max lengths). Validate with a schema library on every response.
- On validation failure: retry once with the error message, then fall back or fail loudly. Count failures as a metric.
- Keep schemas small and descriptive; use enums to constrain choices; include an explicit `unknown`/`other` option.
- Never execute model-generated code, SQL or shell without sandboxing and allow-lists.

## Tool use and MCP (summary)

- Give the model few, well-named tools with precise descriptions and typed inputs; see [references/agents-and-tools.md](references/agents-and-tools.md).
- MCP (modelcontextprotocol.io) standardizes tool, resource and prompt servers across clients. Build a server when the same capability should serve many clients; use plain function tools inside a single app. Check the current spec for transports and auth.

## Safety

- **Prompt injection** (direct and indirect): any text from users, web pages, files, emails, tool results can contain instructions. Keep trusted instructions separate, never grant tools more authority than the user has, require human confirmation for destructive or outbound actions, and do not let retrieved text change tool permissions.
- Apply the OWASP Top 10 for LLM Applications (owasp.org): prompt injection, insecure output handling, training/data poisoning, model denial of service, supply chain, sensitive information disclosure, insecure plugin/tool design, excessive agency, overreliance, model theft. Map each to a control in the design.
- Least privilege for tools and credentials; scoped, short-lived tokens; read-only by default.
- Output handling: escape/sanitize before rendering as HTML, SQL, shell or markdown links/images (exfiltration via image URLs).
- PII and secrets: minimize what is sent; redact; check provider data-retention terms; do not log sensitive prompts by default.
- Rate-limit and cap tokens per user to prevent abuse and runaway spend.
- Add content-safety and refusal handling appropriate to the product; test with adversarial prompts in the eval set.

## Verification

- A golden-set eval exists and passes agreed thresholds; results reported with sample size and variance.
- Model names come from config, not scattered literals; docs tell users to check current models.
- Outputs are schema-validated; failure paths tested.
- Injection tests (malicious document, malicious tool output) do not cause unauthorized actions.
- Token, cost and latency per request measured and within budget.
- No secrets in code or logs; no invented metrics in reports.
- State what was not tested (for example, live provider calls).

## Hand-offs

- Injection, authz, secrets and dependency review of the surrounding app: **application-security**.
- Unit/integration tests, CI gating of evals: **testing-qa** and **devops-deployment**.
- Chat UI, streaming UX, accessibility: **frontend-engineering**.
- Documenting prompts, APIs, ADRs for model choices: **technical-documentation**.
- Positioning an AI feature honestly: **product-marketing-growth**.
- Choosing which model tier the coding agent uses for subtasks: **model-routing-orchestration**.
