# puzzle-bank Specification

## Purpose

Offline puzzle bank for the camping puzzle: fixed 6×6 unique-solution puzzles in three difficulty tiers (beginner / intermediate / advanced), stored as JSON with a read-only accessor layer. Provides stable, reproducible puzzles to the Web UI; solutions are derived on demand, never stored.

## Requirements

### Requirement: 题库记录结构与难度分档

题库 SHALL 以 JSON 形式存放于 `src/puzzles/data/`，按难度分 `beginner.json`、`intermediate.json`、`advanced.json` 三份。每条记录 SHALL 包含 `id`、`size`（固定 6）、`trees`、`rowTargets`、`colTargets`、`difficulty` 字段，SHALL NOT 存储 `solution`。`id` SHALL 按 `<beg|int|adv>-<四位序号>` 规则命名且在题库内唯一。分档阈值：初级 difficultyScore 0，中级 1，高级 ≥2。

#### Scenario: 记录字段完整且无 solution

- **WHEN** 读取题库中任意一条记录
- **THEN** 记录 SHALL 包含 id、size=6、trees、rowTargets、colTargets、difficulty 六个字段
- **THEN** 记录 SHALL NOT 包含 solution 字段

#### Scenario: id 唯一且按难度前缀命名

- **WHEN** 扫描整个题库
- **THEN** 所有 id SHALL 唯一，且初级以 `beg-`、中级以 `int-`、高级以 `adv-` 为前缀

### Requirement: 入库门槛为唯一解

每条入库谜题 SHALL 满足 `countSolutions === 1`，且其 `difficulty` 字段 SHALL 与重新计算 `difficultyScore` 的结果一致。

#### Scenario: 每条记录唯一解

- **WHEN** 对题库中任意一条记录调用 `countSolutions`
- **THEN** 返回值 SHALL 为 1

#### Scenario: difficulty 字段与重算一致

- **WHEN** 对题库中任意一条记录重新调用 `difficultyScore`
- **THEN** 结果 SHALL 等于记录中的 `difficulty` 字段，且落在该档阈值区间内

### Requirement: 读取层 API 与 solution 按需派生

`src/puzzles/index.ts` SHALL 静态 import 三份 JSON，并导出 `Difficulty` 类型与 `listByDifficulty(level)`、`getPuzzle(id)`、`randomPuzzle(level, excludeId?)` 纯函数。返回的 `Puzzle` SHALL 通过在物化时对该条记录调用一次 `solveLogically` 派生 `solution`；派生结果 SHALL 使 `isSolved` 返回 `true`。读取层 SHALL NOT 引入持久化或网络访问。

#### Scenario: 按难度列出谜题

- **WHEN** 调用 `listByDifficulty("beginner")`
- **THEN** SHALL 返回 beginner.json 中全部记录物化后的 `Puzzle` 数组，每个 `Puzzle.solution` 使 `isSolved` 为 `true`

#### Scenario: 按 id 查找

- **WHEN** 调用 `getPuzzle` 并传入存在的 id（如 `"int-0001"`）
- **THEN** SHALL 返回对应 `Puzzle`；传入不存在的 id SHALL 返回 `undefined`

#### Scenario: 随机抽题可排除上一题

- **WHEN** 调用 `randomPuzzle("advanced", "adv-0003")` 且该档题量大于 1
- **THEN** 返回谜题的 id SHALL NOT 为 `"adv-0003"`

### Requirement: 离线生成脚本

系统 SHALL 提供 `scripts/gen-puzzles.ts`，通过 npm script `npm run gen-puzzles`（`tsx` 执行）离线运行。脚本 SHALL 用 `generateUniquePuzzle` 生成候选（treeCount=8），用 `difficultyScore` 按阈值分档，每档凑满 30 条后全量重写三份 JSON 并按序生成 id。脚本 SHALL NOT 被运行时 bundle 引用；`src/puzzles/index.ts` SHALL NOT 随生成变动。

#### Scenario: 重新生成幂等

- **WHEN** 运行 `npm run gen-puzzles`
- **THEN** 三份 JSON SHALL 被全量重写，每档恰好 30 条，id 从 `0001` 按序编号，且每条满足唯一解与分档门槛

#### Scenario: 脚本不进入运行时

- **WHEN** 构建产品 bundle（`npm run build`）
- **THEN** bundle SHALL 只包含 JSON 数据与读取层，不包含生成脚本
