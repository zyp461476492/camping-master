# 本地排行榜：localStorage 持久化与单题双榜

- 状态：Accepted（2026-08-03 落地，openspec change `add-local-leaderboard`）
- 触发更新条件：排行榜存储结构、排名规则或计时语义变更时

## 背景

露营谜题是纯前端零后端游戏。为玩家提供复玩动机与成绩留存，基于浏览器 localStorage 新增单题维度排行榜。ARCHITECTURE.md 原先预留「未来若添加持久化需引入 repo」，本设计兑现该边界。

## 决策

### D1 存储：双 versioned key

- `camping.player.v1` → `PlayerProfile { name, createdAt, updatedAt }`
- `camping.scores.v1` → `{ [puzzleId]: ScoreEntry[] }`，`ScoreEntry { name, clicks, durationMs, completedAt }`

玩家档案与成绩生命周期不同（档案常改、成绩只增），分离后损坏互不影响；versioned key 便于未来迁移。`name` 冗余进每条成绩，改名时一次遍历批量同步。

### D2 计时与采集语义

- 计时起点 = 首次有效点击（参考扫雷惯例，避免加载/切 tab 空闲污染成绩）；终点 = `isSolved` 首帧。
- 有效点击 = 实际发生放置/移除帐篷的点击（树桩格 disabled 天然不计数）。
- 「生成答案」→ 该局 `eligible=false`，不上榜。
- solved 锁存：一局只记一次（`onChange` 会重复触发）。

### D3 每题容量 20 条，双榜 union 裁剪

超限时保留「时长 Top10 ∪ 点击 Top10」，保证双榜各维度不被单维度刷分挤掉。90 题 × 20 条约几十 KB，远低于 localStorage 5MB 上限。

### D4 分层落点

- `src/leaderboard/rank.ts`：纯函数（排序/裁剪/名次/格式化），无 DOM/Storage，可单测。
- `src/leaderboard/store.ts`：唯一 localStorage 适配层，读写 try/catch 静默降级。
- `src/ui/leaderboard-view.ts`：统计条、命名模态、排行榜模态。
- `src/ui/main.ts` 接线；`src/core/` 零改动。

## 已知限制

- 计时不暂停：切 tab 期间仍计时（v1 接受，记录为技术债）。
- 单设备单玩家：多人共用一台设备时靠改名覆盖，无多档案。
- 本地可篡改：localStorage 非防作弊边界，本产品无对抗需求。

## 备选方案（已否决）

- 出题即计时：加载与空闲污染成绩。
- 每局一次完整历史保留：存储膨胀，且双榜语义需重新定义。
- 每题独立 key：分桶 key 更易整体迁移/清理。
