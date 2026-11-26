# Capability summary (keep in sync with capabilities.json)

When MCP tools change, update **`skills/capabilities.json`** and **`eruda-ai/src/mcp/server.ts`**.

## Session events (JSONL + memory)

- `GET /api/sessions`
- `GET /api/sessions/:id/events` — `since`, `before`, `limit`, `types`, `q`
- `DELETE /api/sessions/:id/events`
- `GET /api/sessions/:id/events/stream` — SSE
- `GET /api/sessions/:id/network` — `failedOnly`
- `POST /api/sessions/:id/commands` — `eval`, `inspect`, `reload`, `navigate`

## Relay app logs (Winston)

- `GET /api/app-logs` — `limit`, `level`, `q`
- `GET /api/app-logs/stream` — SSE

## AI metadata

- `GET /api/skills` — skill list
- `GET /api/skills/:slug/install?agent=` — skills CLI command
- `GET /api/ai/capabilities` — machine-readable catalog
- `GET /api/ai/agents` — MCP + skill paths per agent