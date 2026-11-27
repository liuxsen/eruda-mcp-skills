# eruda-ai MCP (wiring + tools)

Full matrix: relay **`GET /api/ai/capabilities`** (Dashboard AI skills page stays in sync).

## Wiring

1. Run **eruda-server**: `npx @eruda-mcp/eruda-server` or `npm run dev`; default **`http://127.0.0.1:3080`**. With `ERUDA_MCP_ROOT_API_ALIAS=1`, MCP uses `/api` at the origin root.
2. Device/H5: Eruda **MCP** panel → connect `wss://<LAN-IP>:3080/eruda-mcp/ws` (or test host `wss://<host>/eruda-mcp/ws`). `list_sessions` shows `sessionId` (often `h5-…`). Never use `127.0.0.1` on the phone.
3. **Durability:** Connect MCP before actions; offline queue flush on reconnect; events under `data/event-logs/`; do not set `ERUDA_MCP_LOG_DISABLE=1`.
4. Cursor MCP: `npx -y @eruda-mcp/eruda-server mcp`, `ERUDA_AI_RELAY_URL=http://127.0.0.1:3080` (copy JSON from Dashboard `#/skills` or `GET /api/ai/agents`). H5 npm package: `@eruda-mcp/eruda-ai`.

## Tools used by this skill

| Tool | Use |
| --- | --- |
| `list_sessions` | Pick online session |
| `get_events` | **console** (API parsing); `q`, `before`, `since`, `types` |
| `get_network` | Native-HTTP pairs; `failedOnly` for business failures |
| `get_session_summary` | Quick error / network failure counts |
| `inspect_selector` | Layout / computed / hit stack (no arbitrary eval) |
| `execute_script` | Cookies and script probes |
| `run_command` | `reload` / `navigate` repro |
| `query_app_logs` | Relay **Winston** (not session console) |
| `clear_session_events` | Clear session memory + JSONL (use with care) |