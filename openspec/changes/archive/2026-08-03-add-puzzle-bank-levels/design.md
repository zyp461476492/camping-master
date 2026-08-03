# Design: add-puzzle-bank-levels

依赖设计文档：`docs/design-docs/levels-and-difficulty.md`（C2 切片），题库实操文档：`src/puzzles/README.md`。

## Context

C1 已完成：`countSolutions`/`generateUniquePuzzle`（`generator.ts`）、`solveLogically`/`difficultyScore`（`solver.ts`）经 `src/core/index.ts` 导出，36 测试通过。当前 UI（`src/ui/main.ts`）每次「新游戏」调 `generatePuzzle({size:6, treeCount:8})` 随机出题；footer 有「规则 / 生成答案 / 新游戏」三枚胶囊按钮；「生成答案」依赖 `puzzle.solution`（`applySolution`），而 `Puzzle` 类型中 `solution` 为必填。`tsconfig` 已开 `resolveJsonModule`，Vite 原生支持 JSON import。

## Goals / Non-Goals

**Goals:**

- 离线题库三档唯一解谜题，每档默认 30 条（数量通过配置可调），每条有稳定 id，可唯一复现
- `npm run gen-puzzles` 离线重新生成题库（幂等）
- UI 提供难度选择与题号展示；判卷仍只用 `isSolved`
- 读取层纯函数 + 纯数据，不引入持久化

**Non-Goals:**

- 不做 localStorage / 进度记忆等任何持久化（违反当前架构约定，留待后续 change）
- 不做计时、步数、成就等元游戏；不动棋盘渲染与交互本体
- 不做增量题库更新、远程题库、多尺寸扩展
- `generatePuzzle` 不删除（脚本与测试继续用），仅退出 UI 调用

## Decisions

### D1: solution 不入库，抽中时按需派生

题库 JSON 只存 `PuzzleRecord`（id/size/trees/rowTargets/colTargets/difficulty）。读取层 `randomPuzzle`/`getPuzzle` 在物化 `Puzzle` 时对**该一条**记录调 `solveLogically` 取 `tents` 作为 `solution`。

- 只有玩家当前这盘被求解一次；6×6 唯一解题为亚毫秒~毫秒级，无感；派生值永不落盘。
- 备选「JSON 直接存 solution」否决：冗余，且违反设计文档 D5；「点击生成答案时才派生」否决：`Puzzle.solution` 必填，延迟派生会让类型撒谎。

### D2: 读取层静态 import，脚本只写 JSON

`src/puzzles/index.ts` 静态 import 三份 JSON，导出：

```ts
export type Difficulty = "beginner" | "intermediate" | "advanced";
export function listByDifficulty(level: Difficulty): Puzzle[];   // 物化含派生 solution
export function getPuzzle(id: string): Puzzle | undefined;
export function randomPuzzle(level: Difficulty, excludeId?: string): Puzzle;
```

- `index.ts` 固定不动，不随生成重写（原设计文档 D5 第 4 步简化）；脚本只全量重写三份 JSON。
- UI 只 import `src/puzzles/index.ts`，不直接碰 JSON。`ARCHITECTURE.md` Repo 行更新为只读题库。

### D3: 「新游戏」→「换一题」，UI 不再随机生成

- `startGame(difficulty)` 用 `randomPuzzle(level, excludeId?)` 抽题；同档连抽排除上一题 id；首次加载默认初级。
- `generatePuzzle` 保留在 core；运行时从此无多解题风险。
- 随机抽取用 `Math.random()`，不引入种子机制（复现靠题 id，不靠种子）。

### D4: 关卡选择 UI 复用现有设计系统，多端响应式

- header 与棋盘之间插一行控制条：三枚胶囊分段控件（初级/中级/高级）+ 居中题号徽章（如 `中级 · int-0007`）。
- 胶囊复用 footer button 的圆角/渐变语言；**激活态复用 `.hint.complete` 的绿色渐变**（绿色在现有 UI 已是「完成/选中」语义）。不做难度配色编码棋盘——三档棋盘视觉一致（设计文档 D1）。
- 分段控件 `role="group"` + `aria-pressed`；题号徽章 `aria-live="polite"`。
- **多端响应式（桌面/平板/手机同一份 HTML/CSS，无平台分支）**：控制条用 flex + `flex-wrap: wrap`，>400px 一行放下；≤400px 复用现有窄屏断点，胶囊内边距/字号按比例缩小、徽章与控件换行或同排压缩，**不产生横向滚动与溢出**。触控目标：按钮最小高度 ≥44px、按钮间距 ≥8px，适配手机点击。棋盘沿用 `--cell-size` 变量按断点缩放（现有 ≤400px 断点 + 默认档），三端共用一个布局路径。
- footer「新游戏」改名「换一题」；胜利卡片加「下一题」按钮（同档抽下一题，复用换一题路径）。

### D5: 生成脚本与 `tsx` 依赖

- `scripts/gen-puzzles.ts`：`generateUniquePuzzle`（treeCount=8，三档一致）→ `difficultyScore` → 按阈值 0 / 1 / ≥2 分档（2026-08-03 按 6×6 唯一解实测分布重调，原 0–1 / 2–4 / ≥5 高级档零产出，详见 exec plan 调查结论）→ 每档凑满默认 30 条 → 全量重写 JSON，id 按序 `beg-0001`/`int-0001`/`adv-0001`。
- 新增 devDependency `tsx`，npm script `"gen-puzzles": "tsx scripts/gen-puzzles.ts"`。理由（按 `ARCHITECTURE.md` 新依赖需说明）：仓库无 TS 直接执行器；vitest 传递的 `vite-node` 属间接依赖，脆弱不采用。
- 生成参数集中在脚本顶部 `CONFIG` 常量（每档默认 30 条 `DEFAULT_COUNT_PER_LEVEL`、treeCount、重试上限）；调整配置改常量重跑即可，不改读取层与数据结构。

## Risks / Trade-offs

- ~~**高级档（≥5 分支）产量低/生成慢**~~ **已用数据定论**：实测 20000 候选高级（≥5）零产出，treeCount 上下调整均无效（唯一解约束与高分支计数天然冲突）→ 阈值重调为 0 / 1 / ≥2（用户 2026-08-03 拍板），不动算法；放宽 treeCount 的开放问题随之关闭。
- **难度阈值不准** → 初版靠直觉；生成后人工抽样试玩三档各 2–3 题，偏差记 `docs/QUALITY_SCORE.md`；阈值改数字不动算法。
- **派生 solution 与生成时参考解可能不同（理论上多解已排除，不会）** → 题库完整性测试逐条断言 `countSolutions===1` 且派生解 `isSolved===true`。
- **题库 JSON 增大 bundle** → 默认 90 条（每档 30），单条 <1KB，总计 <100KB，可忽略；调大配置时随条目线性增长。

## Open Questions

- ~~高级档 treeCount 是否放宽到 9–10~~：**已用数据否决**（tc=4–10 各方向均降低产量），问题转化为阈值重调并已拍板（0 / 1 / ≥2）。
- 题号徽章是否同时显示 `difficultyScore`（初版不显示，仅 id）。
