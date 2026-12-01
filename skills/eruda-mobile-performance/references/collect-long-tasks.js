/**
 * One-shot Long Task sample (last ~10s buffer if PerformanceObserver ran before repro).
 * For best results, install observer once, ask user to tap, then run readout:
 *
 * execute_script (install):
 *   window.__erudaPerfLt = window.__erudaPerfLt || [];
 *   if (!window.__erudaPerfLtObs) {
 *     window.__erudaPerfLtObs = new PerformanceObserver((list) => {
 *       for (const e of list.getEntries()) {
 *         window.__erudaPerfLt.push({ start: e.startTime, duration: e.duration, name: e.name });
 *         if (window.__erudaPerfLt.length > 40) window.__erudaPerfLt.shift();
 *       }
 *     });
 *     try { window.__erudaPerfLtObs.observe({ type: 'longtask', buffered: true }); } catch (_) {}
 *   }
 *   return { installed: true };
 *
 * Then after reproduce — execute_script (readout body below):
 */
(() => {
  const buf = window.__erudaPerfLt || []
  const tasks = buf.map((t) => ({
    startMs: Math.round(t.start),
    durationMs: Math.round(t.duration),
    name: t.name,
  }))
  const total = tasks.reduce((s, t) => s + t.durationMs, 0)
  const max = tasks.reduce((m, t) => Math.max(m, t.durationMs), 0)
  return {
    href: location.href,
    longTaskCount: tasks.length,
    longTaskTotalMs: Math.round(total),
    longTaskMaxMs: Math.round(max),
    tasks: tasks.slice(-15),
    observerInstalled: Boolean(window.__erudaPerfLtObs),
  }
})()