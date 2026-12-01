# Default thresholds (mobile H5 / WebView)

Tune per product; these are **starting points** for severity in the deliverable table.

## Native-HTTP / H5 network

| Single call duration | Severity | Typical follow-up |
| --- | --- | --- |
| &lt; 800 ms | ok | — |
| 800–2000 ms | warn | Backend / payload / retry |
| &gt; 2000 ms | critical | Blocker UX; check serial chain |

| Aggregate (same page window) | Severity |
| --- | --- |
| P95 &gt; 1500 ms | warn |
| P95 &gt; 3000 ms | critical |

## Errors during repro

| Count | Severity |
| --- | --- |
| 0 | ok |
| 1–2 | warn |
| 3+ or same stack repeat | critical |

## Page timing (execute_script)

| Metric | warn | critical |
| --- | --- | --- |
| `domContentLoaded` (navigation) | &gt; 2.5 s | &gt; 5 s |
| `load` event end | &gt; 5 s | &gt; 8 s |
| Slow resource (single) | &gt; 1 s | &gt; 3 s |

## Long tasks

| Finding | Severity |
| --- | --- |
| Any task &gt; 100 ms during tap | warn |
| Sum &gt; 300 ms in 3 s after tap | critical |
| Overlaps slowest Native &gt; 1 s | critical (likely main-thread + bridge) |