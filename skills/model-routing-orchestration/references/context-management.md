# Context management

1. Inventory the repository once; keep the result as a short note (stack, commands, layout, conventions) and reuse it.
2. Do not re-read a file you have already read unless it changed.
3. Persist research to files (`docs/research/*.md` or the location the project uses) so later sessions reuse it instead of searching again.
4. Load skill references only when the current step needs them.
5. Prefer targeted reads (a function, a line range) over whole files.
6. Summarise long tool output; keep the error lines, drop the noise.
7. Subagents return concise reports with file paths and evidence, not file dumps.
8. In long sessions write a compact handoff note:

```
## Handoff
Goal:        <one line>
Done:        <bullets with file paths>
Evidence:    <commands run + results>
Next:        <ordered steps>
Open risks:  <bullets>
```

9. Ask a clarifying question once; record the answer instead of asking again.
10. A small task stays small: no plan documents, agents or reports for a two-line fix.
