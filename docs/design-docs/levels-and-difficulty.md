# 关卡与难度分级

## 上下文

当前 `generator.ts` 在 6×6 上随机生成谜题，唯一门槛是「至少一个合法解」(`assignTents` 找到一解即返回)，既不校验唯一性也不量化难度。玩家无法选择关卡，复现 bug 时也定位不到具体谜题。本文件描述固定 6×6 下引入「唯一解 + 难度评分 + 离线题库」的设计决策。

依赖的核心信念见 `core-beliefs.md`：验证证据比自信更重要；一份设计文档对应一个决策领域。

## 目标 / 非目标

**目标：**
- 在固定 6×6 棋盘下把谜题按难度分成初级 / 中级 / 高级三档
- 离线生成题库并入库，每条谜题可唯一复现（有稳定 id）
- 唯一解作为所有档位的硬门槛
- 答案判定复用现有 `isSolved`，不引入位置比对

**非目标：**
- 不引入运行时随机生成 + 唯一性校验（在线代价过高，留给离线）
- 不做季节/章节/剧情等关卡叙事包装
- 不存"标准答案"做判卷标准（`Puzzle.solution` 仅保留用于「生成答案」提示功能）
- 不做多尺寸扩展（7×7、8×8 等留给后续 change）

## 决策

### D1: 固定 6×6，只靠求解回溯深度分档

棋盘尺寸不再参与难度分级。三档全部在 6×6 上生成，差异来自「纯逻辑求解推不动时被迫猜测的次数」。

- 6×6 复杂度上限可控，离线生成 + 唯一解校验成本可接受。
- 尺寸不变让三档棋盘视觉一致，玩家迁移成本低；分级靠纯逻辑指标，更贴近人脑求解体感。

### D2: 唯一解是所有档位的硬门槛

引擎新增 `countSolutions(puzzle): number`：基于 `assignTents` 的回溯骨架改造，找到 2 个解立即剪枝返回。生成时 `countSolutions === 1` 才入库，否则丢弃重生成。

- 多解意味着某些格子只能靠猜，破坏逻辑题体验，与难度无关。
- `Puzzle.solution` 仍保留为「生成时参考解」，但**不**作为判卷标准。

### D3: 难度评分 = 逻辑求解器的分支计数

引入 `solveLogically(puzzle)` 与 `difficultyScore(puzzle): number`。逻辑求解器维护每个空格状态 ∈ {候选帐篷 / 已排除 / 已确定}，反复扫描套用确定性规则直到一轮无更新：

| 规则 | 触发 | 动作 |
|------|------|------|
| 行满 | `rowTents[r] === rowTargets[r]` | 该行剩余候选全排除 |
| 列满 | `colTents[c] === colTargets[c]` | 该列剩余候选全排除 |
| 邻接冲突 | 该格放帐篷 → 八邻域已有帐篷 | 标排除 |
| 孤立必排 | 该格放帐篷 → 四邻域无树桩 | 标排除 |
| 树桩唯一候选 | 某树桩四邻域候选只剩 1 个未排除 | 标确定 |
| 行列必满 | 某行剩余候选数 = 剩余目标数 | 全确定 |
| 配对锁定 | 某候选格是某缺帐篷树桩的唯一选择 | 确定该格 |

规则穷尽后仍有未定候选 → 选候选最少的格子分支，递归调用求解器；每次进入分支点 +1。回溯到根的累计分支次数即 `difficultyScore`。

分档阈值（2026-08-03 按 6×6 唯一解实测分布重调：0 分支 ~85%、1 分支 ~13%、≥2 ~3-4%；原表 0–1 / 2–4 / ≥5 在唯一解约束下高级档零产出，依据见 exec plan `2026-08-03-c2-puzzle-bank-levels.md` 调查结论）：

| 档位 | difficultyScore |
|------|-----------------|
| 初级 | 0 |
| 中级 | 1 |
| 高级 | ≥ 2 |

### D4: 答案判定复用 `isSolved`，不做位置比对

`validator.ts:103` 的 `isSolved` 已检查：帐篷总数、每树配一篷、每篷配一树、八邻域无冲突、行列计数严格匹配。

- 唯一解题：`isSolved` 通过 ⟺ 答案等于题库解，两种判法等价，用 `isSolved` 更鲁棒（不依赖题库解的存储完整性）。
- 多解题（若未来放宽）：必须用 `isSolved` 做规则判定，不能做位置相等判定。

UI / 在线判卷只调用 `isSolved`，不读 `puzzle.solution` 做对比。

### D5: 离线题库结构 + 离线生成脚本

题库放仓库 `src/puzzles/`：

```
src/puzzles/
  index.ts                 # 按难度导出数组、按 id 查找；纯读取层
  data/
    beginner.json
    intermediate.json
    advanced.json
```

每条记录字段（**不存 solution**）：

```ts
interface PuzzleRecord {
  id: string;              // 如 "beg-0001"
  size: 6;
  trees: Position[];
  rowTargets: number[];
  colTargets: number[];
  difficulty: number;      // difficultyScore，用于审计/调档
}
```

生成脚本 `scripts/gen-puzzles.ts`，通过 npm script 运行（新增 devDependency `tsx`，理由：仓库当前无 TS 直接执行器；依赖 vitest 传递的 `vite-node` 属间接依赖，脆弱不采用）：

```bash
npm run gen-puzzles   # = tsx scripts/gen-puzzles.ts
```

1. `generateUniquePuzzle` 生成候选（内部已 `countSolutions === 1` 校验唯一）
2. `solveLogically` 算 `difficultyScore`
3. 按阈值分档写入对应 JSON，每档目标 N 条（初版各 30），id 按序生成（`beg-0001` / `int-0001` / `adv-0001`）
4. 全量重写三份 JSON（幂等）；`index.ts` 静态 import 三份 JSON，**不**随生成变动

脚本只离线跑，运行时不调用；产品 bundle 只带 JSON 数据 + 读取层。treeCount 沿用现网值 8，三档一致；若高级档产量不足再放宽，属开放决策。

**solution 不入库、运行时按需派生**：JSON 不存 `solution`；读取层在玩家抽中某题时对它调一次 `solveLogically` 派生出 `Puzzle.solution`（6×6 唯一解题为亚毫秒~毫秒级，每盘一次，玩家无感）。未抽中的题永不求解，派生值永不落盘。`Puzzle.solution` 语义不变：仅供「生成答案」提示，不是判卷标准。题库结构、字段与再生成流程的实操文档见 `src/puzzles/README.md`。

### D6: 加载层是纯函数 + 纯数据，不引入持久化

`src/puzzles/index.ts` 通过 `import` 直接读 JSON，导出 `getPuzzle(id)`、`listByDifficulty(level)` 等纯函数。不引入 repo / 持久化层。

- 复合 `ARCHITECTURE.md` 「当前无持久化」约定；若未来要远程题库，再引入 repo 层做 adapter。
- 题库变更走 PR，版本号天然随 git 走。

## 风险 / 取舍

- **高级题生成耗时高** —— 6×6 上限可控；脚本可设超时与重试上限，单题失败跳过不影响整体产出。
- **难度阈值定不准** —— 初版靠直觉，落到 `QUALITY_SCORE.md` 后按真实玩家反馈调；阈值改数字即可，不动算法。
- **`solution` 字段语义漂移** —— 文档与代码注释明确「solution 仅用于提示功能，不是判卷标准」，后续 change 涉及此字段时回查本文件。
- **题库体积增长** —— 6×6 单条 JSON < 1 KB，每档 30 条预计 < 100 KB，可忽略；超量再考虑外置或分包加载。

## 改动落地切片

两步独立，可分两次 change 推进：

1. **C1: 唯一解 + 难度评分引擎** —— 给 core 加 `countSolutions`、`solveLogically`、`difficultyScore`，配单元测试。不改 UI，不影响现有「新游戏」。
2. **C2: 离线题库 + 关卡选择 UI** —— 加 `scripts/gen-puzzles.ts`（`npm run gen-puzzles`）、`src/puzzles/`（含 `README.md` 实操文档）、关卡选择入口；运行时判卷仍用 `isSolved`，`solution` 抽中时按需派生。

依赖关系：C2 用到 C1 的求解器与评分函数，必须后于 C1。

## Owner / 触发条件

- 本文件由引入题库或难度相关的 change 时回查。
- 若难度评分算法被替换（例如换求解器 / 加 ML 打分），本文件标 deprecated 并指向新文档。