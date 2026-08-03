## Context

`generator.ts` 当前生成 6×6 谜题的唯一门槛是「至少一个合法解」，`assignTents` 找到一解即返回，既不校验唯一性也不量化难度。`validator.ts` 的 `isSolved` 已具备完整的规则判定能力，可作为答案判卷的唯一入口。架构硬约束（见 `ARCHITECTURE.md`）：

- `src/core/` 不引用任何 DOM/Browser API
- UI 仅通过 `src/core/index.ts` 暴露的 API 驱动，不能自行实现规则判断
- 当前无持久化层；若需数据访问要引入 repo

本 change 是关卡与难度分级方案的第一步（见 `docs/design-docs/levels-and-difficulty.md` 的切片 C1），只动 core，不改 UI、不引入题库。后续 C2（题库 + 关卡选择 UI）依赖本 change 产出的 `solveLogically` 与 `difficultyScore`。

## Goals / Non-Goals

**Goals:**
- 给 core 加唯一性校验能力（`countSolutions`）与唯一解生成入口（`generateUniquePuzzle`），不破坏现有 `generatePuzzle`
- 给 core 加逻辑求解器 `solveLogically` 与难度评分 `difficultyScore`，可直接喂入 C2 的离线生成脚本
- `countSolutions`、`generateUniquePuzzle`、`solveLogically`、`difficultyScore` 通过 `src/core/index.ts` 导出，供未来脚本与 UI 调用
- 保持 core 无 DOM 依赖、无新外部依赖、无 repo 层

**Non-Goals:**
- 不做离线题库（C2 范围）
- 不做关卡选择 UI（C2 范围）
- 不改 `isSolved` 答案判定语义（见 design doc D4）
- 不删 `generatePuzzle` / `assignTents` / `placeRandomTrees`，保留现有「新游戏」路径
- 不引入随机种子 / 可复现 PRNG（题库可复现性由 C2 的 `id` 承载，本 change 不强制）
- 不调难度阈值（本 change 只产出原始 `difficultyScore` 数值；阈值落在 C2 的分档逻辑）

## Decisions

### D1: `countSolutions` 与 `generateUniquePuzzle` 放 `generator.ts`，保留 `generatePuzzle`

`countSolutions(puzzle)`：复用 `assignTents` 的回溯骨架，但找到解不立即返回，而是计数；达到 2 立即剪枝返回（唯一性判定只需知道是否唯一）。

`generateUniquePuzzle(options)`：在 `generatePuzzle` 外套一层——`generatePuzzle` 拿到候选谜题后调 `countSolutions`，等于 1 才返回；否则重生成，受 `maxAttempts` 约束。

- 理由：与现有生成逻辑同模块、同主题；`generatePuzzle` 不动避免破坏 UI 现有「新游戏」链路。
- 备选：直接改 `generatePuzzle` 强制唯一解——会改变现有 UI 行为（生成耗时上升、可能出现重试失败），且 future change 可能需要非唯一解做实验，否决。

### D2: 求解器单列 `src/core/solver.ts`

`solveLogically(puzzle): SolverResult` 与 `difficultyScore(puzzle): number` 放新文件 `solver.ts`，不挤进 `generator.ts`。

- 理由：`generator.ts` 已有回溯骨架，再加确定性规则机和分支计数会让单一文件过长、职责混杂；`solver.ts` 与 `validator.ts`（规则）、`generator.ts`（生成）形成三角分工，各自单一主题。
- 跨文件依赖：`solver.ts` 复用 `board.ts` 的 `neighbors4`/`neighbors8`，不引用 `generator.ts`，保持低层不互相穿透。
- 备选：把 `solveLogically` 放 `validator.ts`——`validator` 主题是「判定现状是否合法」，求解是「推断未来状态」，主体不同，否决。

### D3: 确定性规则集 + 分支计数算法

求解器内部数据结构：

```
type CellStatus = "candidate" | "excluded" | "confirmed"
grid: CellStatus[][]  // 对所有非树桩格初始化为 candidate
rowCountsTents / colCountsTents: number[]   // 实时累计
```

确定性规则循环套用直到一轮无更新（详见 `docs/design-docs/levels-and-difficulty.md` D3 表）：行满 / 列满 / 邻接冲突 / 孤立必排 / 树桩唯一候选 / 行列必满 / 配对锁定。

规则穷尽后若仍有 `candidate` 格 → 选**该格候选最少的**位置分支（最约束优先），递归调用求解器；每进入一层分支 `branchCount += 1`，整个搜索树根节点的 `branchCount` 即 `difficultyScore`。

`SolverResult` 含 `solved: boolean` / `tents: Position[]` / `branchCount: number`。`difficultyScore(puzzle)` 是 `solveLogically(puzzle).branchCount` 的薄包装。

- 理由：分支计数与人脑求解体感高度吻合——纯逻辑可解题 = 0，需要试探回溯 = 高分；与 design doc D3 表的分档阈值配套。
- 备选：用「候选格总数 / 尚未确定的树桩数」等静态指标——不反映"人需要猜几次"，否决。
- 健壮性：求解器找不到解（理论上不会，因生成器已确认有解）时返回 `solved: false` 且 `branchCount = Infinity`，调用方（脚本/测试）应丢弃。

### D4: 公共 API 通过 `src/core/index.ts` 导出

`src/core/index.ts` 新增导出：`countSolutions`、`generateUniquePuzzle`（来自 `generator.ts`）与 `solveLogically`、`difficultyScore`、`SolverResult` 类型（来自 `solver.ts`）。

- 理由：复用现有「UI/脚本只能走 `index.ts`」的硬性依赖规则，不破坏分层。
- 备选：直接 deep import `src/core/solver.js`——违反 `ARCHITECTURE.md` 硬性依赖规则，否决。

### D5: 不存 / 不读 puzzle.solution 做判卷

本 change 不动 `validator.ts`，也不引入任何"对比 puzzle.solution 判答案"的路径。答案判卷仍 100% 由 `isSolved` 完成。

- 理由：唯一解题下两种判法等价，`isSolved` 不依赖题库存储完整性、更鲁棒（见 design doc D4）。
- 影响：`generateUniquePuzzle` 返回的 `Puzzle.solution` 仍保留（生成时找到的那一解），但仅作"参考解"——后续 C2 离线生成题库 JSON 时可丢弃该字段。

## Risks / Trade-offs

- **唯一解生成耗时上升** → `generateUniquePuzzle` 受 `maxAttempts` 约束；6×6 上 `countSolutions` 上限可控；脚本侧失败直接跳过。本 change 不替换 UI 现有「新游戏」入口，所以无线上耗时风险。
- **求解器在某些构造下回溯爆炸** → 6×6 上限可控；`solveLogically` 加最大递归深度限制（如 64），超出返回 `solved: false`；离线生成时丢弃。
- **`difficultyScore` 阈值未校准** → 本 change 只产出原始数值，阈值与分档逻辑留给 C2；测试只断言"纯逻辑可解题 = 0""需要回溯 > 0"，不锁死分档数值。
- **`countSolutions` 剪枝逻辑已找到 N=2 即停** → 数值语义是"是否唯一"而非"精确解数"；测试只断言 `=== 1` 与 `>= 2` 两种语义，不测 `=== 3` 等更大值。

## Migration Plan

- 无数据迁移、无 UI 流程迁移、无配置迁移。
- 引入新文件 `src/core/solver.ts`、扩展 `generator.ts` 公开 API、扩展 `src/core/index.ts` 导出。
- 现有 `generatePuzzle` 调用方（`src/ui/main.ts` 与 `tests/core/generator.test.ts`）不受影响，行为零变更。
- 回滚策略：删除新增导出与 `solver.ts`、还原 `src/core/index.ts` 与 `generator.ts`，无副作用。

## Open Questions

- 是否需要把 `solveLogically` 暴露给"提示"功能（一步提示）？—— 留给后续 change 决定，本 change 只导出原语。
- `SolverResult` 是否需要记录分支的"哪几步是猜的"用于复盘？—— 本 change 不需要，只暴露 `branchCount` 数值；若 C2 调试阈值时确实需要再加。