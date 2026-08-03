## Context

`camping-master` 是纯前端（Vite + TypeScript + Vitest）的 Tents and Trees 谜题游戏，零后端。分层为 Types → Config → Repo → Service → Runtime → UI，`src/core/` 无 DOM 依赖，`src/puzzles/` 为只读题库。ARCHITECTURE.md 已预留「未来若添加持久化需引入 repo」。当前完成流程：`isSolved` → 胜利卡片 + 「下一题」。

## Goals / Non-Goals

**Goals:**

- 以题目（puzzleId）为维度的本地排行榜，记录每次解题的 `clicks` 与 `durationMs`，提供「最快时长」「最少点击」双榜。
- 首次上榜前采集玩家名字（1–12 字符），支持改名并同步历史记录。
- 符合现有分层：纯逻辑可单测，storage 只经过适配层。
- 任何 storage 异常都不影响游戏主流程（静默降级）。

**Non-Goals:**

- 不做多人/云同步、不做跨题目总榜、不做反作弊对抗。
- 不改动 `src/core/` 任何逻辑。
- 不做暂停计时（tab 切换继续计时，作为已知限制）。

## Decisions

### D1: 存储结构 — 双 versioned key

- `camping.player.v1` → `PlayerProfile { name, createdAt, updatedAt }`
- `camping.scores.v1` → `{ [puzzleId]: ScoreEntry[] }`，`ScoreEntry { name, clicks, durationMs, completedAt }`

理由：玩家档案与成绩生命周期不同（档案常改、成绩只增），分离后损坏互不影响；versioned key 便于未来迁移。`name` 冗余存进每条成绩，改名时批量更新（实现就是一次遍历，换取历史榜单名字一致）。

### D2: 成绩采集时机

- 计时起点：首次有效点击（toggle 成功）的时间戳；终点：`isSolved` 为 true 的那次渲染。
- 有效点击：`createClickHandler` 中实际发生 `toggleTent` 的点击（树桩格 disabled 天然不计数）。
- 使用「生成答案」→ `eligible = false`，该局完成不上榜。
- solved 锁存：`onChange` 在 solved 态会重复触发，用标志位保证一局只记一次。

备选：出题即计时。弃用：页面加载与切标签页空闲会污染成绩；扫雷先例也是首次点击计时。

### D3: 每题容量 20 条，双榜 union 裁剪

插入新成绩后，若超 20 条：取「按时长 Top10 ∪ 按点击 Top10」裁剪。保证两个榜各维度都有意义，且不会因单维度刷分挤掉另一维度的记录。

### D4: 纯函数排名层与存储适配层分离

- `src/leaderboard/rank.ts`：`sortByTime` / `sortByClicks`（升序，并列按 `completedAt` 早者在前）、`insertEntry`、`rankOf`、`formatDuration`。无 DOM/Storage，可直接单测。
- `src/leaderboard/store.ts`：唯一接触 `localStorage` 的模块。`loadPlayer` / `savePlayer` / `loadScores` / `loadScoresFor` / `saveEntry` / `renamePlayer`。`JSON.parse` 失败视为空、写入 try/catch 静默降级。

依赖方向 `ui → leaderboard/store + leaderboard/rank`，`src/core/` 零改动，符合 ARCHITECTURE.md 硬性依赖规则。

### D5: UI 组成

- 统计条 HUD：题号徽章旁 `⏱ 0:42 · 👆 15`，每秒刷新（未开始显示 0:00），换题重置。
- 胜利卡片：显示用时/点击数；上榜时显示「时长榜第 N 名 · 点击榜第 M 名」，第 1 名高亮「新纪录！」；不上榜的局维持现有文案。
- 首次命名模态：第一次 eligible 完成时弹出（input + 确定，回车提交，1–12 字符去空白，空名内联提示不可跳过）。
- 排行榜模态：footer「排行榜」按钮打开；题目下拉（默认当前题，列出所有有记录的题）、「最快时长 / 最少点击」双 Tab、当前玩家行高亮、本次成绩行「←本次」标记、空态文案；关闭方式与规则弹窗一致（按钮/遮罩/Esc）。
- 命名与排行榜模态均复用 rules-modal 的遮罩模式与视觉 token。

## Risks / Trade-offs

- [localStorage 隐私模式禁用或写入失败] → store 层 try/catch 静默降级，游戏流程不受影响，仅不上榜。
- [存储 JSON 损坏] → parse 失败重置为空数据，不崩溃。
- [计时不暂停，切 tab 期间仍计时] → v1 已知限制，文档中记录。
- [单设备多用户] → v1 只有一个本地名字，多用户场景靠改名覆盖；设计上单名字成本最低，文档中记录。

## Migration Plan

无历史数据：新 key 直接首次写入。旧数据不存在，无需迁移。

## Open Questions

无。四个关键决策（计时起点、答案局处理、榜单范围、名字策略）已与用户确认。
