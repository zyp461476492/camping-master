## Why

玩家完成谜题后没有留下任何可回味的成绩，解题没有竞争感和复玩动力。需要基于浏览器 localStorage（零后端）新增单题维度的本地排行榜：记录每次解题的用时与点击次数，并让玩家留下名字上榜。

## What Changes

- 新增 `leaderboard` 领域：localStorage 双 key（玩家档案 + 按题目分桶的成绩），纯函数排名逻辑 + 存储适配层。
- 每次解题采集 `clicks`（有效放/撤帐篷次数）与 `durationMs`（首次有效点击 → 完成），换题/切难度时重置。
- 以单个题目（puzzleId）为维度排名，提供「最快时长」「最少点击」两个榜，每题最多保留 20 条（双榜 union 裁剪）。
- 首次完成解题时弹出命名框（1–12 字符），之后沿用；排行榜弹窗内可改名，改名时同步更新历史记录。
- 使用「生成答案」完成的对局不上榜。
- UI 新增：统计条 HUD（实时用时/点击）、增强版胜利卡片（用时/点击/双榜名次/新纪录高亮）、排行榜模态（题目下拉切换 + 双 Tab + 当前玩家高亮 + 空态）、首次命名模态。
- footer 新增「排行榜」按钮。

## Capabilities

### New Capabilities

- `local-leaderboard`: 本地排行榜能力：玩家档案、成绩采集、单题双榜排名、命名与改名、storage 容错。

### Modified Capabilities

- `web-ui`: 新增统计条 HUD、排行榜入口与模态、命名模态、胜利卡片成绩展示。

## Impact

- `src/leaderboard/types.ts`：`PlayerProfile` / `ScoreEntry` / `RoundStats` 类型。
- `src/leaderboard/rank.ts`：排序、插入裁剪、名次、时长格式化（纯函数，无 DOM/Storage）。
- `src/leaderboard/store.ts`：唯一直接接触 localStorage 的适配层（读写、容错、改名同步）。
- `src/ui/leaderboard-view.ts`：统计条、命名模态、排行榜模态渲染。
- `src/ui/main.ts`：开局建 RoundStats、完成时记成绩、弹命名框、绑定排行榜按钮。
- `src/ui/event-handler.ts`：点击计数与计时起点（最小改动）。
- `index.html`：footer 新增「排行榜」按钮。
- `style.css`：统计条、排行榜/命名模态、胜利卡片增强样式。
- `tests/leaderboard/`：rank 与 store 的单元测试。
- `docs/product-specs/leaderboard.md`（新增）、`docs/product-specs/web-ui.md`、`docs/product-specs/index.md`、`ARCHITECTURE.md`、`docs/QUALITY_SCORE.md` 同步更新。
