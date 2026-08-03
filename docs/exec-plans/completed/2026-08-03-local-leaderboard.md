# 执行计划：本地排行榜（local-leaderboard）

- 日期：2026-08-03
- 关联 openspec change：`openspec/changes/add-local-leaderboard/`
- 设计文档：`openspec/changes/add-local-leaderboard/design.md`

## 目标

基于浏览器 localStorage（零后端）为露营谜题新增单题维度排行榜：记录每次解题的点击次数与时长，按「最快时长」「最少点击」双榜排名；首次完成需输入玩家名字（可改名并同步历史）；使用「生成答案」的对局不上榜。

## 范围

- 新增 `src/leaderboard/` 领域（types / rank / store），rank 为纯函数，store 为唯一 localStorage 适配层。
- UI：统计条 HUD、首次命名模态、排行榜模态（题目下拉 + 双 Tab + 高亮 + 本次标记 + 空态 + 改名）、胜利卡片成绩展示。
- 单元测试 + 手测清单；文档同步（product-specs / ARCHITECTURE / QUALITY_SCORE）。

**明确不做**：多人/云同步、跨题总榜、暂停计时、`src/core/` 任何改动。

## 关键决策（已与用户确认）

1. 计时起点 = 首次有效点击；终点 = `isSolved` 首帧。
2. 「生成答案」局 `eligible=false`，不上榜。
3. 榜单默认当前题，可下拉切换。
4. 本地单名字，改名时同步更新历史条目。

## 验证路径

- `npm run test`：新增 rank/store 单测 + 既有 45 个测试全绿。
- `npm run build`：tsc + vite 无错误。
- 浏览器手测清单（见收尾证据）：
  - 首次完成弹命名框 → 上榜 → 胜利卡显示名次
  - 第二局沿用名字；改名后历史条目同步
  - 「生成答案」局不上榜、胜利卡无成绩
  - 换题/切难度统计条清零
  - 排行榜切题、切 Tab、当前玩家高亮、本次标记
  - ≤400px 窄屏统计条/模态不溢出、按钮 ≥44px

## 风险与 blocker

- localStorage 隐私模式禁用 → store 静默降级，游戏不受影响。
- JSON 损坏 → 按空数据处理。
- 计时不暂停（切 tab 仍计时）→ v1 已知限制，记录在 spec/design。

## 进度日志

- 2026-08-03：openspec change 4/4 artifacts 完成；baseline 45/45 测试通过、构建通过。开始实现。
- 2026-08-03：leaderboard 领域（types/rank/store）+ 25 个新单测落地，70/70 测试通过、`npm run build` 无错误。
- 2026-08-03：UI 全部接线完成（统计条/命名/排行榜模态/胜利卡增强/答案局降权）。
- 2026-08-03：CDP 冒烟 20/20 通过：初始统计条、首次点击计数、抽题定位、首次完成命名、空名拒绝、胜利卡成绩/名次/新纪录、localStorage 档案与成绩、排行榜弹窗/高亮/本次标记/Tab 切换、答案局不上榜、改名同步档案与历史、窄屏无溢出、Esc 关闭。证据：`C:\Users\46147\AppData\Local\Temp\opencode\lb-smoke.cjs`。
- 2026-08-03：文档同步完成（product-specs/ARCHITECTURE/design-docs/QUALITY_SCORE），计划归档。

## 开放决策

无。
