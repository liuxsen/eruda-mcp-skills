# eruda-mcp-skills

Agent skills for **eruda-server** (`@eruda-mcp/eruda-server`) + **@eruda-mcp/eruda-ai**: wiring, MCP triage, and mobile console inspection (API plaintext, layout, cookies).

Test / dev only. Pair with a running relay (`npx @eruda-mcp/eruda-server` or local `eruda-server` repo).

## Install

Requires [skills CLI](https://www.npmjs.com/package/skills) (Node 22.20+).

```bash
npx skills add liuxsen/eruda-mcp-skills --skill eruda-mcp-workflow eruda-mobile-inspect --agent cursor -y
```

| Skill | Purpose |
| --- | --- |
| `eruda-mcp-workflow` | Relay wiring, MCP config, disconnected / empty logs, `query_app_logs` |
| `eruda-mobile-inspect` | After connected: encrypted API plaintext, layout, cookies (H5 / SSR / WebView) |

Other agents: replace `--agent cursor` with `claude-code`, `codex`, `copilot`, `windsurf`, etc. Add `-g` for a user-level install.

List without installing:

```bash
npx skills add liuxsen/eruda-mcp-skills --list
```

## eruda-server Dashboard

The relay Dashboard `#/skills` page loads `manifest.json`, `capabilities.json`, `agents.json`, and SKILL previews from this repo via `raw.githubusercontent.com` (override with `ERUDA_MCP_SKILLS_*` on the server).

## License

MIT