#!/usr/bin/env node
/**
 * Aggregate eruda get_events + optional get_network JSON → slow-call report.
 *
 * Usage:
 *   node aggregate-performance.mjs --stdin < events.json
 *   node aggregate-performance.mjs --stdin < events.json --network network.json
 *   node aggregate-performance.mjs --file events.json [--network network.json]
 */
import { readFileSync } from 'node:fs'

function readJson(path, stdin) {
  const raw = path ? readFileSync(path, 'utf8') : readFileSync(0, 'utf8')
  return JSON.parse(raw)
}

function readInput(file) {
  const parsed = readJson(file)
  if (Array.isArray(parsed)) return parsed
  if (Array.isArray(parsed.events)) return parsed.events
  throw new Error('Expected { events: [] } or an array')
}

function readNetwork(file) {
  if (!file) return []
  const parsed = JSON.parse(readFileSync(file, 'utf8'))
  if (Array.isArray(parsed)) return parsed
  if (Array.isArray(parsed.calls)) return parsed.calls
  throw new Error('Expected { calls: [] } from get_network')
}

function percentile(sorted, p) {
  if (!sorted.length) return null
  const idx = Math.ceil((p / 100) * sorted.length) - 1
  return sorted[Math.max(0, idx)]
}

function shortenUrl(url) {
  if (!url) return '—'
  try {
    const u = new URL(url, 'https://local')
    return u.pathname + u.search
  } catch {
    return url.length > 96 ? `${url.slice(0, 93)}…` : url
  }
}

function severity(ms) {
  if (ms >= 2000) return 'critical'
  if (ms >= 800) return 'warn'
  return 'ok'
}

function businessCode(output) {
  if (!output || typeof output !== 'object') return undefined
  return output.code ?? output.statusCode
}

function summarizeH5Network(events) {
  const rows = events
    .filter((e) => e.type === 'network' && e.phase === 'response' && e.durationMs != null)
    .map((e) => ({
      source: 'h5-network',
      target: shortenUrl(e.url),
      method: e.method,
      ms: e.durationMs,
      status: e.status,
      ts: e.ts,
      pageUrl: e.pageUrl,
      severity: severity(e.durationMs),
    }))
  return rows
}

function summarizeNativeFromNetwork(calls) {
  return calls
    .filter((c) => c.path && c.outputTs != null && c.ts != null)
    .map((c) => {
      const ms = Math.max(0, Math.round(c.outputTs - c.ts))
      return {
        source: 'native-http',
        target: c.path,
        ms,
        ts: c.ts,
        outputTs: c.outputTs,
        code: businessCode(c.output),
        partial: Boolean(c.partial),
        pageUrl: c.pageUrl,
        severity: severity(ms),
      }
    })
}

function summarizeBundles(events) {
  return events
    .filter((e) => e.type === 'consoleBundle' && e.bundleKind === 'native-http' && e.endTs > e.ts)
    .map((e, i) => {
      const ms = Math.round(e.endTs - e.ts)
      return {
        source: 'native-bundle',
        target: e.path ?? `(bundle-${i})`,
        ms,
        ts: e.ts,
        pageUrl: e.pageUrl,
        severity: severity(ms),
      }
    })
}

function detectSerialChains(rows) {
  const natives = rows
    .filter((r) => r.source === 'native-http' || r.source === 'native-bundle')
    .sort((a, b) => a.ts - b.ts)
  const chains = []
  for (let i = 1; i < natives.length; i++) {
    const prev = natives[i - 1]
    const cur = natives[i]
    const gap = cur.ts - (prev.outputTs ?? prev.ts + prev.ms)
    if (gap < 50) {
      chains.push({ prev: prev.target, cur: cur.target, gapMs: Math.round(gap) })
    }
  }
  return chains
}

function summarizeErrors(events) {
  return events
    .filter((e) => e.type === 'error')
    .map((e) => ({
      ts: e.ts,
      message: String(e.message ?? '').slice(0, 160),
      pageUrl: e.pageUrl,
    }))
}

function mergeRows(h5, native, bundles) {
  const byKey = new Map()
  for (const row of [...native, ...bundles, ...h5]) {
    const key = `${row.source}:${row.target}:${row.ts}`
    if (!byKey.has(key) || byKey.get(key).ms < row.ms) byKey.set(key, row)
  }
  return [...byKey.values()].sort((a, b) => b.ms - a.ms)
}

function formatMarkdown(report) {
  const { summary, topSlow, serialChains, errors } = report
  let md = `# Performance aggregate\n\n`
  md += `| Metric | Value |\n| --- | --- |\n`
  md += `| Slow rows | ${summary.rowCount} |\n`
  md += `| Native P95 (ms) | ${summary.nativeP95 ?? '—'} |\n`
  md += `| H5 P95 (ms) | ${summary.h5P95 ?? '—'} |\n`
  md += `| Errors | ${errors.length} |\n`
  md += `| Serial chains | ${serialChains.length} |\n\n`
  md += `## Top slow\n\n| source | target | ms | severity | code/status |\n| --- | --- | --- | --- | --- |\n`
  for (const r of topSlow) {
    const code = r.code ?? r.status ?? '—'
    md += `| ${r.source} | ${r.target} | ${r.ms} | ${r.severity} | ${code} |\n`
  }
  if (serialChains.length) {
    md += `\n## Serial Native chain hints\n\n`
    for (const c of serialChains.slice(0, 8)) {
      md += `- \`${c.prev}\` → \`${c.cur}\` (gap ${c.gapMs} ms)\n`
    }
  }
  if (errors.length) {
    md += `\n## Errors\n\n`
    for (const e of errors.slice(0, 5)) {
      md += `- ${e.message}\n`
    }
  }
  return md
}

const fileIdx = process.argv.indexOf('--file')
const netIdx = process.argv.indexOf('--network')
const eventsFile = fileIdx >= 0 ? process.argv[fileIdx + 1] : null
const networkFile = netIdx >= 0 ? process.argv[netIdx + 1] : null

const events = readInput(eventsFile)
const networkCalls = readNetwork(networkFile)

const h5 = summarizeH5Network(events)
const native = summarizeNativeFromNetwork(networkCalls)
const bundles = summarizeBundles(events)
const merged = mergeRows(h5, native, bundles)
const topSlow = merged.slice(0, 15)
const nativeMs = merged.filter((r) => r.source !== 'h5-network').map((r) => r.ms)
const h5Ms = h5.map((r) => r.ms)
nativeMs.sort((a, b) => a - b)
h5Ms.sort((a, b) => a - b)
const errors = summarizeErrors(events)
const serialChains = detectSerialChains(merged)

const report = {
  summary: {
    rowCount: merged.length,
    nativeP95: percentile(nativeMs, 95),
    h5P95: h5Ms.length ? percentile(h5Ms, 95) : null,
    errorCount: errors.length,
  },
  topSlow,
  serialChains,
  errors,
  markdown: formatMarkdown({
    summary: {
      rowCount: merged.length,
      nativeP95: percentile(nativeMs, 95),
      h5P95: h5Ms.length ? percentile(h5Ms, 95) : null,
    },
    topSlow,
    serialChains,
    errors,
  }),
}

console.log(JSON.stringify(report, null, 2))