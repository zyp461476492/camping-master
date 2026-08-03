# puzzle-bank 产品规格

## 概述

`puzzle-bank` 是固定 6×6 的离线谜题题库与只读读取层，按难度分初级 / 中级 / 高级三档，为 Web UI 提供稳定可复现的唯一解谜题。设计依据见 `docs/design-docs/levels-and-difficulty.md`，实操文档见 `src/puzzles/README.md`。

## 题库结构

题库以 JSON 形式存放于 `src/puzzles/data/`，按难度分 `beginner.json`、`intermediate.json`、`advanced.json` 三份，每档恰好 30 条。每条记录包含 `id`、`size`（固定 6）、`trees`、`rowTargets`、`colTargets`、`difficulty` 六个字段，不存储 `solution`。`id` 按 `<beg|int|adv>-<四位序号>` 规则命名且在题库内唯一。

### 记录字段完整且无 solution

当读取题库中任意一条记录时，记录包含上述六个字段且不含 `solution` 字段。

### id 唯一且按难度前缀命名

当扫描整个题库时，所有 id 唯一，且初级以 `beg-`、中级以 `int-`、高级以 `adv-` 为前缀，序号从 `0001` 按序编排。

## 入库门槛与难度分档

每条入库谜题满足 `countSolutions === 1`（唯一解硬门槛），且 `difficulty` 字段与重新计算 `difficultyScore` 的结果一致并落在该档阈值区间内。分档阈值：初级 = 0，中级 = 1，高级 ≥ 2（2026-08-03 按 6×6 唯一解实测分布重调）。

### 每条记录唯一解

当对题库中任意一条记录调用 `countSolutions` 时，返回值为 1。

### difficulty 与重算一致且落档

当对题库中任意一条记录重新调用 `difficultyScore` 时，结果等于记录中的 `difficulty` 字段，且落在该档阈值区间内。

## 读取层 API 与 solution 按需派生

`src/puzzles/index.ts` 静态 import 三份 JSON，导出 `Difficulty` 类型与 `listByDifficulty(level)`、`getPuzzle(id)`、`randomPuzzle(level, excludeId?)` 纯函数。返回的 `Puzzle` 通过在物化时对该条记录调用一次 `solveLogically` 派生 `solution`，派生结果使 `isSolved` 返回 `true`。读取层不引入持久化或网络访问。

### 按难度列出谜题

当调用 `listByDifficulty("beginner")` 时，返回 beginner.json 全部 30 条记录物化后的 `Puzzle` 数组，每个 `Puzzle.solution` 使 `isSolved` 为 `true`。

### 按 id 查找

当调用 `getPuzzle` 传入存在的 id（如 `"int-0001"`）时，返回对应 `Puzzle`；传入不存在的 id 返回 `undefined`。

### 随机抽题可排除上一题

当调用 `randomPuzzle("advanced", "adv-0003")` 且该档题量大于 1 时，返回谜题的 id 不为 `"adv-0003"`。

## 离线再生成

`npm run gen-puzzles`（`tsx scripts/gen-puzzles.ts`）离线重新生成题库：三份 JSON 全量重写（幂等），每档恰好 30 条，id 从 `0001` 按序编号，每条满足唯一解与分档门槛；任一档凑不满则不写盘并以非零码退出。生成脚本不被运行时 bundle 引用；`src/puzzles/index.ts` 不随生成变动。

### 脚本不进入运行时

当构建产品 bundle（`npm run build`）时，bundle 只包含 JSON 数据与读取层，不包含生成脚本。
