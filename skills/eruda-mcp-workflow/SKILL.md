---
name: eruda-mcp-workflow
description: >-
  eruda-server + eruda-ai MCP 全链路：list_sessions、get_events、query_app_logs，
  下行 inspect/eval/reload。业务排障分流到 eruda-mobile-inspect（加密 API 明文、布局、Cookie）
  或 eruda-mobile-performance（慢请求、卡顿、页面计时）。
  用户提到 eruda 中继、MCP 断连、服务端日志、会话无日志或 eruda-server 能力时使用。
---

# Eruda MCP 工作流（开发 → AI → 服务端 → 真机）

从 **eruda-server Dashboard → `#/skills`** 下载 Skill；能力目录：**`GET /api/ai/capabilities`**。

## 安装（skills CLI，含多个目录）

在 Dashboard **AI 技能**页复制 `npx skills add` 命令，或执行：

```bash
npx skills add liuxsen/eruda-mcp-skills --skill eruda-mcp-workflow eruda-mobile-inspect eruda-mobile-performance --agent cursor -y
```

将 `--agent cursor` 换成你的客户端（`claude-code`、`codex`、`copilot`、`windsurf` 等）。加 `-g` 可装到用户级。本地开发可用本仓库路径替代 `liuxsen/eruda-mcp-skills`。

| 目录 | 职责 |
| --- | --- |
| **`eruda-mcp-workflow/`**（本 Skill） | 接线、MCP 配置、断连/空日志、`query_app_logs` |
| **`eruda-mobile-inspect/`** | 已连接后：**API 明文**、**布局**、**Cookie**（H5 / SSR / WebView） |
| **`eruda-mobile-performance/`** | 已连接后：**慢 Native/fetch**、**错误**、**页面计时**、**卡顿** |

## Skill 分流

| 用户意图 | 本 Skill | **eruda-mobile-inspect** | **eruda-mobile-performance** |
| --- | --- | --- | --- |
| MCP / wss 不通、无会话 | 步骤 1–4 | — | — |
| relay 503、持久化、服务崩溃 | `query_app_logs` | — | — |
| 有会话日志但要结论 | `list_sessions` + 扫一眼 | **API / Style / Cookie** 模式 | **Network / Page / Jank** 模式 |
| 加密 API、解密数据、Native-HTTP | — | API 模式 | — |
| 布局错位、选择器 | — | Style 模式 | — |
| Cookie / session 是否存在 | — | Cookie 模式 | — |
| 登录慢、卡顿、白屏、P95 | — | — | Network / Page 计时 |
| 点击后界面冻结、长任务 | — | — | Jank 模式 |

**顺序：** 在此确认 **已连接** 且有新事件 → 再按 **eruda-mobile-inspect** 或 **eruda-mobile-performance** 产出（表格、脱敏；禁止整页 JSON）。

## 数据流

1. 开发者打开带 eruda-ai 的 H5；Eruda → MCP → `wss://…/eruda-mcp/ws`。
2. Bridge 经 WebSocket 上行 console/error/network；eruda-server 写 JSONL + 内存查询。
3. AI 通过 eruda-ai MCP（stdio）→ HTTP **`/api/...`** 拉事件或下行命令（eval / inspect / reload）。
4. Relay Winston（`logs/app-*.log`）仅用于 **`query_app_logs`** — 不是会话 `get_events`。

## 分诊顺序

| 步骤 | 动作 | 失败时 |
| --- | --- | --- |
| 1 | `list_sessions`，选 `connected: true` | 查 wss URL、局域网 IP，先在 Eruda 里连接 |
| 2 | `get_session_summary` | 深挖 error / network 失败 |
| 3 | `get_events` / `get_network` | 无新日志 → 请用户复现；用 `since`；明文/布局/Cookie → mobile-inspect |
| 4 | `query_app_logs` | 503/504、写入失败、relay 崩溃线索 |
| 5 | `inspect_selector` / `execute_script` / `run_command` | 复现或 DOM 证据 |

会话内搜索：`get_events` 的 `q`（空白分词 AND）。更早历史：`before`（时间戳）。

## MCP 配置

按平台从 Dashboard `#/skills` 复制 JSON，或 `GET /api/ai/agents`。

`ERUDA_AI_RELAY_URL` 必须能访问源站根路径的 **`/api`**。

各平台路径：[references/agent-platforms.md](references/agent-platforms.md)（英文参考）。

## 工具（摘要）

见 [references/capabilities-summary.md](references/capabilities-summary.md) 与线上 `GET /api/ai/capabilities`。

| 工具 | 典型用途 |
| --- | --- |
| `list_sessions` | 找 sessionId |
| `get_events` | 真机 console / 错误 |
| `get_network` | Native-HTTP 明文对 |
| `get_session_summary` | 快速分诊 |
| `query_app_logs` | Relay 服务端日志 |
| `inspect_selector` | 布局 / 样式 |
| `execute_script` | 受控 eval |
| `run_command` | reload / navigate |
| `clear_session_events` | 清空脏缓冲（须用户同意） |

## Dashboard 与 MCP

- **Dashboard**（`#/sessions`）：人工 tail、SSE、`q` 搜索、清会话。
- **MCP + Skill**：自动读日志、解析 API、给出修复建议。

## 禁止

- 无已连接会话却声称有真机日志
- 把 `query_app_logs` 当业务 API 响应
- 未经用户同意调用 `clear_session_events`