---
name: eruda-mobile-performance
description: >-
  Use eruda-ai MCP to measure mobile H5/WebView performance: slow Native-HTTP and fetch/XHR,
  page load timing, errors, and optional in-page Web Vitals. Use when the user mentions lag,
  jank, slow API, white screen, LCP/FCP, long tasks, login flow slow, or eruda performance.
disable-model-invocation: true
---

# Mobile debug · performance (eruda-ai MCP)

Source: [eruda-mcp-skills](https://github.com/liuxsen/eruda-mcp-skills) — bundled with **`eruda-mcp-workflow`** (`npx skills add liuxsen/eruda-mcp-skills`).

**Part of the Eruda MCP workflow:** Confirm **connected** session via **eruda-mcp-workflow** first. For API plaintext or layout fixes, hand off to **eruda-mobile-inspect** after triage.

## When to use

| Symptom | Mode |
| --- | --- |
| Slow requests, waterfall, failed calls | **Network mode** |
| White screen, slow route, heavy assets | **Page timing mode** |
| Stalls / frozen UI after tap | **Jank mode** (Long Task + slow serial Native) |

Tools and wiring: [references/mcp-prereq.md](references/mcp-prereq.md). Default thresholds: [references/performance-thresholds.md](references/performance-thresholds.md).

## Prerequisites

1. `list_sessions` → **connected** `sessionId`
2. Optional: `clear_session_events` with user consent to get a clean window
3. Ask the user to **reproduce once** on device (login, OTP, captcha, navigation)
4. Pull data in parallel when useful:
   - `get_events`: `types=network,error,consoleBundle`, `limit` 300–500, incremental `since`
   - `get_network`: `failedOnly=false` (Native-HTTP pairs with `ts` → `outputTs`)

---

## Deliverable template (fixed)

Never dump raw event JSON pages. Use:

```markdown
# Performance snapshot · {sessionId} · {pageUrl}

| Dimension | Finding | Severity |
| --- | --- | --- |
| Native-HTTP | P95 {ms} · slowest `{path}` | warn/critical |
| H5 network | {count} fetch/XHR · slowest `{url}` | … |
| Errors | {n} unhandled / console error | … |
| Page (if sampled) | FCP/LCP/DCL | … |

## Top slow calls

| Source | Target | ms | code | Note |
| --- | --- | --- | --- | --- |
| native-http | /loan/… | 2400 | 0 | serial before OTP |

## Likely cause

(One paragraph: serial Native, main-thread block, SSR asset, captcha SDK, etc.)

## Suggested next step

(One concrete check: code path, network strip, `inspect_selector`, or mobile-inspect API row)
```

---

## Network mode

### Steps

1. `get_events` (`network`, `error`, `consoleBundle`) + `get_network`
2. Aggregate with the script (preferred):

```bash
node .cursor/skills/eruda-mobile-performance/scripts/aggregate-performance.mjs \
  --stdin < events.json \
  --network network.json
```

`events.json` = full `get_events` payload; `network.json` = full `get_network` payload (`{ "calls": [...] }`). Omit `--network` if only H5 `fetch` matters.

3. Mark **warn** / **critical** using [performance-thresholds.md](references/performance-thresholds.md)
4. Flag **serial chains**: same `pageUrl`, Native paths where `call[i].ts < call[i-1].outputTs` (overlap gap &lt; 50ms)

### Sources

| Source | Where | Duration |
| --- | --- | --- |
| Native bridge | `get_network` → `calls[]` | `outputTs - ts` |
| H5 fetch/XHR | `get_events` → `type=network`, `phase=response` | `durationMs` |
| Bundles | `consoleBundle` `bundleKind=native-http` | `endTs - ts` |

Indonesia SSR/WebView: treat **Native-HTTP as primary**; H5 `network` is often sparse.

---

## Page timing mode

1. Confirm connected; note `pageUrl` from latest `meta` or user
2. `execute_script` — use the snippet in [references/collect-page-timing.js](references/collect-page-timing.js) (copy body only; keep return value small)
3. Merge snippet output into the snapshot table (FCP, DCL, load, top slow `resource` entries)

If `navigation` is empty (SPA soft route), use `since` on events around the navigation instead of relying on full document load.

---

## Jank mode

1. Reproduce the tap that freezes UI
2. `execute_script` with Long Task observer snippet from [references/collect-long-tasks.js](references/collect-long-tasks.js) **before** reproduce, or use the one-shot `longtask` buffer if already installed
3. Cross-check **Network mode** for overlapping slow Native during the same `since` window
4. Output: count of long tasks (&gt;50ms), max duration, overlap with slowest Native path

---

## Do not

- Report timings without a connected session or fresh reproduce window
- Paste full `responsePreview` / API bodies (performance skill is timing-focused; use mobile-inspect for payloads)
- List more than **10** slow rows in chat (script may keep more internally)
- Run heavy profiling loops in `execute_script` on production without user consent

## Maintainer evals

See `evals/evals.json` for sample user prompts.