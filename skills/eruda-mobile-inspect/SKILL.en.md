---
name: eruda-mobile-inspect
description: >-
  Use eruda-ai MCP to pull device console logs and parse H5/WebView API plaintext (Network
  is often ciphertext), layout issues, and cookies. Use when the user mentions encrypted
  APIs, decrypted data, Native-HTTP, console request params, mobile layout debug, cookie
  session, device eruda, or MCP log inspection.
disable-model-invocation: true
---

# Mobile debug · console inspection (eruda-ai MCP)

Source: [eruda-mcp-skills](https://github.com/liuxsen/eruda-mcp-skills) — install with **`npx skills add liuxsen/eruda-mcp-skills`** (bundle includes this folder).

**Part of the Eruda MCP workflow:** Install with **`eruda-mcp-workflow`**. For disconnect, missing session, or relay server logs → **eruda-mcp-workflow** first. This skill covers **after connected**: API / layout / cookie analysis.

## When to use

| Need | Mode |
| --- | --- |
| Plaintext request/response (in-app AES; Network unreadable) | **API mode** |
| Element layout / styles | **Style mode** |
| Cookies / session present | **Cookie mode** |

Tools and wiring: [references/mcp-prereq.md](references/mcp-prereq.md). Console conventions: [references/console-markers.md](references/console-markers.md).

## Prerequisites

1. `list_sessions` → pick a **connected** `sessionId`
2. Ask the user to **reproduce** on device (otherwise no new console)
3. `get_events`: `types=console`, `limit` 200–500; incremental `since` (max `ts` from last round); filter with `q`

Prefer **`get_network`** for Native-HTTP pairs; for legacy console use `parse-console-api.mjs` on `get_events` output.

---

## API mode (encrypted traffic)

### Deliverable template

Give **Markdown tables + one section per API** — never dump raw event pages:

```markdown
# API snapshot · {sessionId} · {pageUrl if any}

| Time | API | Business code | Summary |
| --- | --- | --- | --- |
| … | /api/… | 0 | … |

## `{path or url}`

### Request (plaintext)
(JSON or table from request config / Native-HTTP input.params)

### Response (plaintext)
(`decrypted data` / Native-HTTP output with `code`, `msg`, `data`)

### Notes
(403 session, encrypt whitelist skip, etc.)
```

### Steps

1. `get_events` (console)
2. Prefer the script:

```bash
node .cursor/skills/eruda-mobile-inspect/scripts/parse-console-api.mjs \
  --stdin < events.json
```

`events.json` is the full JSON from `get_events` (or `{ "events": [...] }` only).

3. If the script misses rows, follow [console-markers.md](console-markers.md)
4. **Redact:** session, tokens, phone, ID → truncate or `[redacted]`; only report presence/length for secrets

### Recognition

- **legacy axios** (`request config:` → `decrypted data:`)
- **Native-HTTP groups** (SSR / composable): `[Native-HTTP]` → `input` / `output`

---

## Style mode

1. Confirm selector or which control to inspect
2. **`inspect_selector`** (preferred — no arbitrary eval):

```json
{
  "sessionId": "<connected>",
  "selector": ".your-selector",
  "index": 0
}
```

Response includes `rect`, layout-related `computed`, `ancestors`, `children`, `stackAtCenter` (hit test / overlap), `matchCount` / `matchesPreview`.

3. Output: **intent vs actual computed** + one fix (class / token / safe area); if `stackAtCenter[0]` is not the target, explain occlusion
4. Multiple matches: adjust `index` or use `matchesPreview`; fall back to `execute_script` if needed

---

## Cookie mode

1. `execute_script`:

```javascript
return (() => {
  const raw = document.cookie || ''
  const pairs = raw.split(';').map((s) => s.trim()).filter(Boolean)
  const keys = pairs.map((p) => p.split('=')[0])
  return { cookieCount: pairs.length, keys, documentCookieLength: raw.length }
})()
```

2. Bridge-backed session: only on non-prod with user consent; never paste full session strings in chat
3. Cookie headers in `get_network` are often **redacted** by the relay — do not rely on network for cookie plaintext

---

## Do not

- Invent API params without a live session
- Show encrypted wire bodies as plaintext
- Paste full JSON for more than 3 APIs in one reply (use tables + one expanded section)

## Maintainer evals

See `evals/evals.json` for sample user prompts.