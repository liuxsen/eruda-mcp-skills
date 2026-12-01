---
name: eruda-mcp-workflow
description: >-
  End-to-end eruda-server + eruda-ai MCP: list_sessions, get_events, query_app_logs,
  downlink inspect/eval/reload. Route business debugging to eruda-mobile-inspect (encrypted
  API plaintext, layout, cookies) or eruda-mobile-performance (slow calls, jank, page timing).
  Use when the user mentions eruda relay, MCP disconnected,
  server logs, empty session logs, or eruda-server capabilities.
---

# Eruda MCP workflow (dev → AI → server → device)

Download skills from **eruda-server Dashboard → `#/skills`**; capability catalog: **`GET /api/ai/capabilities`**.

## Install (skills CLI, two folders)

From the Dashboard **AI skills** page, copy the `npx skills add` command, or run:

```bash
npx skills add liuxsen/eruda-mcp-skills --skill eruda-mcp-workflow eruda-mobile-inspect eruda-mobile-performance --agent cursor -y
```

Replace `--agent cursor` with your client (`claude-code`, `codex`, `copilot`, `windsurf`, …). Add `-g` for user-level install. Local dev: use this repo path instead of `liuxsen/eruda-mcp-skills`.

| Folder | Role |
| --- | --- |
| **`eruda-mcp-workflow/`** (this skill) | Wiring, MCP config, disconnected / empty logs, `query_app_logs` |
| **`eruda-mobile-inspect/`** | After connected: **API plaintext**, **layout**, **cookies** (H5 / SSR / WebView) |
| **`eruda-mobile-performance/`** | After connected: **slow Native/fetch**, **errors**, **page timing**, **jank** |

## Skill routing

| User intent | This skill | **eruda-mobile-inspect** | **eruda-mobile-performance** |
| --- | --- | --- | --- |
| MCP / wss down, no session | Steps 1–4 | — | — |
| relay 503, persistence, server crash | `query_app_logs` | — | — |
| Session has logs but needs conclusions | `list_sessions` + skim | **API / Style / Cookie** modes | **Network / Page / Jank** modes |
| Encrypted APIs, decrypted data, Native-HTTP | — | API mode | — |
| Layout misalignment, selectors | — | Style mode | — |
| Cookies / session present | — | Cookie mode | — |
| Slow login, lag, white screen, P95 | — | — | Network / Page timing |
| Frozen UI after tap, long tasks | — | — | Jank mode |

**Order:** Confirm **connected** and fresh events here → then follow **eruda-mobile-inspect** or **eruda-mobile-performance** for deliverables (tables, redaction; never dump full JSON pages).

## Data flow

1. Developer opens H5 with eruda-ai; Eruda → MCP → `wss://…/eruda-mcp/ws`.
2. Bridge uplinks console/error/network over WebSocket; eruda-server stores JSONL + in-memory query.
3. AI calls eruda-ai MCP (stdio) → HTTP **`/api/...`** for events or downlink commands (eval / inspect / reload).
4. Relay Winston (`logs/app-*.log`) is **`query_app_logs`** only — not session `get_events`.

## Triage order

| Step | Action | If it fails |
| --- | --- | --- |
| 1 | `list_sessions`, pick `connected: true` | Check wss URL, LAN IP, connect in Eruda first |
| 2 | `get_session_summary` | Dig into errors / network failures |
| 3 | `get_events` / `get_network` | No new logs → ask user to reproduce; use `since`; for plaintext/layout/cookies → mobile-inspect |
| 4 | `query_app_logs` | 503/504, write failures, relay crash hints |
| 5 | `inspect_selector` / `execute_script` / `run_command` | Repro or DOM evidence |

Search in session: `get_events` with `q` (whitespace AND tokens). Older history: `before` (timestamp).

## MCP config

Copy JSON from Dashboard `#/skills` per platform, or `GET /api/ai/agents`.

`ERUDA_AI_RELAY_URL` must reach relay **`/api` at the origin root**.

Platform paths: [references/agent-platforms.md](references/agent-platforms.md).

## Tools (summary)

See [references/capabilities-summary.md](references/capabilities-summary.md) and live `GET /api/ai/capabilities`.

| Tool | Typical use |
| --- | --- |
| `list_sessions` | Find sessionId |
| `get_events` | Device console / errors |
| `get_network` | Native-HTTP plaintext pairs |
| `get_session_summary` | Quick triage |
| `query_app_logs` | Relay server logs |
| `inspect_selector` | Layout / styles |
| `execute_script` | Controlled eval |
| `run_command` | reload / navigate |
| `clear_session_events` | Clear dirty buffer (confirm with user) |

## Dashboard vs MCP

- **Dashboard** (`#/sessions`): human tailing, SSE, `q` search, clear session.
- **MCP + skills**: automated log read, API parsing, fix suggestions.

## Do not

- Claim device logs without a connected session
- Use `query_app_logs` as business API responses
- Call `clear_session_events` without user consent