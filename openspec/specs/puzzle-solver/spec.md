# puzzle-solver Specification

## Purpose

Pure TypeScript logical solver and difficulty scoring for camping puzzles, with no UI dependencies. (TBD: refine as implementation evolves.)

## Requirements

### Requirement: 逻辑求解器

引擎 SHALL 提供 `solveLogically(puzzle): SolverResult`，按确定性规则集与「最约束优先」分支回退逐步求解，不依赖 `puzzle.solution`。`SolverResult` SHALL 包含布尔 `solved`、`Position[]` 解以及 `branchCount` 数值。

#### Scenario: 纯逻辑可解题
- **WHEN** 调用 `solveLogically` 且谜题可仅靠确定性规则集解出
- **THEN** `SolverResult.solved` SHALL 为 `true`，`tents` 为完整合法解，`branchCount` SHALL 为 `0`

#### Scenario: 需要分支回退
- **WHEN** 调用 `solveLogically` 且规则穷尽后仍有候选格
- **THEN** `SolverResult.branchCount` SHALL 等于求解过程中进入分支点的累计次数；若最终解出，`solved` 为 `true` 且 `tents` 为合法解

#### Scenario: 求解失败
- **WHEN** 调用 `solveLogically` 且达到最大递归深度仍未解出（理论上不应出现于生成已确认有解的谜题）
- **THEN** `SolverResult.solved` SHALL 为 `false`，`tents` SHALL 为空数组，`branchCount` SHALL 为正无穷

### Requirement: 难度评分

引擎 SHALL 提供 `difficultyScore(puzzle): number`，返回仅靠逻辑求解该谜题所需的分支回退次数，等于 `solveLogically(puzzle).branchCount`，与玩家主观难度体感正相关。

#### Scenario: 纯逻辑题评分为零
- **WHEN** 调用 `difficultyScore` 且谜题可由确定性规则集全程解出
- **THEN** SHALL 返回 `0`

#### Scenario: 需要回溯的题评分大于零
- **WHEN** 调用 `difficultyScore` 且谜题需在求解过程中进入分支点
- **THEN** SHALL 返回大于 `0` 的数值，分支次数越多数值越高

### Requirement: 求解器无 UI 依赖

`src/core/solver.ts` 中的所有模块 SHALL 不引用任何浏览器或 DOM API。

#### Scenario: 在 Node.js 测试环境中运行求解器
- **WHEN** 在仅包含 TypeScript 运行时的环境中导入 `src/core/solver.ts` 与 `src/core/index.ts` 暴露的求解器与难度评分函数
- **THEN** 所有调用 SHALL 正常工作，不抛出 DOM 相关错误

### Requirement: 求解器公共导出

`src/core/index.ts` SHALL 导出 `countSolutions`、`generateUniquePuzzle`、`solveLogically`、`difficultyScore`，以及 `SolverResult` 类型，作为 UI 与离线脚本调用求解与评分能力的唯一入口。

#### Scenario: 从 core index 调用求解器
- **WHEN** 外部模块从 `src/core/index.ts` 导入 `solveLogically` 与 `difficultyScore`
- **THEN** 导入 SHALL 成功且回退到 `src/core/solver.ts` 实现，外部模块不应直接 deep import `solver.js`
