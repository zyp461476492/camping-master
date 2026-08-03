# puzzle-engine Specification

## ADDED Requirements

### Requirement: 应用谜底

引擎 SHALL 提供纯函数 `applySolution`，将谜题的谜底帐篷位置应用到 `GameState`，返回新状态而不修改原状态。

#### Scenario: 应用合法谜底

- **WHEN** 调用 `applySolution(state, puzzle)` 且 `puzzle.solution` 为该谜题的合法帐篷布局
- **THEN** 返回的新状态中，所有 `solution` 指向的位置均为帐篷，原 `state` 保持不变

#### Scenario: 谜底覆盖已有帐篷

- **WHEN** 调用 `applySolution(state, puzzle)` 且当前 `state` 中已有部分帐篷
- **THEN** 返回的新状态 SHALL 以 `puzzle.solution` 为准，覆盖原帐篷布局，不含任何非谜底位置的帐篷
