## 1. 执行计划

- [x] 1.1 创建 `docs/exec-plans/active/2026-08-03-local-leaderboard.md`，覆盖目标/范围/验证路径/风险/开放决策

## 2. leaderboard 领域核心

- [x] 2.1 新建 `src/leaderboard/types.ts`：`PlayerProfile`、`ScoreEntry`、`RoundStats`
- [x] 2.2 新建 `src/leaderboard/rank.ts`：`sortByTime` / `sortByClicks`（并列按 completedAt 早者在前）、`insertEntry`（双榜 union 裁剪到 20 条）、`rankByTime` / `rankByClicks`、`formatDuration`（m:ss）
- [x] 2.3 新建 `src/leaderboard/store.ts`：`loadPlayer` / `savePlayer` / `loadScoresFor` / `loadScorePuzzles` / `saveEntry` / `renamePlayer`，双 versioned key，parse/写入容错静默降级

## 3. leaderboard 单元测试

- [x] 3.1 新建 `tests/leaderboard/rank.test.ts`：排序、并列、insertEntry 容量裁剪、rankByTime/rankByClicks、formatDuration
- [x] 3.2 新建 `tests/leaderboard/store.test.ts`：mock localStorage 测读写、损坏 JSON 重置、写入异常降级、改名同步历史、容量裁剪
- [x] 3.3 运行 `npm run test` 全部通过（70/70）

## 4. UI 采集与接线

- [x] 4.1 `src/ui/event-handler.ts`：统计有效点击并记录首次点击时间（计时起点）
- [x] 4.2 `src/ui/main.ts`：开局建 `RoundStats`、换题/切难度重置；`isSolved` 首帧锁存结算，eligible 时写成绩
- [x] 4.3 `src/ui/main.ts`：「生成答案」路径置 `eligible = false`
- [x] 4.4 新增 `src/ui/leaderboard-view.ts`：统计条 HUD（每秒刷新）、首次命名模态、排行榜模态（题目下拉 + 双 Tab + 高亮 + 本次标记 + 空态 + 改名）

## 5. HTML 与样式

- [x] 5.1 `index.html`：统计条容器 + footer「排行榜」按钮
- [x] 5.2 `style.css`：统计条、胜利卡片成绩/名次/新纪录、排行榜模态、命名模态样式；≤400px 不溢出、触控 ≥44px
- [x] 5.3 运行 `npm run build` 无错误

## 6. 文档同步

- [x] 6.1 新增 `docs/product-specs/leaderboard.md`，更新 `docs/product-specs/index.md`
- [x] 6.2 更新 `docs/product-specs/web-ui.md`：统计条、排行榜入口与模态、胜利卡片成绩展示
- [x] 6.3 更新 `ARCHITECTURE.md`：新增 leaderboard 领域与持久化 Repo 描述
- [x] 6.4 浏览器手测清单（CDP 冒烟 20/20 通过：首次命名→上榜→改名→切题/切 Tab→答案局不上榜→窄屏），证据挂到 plan
- [x] 6.5 收尾：plan 移到 `docs/exec-plans/completed/`，更新 `docs/QUALITY_SCORE.md`
