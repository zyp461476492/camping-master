# local-leaderboard Specification

## Purpose

Local, per-puzzle leaderboards for the camping puzzle: persists player profile and per-puzzle scores in browser localStorage, ranks completion time and click counts per puzzle, and exposes rename, storage-fault tolerance, and puzzle switching for the leaderboard modal. TBD: full purpose statement pending implementation feedback.

## Requirements

### Requirement: 玩家档案持久化

本地排行榜 SHALL 基于浏览器 localStorage 持久化，使用 versioned key 存储玩家档案与成绩，互不污染。玩家档案 SHALL 包含名字（1–12 字符，去首尾空白）。首次需要名字时才弹出命名框，之后自动沿用本地已存名字。

#### Scenario: 首次完成时命名
- **WHEN** 玩家首次以 eligible 状态完成某道题
- **THEN** 系统 SHALL 弹出命名框要求输入名字（1–12 字符，去首尾空白）
- **THEN** 名字为空或超长时 SHALL 显示内联提示且不允许提交
- **THEN** 确认后 SHALL 将名字与本次成绩一起写入 localStorage，此后不再重复询问

#### Scenario: 已存名字自动沿用
- **WHEN** 玩家已命名且再次完成题目
- **THEN** 成绩 SHALL 直接以已存名字写入，不弹出命名框

### Requirement: 成绩采集

系统 SHALL 为每一局（每次抽题到完成或换题）采集 `clicks`（有效放/撤帐篷次数）与 `durationMs`（首次有效点击到完成的毫秒数）。使用「生成答案」完成的对局 SHALL 标记为不具上榜资格。

#### Scenario: 计时起点
- **WHEN** 玩家首次点击棋盘且该点击成功放置或移除帐篷
- **THEN** 该时刻 SHALL 记为计时起点

#### Scenario: 点击计数
- **WHEN** 玩家点击空地放置帐篷或点击帐篷移除
- **THEN** 该次点击 SHALL 计入 `clicks`

#### Scenario: 完成结算
- **WHEN** `isSolved` 首次对该局返回 `true` 且未使用「生成答案」
- **THEN** `durationMs` SHALL 记录为计时起点到该时刻的毫秒数
- **THEN** 该局成绩 SHALL 只被记录一次（重复渲染不重复入榜）

#### Scenario: 使用生成答案不上榜
- **WHEN** 玩家点击「生成答案」完成对局
- **THEN** 该局成绩 SHALL NOT 写入排行榜，胜利卡片 SHALL 只显示普通完成文案

#### Scenario: 换题重置统计
- **WHEN** 玩家换题或切换难度
- **THEN** 上一局的统计 SHALL 重置，未完成的局 SHALL 不产生成绩

### Requirement: 单题双榜排名

排行榜 SHALL 以单个题目（puzzleId）为维度，提供「最快时长」与「最少点击」两个榜。排序升序，成绩并列时 SHALL 按完成时间早者在前。每题 SHALL 最多保留 20 条成绩；超限时 SHALL 保留「按时长 Top10 ∪ 按点击 Top10」。

#### Scenario: 时长榜
- **WHEN** 玩家查看某题「最快时长」榜
- **THEN** 榜单 SHALL 按 `durationMs` 升序排列并显示名次

#### Scenario: 点击榜
- **WHEN** 玩家查看某题「最少点击」榜
- **THEN** 榜单 SHALL 按 `clicks` 升序排列并显示名次

#### Scenario: 容量裁剪
- **WHEN** 某题成绩条数超过 20 条
- **THEN** 系统 SHALL 保留「按时长 Top10 与按点击 Top10 的并集」并丢弃其余

### Requirement: 榜单展示与当前玩家识别

排行榜 SHALL 展示名次、名字、时长/点击值；当前本地玩家的行 SHALL 高亮；本次刚完成的成绩行 SHALL 带「本次」标记。无记录时 SHALL 显示空态文案。

#### Scenario: 空态
- **WHEN** 某题没有任何成绩
- **THEN** 排行榜 SHALL 显示「还没有记录」提示而非空列表

### Requirement: 改名同步历史

玩家 SHALL 可以在排行榜弹窗中修改名字；改名后 SHALL 批量更新该玩家在全部历史成绩条目中的名字。

#### Scenario: 改名
- **WHEN** 玩家在排行榜弹窗中修改名字并确认
- **THEN** localStorage 中玩家档案 SHALL 更新为新名字
- **THEN** 该玩家名下的全部历史成绩条目 SHALL 显示为新名字

### Requirement: 存储容错

localStorage 读写失败或 JSON 损坏 SHALL NOT 影响游戏主流程。

#### Scenario: 写入失败静默降级
- **WHEN** localStorage 不可用（如隐私模式）或写入抛异常
- **THEN** 游戏流程 SHALL 照常运行，仅排行榜功能不可用

#### Scenario: 数据损坏重置
- **WHEN** 存储中某 key 的 JSON 解析失败
- **THEN** 该 key SHALL 按空数据处理，不抛出异常

### Requirement: 题目切换查看榜单

排行榜 SHALL 默认显示当前正在玩的题目榜单，并 SHALL 提供下拉控件切换到其他已有记录的题目。

#### Scenario: 默认当前题
- **WHEN** 玩家打开排行榜弹窗
- **THEN** 默认 SHALL 显示当前题目（含难度与题号）的榜单

#### Scenario: 切换题目
- **WHEN** 玩家在弹窗下拉中选择另一道有记录的题
- **THEN** 榜单 SHALL 切换为该题的两个榜
