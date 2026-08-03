# 已完成：C1 唯一解 + 难度评分引擎（unique-solution-and-difficulty）

- 状态：completed（2026-08-03）
- openspec 变更：`openspec/changes/add-unique-solution-and-difficulty/`
- 依赖设计文档：`docs/design-docs/levels-and-difficulty.md`（切片 C1）
## 目标

给 `puzzle-engine` 加唯一性校验与难度评分能力：`countSolutions`、`generateUniquePuzzle`（`generator.ts`），以及逻辑求解器 `solveLogically`、`difficultyScore`（新增 `solver.ts`），全部通过 `src/core/index.ts` 导出。这是 C2（离线题库 + 关卡选择 UI）的前置。

## 范围与明确不做什么

- 做：`generator.ts` 新增两个函数、新增 `src/core/solver.ts`、扩展 `src/core/index.ts`、扩展测试、同步产品规格与架构文档
- 不做：不改 UI、不改 `validator.ts`/`isSolved`、不删 `generatePuzzle`、不引入离线题库（C2）、不做关卡选择 UI（C2）、不引入随机种子

## 验证路径

- `npm run test`：新增/扩展 `tests/core/generator.test.ts` 与 `tests/core/solver.test.ts` 全部通过
- `npm run build`：`tsc && vite build` 无错误
- `npm run dev`：验证既有「新游戏」入口零回归
- `openspec validate add-unique-solution-and-difficulty`：结构正确

## 风险与 blocker

- 唯一解生成耗时上升 → `generateUniquePuzzle` 受 `maxAttempts` 约束；本 change 不替换 UI 现有入口，无线上耗时风险
- 求解器回溯爆炸 → 6×6 上限可控；`solveLogically` 最大递归深度 64，超出返回 `solved: false`
- `difficultyScore` 阈值未校准 → 本 change 只产出原始数值，阈值留在 C2

## 进度日志

- 2026-08-03：创建本 plan
- 2026-08-03：`countSolutions`/`generateUniquePuzzle` 落地；`solver.ts` 规则集 + 分支计数落地
- 2026-08-03：修复两个实现缺陷——`generateUniquePuzzle` 内层预算误复用外层 `maxAttempts`；`ruleRowColFullConfirm` 在 `remaining===0 && cells===0` 时误报 changed 导致 fixpoint 死循环
- 2026-08-03：36/36 测试通过（新增 12），`npm run build` 通过，`npm run dev` HTTP 200；`openspec validate` 通过
- 2026-08-03：全部 25 个任务完成，本计划关闭

## 开放决策

- 无新开放决策；分档阈值与题库结构属 C2 范围
