## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: 谜题生成

引擎 SHALL 能够根据给定棋盘尺寸和树桩数量生成谜题，生成的谜题必须包含至少一个合法解，并同时返回谜面与谜底。引擎 SHALL 同时提供唯一解生成入口 `generateUniquePuzzle`，二者均通过 `src/core/index.ts` 导出。

#### Scenario: 生成 6×6 谜题
- **WHEN** 调用生成器并指定 `size=6` 和 `treeCount=8`
- **THEN** 返回的 `Puzzle` SHALL 包含固定树桩位置、行列目标值，以及一个能使 `isSolved` 返回 `true` 的谜底帐篷布局

#### Scenario: 生成 6×6 唯一解谜题
- **WHEN** 调用 `generateUniquePuzzle` 并指定 `size=6`
- **THEN** 返回的 `Puzzle` SHALL 使 `countSolutions` 返回 `1`