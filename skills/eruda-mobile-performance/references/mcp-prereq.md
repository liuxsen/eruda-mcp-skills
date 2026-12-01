# Eruda MCP — prerequisites (performance)

Same relay and MCP wiring as **eruda-mobile-inspect** — see that skill’s `references/mcp-prereq.md` or **eruda-mcp-workflow**.

## Performance-specific

1. **Reproduce window:** Ask the user to repeat the slow path once after connect (or after `clear_session_events`).
2. **`since`:** Use the max event `ts` from the previous round when iterating.
3. **`get_network`:** Always pull for Indonesia App / WebView flows (Native-HTTP is the main latency signal).
4. **`execute_script`:** Page timing and Long Task snippets live under `references/collect-*.js`; keep returned JSON under ~8KB.

## Tools used by this skill

| Tool | Use |
| --- | --- |
| `list_sessions` | Pick `connected` |
| `get_events` | `network`, `error`, `consoleBundle` |
| `get_network` | Native duration `outputTs - ts` |
| `execute_script` | Navigation / paint / long tasks |
| `get_session_summary` | Quick error count before deep dive |
| `clear_session_events` | Clean buffer (user consent) |
| `run_command` | `reload` / `navigate` to repro cold start |