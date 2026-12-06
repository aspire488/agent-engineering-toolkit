# Coding-agent platforms: official-doc facts (researched 2026-12-06)

Tags: [verified: url] = read from that page during this research. [unverified] = not confirmed from an official page (reason given).

## Shared standards

**Agent Skills spec** [verified: https://agentskills.io/specification]
- Dir: `skill-name/SKILL.md` (required) + optional `scripts/`, `references/`, `assets/`.
- Frontmatter: `name` REQUIRED, max 64 chars, `[a-z0-9-]` only, no leading/trailing or consecutive `-`, must equal parent dir name.
- `description` REQUIRED, 1-1024 chars.
- Optional: `license`, `compatibility` (max 500), `metadata` (string->string map), `allowed-tools` (space-separated, experimental).

**vercel-labs/skills** [verified: https://github.com/vercel-labs/skills]
- Syntax: `npx skills add <source> [--skill <name>] [-a <agent>] [-g]`. `-g` = global; default = current project.
- Example shown: `npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code`.
- Agent flag: `-a`. The `skills use` example spells `--agent`; long form for `add` [unverified].
- Only agent id confirmed: `claude-code` (page names OpenCode, Claude Code, Codex, Cursor, "75 more"). Full list is in `docs/agents.md` [unverified: not fetched].
- Project install path: `.agents/skills/<name>` [verified: same page]. Global install path [unverified]. Read paths per agent [unverified].

## Claude Code

1. **Skills**
   - Project: `.claude/skills/<name>/SKILL.md` [verified: https://code.claude.com/docs/en/skills]; nested subdirs and parent dirs up to repo root also loaded.
   - User: `~/.claude/skills/<name>/SKILL.md` [verified: same].
   - `.agents/skills` read? [unverified: not mentioned in fetched text].
   - Frontmatter: all optional; `description` recommended. Optional: `name`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context`, `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility` [verified: same]. Note: this conflicts with agentskills spec (which requires `name`/`description`).
   - Description + when_to_use truncated at 1,536 chars in listing; `compatibility` max 500 [verified: same].
2. **Subagents**
   - Location: project `.claude/agents/`, user `~/.claude/agents/`; `.md` with YAML frontmatter; body = system prompt; scanned recursively [verified: https://code.claude.com/docs/en/sub-agents].
   - Required: `name` (max 256, no `:`), `description`. Other fields: `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `autoCompactWindow`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `omitClaudeMd`, `effort`, `isolation`, `color`, `initialPrompt`, `experimental` [verified: same].
   - `model`: aliases `sonnet`, `opus`, `haiku`, `fable`; full model ID; or `inherit` [verified: same]. Precedence: per-invocation param > frontmatter > `CLAUDE_CODE_SUBAGENT_MODEL` > parent model.
   - Tools: `tools` allowlist (comma string or YAML list) and/or `disallowedTools`. Example names: `Read, Grep, Glob, Bash`, `Write, Edit` [verified: same, as examples; full tool-name list not fetched].
   - Effort: `effort` = `low|medium|high|xhigh|max` (per-model availability; overrides session, not `CLAUDE_CODE_EFFORT_LEVEL`) [verified: same].
3. **Instructions**: `CLAUDE.md` or `.claude/CLAUDE.md` (project); `~/.claude/CLAUDE.md` (user). Reads `AGENTS.md` only when no CLAUDE.md in working dir or above (needs v2.1.277+); `@path` import of AGENTS.md supported [verified: https://code.claude.com/docs/en/memory].
4. **MCP**: project `.mcp.json` (root, `mcpServers` key). Local/user scope in `~/.claude.json`. `type`: `http` (`streamable-http` alias), `sse` (deprecated), `ws`, `stdio` (`command`/`args`/`env`). `url` without `type` is an error. Add: `claude mcp add --transport http <name> --scope project <url>` [verified: https://code.claude.com/docs/en/mcp].
5. **Hooks**: `~/.claude/settings.json`, `.claude/settings.json`, `.claude/settings.local.json`, managed policy, plugin `hooks/hooks.json`, skill/subagent frontmatter [verified: https://code.claude.com/docs/en/hooks]. Events (35) incl. `PreToolUse`, `PostToolUse`, `SubagentStart`, `SubagentStop`, `Stop`, `SessionStart`, `SessionEnd`. Handler types: `command`, `http`, `mcp_tool`, `prompt`, `agent` (experimental) [verified: same].
6. **Plugins**: `.claude-plugin/plugin.json` (only `name` required; kebab-case). Default dirs: `skills/`, `commands/`, `agents/`, `hooks/hooks.json`, `.mcp.json`, `.lsp.json`, `output-styles/`, `bin/` [verified: https://code.claude.com/docs/en/plugins-reference]. Skills dir = `<name>/SKILL.md`. `agents` entries are `.md` files. Marketplace: `.claude-plugin/marketplace.json` with required `name`, `owner`, `plugins`; entry required `name`, `source` (relative `./path`, `github`, `url`, `git-subdir`, `npm`, `archive`, `command`) [verified: https://code.claude.com/docs/en/plugins/marketplace-reference]. Install ids: `plugin@marketplace`; CLI `claude plugin marketplace add`, `claude plugin validate` [verified: same]. Slash-command install syntax [unverified].
7. **Models**: aliases `default`, `best` (=opus), `fable`, `sonnet`, `opus`, `haiku`, `sonnet[1m]`, `opus[1m]`, `opusplan` [verified: https://code.claude.com/docs/en/model-config]. Set via `--model`, `/model`, `ANTHROPIC_MODEL`, settings `"model"`, `ANTHROPIC_DEFAULT_MODEL`. Effort: env `CLAUDE_CODE_EFFORT_LEVEL`; settings `effortLevel` (`low|medium|high|xhigh` — no `max`); flag `--effort`; `/effort`. Accepted levels per model listed on page [verified: same].

## OpenAI Codex CLI

Note: developers.openai.com was rate-limited; content read from redirected `learn.chatgpt.com` pages (same vendor, followed redirect).

1. **Skills**: repo `$CWD/.agents/skills`, parent dirs, repo root `$REPO_ROOT/.agents/skills`; user `$HOME/.agents/skills`; admin `/etc/codex/skills`; bundled system skills [verified: https://learn.chatgpt.com/docs/build-skills]. Reads `.agents/skills`: yes. `.codex/skills` user path [unverified]. Frontmatter: `name` and `description` required; optional metadata in `agents/openai.yaml` [verified: same].
2. **Subagents**: `.codex/agents/<name>.toml` (project), `~/.codex/agents/<name>.toml` (user); TOML, one agent per file [verified: https://learn.chatgpt.com/docs/agent-configuration/subagents]. Required: `name`, `description`, `developer_instructions`. Optional: `model`, `model_reasoning_effort`, `model_reasoning_summary`, `model_verbosity`. Effort values: `ultra`, `max`, `xhigh`, `high`, `medium`, `low` (max/xhigh/ultra only if model supports) [verified: same]. Tool restriction: `features.shell_tool`, `features.apps`, `features.plugins`, `features.memories`, `features.request_permissions_tool` set false; `skills.config`, `skills.bundled.enabled`. `sandbox_mode`, `approval_policy`, `mcp_servers` are NOT honored in agent files [verified: same]. Exact tool names [unverified].
3. **Instructions**: `AGENTS.override.md` then `AGENTS.md` per dir, walking from git root down; global `~/.codex` (or `$CODEX_HOME`); fallbacks via `project_doc_fallback_filenames` in `~/.codex/config.toml` [verified: https://learn.chatgpt.com/docs/agent-configuration/agents-md].
4. **MCP**: `~/.codex/config.toml`, tables `[mcp_servers.<name>]`; keys `command`, `args`, `env`, `env_vars`, `cwd` (stdio); `url`, `bearer_token_env_var`, `http_headers`, etc. (HTTP) [verified: https://learn.chatgpt.com/docs/extend/mcp?surface=cli]. Project `.codex/config.toml` read for trusted projects only [verified: same].
5. **Hooks**: lifecycle hooks exist per docs; config file and event names [unverified: fetch of hooks page failed (404 on guessed URL)].
6. **Plugins**: "universal plugin directory shared by ChatGPT and Codex"; no install syntax or manifest path [verified text: https://learn.chatgpt.com/docs/build-skills; mechanism details unverified].
7. **Models**: examples `gpt-6.2-sol`, `gpt-6-luna` appear in subagent doc; full list not fetched [unverified: no authoritative list read].

## Gemini CLI

1. **Skills**: workspace `.gemini/skills/` and alias `.agents/skills/`; user `~/.gemini/skills/` and alias `~/.agents/skills`; `.agents` wins within a tier; workspace overrides user [verified: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md]. Install: `gemini skills install <git-url-or-path> [--path <subdir>] [--scope user|workspace] [--consent]`. Frontmatter fields [unverified: linked guide not fetched].
2. **Subagents**: `.gemini/agents/*.md` (project), `~/.gemini/agents/*.md` (user); Markdown + YAML frontmatter [verified: https://github.com/google-gemini/gemini-cli/blob/main/docs/core/subagents.md]. Required `name` (slug: lowercase, digits, `-`, `_`), `description`. Optional: `kind` (`local`|`remote`), `tools`, `mcpServers`, `model` (default `inherit`), `temperature` (0-2), `max_turns` (30), `timeout_mins` (10) [verified: same]. Tool names shown: `read_file`, `grep_search`; `*`, `mcp_*`, `mcp_<server>_*` wildcards [verified: same]. Per-agent reasoning setting: none documented on that page [verified: same].
3. **Instructions**: `GEMINI.md` default file name [unverified: config page gave default as undefined; sample sets `context.fileName`].
4. **MCP**: `~/.gemini/settings.json` (user) and `.gemini/settings.json` (project); `mcpServers.<name>` with `command` (stdio), `url` (SSE), `httpUrl` (streamable HTTP); precedence httpUrl > url > command [verified: https://github.com/google-gemini/gemini-cli/blob/main/docs/reference/configuration.md].
5. **Hooks**: `hooks` object in settings with events such as `BeforeTool`, `AfterTool`, `BeforeModel`, `SessionStart`; `hooksConfig` enables/disables [verified: same].
6. **Plugins/extensions**: `gemini skills install` covers skills only; extension mechanism [unverified].
7. **Models**: thinking config `thinkingConfig` (`thinkingBudget`, `thinkingLevel`) under `modelConfigs`; model aliases list [unverified: not enumerated]. Subagent model examples `gemini-3-flash-preview`, `gemini-3-preview` [verified: subagents page].

## OpenCode

1. **Skills**: project `.opencode/skills` (searched up to root); global `~/.config/opencode/skills`. Also reads `.claude/skills` and `.agents/skills` at both scopes [verified: https://opencode.ai/docs/skills/]. Frontmatter: all optional at runtime; `description` needed to advertise; `name`; `metadata.opencode/autoinvoke`; `disable-model-invocation`; `license`/`compatibility` accepted, not interpreted [verified: same].
2. **Agents**: `.opencode/agents/<name>.md` (project), `~/.config/opencode/agents/<name>.md` (global); `.md` with frontmatter, body = system prompt; or JSON under `agents` key in `opencode.jsonc` [verified: https://opencode.ai/docs/agents/]. Fields: `description`, `mode` (`primary`|`subagent`|`all`), `model` (`provider/model` + optional `#variant`), `permissions`, `steps`, `hidden`, `color`, `disabled`, `name`. Tool restriction via `permissions` rules (`action`, `resource`, `effect` allow|ask|deny); actions incl. `shell`, `edit`, `subagent`, `read`, `glob`, `grep`, `webfetch`, `websearch`, `skill` [verified: same]. Reasoning effort: no dedicated field; use model `#variant` [verified: same].
3. **Instructions**: `AGENTS.md` / `CLAUDE.md` fallback / `instructions` key [unverified: rules page fetch was rate-limited].
4. **MCP**: `opencode.jsonc`, top-level `mcp` -> `servers` -> `<name>` (doc says V2 structure); `type`: `local` (stdio) | `remote` (streamable HTTP, needs `url`) [verified: https://opencode.ai/docs/mcp-servers/]. `opencode mcp add --global` for user scope [verified: same].
5. **Hooks**: [unverified: not fetched].
6. **Plugins**: [unverified: not fetched].
7. **Models**: `provider/model` format [verified: agents page]. No alias list verified.

## GitHub Copilot (CLI / VS Code / coding agent)

1. **Skills**: project `.github/skills`, `.claude/skills`, `.agents/skills`; personal `~/.copilot/skills`, `~/.agents/skills` [verified: https://docs.github.com/en/copilot/concepts/agents/about-agent-skills]. `~/.claude/skills` [unverified: not listed]. Frontmatter fields [unverified: page gives none; agentskills spec is the open standard it links].
2. **Custom agents**: CLI/cloud: `.github/agents/<name>.agent.md` (project), `~/.copilot/agents/` (user); `.md` or `.agent.md`; ID = filename, subdirs joined with `--` [verified: https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli]. Config reference: frontmatter `name`, `description` (required), `target` (`vscode`|`github-copilot`), `tools` (list or string; aliases `execute|shell|Bash|powershell`, `read|Read|NotebookRead`, `edit|Edit|MultiEdit|Write|NotebookEdit`, `search|Grep|Glob`, `agent|custom-agent|Task`, `web|WebSearch|WebFetch`, `todo|TodoWrite`; MCP as `server/tool` or `server/*`), `model`, `disable-model-invocation`, `user-invocable`, `mcp-servers`, `metadata` [verified: https://docs.github.com/en/copilot/reference/custom-agents-configuration]. CLI also shows `model-policy: required`, `strict-tools-list`, `include-custom-instructions` [verified: CLI page]. Reasoning effort: none documented on these pages [verified: same]. VS Code agent file location [unverified].
3. **Instructions**: `.github/copilot-instructions.md`; `AGENTS.md` (any dir, nearest wins); root `CLAUDE.md` or `GEMINI.md`; path-specific `.github/instructions/*.instructions.md` with `applyTo` [verified: https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions].
4. **MCP**: coding agent: set in repo Settings > Copilot > MCP servers as JSON `mcpServers` with per-server `type` (`local`|`stdio`|`http`|`sse`), `tools` (required), `command`/`args`/`env` or `url`/`headers` [verified: https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/extend-coding-agent-with-mcp]. Local-file MCP config for CLI/VS Code [unverified].
5. **Hooks**: `.github/hooks/*.json` (repo), `~/.copilot/hooks/*.json` (CLI personal); `version: 1`; `hooks` keyed by `sessionStart`, `sessionEnd`, `userPromptSubmitted`, `preToolUse`, `postToolUse`, `agentStop`, `subagentStop`, `errorOccurred`; handler `type: "command"`, `bash`/`powershell`, `cwd`, `env`, `timeoutSec` [verified: https://docs.github.com/en/copilot/concepts/agents/about-hooks].
6. **Plugins**: not documented on fetched CLI page [unverified].
7. **Models**: `/model` and `--model` in CLI; no full list [verified: https://docs.github.com/en/copilot/concepts/agents/copilot-cli/about-copilot-cli]. Reasoning-effort flag not named there [verified: same].

## Cursor

- All facts [unverified]. cursor.com was rate-limited; redirected to `docs.grok.com`, a non-Cursor domain, so I did not follow it.

## Could not verify (summary)

- Cursor: skills, subagents (`.cursor/agents`?), rules, MCP, hooks, plugins, models.
- Codex hooks and plugin install syntax; Codex model aliases.
- OpenCode rules/instruction file, hooks, plugins.
- Gemini: skill frontmatter, `GEMINI.md` default, extensions, model aliases.
- Copilot: skill frontmatter, VS Code agent path, local MCP file, plugins, effort setting.
- `npx skills` agent id list and global install path (docs/agents.md not fetched).
- Claude Code: `.agents/skills` read support; full subagent tool-name list.
