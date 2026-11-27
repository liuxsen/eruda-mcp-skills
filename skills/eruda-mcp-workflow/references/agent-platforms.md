# Multi-agent install (eruda-server)

Machine-readable catalog: **`GET /api/ai/agents`** (matches Dashboard `#/skills` platform switcher).

## Common steps

1. **MCP:** `npx -y @eruda-mcp/eruda-server mcp` (stdio); `ERUDA_AI_RELAY_URL` must reach `/api` (often `http://127.0.0.1:3080`). Remote relay already running: `ERUDA_AI_RELAY_SPAWN=off`. Alternative: `@eruda-mcp/eruda-ai` + `mcp` + `ERUDA_AI_RELAY_SPAWN=server`.
2. **Skills:** Copy `npx skills add liuxsen/eruda-mcp-skills …` from Dashboard or this repo README; each installed folder needs `SKILL.md`.
3. **Bundle:** Download **`eruda-mcp-workflow`** (includes `eruda-mcp-workflow/` and `eruda-mobile-inspect/`). Wiring / empty logs → workflow; API / layout / cookies → mobile-inspect (see workflow routing table).
4. **Capabilities:** `GET /api/ai/capabilities`; triage order in workflow skill body.

## Platform cheat sheet

| Platform | MCP config | Project skills path |
| --- | --- | --- |
| Cursor | `~/.cursor/mcp.json` | `.cursor/skills/<slug>/` |
| Claude Code | `~/.claude.json` | `.claude/skills/<slug>/` |
| Codex | user/project MCP | `.agents/skills/<slug>/`, `.codex/skills/<slug>/` |
| VS Code Copilot | `.vscode/mcp.json` etc. | `.github/skills/`, `.vscode/skills/` |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` | `.windsurf/skills/<slug>/` |
| Shared `.agents` | per CLI docs | `.agents/skills/<slug>/` |

## Without @skill

Ask the agent to follow **`eruda-mcp-workflow`** and **`eruda-mobile-inspect`** `SKILL.md`, or read them from the installed directories.