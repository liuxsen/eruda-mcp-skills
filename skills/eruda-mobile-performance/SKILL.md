---
name: eruda-mobile-performance
description: >-
  用 eruda-ai MCP 衡量移动端 H5/WebView 性能：慢 Native-HTTP 与 fetch/XHR、页面加载计时、
  错误与可选页内 Web Vitals。用户提到卡顿、掉帧、慢 API、白屏、LCP/FCP、长任务、
  登录慢或 eruda 性能时使用。
disable-model-invocation: true
---

# 移动端调试 · 性能（eruda-ai MCP）

来源：[eruda-mcp-skills](https://github.com/liuxsen/eruda-mcp-skills) — 与 **`eruda-mcp-workflow`** 捆绑（`npx skills add liuxsen/eruda-mcp-skills`）。

**Eruda MCP 工作流的一部分：** 先经 **eruda-mcp-workflow** 确认 **已连接** 会话。分诊后若要 API 明文或布局修复，再交 **eruda-mobile-inspect**。

## 何时使用

| 现象 | 模式 |
| --- | --- |
| 慢请求、瀑布、失败调用 | **Network 模式** |
| 白屏、慢路由、重资源 | **Page 计时模式** |
| 点击后停滞 / UI 冻结 | **Jank 模式**（Long Task + 慢串行 Native） |

工具与接线：[references/mcp-prereq.md](references/mcp-prereq.md)。默认阈值：[references/performance-thresholds.md](references/performance-thresholds.md)。

## 前置条件

1. `list_sessions` → **connected** 的 `sessionId`
2. 可选：用户同意后 `clear_session_events` 获得干净窗口
3. 请用户在真机上 **复现一次**（登录、OTP、验证码、跳转）
4. 需要时并行拉数：
   - `get_events`：`types=network,error,consoleBundle`，`limit` 300–500，增量 `since`
   - `get_network`：`failedOnly=false`（Native-HTTP 对含 `ts` → `outputTs`）

---

## 交付物模板（固定）

禁止整页原始事件 JSON。使用：

```markdown
# 性能快照 · {sessionId} · {pageUrl}

| 维度 | 发现 | 严重度 |
| --- | --- | --- |
| Native-HTTP | P95 {ms} · 最慢 `{path}` | warn/critical |
| H5 network | {count} fetch/XHR · 最慢 `{url}` | … |
| Errors | {n} 未处理 / console error | … |
| Page（若采样） | FCP/LCP/DCL | … |

## 最慢调用 Top

| 来源 | 目标 | ms | code | 备注 |
| --- | --- | --- | --- | --- |
| native-http | /loan/… | 2400 | 0 | OTP 前串行 |

## 可能原因

（一段：串行 Native、主线程阻塞、SSR 资源、验证码 SDK 等）

## 建议下一步

（一条具体动作：代码路径、network strip、`inspect_selector` 或 mobile-inspect API 行）
```

---

## Network 模式

### 步骤

1. `get_events`（`network`、`error`、`consoleBundle`）+ `get_network`
2. 优先用脚本聚合：

```bash
node .cursor/skills/eruda-mobile-performance/scripts/aggregate-performance.mjs \
  --stdin < events.json \
  --network network.json
```

`events.json` = `get_events` 全文；`network.json` = `get_network` 全文（`{ "calls": [...] }`）。只关心 H5 `fetch` 时可省略 `--network`。

3. 按 [performance-thresholds.md](references/performance-thresholds.md) 标 **warn** / **critical**
4. 标 **串行链**：同 `pageUrl`，Native 路径满足 `call[i].ts < call[i-1].outputTs`（重叠间隔 &lt; 50ms）

### 来源

| 来源 | 位置 | 耗时 |
| --- | --- | --- |
| Native bridge | `get_network` → `calls[]` | `outputTs - ts` |
| H5 fetch/XHR | `get_events` → `type=network`，`phase=response` | `durationMs` |
| Bundle | `consoleBundle` `bundleKind=native-http` | `endTs - ts` |

印尼 SSR/WebView：**以 Native-HTTP 为主**；H5 `network` 常稀疏。

---

## Page 计时模式

1. 确认已连接；从最新 `meta` 或用户处记 `pageUrl`
2. `execute_script` — 用 [references/collect-page-timing.js](references/collect-page-timing.js) 片段（只拷函数体；保持返回值小）
3. 将片段输出并入快照表（FCP、DCL、load、慢 `resource` Top）

若 `navigation` 为空（SPA 软路由），用该跳转附近的 `since` 事件，勿依赖整页 load。

---

## Jank 模式

1. 复现导致 UI 冻结的点击
2. 复现前用 [references/collect-long-tasks.js](references/collect-long-tasks.js) 的 Long Task 观察片段 `execute_script`，或已装的一次性 `longtask` 缓冲
3. 用同 `since` 窗口的 **Network 模式** 对照重叠慢 Native
4. 输出：长任务数（&gt;50ms）、最大耗时、与最慢 Native 路径的重叠

---

## 禁止

- 无已连接会话或新复现窗口却报耗时
- 粘贴完整 `responsePreview` / API body（性能 Skill 只关心耗时；载荷用 mobile-inspect）
- 聊天列出超过 **10** 条慢行（脚本可内部保留更多）
- 未经用户同意在生产 `execute_script` 跑重 profiling

## 维护者 evals

见 `evals/evals.json` 示例用户话术。