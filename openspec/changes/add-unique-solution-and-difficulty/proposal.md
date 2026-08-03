## Why

当前 `generator.ts` 在 6×6 上随机生成谜题，唯一门槛是「至少一个合法解」（`assignTents` 找到一解即返回），既不校验唯一性也不量化难度。玩家无法选择关卡，复现 bug 时也定位不到具体谜题。本 change 在固定 6×6 下引入唯一解校验与难度评分能力，是后续离线题库与关卡选择 UI 的前置条件（见 `docs/design-docs/levels-and-difficulty.md` D2/D3）。

## What Changes

- 在 `src/core/generator.ts` 新增 `countSolutions(puzzle): number`：基于 `assignTents` 的回溯骨架改造，找到 2 个解立即剪枝返回，用于唯一性校验。
- 在 `src/core/generator.ts` 新增 `generateUniquePuzzle(options)`：在 `generatePuzzle` 之上加唯一性过滤，`countSolutions === 1` 才返回，否则丢弃重生成。**不删除** 现有 `generatePuzzle`，避免破坏现有「新游戏」入口。
- 在 `src/core/` 新增 `solver.ts`：`solveLogically(puzzle)` 与 `difficultyScore(puzzle): number`，按 design doc D3 的确定性规则集 + 分支计数实现。
- **不改** `isSolved`、不改 UI、不改现有「新游戏」路径。
- 新增 `tests/core/solver.test.ts` 与对应 `countSolutions` / `generateUniquePuzzle` 的单元测试。

## Capabilities

### New Capabilities

- `puzzle-solver`: 谜题逻辑求解与难度评分能力，纯 TypeScript、无 UI 依赖，包含确定性求解器、分支计数、难度评分函数。

### Modified Capabilities

- `puzzle-engine`: 「谜题生成」requirement 补充唯一解校验路径——现有「至少一个合法解」保持不变，新增「唯一解生成」requirement 与对应 scenario。`countSolutions` 作为公开 API 暴露到 `src/core/index.ts`。

## Impact

- 新增 `src/core/solver.ts`（D3 的规则集与分支计数实现）
- 修改 `src/core/generator.ts`：新增 `countSolutions`、`generateUniquePuzzle`；保留 `generatePuzzle` 不动
- 修改 `src/core/index.ts`：导出 `countSolutions`、`generateUniquePuzzle`、`solveLogically`、`difficultyScore`
- 新增 `tests/core/solver.test.ts`、扩展 `tests/core/generator.test.ts`
- 不动 `src/ui/`、`index.html`、`style.css`，不动 `validator.ts`
- 不引入新依赖、不引入 repo / 持久化层
- 答案判定语义不变：仍用 `isSolved`，见 design doc D4