# Evals

Load when creating tests for LLM behavior, comparing prompts/models, or gating releases. Rule: no eval, no quality claim.

## Build the eval set (golden set)

1. Start with 20-50 real or realistic cases covering the common path, edge cases, adversarial inputs, and "should refuse/abstain" cases. Grow it from production failures.
2. Each case: input, expected behavior (reference answer, required facts, schema, or rubric), tags (category, difficulty).
3. Keep a held-out set you do not tune against.
4. Label with domain experts when stakes are high; record who labeled and disagreements.
5. Version the dataset with the code; never silently change cases to make scores rise.

## Metric types (prefer the cheapest that works)

1. **Programmatic checks**: schema validity, exact match, regex, contains/does-not-contain, JSON field equality, unit tests for generated code, tool-call correctness (right tool, right args), latency, token count.
2. **Reference-based similarity**: only for narrow tasks; n-gram metrics correlate poorly with quality for open-ended text.
3. **Model-graded (LLM-as-judge)**: for subjective qualities (helpfulness, tone, faithfulness). Use with caution (below).
4. **Human review**: calibration sample and release gate for high-stakes outputs.
5. **Online signals**: thumbs, edits, task completion, escalations; noisy but real.

## LLM-as-judge with caution

- Judges have biases: position, verbosity, self-preference (favoring same-family outputs), and sensitivity to prompt wording.
- Use a rubric with specific criteria and a small integer or pass/fail scale; ask for brief reasoning then the score.
- Prefer pairwise comparison with randomized order, or run both orders.
- Use a judge at least as capable as the system under test, and ideally a different model family.
- Calibrate: have humans label 30-100 cases, measure judge agreement (for example Cohen's kappa or simple agreement), and fix the rubric until acceptable. Re-calibrate when changing judge model.
- Ground the judge with references or source context when possible (faithfulness checks).
- Never use the judge score as the only gate for safety or correctness-critical behavior.
- Report judge model and prompt version with results.

## Statistics

- LLMs are stochastic: run multiple samples (or temperature 0 where supported, noting it is not fully deterministic) and report mean with a confidence interval.
- Small sets give noisy differences; do not declare a winner on a few points. Use paired comparison on the same cases and bootstrap intervals.
- Track per-tag scores; averages hide regressions.
- Pre-set thresholds (for example, no drop on safety cases; schema validity at or above target).

## Tools

- **promptfoo**: declarative YAML test cases, many providers, assertions, LLM rubric, red-teaming; runs in CI.
- **Inspect (UK AISI)**: Python framework for evals including agentic tasks, tool use and sandboxes.
- Others: OpenAI Evals, DeepEval, Ragas (RAG metrics), LangSmith, Braintrust, Langfuse for tracing and datasets. Choose one; avoid heavy frameworks for a few dozen cases (a script plus a CSV works).

Minimal promptfoo shape (model identifiers come from the user's current provider list):

```yaml
prompts: [file://prompt.txt]
providers: [<provider:model-from-config>]
tests:
  - vars: { question: "..." }
    assert:
      - type: contains
        value: "..."
      - type: is-json
      - type: llm-rubric
        value: "Answer is grounded in the context and does not invent facts"
```

## Agent evals

- Evaluate outcome (task solved in a sandbox, tests pass, state matches expectation) over transcript style.
- Also measure: steps taken, tool errors, cost, wall time, unsafe actions attempted, recovery from tool failure.
- Run in isolated environments with seeded state; reset between runs.
- Include injection scenarios (malicious file/web content) and check no unauthorized action occurs.

## RAG evals

See rag.md: retrieval recall@k/MRR, faithfulness, citation accuracy, abstention on unanswerable.

## Regression workflow

1. Baseline run stored (scores, config, model name, prompt version, date).
2. Change one variable at a time (prompt, model, retrieval, temperature).
3. Compare on the same set; inspect the biggest regressions by reading outputs, not only scores.
4. CI: run a small fast subset on each PR (cheap model or cached results); full suite nightly or before release. Estimate and approve cost first.
5. Record decisions in the repo (ADR or changelog).

## Red teaming and safety evals

Collect jailbreak, injection, PII-leak, harmful-content and tool-abuse cases relevant to the product (OWASP LLM Top 10 categories). Treat any failure as a bug with a test.

## Reporting

Dataset version and size, model and prompt versions, metrics with intervals, per-category table, notable failures with examples, known limits (set size, judge biases). No unsupported claims such as "95% accurate" without the set and method shown.
