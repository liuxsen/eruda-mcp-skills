# eruda-mcp-skills

Agent skills for **eruda-server** (`@eruda-mcp/eruda-server`) + **@eruda-mcp/eruda-ai**: wiring, MCP triage, mobile console inspection, and performance (slow Native/fetch, page timing, jank).

Test / dev only. Pair with a running relay (`npx @eruda-mcp/eruda-server` or local `eruda-server` repo).

## Install

Requires [skills CLI](https://www.npmjs.com/package/skills) (Node 22.20+).

```bash
npx skills add liuxsen/eruda-mcp-skills --skill eruda-mcp-workflow eruda-mobile-inspect eruda-mobile-performance --agent cursor -y
```

| Skill | Purpose |
| --- | --- |
| `eruda-mcp-workflow` | Relay wiring, MCP config, disconnected / empty logs, `query_app_logs` |
| `eruda-mobile-inspect` | After connected: encrypted API plaintext, layout, cookies (H5 / SSR / WebView) |
| `eruda-mobile-performance` | After connected: slow Native/fetch, errors, page timing, long tasks (H5 / SSR / WebView) |

Other agents: replace `--agent cursor` with `claude-code`, `codex`, `copilot`, `windsurf`, etc. Add `-g` for a user-level install.

List without installing:

```bash
npx skills add liuxsen/eruda-mcp-skills --list
```

## eruda-server Dashboard

The relay Dashboard `#/skills` page loads `manifest.json`, `capabilities.json`, `agents.json`, and SKILL previews from this repo via `raw.githubusercontent.com` (override with `ERUDA_MCP_SKILLS_*` on the server).

Each skill folder ships **`SKILL.md` (Chinese, default for `skills` CLI install)** and **`SKILL.en.md` (English)**. Dashboard preview picks the file from the `locale` query (`zh` → `SKILL.md`, `en` → `SKILL.en.md`).

## License

MIT