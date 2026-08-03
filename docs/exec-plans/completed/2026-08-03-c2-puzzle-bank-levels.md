# 进行中：C2 离线题库 + 关卡选择 UI（puzzle-bank-levels）

- 状态：**completed**（2026-08-03，全部 14 项任务完成；change 已归档至 `openspec/changes/archive/2026-08-03-add-puzzle-bank-levels`，主规格已同步）
- openspec 变更：`openspec/changes/add-puzzle-bank-levels/`
- 依赖设计文档：`docs/design-docs/levels-and-difficulty.md`（切片 C2，依赖 C1 已完成）
- 题库实操文档：`src/puzzles/README.md`

## 目标

把 C1 落地的唯一解校验与难度评分变成可用产品功能：离线题库三档（初/中/高级）各 30 条唯一解谜题 + Web UI 关卡选择（分段控件、题号徽章、「换一题」、胜利卡「下一题」）。UI 不再调用 `generatePuzzle` 随机生成。

## 范围与明确不做什么

- 做：`scripts/gen-puzzles.ts`（`npm run gen-puzzles`）、`src/puzzles/`（`index.ts` + `data/*.json`）、读取层测试、`index.html`/`main.ts`/`html-renderer.ts`/`style.css` 的关卡选择 UI、文档同步
- 不做：持久化（localStorage/进度记忆）、计时/步数/成就、增量题库、远程题库、多尺寸扩展；`generatePuzzle` 保留在 core 供脚本与测试使用，仅退出 UI 调用

## 验证路径

- `npm run gen-puzzles`：三档各 30 条、id 按序、唯一解 + 分档门槛逐条满足
- `npm run test`：既有 36 个 + 新增题库完整性测试全部通过
- `npm run build`：`tsc && vite build` 无错误；bundle 只含 JSON + 读取层，不含生成脚本
- `npm run dev` 手测：切难度、换一题不重复、生成答案、胜利流「下一题」；≥2 档视口宽度（含 ≤400px）验证控制条不溢出、触控目标 ≥44px
- `openspec validate add-puzzle-bank-levels` 通过

## 风险与 blocker

- ~~**当前 blocker**：高级档（difficultyScore ≥5）在 6×6 下产不出题~~ **已解除**：用户拍板阈值重调为 0/1/≥2，864 候选 0.2s 凑满 30/30/30
- 难度阈值不准 → 生成后抽样试玩三档各 2–3 题，偏差记 `docs/QUALITY_SCORE.md`（任务 5.2，待用户试玩）
- 派生 solution 与参考解不一致 → 题库完整性测试逐条断言 `countSolutions===1` 且派生解 `isSolved===true`（已落地，9 个测试通过）

## 进度日志

- 2026-08-03：创建本 plan；baseline 36/36 测试通过
- 2026-08-03：**任务 1.1 完成**——本 plan 创建
- 2026-08-03：**任务 1.2 完成**——`package.json` 新增 devDependency `tsx`（装得 v4.23.5）与 `"gen-puzzles": "tsx scripts/gen-puzzles.ts"`；`npm install` 时 esbuild postinstall 被 allowScripts 拦（仅警告，`npx tsx --version` 正常）
- 2026-08-03：**任务 2.1 完成**——`scripts/gen-puzzles.ts` 落地：`generateUniquePuzzle`(treeCount=8) → `solveLogically` 分档 → 每档 30 条全量重写 JSON，id 按 `beg/int/adv-0001` 序编；含同档树桩布局去重、单题重试上限（200）、全局候选上限（20000）；任一档不满则**不写盘**并 exit 1（防糟蹋好题库）
- 2026-08-03：**任务 2.2 受阻**——首跑 `npm run gen-puzzles`：20000 候选内初级/中级各凑满 30，高级 **0/30**（`overflow=19940`，即几乎所有候选分数都 ≤4）。随后用 `scripts/probe-difficulty.ts`（一次性探针，决策后可删）做分布调查，结论见下节
- 2026-08-03：**阈值拍板**——用户选定方案 1（0/1/≥2），6 处已同步：delta spec、change design.md D5/风险/开放问题、`docs/design-docs/levels-and-difficulty.md` D3 阈值表、`gen-puzzles.ts` LEVELS、`src/puzzles/README.md`、`QUALITY_SCORE.md`
- 2026-08-03：**任务 2.2 完成**——重跑 `npm run gen-puzzles`：864 候选、0.2s、30/30/30 写盘（skipped 全 0，overflow=774 为凑满后多余候选）；`scripts/probe-difficulty.ts` 已删
- 2026-08-03：**任务 3.1/3.2 完成**——`src/puzzles/index.ts` 读取层（物化类型 `BankPuzzle = Puzzle & { id }`，供徽章与连抽排除）；`tests/puzzles/puzzle-bank.test.ts` 9 个测试，全套 45/45 通过
- 2026-08-03：**任务 4.1–4.4 完成**——控制条（分段控件 `role="group"`/`aria-pressed` + 徽章 `aria-live`）、`main.ts` 切 `randomPuzzle`（移除 `generatePuzzle` 调用）、胜利卡「下一题」、CSS 胶囊语言 + ≤400px 断点 + 44px 触控
- 2026-08-03：**任务 5.1 自动化部分通过**——45/45 测试、`tsc && vite build` 无错（bundle 32.83 kB，只含 JSON+读取层）、dev server 响应与模块转换验证通过；浏览器手测部分待用户
- 2026-08-03：**任务 5.3 完成**——`web-ui.md` 增关卡选择/题号/换一题/下一题/响应式，新增 `puzzle-bank.md`，`ARCHITECTURE.md` 领域地图 + Repo 行更新；`openspec validate --strict` 通过
- 2026-08-03：**任务 5.1/5.2 完成**——用户浏览器手测全过（切难度/换一题/生成答案/下一题/双视口）；试玩三档各 2–3 题体感均符合，无阈值偏差，已记 QUALITY_SCORE
- 2026-08-03：**任务 5.4 完成**——delta 规格同步主规格（web-ui 增 4 改 1、新增 puzzle-bank 主规格，6/6 strict 校验通过）；change 归档 `openspec/changes/archive/2026-08-03-add-puzzle-bank-levels`；design-docs 索引漂移技术债顺带清偿；本 plan 移 `completed/`

## 阈值问题调查结论（任务 2.2 证据）

「阈值」= 把 `difficultyScore`（求解器分支计数，即被迫猜测次数）映射到三档的分界线，现为 初级 0–1 / 中级 2–4 / 高级 ≥5。实测该表与 6×6 实际可达分布严重错位：

| 探测 | 样本 | 分数分布 | 结论 |
|------|------|---------|------|
| tc=8 唯一解候选（正式跑） | 20000 | 初/中级满 30，高级 0 | ≥5 零产出 |
| tc=9 / tc=10 | 150/档 | 最高 2；tc=10 时 150/150 生成失败 | 往上放宽 treeCount 适得其反 |
| tc=4 / 5 / 6 / 7 | 150/档 | 几乎全 0，最高 4（仅一次） | 往下调也无效 |
| tc=8 不过唯一解滤网 | 500 | 最高 3，≥5 出现 0 次 | 非唯一解滤网误杀，是空间本身到不了 |

根因：唯一解约束与「需要多次猜测」天然冲突（需 5+ 分支的盘面几乎必多解，被 `generateUniquePuzzle` 滤掉），且纯随机布局到不了高分支区。**不是生成预算问题，是阈值表定高了**；design 文档已预判此风险并授权「阈值改数字即可，不动算法」，但 delta spec 中「高级 ≥5」是硬性 SHALL，改它属规格修订，需用户拍板。

## 待决事项（已解决）

1. **重调阈值为 初级=0 / 中级=1 / 高级=≥2**：✅ 用户 2026-08-03 拍板采用，6 处同步完成，重跑 864 候选 0.2s 凑满 30/30/30
2. 保留 ≥5，高级档长期空缺：违反 spec「每档恰好 30 条」，不可行（仅列档）
3. 另开 change 做「困难题定向搜索」生成策略：新 scope，不在本 change 内（阈值重调后高级=≥2 可出题，此需求弱化）

## 会话交接：当前仓库状态

工作区改动（未提交）：

- 阈值修订 6 处：delta spec、change design.md、`docs/design-docs/levels-and-difficulty.md`、`scripts/gen-puzzles.ts` LEVELS、`src/puzzles/README.md`、`docs/QUALITY_SCORE.md`
- 新增 `src/puzzles/data/{beginner,intermediate,advanced}.json`（各 30 条，唯一解 + 落档）
- 新增 `src/puzzles/index.ts`（读取层）、`tests/puzzles/puzzle-bank.test.ts`（9 测试）
- 删除 `scripts/probe-difficulty.ts`（一次性探针）
- UI：`index.html`（控制条 + 徽章 + 「换一题」）、`src/ui/main.ts`（题库抽题）、`src/ui/html-renderer.ts`（徽章 + 胜利卡「下一题」）、`style.css`（分段控件/徽章/响应式）
- 文档：`docs/product-specs/web-ui.md`、新增 `docs/product-specs/puzzle-bank.md`、`docs/product-specs/index.md`、`ARCHITECTURE.md`
- `openspec/changes/add-puzzle-bank-levels/tasks.md`：1.1–4.4、5.3 已勾；5.1/5.2 待手动部分

验证状态：45/45 测试通过；`npm run build` 无错（bundle 32.83 kB）；dev server 响应与模块转换验证通过；`openspec validate --strict` 通过。

## 会话交接：下一步动作

1. 用户浏览器手测（任务 5.1 剩余）：`npm run dev` → 切难度、换一题不重复、生成答案、胜利流「下一题」；开发者工具 ≥2 档视口（含 ≤400px）验证控制条不溢出、触控 ≥44px
2. 用户抽样试玩三档各 2–3 题（任务 5.2），体感偏差记 `docs/QUALITY_SCORE.md`
3. 手测通过后勾 5.1/5.2，本 plan 移 `completed/`（任务 5.4），并按 openspec 流程 archive change

## 开放决策

- ~~高级档 treeCount 是否放宽到 9–10~~：**已用数据否决**（两个方向都降低产量），见「阈值问题调查结论」；问题转化为阈值重调，已由用户拍板（0/1/≥2）
- 题号徽章是否显示 `difficultyScore`：初版不显示，仅 id
