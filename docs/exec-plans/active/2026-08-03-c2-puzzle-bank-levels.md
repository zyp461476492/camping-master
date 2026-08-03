# 进行中：C2 离线题库 + 关卡选择 UI（puzzle-bank-levels）

- 状态：active（2026-08-03，**暂停在任务 2.2，等待用户对分档阈值拍板**）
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

- **当前 blocker**：高级档（difficultyScore ≥5）在 6×6 下产不出题，详见「阈值问题调查结论」；等用户在「待决事项」中三选一
- 难度阈值不准 → 生成后抽样试玩三档各 2–3 题，偏差记 `docs/QUALITY_SCORE.md`
- 派生 solution 与参考解不一致 → 题库完整性测试逐条断言 `countSolutions===1` 且派生解 `isSolved===true`

## 进度日志

- 2026-08-03：创建本 plan；baseline 36/36 测试通过
- 2026-08-03：**任务 1.1 完成**——本 plan 创建
- 2026-08-03：**任务 1.2 完成**——`package.json` 新增 devDependency `tsx`（装得 v4.23.5）与 `"gen-puzzles": "tsx scripts/gen-puzzles.ts"`；`npm install` 时 esbuild postinstall 被 allowScripts 拦（仅警告，`npx tsx --version` 正常）
- 2026-08-03：**任务 2.1 完成**——`scripts/gen-puzzles.ts` 落地：`generateUniquePuzzle`(treeCount=8) → `solveLogically` 分档 → 每档 30 条全量重写 JSON，id 按 `beg/int/adv-0001` 序编；含同档树桩布局去重、单题重试上限（200）、全局候选上限（20000）；任一档不满则**不写盘**并 exit 1（防糟蹋好题库）
- 2026-08-03：**任务 2.2 受阻**——首跑 `npm run gen-puzzles`：20000 候选内初级/中级各凑满 30，高级 **0/30**（`overflow=19940`，即几乎所有候选分数都 ≤4）。随后用 `scripts/probe-difficulty.ts`（一次性探针，决策后可删）做分布调查，结论见下节

## 阈值问题调查结论（任务 2.2 证据）

「阈值」= 把 `difficultyScore`（求解器分支计数，即被迫猜测次数）映射到三档的分界线，现为 初级 0–1 / 中级 2–4 / 高级 ≥5。实测该表与 6×6 实际可达分布严重错位：

| 探测 | 样本 | 分数分布 | 结论 |
|------|------|---------|------|
| tc=8 唯一解候选（正式跑） | 20000 | 初/中级满 30，高级 0 | ≥5 零产出 |
| tc=9 / tc=10 | 150/档 | 最高 2；tc=10 时 150/150 生成失败 | 往上放宽 treeCount 适得其反 |
| tc=4 / 5 / 6 / 7 | 150/档 | 几乎全 0，最高 4（仅一次） | 往下调也无效 |
| tc=8 不过唯一解滤网 | 500 | 最高 3，≥5 出现 0 次 | 非唯一解滤网误杀，是空间本身到不了 |

根因：唯一解约束与「需要多次猜测」天然冲突（需 5+ 分支的盘面几乎必多解，被 `generateUniquePuzzle` 滤掉），且纯随机布局到不了高分支区。**不是生成预算问题，是阈值表定高了**；design 文档已预判此风险并授权「阈值改数字即可，不动算法」，但 delta spec 中「高级 ≥5」是硬性 SHALL，改它属规格修订，需用户拍板。

## 待决事项（会话续接时先问用户结论）

1. **重调阈值为 初级=0 / 中级=1 / 高级=≥2（已推荐给用户）**：贴合实测分布（tc=8 唯一解中 0 分支 ~85%、1 分支 ~13%、≥2 ~3-4%），三档均可秒级凑满 30 条；treeCount 维持 8。需同步改：delta spec `specs/puzzle-bank/spec.md`、`design.md` D5、`docs/design-docs/levels-and-difficulty.md` D3 阈值表、`scripts/gen-puzzles.ts` LEVELS 常量、`src/puzzles/README.md` 阈值、QUALITY_SCORE.md 偏差记录
2. 保留 ≥5，高级档长期空缺：违反 spec「每档恰好 30 条」，不可行（仅列档）
3. 另开 change 做「困难题定向搜索」生成策略：新 scope，不在本 change 内

## 会话交接：当前仓库状态

已完成改动（未提交，工作区状态）：

- 新增 `docs/exec-plans/active/2026-08-03-c2-puzzle-bank-levels.md`（本文件）
- 修改 `package.json` + `package-lock.json`：+tsx devDep、+gen-puzzles script
- 新增 `scripts/gen-puzzles.ts`（正式脚本）
- 新增 `scripts/probe-difficulty.ts`（一次性探针，**阈值决策后删除**）
- 新增空目录 `src/puzzles/data/`（JSON 尚未生成——高级档为空时脚本拒绝写盘）
- 修改 `openspec/changes/add-puzzle-bank-levels/tasks.md`：1.1 / 1.2 / 2.1 已勾

未开始：任务 3.1（读取层 `src/puzzles/index.ts`）及之后全部。

## 会话交接：下一步动作

1. 向用户确认阈值方案（默认推荐方案 1）
2. 若批准：按「待决事项 1」清单同步 6 处文档/代码，重跑 `npm run gen-puzzles` 验证 30/30/30，勾掉任务 2.2
3. 删除 `scripts/probe-difficulty.ts`
4. 依次推进任务 3.1 → 5.4（读取层 → 测试 → UI → 验证与文档收尾）

## 开放决策

- ~~高级档 treeCount 是否放宽到 9–10~~：**已用数据否决**（两个方向都降低产量），见「阈值问题调查结论」；问题转化为阈值重调，等用户拍板
- 题号徽章是否显示 `difficultyScore`：初版不显示，仅 id
