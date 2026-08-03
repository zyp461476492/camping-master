# 露营谜题题库（Puzzle Bank）

固定 6×6 的离线谜题题库，按难度分三档。设计依据见 `docs/design-docs/levels-and-difficulty.md`（D5/D6），本文件是题库结构与生成的实操文档。

## 目录结构

```
src/puzzles/
  index.ts                 # 读取层：静态 import 三份 JSON，导出查询函数（纯函数）
  data/
    beginner.json          # 初级：difficultyScore 0
    intermediate.json      # 中级：difficultyScore 1
    advanced.json          # 高级：difficultyScore ≥ 2
```

## 记录格式

每条谜题一个 `PuzzleRecord`，**不存 `solution`**：

```ts
interface PuzzleRecord {
  id: string;              // "beg-0001" / "int-0001" / "adv-0001"，按数组顺序生成
  size: 6;
  trees: Position[];       // { row, col }，0-based
  rowTargets: number[];    // 每行帐篷目标数
  colTargets: number[];    // 每列帐篷目标数
  difficulty: number;      // 生成时的 difficultyScore，审计/调档用
}
```

入库硬门槛（生成脚本逐条校验）：

- `countSolutions(puzzle) === 1`（唯一解）
- `solveLogically` 可解，`difficultyScore` 落在对应档位阈值内

## 为什么不存答案

答案由运行时**按需派生**：玩家抽中某题时，读取层对该题调一次 `solveLogically` 得到 `Puzzle.solution`。

- 只有当前这一盘会被求解，每盘一次；未抽中的题永不求解。
- 6×6 唯一解题的逻辑求解为亚毫秒~毫秒级，玩家无感。
- 派生值只存在于内存，永不落盘。
- `solution` 仅供「生成答案」提示功能使用；判卷一律走 `isSolved`，不做位置比对。

## 重新生成题库

```bash
npm run gen-puzzles   # = tsx scripts/gen-puzzles.ts
```

脚本行为：

1. `generateUniquePuzzle` 生成候选（内部保证唯一解，`treeCount = 8`，三档一致）。
2. `solveLogically` 计算 `difficultyScore`，按阈值分档。
3. 每档凑满 30 条后，**全量重写**三份 JSON（幂等：重跑即整体换一批，id 重新按序编号）。
4. `index.ts` 不随生成变动（静态 import）。

调难度阈值、每档数量或 treeCount：改 `scripts/gen-puzzles.ts` 顶部常量后重跑。现行阈值 0 / 1 / ≥2 系 2026-08-03 按 6×6 唯一解实测分布重调（原 0–1 / 2–4 / ≥5 高级档零产出；treeCount 放宽已被数据否决，不再是开放决策）。

## 修改流程

1. 改脚本常量或分档阈值。
2. `npm run gen-puzzles` 重新生成。
3. 跑题库完整性测试与 `npm run test`，确认全部记录唯一解、派生解可 `isSolved`、`difficulty` 与重算一致。
4. 阈值有实际调整时，同步 `docs/design-docs/levels-and-difficulty.md` 的阈值表与 `docs/QUALITY_SCORE.md`。
