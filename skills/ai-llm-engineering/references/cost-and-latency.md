# Cost and latency control

Load when budgets, speed or scale matter. Measure first; optimize the biggest line item. Check the provider's current pricing and feature docs; do not assume numbers.

## Measure

Per request log: model name (from config), input tokens, output tokens, cached tokens, latency (time to first token and total), tool calls, retries, outcome. Aggregate by feature and user. Cost = sum of tokens x current price; keep prices in config.

Typical drivers: long inputs repeated every call, large outputs, reasoning/thinking tokens, retries, agent loops, over-large model for easy tasks.

## Levers in order of usual payoff

1. **Use the smallest model that passes the eval** (fast tier first; escalate on hard cases with a router or confidence fallback).
2. **Prompt caching**: place stable content (system prompt, tool definitions, reference docs, few-shot examples) at the start; variable content at the end. Provider caches the prefix with discounted reads; check each provider's mechanism, minimum size, TTL and whether you must mark cache breakpoints (Anthropic requires explicit cache control markers; others differ).
3. **Reduce input**: retrieve fewer, better chunks; trim history (summarize old turns); strip boilerplate; compress tool outputs; avoid resending large files each turn.
4. **Limit output**: set max tokens; request concise formats and structured fields instead of prose; stop sequences.
5. **Batch** non-urgent work with the provider's batch API (typically cheaper, asynchronous) for evals, backfills, bulk classification.
6. **Cache results** at the application layer: exact-match cache for repeated identical requests; semantic cache only where near-duplicates are safe (risk of wrong reuse; test).
7. **Avoid calls**: rules, regexes, lookup tables, deduplication before the LLM.
8. **Control reasoning effort**: use extended thinking/reasoning only where the eval shows benefit; set thinking budgets.
9. **Cut loops**: step limits, early stops, budget caps per task.
10. **Fine-tuning or distillation** only after prompting and retrieval plateau and volume justifies it; needs an eval and approval of training costs.

## Latency levers

- **Stream** tokens to the UI; perceived latency drops sharply.
- Smaller/faster model for interactive paths.
- Shorter prompts and outputs; fewer sequential calls.
- **Parallelize** independent calls (retrieval + classification; multiple tool calls).
- Speculative or prefetch: start retrieval while the user types.
- Cache embeddings and retrieval results.
- Choose regions close to users; reuse HTTP connections.
- Cap and timeout: per-call timeouts, retry with backoff and jitter, hedge only if cost allows.
- Move heavy work to background jobs with progress UI.

## Reliability and rate limits

- Handle 429/5xx with exponential backoff and jitter; respect retry-after headers.
- Idempotency keys for retried side effects.
- Fallback model/provider for outages (test that prompts work across them).
- Queue and throttle bursts; per-user quotas.
- Circuit breakers on repeated failure.

## Budget guardrails

- Per-user and per-tenant token and spend limits; global daily cap with alert.
- Alert on anomalies (spike in tokens per request, loop detection).
- Dev/test keys with low limits; separate prod keys.
- Show estimated cost before large batch or eval runs and get approval.

## Estimating

Cost per task = (avg input tokens x input price + avg output tokens x output price) adjusted for cache hit rate. Sample real traffic, compute the distribution (p50/p95), not just the mean. Multiply by volume; add retry and loop overhead.

## Local and open models

Consider when privacy, volume or latency demand it; account for hardware, ops, and quality gap. Evaluate on your own set. Serving stacks (vLLM, llama.cpp, Ollama) differ in maturity; verify current docs.

## Tradeoff checklist

For each optimization record: expected savings, quality impact on the eval, added complexity, and rollback. Do not ship a cheaper config without an eval run.
