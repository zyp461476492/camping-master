# 产品规格目录

本目录记录 `camping-master` 各产品领域的正式行为规格，是代码实现的验收依据。

## 领域规格

- [puzzle-engine.md](./puzzle-engine.md) — 露营谜题核心引擎
- [puzzle-solver.md](./puzzle-solver.md) — 谜题逻辑求解与难度评分
- [puzzle-bank.md](./puzzle-bank.md) — 离线谜题题库与只读读取层
- [web-ui.md](./web-ui.md) — Web 可视化与交互界面
- [leaderboard.md](./leaderboard.md) — 本地排行榜（localStorage 单题双榜）
- [miniapp-migration.md](./miniapp-migration.md) — 微信小程序迁移规格（平台差异与改动量评估）

## 状态

覆盖 6×6 棋盘、树桩/帐篷规则、唯一解题库三档难度（初/中/高级各 30 条）、关卡选择与基础点击交互，以及基于 localStorage 的单题排行榜（最快时长/最少点击双榜、玩家命名与改名、答案局不上榜）。
