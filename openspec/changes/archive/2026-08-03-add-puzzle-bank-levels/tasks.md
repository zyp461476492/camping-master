# Tasks: add-puzzle-bank-levels

## 1. 计划与脚手架

- [x] 1.1 创建 active execution plan `docs/exec-plans/active/2026-08-03-c2-puzzle-bank-levels.md`（目标/范围/验证路径/风险/开放决策，链接 `docs/design-docs/levels-and-difficulty.md` 与本 change）
- [x] 1.2 新增 devDependency `tsx`，并在 `package.json` 注册 `"gen-puzzles": "tsx scripts/gen-puzzles.ts"`

## 2. 离线生成脚本与题库

- [x] 2.1 实现 `scripts/gen-puzzles.ts`：`generateUniquePuzzle`（treeCount=8）生成候选 → `difficultyScore` 按 0–1 / 2–4 / ≥5 分档 → 每档 30 条 → 全量重写 `src/puzzles/data/{beginner,intermediate,advanced}.json`，id 按 `beg-0001`/`int-0001`/`adv-0001` 按序生成；单题设重试上限，失败跳过
- [x] 2.2 运行 `npm run gen-puzzles` 产出三档各 30 条题库；若高级档产量不足，按 design 开放问题评估 treeCount 放宽并在 exec plan 记录结论（阈值按用户拍板重调为 0/1/≥2 后 864 候选 0.2s 凑满 30/30/30；treeCount 放宽已被数据否决）

## 3. 读取层

- [x] 3.1 实现 `src/puzzles/index.ts`：静态 import 三份 JSON，导出 `Difficulty`、`listByDifficulty`、`getPuzzle`、`randomPuzzle(level, excludeId?)`；物化 `Puzzle` 时对单条记录调一次 `solveLogically` 派生 `solution`
- [x] 3.2 新增 `tests/puzzles/puzzle-bank.test.ts`：每条记录 `countSolutions===1`、派生 solution 使 `isSolved===true`、`difficulty` 与重算一致且落档、id 唯一且前缀正确、`randomPuzzle` 的 excludeId 行为、`getPuzzle` 未命中返回 `undefined`

## 4. 关卡选择 UI

- [x] 4.1 `index.html`：header 与棋盘间插入分段控件容器与题号徽章；footer「新游戏」改名「换一题」
- [x] 4.2 `src/ui/main.ts`：`startGame(difficulty)` 改用 `randomPuzzle` 抽题（默认初级，连抽排除当前 id）；分段控件切换难度；移除对 `generatePuzzle` 的调用
- [x] 4.3 `src/ui/html-renderer.ts`：题号徽章（`aria-live="polite"`）与胜利卡片「下一题」按钮（清除胜利卡并抽同档下一题）
- [x] 4.4 `style.css`：分段控件样式（复用胶囊语言，选中态用 `.hint.complete` 绿色渐变，`role="group"`/`aria-pressed`）与题号徽章样式；控制条 flex + `flex-wrap`，≤400px 断点缩小胶囊内边距/字号，按钮最小高度 44px、间距 ≥8px

## 5. 验证与文档收尾

- [x] 5.1 `npm run test` 全部通过；`npm run build` 无错误；`npm run dev` 手测：切难度、换一题不重复、生成答案、胜利流「下一题」；用开发者工具在 ≥2 档视口宽度（含 ≤400px）验证控制条不溢出、无横向滚动、触控目标 ≥44px（自动化部分：45/45 测试、build 无错、dev server 响应与模块转换验证通过；浏览器手测用户 2026-08-03 确认全过）
- [x] 5.2 人工抽样试玩三档各 2–3 题，把体感难度与阈值偏差记录到 `docs/QUALITY_SCORE.md`（用户 2026-08-03 试玩确认三档体感均符合，无阈值偏差）
- [x] 5.3 同步文档：`docs/product-specs/web-ui.md`（关卡选择/题号/换一题/下一题）、新增 `docs/product-specs/puzzle-bank.md`、`ARCHITECTURE.md` Repo 行改为只读题库
- [x] 5.4 更新 exec plan 进度日志并移到 `docs/exec-plans/completed/`；`openspec validate add-puzzle-bank-levels` 通过
