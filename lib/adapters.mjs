// Platform adapters. Every path and field here is sourced in data/platforms/platforms-research.md;
// anything unverified is left out rather than guessed.

// Claude-native tool names (canonical) -> Copilot tool aliases (documented in the Copilot custom-agent reference).
const COPILOT_TOOLS = { Read: 'read', Grep: 'search', Glob: 'search', Edit: 'edit', Write: 'edit', Bash: 'execute', WebFetch: 'web', WebSearch: 'web' };

export const PROFILES = ['fast', 'balanced', 'reasoning'];
export const EFFORTS = ['low', 'medium', 'high'];

export const PLATFORMS = {
  claude: {
    label: 'Claude Code',
    skills: { project: '.claude/skills', user: '~/.claude/skills' },
    agents: { project: '.claude/agents', user: '~/.claude/agents', ext: '.md' },
    models: { fast: 'haiku', balanced: 'sonnet', reasoning: 'opus' }, // documented aliases
    alsoReads: { project: [], user: [] },
    cli: 'claude',
    render: (a, model) => fm({ name: a.name, description: a.description, model, effort: a.effort, tools: a.tools, skills: a.skills }) + a.body,
  },
  codex: {
    label: 'OpenAI Codex',
    skills: { project: '.agents/skills', user: '~/.agents/skills' },
    agents: { project: '.codex/agents', user: '~/.codex/agents', ext: '.toml' },
    models: {}, // no verified model list: set your own in aet.models.json
    alsoReads: { project: [], user: [] },
    cli: 'codex',
    render: (a, model) => [
      `name = ${tomlStr(a.name)}`,
      `description = ${tomlStr(a.description)}`,
      model && `model = ${tomlStr(model)}`,
      a.effort && `model_reasoning_effort = ${tomlStr(a.effort)}`,
      `developer_instructions = ${tomlMultiline(portableBody(a))}`,
    ].filter(Boolean).join('\n') + '\n',
  },
  gemini: {
    label: 'Gemini CLI',
    skills: { project: '.gemini/skills', user: '~/.gemini/skills' },
    agents: { project: '.gemini/agents', user: '~/.gemini/agents', ext: '.md' },
    models: {},
    alsoReads: { project: ['.agents/skills'], user: [] },
    cli: 'gemini',
    // Gemini tool names are only partly documented, so tool scope is stated in the prompt instead of enforced.
    render: (a, model) => fm({ name: a.name, description: a.description, model }) + portableBody(a),
  },
  opencode: {
    label: 'OpenCode',
    skills: { project: '.opencode/skills', user: '~/.config/opencode/skills' },
    agents: { project: '.opencode/agents', user: '~/.config/opencode/agents', ext: '.md' },
    models: {}, // provider/model ids depend on the user's configured providers
    alsoReads: { project: ['.claude/skills', '.agents/skills'], user: ['~/.claude/skills', '~/.agents/skills'] },
    cli: 'opencode',
    render: (a, model) => fm({ description: a.description, mode: 'subagent', model }) + portableBody(a),
  },
  copilot: {
    label: 'GitHub Copilot',
    skills: { project: '.github/skills', user: '~/.copilot/skills' },
    agents: { project: '.github/agents', user: '~/.copilot/agents', ext: '.agent.md' },
    models: {},
    alsoReads: { project: ['.claude/skills', '.agents/skills'], user: ['~/.agents/skills'] },
    cli: 'copilot',
    render: (a, model) => fm({
      name: a.name, description: a.description, model,
      tools: a.tools ? [...new Set(a.tools.map((t) => COPILOT_TOOLS[t]).filter(Boolean))] : undefined,
    }) + portableBody(a),
  },
  cursor: {
    label: 'Cursor',
    manual: 'Cursor documentation could not be verified (cursor.com/docs redirects off-domain as of 2026-12-06). Copy skills/<name> into the skills folder your Cursor version documents. See docs/platforms.md.',
  },
};

export const AUTO_PLATFORMS = Object.keys(PLATFORMS).filter((p) => !PLATFORMS[p].manual);

// Capability matrix: native | adapter | manual | unsupported | unverified.
export const CAPABILITIES = {
  //            skills    instructions          subagents  model-per-agent effort-per-agent mcp       hooks       plugins
  claude:   ['native', 'CLAUDE.md',           'native', 'native',      'native',        'native', 'native',   'native'],
  codex:    ['native', 'AGENTS.md',           'adapter', 'manual',     'native',        'native', 'unverified', 'unverified'],
  gemini:   ['native', 'GEMINI.md (unverified default)', 'adapter', 'manual', 'unsupported', 'native', 'native', 'unverified'],
  opencode: ['native', 'AGENTS.md (unverified)', 'adapter', 'manual',    'unsupported',   'native', 'unverified', 'unverified'],
  copilot:  ['native', '.github/copilot-instructions.md, AGENTS.md', 'adapter', 'manual', 'unsupported', 'native', 'native', 'unverified'],
  cursor:   ['unverified', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified'],
};
export const CAPABILITY_COLUMNS = ['skills', 'instructions', 'subagents', 'model per agent', 'effort per agent', 'MCP', 'hooks', 'plugins'];

function portableBody(a) {
  const notes = [];
  if (a.skills?.length) notes.push(`Preferred skills: ${a.skills.join(', ')}.`);
  if (a.tools) notes.push(`Tool scope: only use ${a.tools.join(', ')} (or your host's equivalents).${a.tools.some((t) => ['Edit', 'Write', 'Bash'].includes(t)) ? '' : ' Do not modify files.'}`);
  notes.push(`Routing profile: ${a.profile}${a.effort ? `, ${a.effort} effort` : ''}.`);
  return `${a.body.trim()}\n\n## Operating notes\n${notes.map((n) => `- ${n}`).join('\n')}\n`;
}

function fm(obj) {
  const lines = Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? (k === 'tools' && !v.some((x) => /^[a-z]/.test(x)) ? v.join(', ') : `[${v.join(', ')}]`) : yamlStr(v)}`);
  return `---\n${lines.join('\n')}\n---\n\n`;
}
const yamlStr = (v) => (/[:#'"\[\]{}]|^\s|\s$/.test(String(v)) ? JSON.stringify(String(v)) : String(v));
const tomlStr = (v) => JSON.stringify(String(v));
const tomlMultiline = (s) => (s.includes("'''") ? JSON.stringify(s) : `'''\n${s}'''`);
