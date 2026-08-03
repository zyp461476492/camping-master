---
name: generate-architecture
description: 首次初始化或架构漂移时，从项目代码实证生成/校准 ARCHITECTURE.md。Use when ARCHITECTURE.md contains unfilled placeholders or is out of sync with code.
allowed-tools: Read,Glob,Grep,Bash
metadata:
  author: create-harness
  version: "1.0"
---

<!-- 同步源：agents/{opencode,cline}/.../generate-architecture/SKILL.md
     指令体必须一致，仅 frontmatter 按 agent 适配。修改任一需同步另一。 -->

# Generate Architecture

从项目代码实证生成或校准 `ARCHITECTURE.md`，让它贴合本项目真实结构，而不是停留在占位符骨架。

## 何时运行

满足以下任一条件即运行：

- `ARCHITECTURE.md` 含未填充占位符：`{{core_flow}}`、`{{runtime_face}}`、`[domain-a]`、`[domain-b]`、`[职责]`、`[spec path]`、`[provider / utility path]`、`[最难安全修改的区域]` 等（首次初始化状态）。
- `ARCHITECTURE.md` 与当前代码明显不符（架构漂移）。
- 用户显式要求生成或刷新架构文档。

## 工作原则

- **实证优先**：每条结论必须带证据（`file:line`）。读不到证据的字段标 `[需确认]`，不要编造。
- **只读侦察**：全程只读项目文件，唯一写操作是 `ARCHITECTURE.md` 本身。
- **不越界**：不修改业务代码，不补产品 spec（那是 openspec 的事）。

## 阶段一：侦察

按下表逐项收集，每条记录证据路径。侦察动作映射到本 agent 的文件读取、内容搜索、目录列举、命令执行能力。

| ARCHITECTURE.md section | 侦察动作 | 产出字段 |
|---|---|---|
| 系统形态-产品名 | 读 manifest（package.json / go.mod / Cargo.toml / pyproject.toml / pom.xml）的 name、description | `product_name` |
| 系统形态-运行面 | 找入口特征：`createServer` / `express()` / `process.argv` / `commander` / `main()` | `runtime_face`（CLI / Web / 服务 / 库） |
| 系统形态-主用户流程 | 读 README 与入口文件主流程 | `core_flow` |
| 领域地图 | 扫顶层目录 + 路由/命令注册点（`router.` / `app.` / `command(`） | 领域 / 职责 / 主要入口 |
| 分层模型 | 把实际目录映射到 `Types -> Config -> Repo -> Service -> Runtime -> UI` 六层 | 每层落点 + 缺失层 |
| 硬性依赖规则 | 实证 import 方向：低层是否引高层 | 把通用规则改成项目实证版 |
| 横切接口 | 找 logger / auth / http client / feature flag | 横切表的真实 path |
| 当前热点 | 找 TODO/FIXME 密集区、测试最稀疏区 | 难改 / 薄弱区 |

## 阶段二：填充

- **骨架来源**：若项目已有 `ARCHITECTURE.md`，在其上填充；若没有，使用与 `generator/templates/root/ARCHITECTURE.md` 对齐的骨架（见下方内联骨架）。
- **分层模型是对齐 lens**：把项目实际结构往六层上映射，识别哪层缺失或越界，不要照抄通用箭头。
- **硬性依赖规则要实证**：从项目的 import/依赖关系验证规则是否成立，把不成立的改写成项目真实情况。
- **增量更新**：已存在的 `ARCHITECTURE.md` 只改实证过时或缺失的 section，保留人工写过的内容（如「当前热点」已有人写则不覆盖）。
- 把无法从代码确定的字段标 `[需确认]`，并在文末「待确认清单」列出。

### 内联骨架（项目无 ARCHITECTURE.md 时使用）

```markdown
# ARCHITECTURE.md

这份文件是系统的顶层地图。它应该保持简短，只提供最关键的结构信息，并把更深的内容指向其他文档。

## 系统形态

- 产品：`<product_name>`
- 主用户流程：`<core_flow>`
- 运行面：`<runtime_face>`
- 产品行为真相来源：`docs/product-specs/`

## 领域地图

| 领域 | 负责什么 | 主要入口 | 对应规格 |
|------|---------|---------|---------|
| `<domain>` | `<职责>` | `<模块 / 路由 / 命令>` | `<spec path>` |

## 分层模型

`Types -> Config -> Repo -> Service -> Runtime -> UI`

跨领域关注点应该通过明确的 provider 或 adapter 边界进入，而不是直接跨层穿透。

## 硬性依赖规则

- 低层不能依赖高层。
- UI 不能绕过 runtime 或 service 契约。
- 数据访问必须通过 repo 或等价 adapter 进入。
- 共享 util 必须保持通用，不能慢慢堆成领域逻辑垃圾桶。
- 新依赖要在对应 plan 或 design doc 里说明理由。

## 横切接口

| 关注点 | 允许的边界 | 备注 |
|-------|-----------|------|
| 日志与 tracing | `<provider / utility path>` | `<规则>` |
| Auth | `<provider path>` | `<token/session 规则>` |
| 外部 API | `<client 或 provider path>` | `<限流 / 重试原则>` |
| Feature flags | `<flag boundary>` | `<归属>` |

## 当前热点

- `<最难安全修改的区域>`
- `<边界最弱或测试最脆的区域>`

## 变更检查

1. 如果领域地图或允许边界变了，就更新这份文件。
2. 如果背后的设计理由变了，就更新 `docs/design-docs/` 里的相关文档。
3. 如果规则应该机械执行，就补一个可执行检查。

## 待确认清单

- `<待人工确认的项目>`
```

## 阶段三：自检

- 反向验证每条「硬性依赖规则」：用搜索确认低层是否真的没有 import 高层。
- 检查领域地图每个「主要入口」是否真实存在。
- 确认所有占位符已被替换或标为 `[需确认]`。
- 把仍无法实证的项整理进文末「待确认清单」，交给用户。

## 完成后

- 简述本次填充了哪些 section、依据是什么。
- 列出「待确认清单」请用户确认。
- 提醒用户：架构变化时应重新运行本 skill 校准。
