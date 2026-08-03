# puzzle-engine Specification

## Purpose

Pure TypeScript camping puzzle engine: board serialization, tent placement validation, puzzle generation, and state transitions, with no UI dependencies.

## Requirements

### Requirement: 棋盘序列化格式

引擎 SHALL 支持以二维数字数组表示棋盘，其中 `0` 表示树桩、`1` 表示帐篷、`2` 表示空地。

#### Scenario: 解析合法棋盘
- **WHEN** 引擎接收到一个 6×6 的二维数组且仅包含 0、1、2
- **THEN** 引擎 SHALL 将其转换为内部游戏状态，树桩位置固定，帐篷位置可变

### Requirement: 树桩与帐篷的一一对应

引擎 SHALL 验证：每个已放置帐篷必须邻接至少一个树桩；完成状态下每个树桩必须邻接恰好一个帐篷，且每个帐篷邻接恰好一个树桩。

#### Scenario: 有效完成状态
- **WHEN** 所有帐篷都与唯一树桩四邻域配对，且没有多余帐篷
- **THEN** `isSolved` SHALL 返回 `true`

#### Scenario: 帐篷未邻接任何树桩
- **WHEN** 棋盘上存在一个帐篷，其上下左右均不存在树桩
- **THEN** `findViolations` SHALL 报告该帐篷为孤立帐篷

### Requirement: 帐篷互不相邻

引擎 SHALL 验证：任意两个帐篷不能处于八邻域（上下左右及四个对角）。

#### Scenario: 两个帐篷对角相邻
- **WHEN** 两个帐篷分别位于 `(r, c)` 和 `(r+1, c+1)`
- **THEN** `findViolations` SHALL 报告帐篷相邻违规

#### Scenario: 两个帐篷间隔一格
- **WHEN** 两个帐篷分别位于 `(r, c)` 和 `(r, c+2)`
- **THEN** `findViolations` SHALL 不报告相邻违规

### Requirement: 行列帐篷计数

引擎 SHALL 跟踪并验证每行、每列的帐篷数量是否等于该谜题给定的目标值；实时验证时仅报告超出，完成判定时额外检查不足。

#### Scenario: 行内帐篷数超过目标
- **WHEN** 某行已放置帐篷数大于 `rowTargets` 中对应值
- **THEN** `findViolations` SHALL 报告该行计数违规

#### Scenario: 完成时行列计数均匹配
- **WHEN** 所有行和列的帐篷数均等于目标值
- **THEN** `isSolved` SHALL 返回 `true`

### Requirement: 谜题生成

引擎 SHALL 能够根据给定棋盘尺寸和树桩数量生成谜题，生成的谜题必须包含至少一个合法解，并同时返回谜面与谜底。引擎 SHALL 同时提供唯一解生成入口 `generateUniquePuzzle`，二者均通过 `src/core/index.ts` 导出。

#### Scenario: 生成 6×6 谜题
- **WHEN** 调用生成器并指定 `size=6` 和 `treeCount=8`
- **THEN** 返回的 `Puzzle` SHALL 包含固定树桩位置、行列目标值，以及一个能使 `isSolved` 返回 `true` 的谜底帐篷布局

#### Scenario: 生成 6×6 唯一解谜题
- **WHEN** 调用 `generateUniquePuzzle` 并指定 `size=6`
- **THEN** 返回的 `Puzzle` SHALL 使 `countSolutions` 返回 `1`

### Requirement: 唯一解计数

引擎 SHALL 提供 `countSolutions(puzzle): number`，返回给定谜题的合法解数量，命中 2 时立即剪枝停止搜索。语义上只需区分 `=== 1`（唯一）与 `>= 2`（多解），不保证返回精确值大于 2。

#### Scenario: 唯一解谜题
- **WHEN** 调用 `countSolutions` 且谜题恰有一个合法解
- **THEN** SHALL 返回 `1`

#### Scenario: 多解谜题
- **WHEN** 调用 `countSolutions` 且谜题存在两个或以上合法解
- **THEN** SHALL 在找到第 2 个解后立即剪枝并返回 `2`

#### Scenario: 无解谜题
- **WHEN** 调用 `countSolutions` 且谜题无任何合法解
- **THEN** SHALL 返回 `0`

### Requirement: 唯一解生成

引擎 SHALL 提供 `generateUniquePuzzle(options)`，返回 `countSolutions === 1` 的谜题。生成失败（达到 `maxAttempts` 仍未命中唯一解）时 SHALL 抛出错误。现有 `generatePuzzle` SHALL 保持不变，继续返回「至少一个合法解」的谜题。

#### Scenario: 生成唯一解谜题
- **WHEN** 调用 `generateUniquePuzzle` 并成功找到 `countSolutions === 1` 的谜题
- **THEN** 返回的 `Puzzle` SHALL 满足 `countSolutions(puzzle) === 1`，且 `Puzzle.solution` 能让 `isSolved` 返回 `true`

#### Scenario: 生成失败
- **WHEN** 调用 `generateUniquePuzzle` 在 `maxAttempts` 次尝试内未命中唯一解
- **THEN** SHALL 抛出包含尝试次数的错误，不返回部分结果

#### Scenario: 既有生成入口语义不变
- **WHEN** 调用 `generatePuzzle(options)`
- **THEN** 行为 SHALL 与引入本 change 前一致，仅保证「至少一个合法解」，不做唯一性校验

### Requirement: 状态转换

引擎 SHALL 提供纯函数用于放置或移除帐篷，返回新的游戏状态而不修改原状态。

#### Scenario: 在空地放置帐篷
- **WHEN** 对空单元格调用 `toggleTent`
- **THEN** 返回的新状态中该位置为帐篷，原状态保持不变

#### Scenario: 移除已放置帐篷
- **WHEN** 对已存在帐篷的单元格调用 `toggleTent`
- **THEN** 返回的新状态中该位置为空地，原状态保持不变

### Requirement: 应用谜底

引擎 SHALL 提供纯函数 `applySolution`，将谜题的谜底帐篷位置应用到 `GameState`，返回新状态而不修改原状态。

#### Scenario: 应用合法谜底
- **WHEN** 调用 `applySolution(state, puzzle)` 且 `puzzle.solution` 为该谜题的合法帐篷布局
- **THEN** 返回的新状态中，所有 `solution` 指向的位置均为帐篷，原 `state` 保持不变

#### Scenario: 谜底覆盖已有帐篷
- **WHEN** 调用 `applySolution(state, puzzle)` 且当前 `state` 中已有部分帐篷
- **THEN** 返回的新状态 SHALL 以 `puzzle.solution` 为准，覆盖原帐篷布局，不含任何非谜底位置的帐篷

### Requirement: 无 UI 依赖

`src/core/` 中的所有模块 SHALL 不引用任何浏览器或 DOM API。

#### Scenario: 在 Node.js 测试环境中运行引擎
- **WHEN** 在仅包含 TypeScript 运行时的环境中导入 `src/core/index.ts`
- **THEN** 所有验证、生成、状态转换函数 SHALL 正常工作，不抛出 DOM 相关错误
