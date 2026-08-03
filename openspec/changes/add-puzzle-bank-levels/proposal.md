# Proposal: add-puzzle-bank-levels

## Why

当前「新游戏」每次随机生成谜题，玩家无法选择难度，报 bug 也无法定位具体谜题。C1 已落地唯一解校验（`countSolutions`/`generateUniquePuzzle`）与难度评分（`solveLogically`/`difficultyScore`），本 change（设计文档 `docs/design-docs/levels-and-difficulty.md` 的 C2 切片）把这些能力变成可用的产品功能：离线题库 + 关卡选择。

## What Changes

- 新增离线题库 `src/puzzles/`：三档难度（初级/中级/高级）各 30 条唯一解谜题，JSON 数据 + 纯函数读取层，每条有稳定 id（`beg-0001` 等）。
- 新增生成脚本 `scripts/gen-puzzles.ts`，通过 `npm run gen-puzzles` 离线重新生成题库（全量重写、幂等）。
- 题库 JSON **不存 solution**：运行时对玩家抽中的当前题调一次 `solveLogically` 按需派生（每盘一次，毫秒级），判卷仍只用 `isSolved`。
- **BREAKING（UI 行为）**：「新游戏」改为从题库抽题的「换一题」；UI 不再调用 `generatePuzzle` 随机生成（core 中保留该函数供脚本与测试使用）。
- 新增关卡选择 UI：header 下方的难度分段控件（初级/中级/高级）+ 当前题 id 徽章；首次加载默认初级；同档连抽不重复上一题。
- 关卡选择 UI 多端响应式：控制条 flex 可换行 + ≤400px 窄屏断点 + 触控目标 ≥44px，桌面/平板/手机同一份 HTML/CSS 无平台分支。
- 胜利卡片增加「下一题」按钮，完成后直接流入同档下一题。

## Capabilities

### New Capabilities

- `puzzle-bank`: 离线题库的记录结构、入库门槛（唯一解 + 难度分档）、读取层 API、solution 按需派生策略与离线生成脚本行为。

### Modified Capabilities

- `web-ui`: 谜题来源从随机生成改为题库抽题；新增关卡选择控件、题号徽章、「换一题」与胜利卡「下一题」行为。

## Impact

- **代码**：新增 `scripts/gen-puzzles.ts`、`src/puzzles/`（`index.ts` + `data/*.json` + `README.md`）；修改 `src/ui/main.ts`、`src/ui/html-renderer.ts`、`index.html`、`style.css`。
- **依赖**：新增 devDependency `tsx`（离线脚本执行器；仓库当前无 TS 直接执行能力，vitest 传递的 `vite-node` 属间接依赖不采用）。
- **API**：`src/puzzles/index.ts` 导出 `Difficulty`、`listByDifficulty`、`getPuzzle`、`randomPuzzle`；core 公开 API 不变。
- **架构**：`ARCHITECTURE.md` Repo 行从「无」更新为「`src/puzzles/` 只读题库（纯 import，无写入）」；不引入持久化层。
- **文档**：`docs/product-specs/web-ui.md`、新增 `docs/product-specs/puzzle-bank.md`、`docs/QUALITY_SCORE.md` 同步。
