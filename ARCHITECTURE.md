# ARCHITECTURE.md

这份文件是系统的顶层地图。它应该保持简短，只提供最关键的结构信息，并把更深的内容指向其他文档。

## 系统形态

- 产品：`camping-master`
- 主用户流程：玩家打开网页 → 按难度从离线题库抽题（默认初级）→ 点击空地放置/移除帐篷 → 实时查看行列提示与违规反馈 → 达成目标后看到完成提示并可点「下一题」
- 运行面：浏览器端 Web 页面（HTML + CSS + TypeScript），零后端
- 产品行为真相来源：`docs/product-specs/`

## 领域地图

| 领域 | 负责什么 | 主要入口 | 对应规格 |
|------|---------|---------|---------|
| `puzzle-engine` | 露营谜题核心逻辑：棋盘表示、规则验证、谜题生成、状态转换 | `src/core/index.ts` | `docs/product-specs/puzzle-engine.md` |
| `puzzle-solver` | 谜题逻辑求解与难度评分：确定性规则集 + 分支计数，产出 `difficultyScore` | `src/core/solver.ts` | `docs/product-specs/puzzle-solver.md` |
| `puzzle-bank` | 离线题库与只读读取层：三档唯一解 JSON + 查询/抽题，solution 按需派生 | `src/puzzles/index.ts` | `docs/product-specs/puzzle-bank.md` |
| `web-ui` | 基于 DOM + CSS Grid 的可视化与点击交互 | `src/ui/main.ts` | `docs/product-specs/web-ui.md` |
| `leaderboard` | 本地排行榜：localStorage 双 key 持久化（玩家档案 + 单题分桶成绩）、纯函数排名、命名/改名 | `src/leaderboard/rank.ts` + `src/leaderboard/store.ts` | `docs/product-specs/leaderboard.md` |

## 分层模型

用固定方向的分层模型，避免 agent 临场发明架构：

`Types -> Config -> Repo -> Service -> Runtime -> UI`

本项目实际映射：

- **Types**: `src/core/types.ts` 定义 `CellValue`、`Board`、`Puzzle`、`GameState` 等跨层数据结构；`src/leaderboard/types.ts` 定义排行榜数据结构
- **Config**: 当前无运行时配置层；尺寸与树桩数由入口调用参数决定
- **Repo**: `src/puzzles/` 只读离线题库（`data/*.json` + `index.ts` 纯函数读取层）；`src/leaderboard/store.ts` 为唯一持久化写入适配层（localStorage），UI 不直接触碰浏览器存储
- **Service**: `src/core/board.ts`、`src/core/validator.ts`、`src/core/generator.ts`、`src/core/solver.ts`、`src/core/game.ts` 提供纯逻辑服务；`src/leaderboard/rank.ts` 提供排行榜纯函数排名
- **Runtime**: `src/ui/main.ts` 初始化游戏并驱动主循环，结算成绩、弹命名框
- **UI**: `src/ui/html-renderer.ts`、`src/ui/event-handler.ts`、`src/ui/leaderboard-view.ts` 负责渲染与事件转发

跨领域关注点应该通过明确的 provider 或 adapter 边界进入，而不是直接跨层穿透。

## 硬性依赖规则

- 低层不能依赖高层。`src/core/` 不引用任何 DOM/Browser API。
- UI 不能绕过 runtime 或 service 契约。`src/ui/` 仅通过 `src/core/index.ts` 暴露的 API 驱动。
- 数据访问必须通过 repo 或等价 adapter 进入；题库经 `src/puzzles/index.ts` 只读读取层访问，UI 不直接 import JSON；localStorage 读写只能经 `src/leaderboard/store.ts` 适配层进入，UI 不直接触碰浏览器存储。
- 共享 util 必须保持通用，不能慢慢堆成领域逻辑垃圾桶。
- 新依赖要在对应 plan 或 design doc 里说明理由。

## 横切接口

| 关注点 | 允许的边界 | 备注 |
|-------|-----------|------|
| 日志与 tracing | 当前未集中处理；调试期允许 `console.error` | 后续若规模扩大需引入结构化日志 |
| Auth | 无 | 纯本地页面，无认证 |
| 外部 API | 无 | 纯本地页面，无外部调用 |
| Feature flags | 无 | v1 无功能开关 |

## 当前热点

- `src/core/generator.ts`：回溯生成逻辑是后续调整难度与唯一解的核心区域
- `src/ui/` 与 `src/core/` 的边界：需持续检查 UI 不直接实现规则判断
- `src/leaderboard/`：首个持久化写入边界，需持续检查 localStorage 只经 `store.ts` 进入；计时不暂停（切 tab 仍计时）是已知限制

## 变更检查

当你修改了会影响架构的代码：

1. 如果领域地图或允许边界变了，就更新这份文件。
2. 如果背后的设计理由变了，就更新 `docs/design-docs/` 里的相关文档。
3. 如果规则应该机械执行，就补一个可执行检查。

## 待确认清单

- 是否需要把 `index.html` / `style.css` 纳入架构分层描述
- 是否需要为 `src/ui/` 增加适配器层以支持未来迁移到 Canvas/SVG
