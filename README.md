# eruda-mcp-skills

Agent skills for **eruda-mcp-server** + **@eruda-mcp/eruda-ai**: wiring, MCP triage, and mobile console inspection (API plaintext, layout, cookies).

Test / dev only. Pair with a running relay (`@eruda-mcp/eruda-server` or local `eruda-mcp-server`).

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

## npm (version-locked skills)

Skills are also bundled inside `@eruda-mcp/eruda-server`. After installing that package:

```bash
npm install -D @eruda-mcp/eruda-server
npx skills experimental_sync -a cursor -y
```

## Source of truth

This repository is the canonical target for `npx skills add`. The same `skills/` tree is vendored in [eruda-mcp-server](https://github.com/liuxsen93/eruda-mcp-server) for the dashboard API and npm tarball; keep them in sync when you change SKILL content.

## License

MIT