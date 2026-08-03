## 1. 唯一解校验

- [ ] 1.1 在 `src/core/generator.ts` 新增 `countSolutions(puzzle): number`：复用 `assignTents` 的回溯骨架，命中 2 个解立即剪枝返回；不修改 `assignTents` 本体
- [ ] 1.2 新增 `generateUniquePuzzle(options): Puzzle`：外调 `generatePuzzle` 拿候选，再调 `countSolutions` 校验唯一，否则在 `maxAttempts` 内重试；失败抛含尝试次数的错误
- [ ] 1.3 在 `src/core/index.ts` 导出 `countSolutions`、`generateUniquePuzzle`

## 2. 逻辑求解器与难度评分

- [ ] 2.1 新增 `src/core/solver.ts`：定义 `CellStatus`、`SolverResult` 类型与确定性规则集（行满 / 列满 / 邻接冲突 / 孤立必排 / 树桩唯一候选 / 行列必满 / 配对锁定）
- [ ] 2.2 实现 `solveLogically(puzzle): SolverResult`：规则循环到一轮无更新，仍剩候选格时按「候选最少格」分支，`branchCount += 1`，最大递归深度限制 64
- [ ] 2.3 实现 `difficultyScore(puzzle): number`：薄包装 `solveLogically(puzzle).branchCount`
- [ ] 2.4 `solver.ts` 只依赖 `src/core/board.ts` 的 `neighbors4`/`neighbors8` 等，不 import `generator.ts` 或 DOM API
- [ ] 2.5 在 `src/core/index.ts` 导出 `solveLogically`、`difficultyScore`、`SolverResult` 类型

## 3. 单元测试

- [ ] 3.1 扩展 `tests/core/generator.test.ts`：`countSolutions` 唯一解返回 1、多解返回 2、无解返回 0
- [ ] 3.2 扩展 `tests/core/generator.test.ts`：`generateUniquePuzzle` 返回谜题满足 `countSolutions === 1`；失败路径抛含尝试次数的错误
- [ ] 3.3 扩展 `tests/core/generator.test.ts`：现有 `generatePuzzle` 行为零回归（保留至少一个合法解，不强制唯一）
- [ ] 3.4 新增 `tests/core/solver.test.ts`：纯逻辑可解题 `solveLogically.branchCount === 0` 且 `solved === true`
- [ ] 3.5 增加 `tests/core/solver.test.ts`：需回溯题 `branchCount > 0` 且 `tents` 能被 `isSolved` 验证通过
- [ ] 3.6 增加 `tests/core/solver.test.ts`：`difficultyScore` 与 `solveLogically.branchCount` 一致
- [ ] 3.7 增加 `tests/core/solver.test.ts`：`src/core/index.ts` 导出的两个函数可直接调用，不抛 DOM 错误

## 4. 文档与构建

- [ ] 4.1 更新 `docs/product-specs/puzzle-engine.md`：新增唯一解计数、唯一解生成 requirement 的对应规格
- [ ] 4.2 新增 `docs/product-specs/puzzle-solver.md`：记录求解器与难度评分的产品规格
- [ ] 4.3 更新 `ARCHITECTURE.md` 领域地图：新增 `puzzle-solver` 领域与入口 `src/core/solver.ts`
- [ ] 4.4 在 `docs/design-docs/index.md` 把 `levels-and-difficulty.md` 从 Proposed 保持原状（落地实现后再转 Accepted）
- [ ] 4.5 运行 `npm run build` 无错误
- [ ] 4.6 运行 `npm run test` 全部通过
- [ ] 4.7 运行 `npm run dev` 验证既有「新游戏」入口零回归

## 5. 收尾

- [ ] 5.1 创建 active execution plan `docs/exec-plans/active/c1-unique-solution-and-difficulty.md`，链接本 change 与 `docs/design-docs/levels-and-difficulty.md`
- [ ] 5.2 在 `docs/QUALITY_SCORE.md` 记录 `puzzle-engine` 引入唯一解校验后该领域可观测的健康度变化
- [ ] 5.3 在本 tasks.md 勾选完成项后跑一次 `openspec validate add-unique-solution-and-difficulty` 确认结构正确