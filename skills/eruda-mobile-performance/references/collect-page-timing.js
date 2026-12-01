/**
 * Paste into execute_script `source` (wrap is optional if relay adds return).
 * Keeps payload small for MCP uplink.
 */
(() => {
  const nav = performance.getEntriesByType('navigation')[0]
  const paints = performance.getEntriesByType('paint')
  const resources = performance
    .getEntriesByType('resource')
    .filter((e) => e.duration > 400)
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 12)
    .map((e) => ({
      name: e.name.length > 120 ? `${e.name.slice(0, 117)}…` : e.name,
      durationMs: Math.round(e.duration),
      initiatorType: e.initiatorType,
      transferSize: e.transferSize || 0,
    }))

  return {
    href: location.href,
  navigation: nav
    ? {
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
      loadMs: Math.round(nav.loadEventEnd),
      ttfbMs: Math.round(nav.responseStart - nav.requestStart),
    }
    : null,
  paint: paints.map((p) => ({ name: p.name, startTimeMs: Math.round(p.startTime) })),
  slowResources: resources,
  timingSupported: Boolean(nav || paints.length),
  }
})()