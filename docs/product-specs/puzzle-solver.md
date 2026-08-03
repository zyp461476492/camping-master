# puzzle-solver 产品规格

## 概述

`puzzle-solver` 是露营（Tents and Trees）谜题的逻辑求解与难度评分能力，纯 TypeScript、无 UI 依赖。求解器不依赖 `puzzle.solution`，仅靠棋盘、树桩与行列目标推断完整解，并返回所需的「分支回退」次数作为难度信号。本领域是离线题库与关卡选择（见 `docs/design-docs/levels-and-difficulty.md` 切片 C2）的前置能力。

## 逻辑求解器

引擎提供 `solveLogically(puzzle): SolverResult`，按确定性规则集（行满 / 列满 / 邻接冲突 / 孤立必排 / 树桩唯一候选 / 行列必满 / 配对锁定）与「最约束优先」的分支回退逐步求解。`SolverResult` 包含布尔 `solved`、`Position[]` 解以及 `branchCount` 数值。

### 纯逻辑可解题

当谜题可仅靠确定性规则集解出时，`SolverResult.solved` 应为 `true`，`tents` 为完整合法解，`branchCount` 应为 `0`。

### 需要分支回退

当规则穷尽后仍有候选格时，求解器按候选最少的树桩位置分支并递归求解；`SolverResult.branchCount` 等于求解过程中累计进入的分支点次数。若最终解出，`solved` 为 `true` 且 `tents` 为合法解。

### 求解失败

当谜题无解（如相邻树桩导致帐篷必然冲突）时，`SolverResult.solved` 应为 `false`，`tents` 为空数组，`branchCount` 为正无穷。求解器有最大递归深度限制（64），超出时同样返回该失败形态。

## 难度评分

引擎提供 `difficultyScore(puzzle): number`，返回仅靠逻辑求解该谜题所需的分支回退次数，等于 `solveLogically(puzzle).branchCount`，与玩家主观难度体感正相关。

### 纯逻辑题评分为零

当谜题可由确定性规则集全程解出时，`difficultyScore` 应返回 `0`。

### 需要回溯的题评分大于零

当谜题需在求解过程中进入分支点时，`difficultyScore` 应返回大于 `0` 的数值，分支次数越多数值越高。

## 求解器无 UI 依赖

`src/core/solver.ts` 中的所有模块不引用任何浏览器或 DOM API。

### 在 Node.js 测试环境中运行求解器

在仅包含 TypeScript 运行时的环境中导入 `src/core/index.ts` 暴露的 `solveLogically` 与 `difficultyScore` 时，所有调用应正常工作，不抛出 DOM 相关错误。

## 求解器公共导出

`src/core/index.ts` 导出 `countSolutions`、`generateUniquePuzzle`、`solveLogically`、`difficultyScore`，以及 `SolverResult` 类型，作为 UI 与离线脚本调用求解与评分能力的唯一入口；外部模块不应直接 deep import `solver.js`。
