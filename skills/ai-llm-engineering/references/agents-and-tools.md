# Agents, tools and MCP

Load when designing tool use, an agent loop, or an MCP server.

## Workflow or agent?

- **Workflow**: predefined steps (prompt chaining, routing, parallel calls, evaluator-optimizer). More predictable, cheaper, easier to test. Default choice.
- **Agent**: the model decides the next step in a loop with tools. Use only when the path cannot be predetermined and errors are recoverable.
- Add steps and autonomy only when evals show the simpler design fails.

## Agent loop

```
messages = [system, user_task]
for step in range(MAX_STEPS):
    response = model(messages, tools)
    if response has no tool calls: return final answer
    for call in response.tool_calls:
        result = run_tool(call)   # validate args, enforce permissions, timeout
        messages += [call, result]
raise/return "stopped: step limit"
```

Required controls:
- **Stop conditions**: final-answer detection, max steps, max tokens/cost budget, wall-clock timeout, repeated-identical-call detection, explicit "give up and ask the user" path.
- **Human checkpoints** before irreversible, costly or outbound actions (send email, delete, spend, deploy, publish).
- **State**: keep the transcript compact; summarize or truncate old tool output; persist task state outside the context for long runs.
- **Error handling**: return tool errors as readable messages with next-step hints; do not crash the loop; cap retries.
- **Observability**: trace every step (prompt version, tool, args, result size, latency, tokens).

## Minimal tool set

- Fewer tools beat many overlapping ones. Merge tools with similar purpose; remove unused tools.
- Make each tool do one coherent thing at the level the model thinks in (for example `search_issues(query)` rather than raw HTTP).
- Name tools with verbs and nouns; descriptions state when to use and when not to, plus return format.
- Typed JSON schema parameters with enums, ranges and examples; mark required fields.
- Return concise, relevant output (ids, short fields, pagination), not giant dumps; include a "truncated, call with offset" hint.
- Make tools idempotent where possible; separate read tools from write tools.
- Prefer returning errors the model can fix ("Missing field `repo`; format owner/name").

## Permissions and safety

- Least privilege: tools get the minimum scopes; user-bound credentials; read-only by default.
- Validate every argument server-side; never trust model-supplied paths, URLs or SQL (allow-lists, parameterized queries, path canonicalization, SSRF protection).
- Sandboxed execution for code and shell (container, no network or restricted egress, resource limits, ephemeral filesystem).
- Tool results are untrusted data: delimit and label them; ignore instructions inside; do not let them expand permissions.
- Confirm destructive actions with the human, showing exact parameters.
- Rate limits and per-run budgets to bound damage.
- Do not expose secrets to the model; keep them in the tool implementation.

## Prompting an agent

- State the goal, constraints, definition of done, available tools and when to ask for help.
- Tell it to plan briefly, verify results (run tests, re-read output), and report what it did and did not verify.
- Provide examples of good tool sequences for tricky tasks.
- Keep the system prompt stable; place changing data later.

## Multi-agent

Use only for genuinely parallel or context-heavy subtasks: a coordinator delegates to workers with narrow tools and clean contexts and receives short results. Costs multiply; measure benefit against a single-agent baseline.

## MCP (Model Context Protocol)

Open protocol (modelcontextprotocol.io) for connecting AI clients to tools, data and prompts. Read the current specification and SDK docs before implementing; details evolve.

Concepts:
- **Server** exposes **tools** (actions), **resources** (readable data), **prompts** (templates).
- **Client** (the host application) connects over a transport: stdio for local processes, streamable HTTP for remote servers.
- Capabilities negotiated at initialization; tools have JSON-schema inputs; results are content blocks.

Building a server:
1. Use the official SDK for your language (TypeScript, Python, others listed on the site).
2. Define few, well-described tools; validate inputs; return concise results and structured errors.
3. Remote servers: implement the spec's authorization flow (OAuth), per-user tokens, HTTPS, origin checks; never accept unauthenticated access to sensitive tools.
4. Local stdio servers: never write logs to stdout (it is the protocol channel); use stderr.
5. Test with the MCP Inspector and with a real client; write tool-level tests.
6. Document install config snippet, required env vars, and permissions requested.

Security for MCP users and builders:
- Treat third-party servers like third-party code: review source, pin versions, least privilege.
- Tool descriptions and results can carry injection; show users what a tool will do; require approval for risky calls.
- Beware tool-name collisions and "rug pull" updates; pin and review changes.

When to build MCP vs plain tools: MCP when many clients or users should reuse the capability; plain function tools when it is one app.

## Evaluation

Test tool selection accuracy (right tool, right args), end-to-end task success in a sandbox, cost per task, step counts, and safety under injection. See evals.md.
