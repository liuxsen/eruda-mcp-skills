---
name: eruda-mobile-inspect
description: >-
  用 eruda-ai MCP 拉取真机 console，解析 H5/WebView API 明文（Network 常为密文）、布局问题与 Cookie。
  用户提到加密 API、解密数据、Native-HTTP、console 请求参数、移动端布局、Cookie 会话、
  真机 eruda 或 MCP 日志检视时使用。
disable-model-invocation: true
---

# 移动端调试 · 控制台检视（eruda-ai MCP）

来源：[eruda-mcp-skills](https://github.com/liuxsen/eruda-mcp-skills) — **`npx skills add liuxsen/eruda-mcp-skills`** 安装（套件含本目录）。

**Eruda MCP 工作流的一部分：** 与 **`eruda-mcp-workflow`** 一并安装。断连、无会话或 relay 服务端日志 → 先走 **eruda-mcp-workflow**。本 Skill 负责 **已连接后**：API / 布局 / Cookie 分析。

## 何时使用

| 需求 | 模式 |
| --- | --- |
| 明文请求/响应（应用内 AES；Network 不可读） | **API 模式** |
| 元素布局 / 样式 | **Style 模式** |
| Cookie / session 是否存在 | **Cookie 模式** |

工具与接线：[references/mcp-prereq.md](references/mcp-prereq.md)。Console 约定：[references/console-markers.md](references/console-markers.md)。

## 前置条件

1. `list_sessions` → 选 **connected** 的 `sessionId`
2. 请用户在真机上 **复现**（否则无新 console）
3. `get_events`：`types=console`，`limit` 200–500；增量 `since`（上一轮最大 `ts`）；用 `q` 过滤

优先用 **`get_network`** 取 Native-HTTP 对；旧版 console 可对 `get_events` 输出跑 `parse-console-api.mjs`。

---

## API 模式（加密流量）

### 交付物模板

输出 **Markdown 表格 + 每个 API 一节** — 禁止整页原始事件：

```markdown
# API 快照 · {sessionId} · {pageUrl 如有}

| 时间 | API | 业务码 | 摘要 |
| --- | --- | --- | --- |
| … | /api/… | 0 | … |

## `{path 或 url}`

### 请求（明文）
（来自 request config / Native-HTTP input.params 的 JSON 或表）

### 响应（明文）
（`decrypted data` / Native-HTTP output 含 `code`、`msg`、`data`）

### 备注
（403 session、加密白名单跳过等）
```

### 步骤

1. `get_events`（console）
2. 优先用脚本：

```bash
node .cursor/skills/eruda-mobile-inspect/scripts/parse-console-api.mjs \
  --stdin < events.json
```

`events.json` 为 `get_events` 完整 JSON（或仅 `{ "events": [...] }`）。

3. 脚本缺行时按 [console-markers.md](console-markers.md)
4. **脱敏：** session、token、手机、证件 → 截断或 `[redacted]`；密钥只报存在/长度

### 识别

- **legacy axios**（`request config:` → `decrypted data:`）
- **Native-HTTP 分组**（SSR / composable）：`[Native-HTTP]` → `input` / `output`

---

## Style 模式

1. 确认选择器或要 inspect 的控件
2. **`inspect_selector`**（优先 — 避免任意 eval）：

```json
{
  "sessionId": "<connected>",
  "selector": ".your-selector",
  "index": 0
}
```

响应含 `rect`、布局相关 `computed`、`ancestors`、`children`、`stackAtCenter`（命中测试/遮挡）、`matchCount` / `matchesPreview`。

3. 输出：**意图 vs 实际 computed** + 一条修复（class / token / safe area）；若 `stackAtCenter[0]` 不是目标，说明遮挡
4. 多匹配：调 `index` 或用 `matchesPreview`；必要时 `execute_script`

---

## Cookie 模式

1. `execute_script`：

```javascript
return (() => {
  const raw = document.cookie || ''
  const pairs = raw.split(';').map((s) => s.trim()).filter(Boolean)
  const keys = pairs.map((p) => p.split('=')[0])
  return { cookieCount: pairs.length, keys, documentCookieLength: raw.length }
})()
```

2. Bridge 会话：仅非生产且用户同意；聊天中禁止粘贴完整 session 串
3. `get_network` 里 Cookie 头常被 relay **脱敏** — 勿依赖 network 取 Cookie 明文

---

## 禁止

- 无 live 会话却编造 API 参数
- 把加密线上文当明文展示
- 单次回复超过 3 个 API 仍粘贴完整 JSON（用表格 + 单节展开）

## 维护者 evals

见 `evals/evals.json` 示例用户话术。