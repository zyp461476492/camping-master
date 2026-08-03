# web-ui Specification

## Purpose

Browser UI for the camping puzzle: renders the board, row/column target hints, tent placement interactions, violation feedback, and completion prompt — driven entirely by the engine API. Puzzles are drawn from the offline puzzle bank with difficulty level selection, puzzle id badge, and next-puzzle flow.

## Requirements

### Requirement: 关卡选择

Web UI SHALL 在 header 与棋盘之间提供难度分段控件，包含「初级」「中级」「高级」三枚按钮，当前难度以选中态显示。分段控件 SHALL 使用 `role="group"`，按钮以 `aria-pressed` 表达选中态。首次加载 SHALL 默认「初级」。

#### Scenario: 切换难度
- **WHEN** 用户点击分段控件中的「中级」
- **THEN** 「中级」按钮 SHALL 显示选中态（绿色渐变，与 `.hint.complete` 一致），其余档位显示未选中态
- **THEN** 页面 SHALL 从中级题库抽取一题并重置棋盘

#### Scenario: 首次加载默认初级
- **WHEN** 页面首次加载
- **THEN** 「初级」SHALL 为选中态，棋盘 SHALL 展示一道初级题

### Requirement: 题号徽章

Web UI SHALL 在分段控件附近居中显示当前题的 id（格式如 `中级 · int-0007`），并使用 `aria-live="polite"` 以便切题时播报。

#### Scenario: 显示当前题 id
- **WHEN** 任意一道题被加载到棋盘
- **THEN** 页面 SHALL 显示该题在题库中的稳定 id 与所属难度

### Requirement: 谜题来源与换一题

Web UI SHALL 从 `src/puzzles/index.ts` 读取层抽取谜题，SHALL NOT 调用 `generatePuzzle` 随机生成。footer 的「换一题」按钮 SHALL 从当前难度题库随机抽取一题；同档连抽时 SHALL 排除当前题 id（该档题量大于 1 时）。

#### Scenario: 点击换一题
- **WHEN** 用户点击 footer 的「换一题」按钮
- **THEN** 棋盘 SHALL 重置为当前难度下随机抽取的新题，且新题 id 与当前题不同（该档题量大于 1 时）

#### Scenario: 运行时无随机生成
- **WHEN** 检查 `src/ui/` 源码
- **THEN** SHALL NOT 存在对 `generatePuzzle` 的调用

### Requirement: 棋盘渲染

Web UI SHALL 使用 CSS Grid 渲染 6×6 棋盘，每个格子根据 `GameState` 显示为空地、树桩或帐篷。

#### Scenario: 渲染初始谜题
- **WHEN** UI 接收到一个包含树桩位置和行列目标的 `Puzzle`
- **THEN** 页面 SHALL 显示 6×6 网格，树桩位置显示立体树 SVG，其余格子显示为空地
- **THEN** 棋盘外框 SHALL 呈现木质质感，棋盘内部 SHALL 呈现草地质感

### Requirement: 行列提示显示

Web UI SHALL 在棋盘边缘显示每行、每列的目标帐篷数，并根据当前放置情况更新视觉反馈。

#### Scenario: 某行帐篷数已达目标
- **WHEN** 某行已放置帐篷数等于 `rowTargets` 中对应值
- **THEN** 该行左侧提示 SHALL 显示为已完成状态（例如变绿）

### Requirement: 放置与移除帐篷

Web UI SHALL 允许用户通过点击空单元格放置帐篷，再次点击已放置帐篷的单元格移除帐篷；树桩单元格不可点击。

#### Scenario: 点击空地
- **WHEN** 用户点击一个空单元格
- **THEN** 该单元格 SHALL 显示帐篷 SVG 并伴随弹入动画
- **THEN** SHALL 触发重新渲染

#### Scenario: 点击帐篷
- **WHEN** 用户点击一个已放置帐篷的单元格
- **THEN** 该单元格 SHALL 恢复为空地，并触发重新渲染

### Requirement: 违规视觉反馈

Web UI SHALL 根据 `findViolations` 结果，将涉及违规的帐篷单元格标记为非法状态。

#### Scenario: 两个帐篷相邻
- **WHEN** 用户放置帐篷后导致两个帐篷处于八邻域
- **THEN** 这两个帐篷单元格 SHALL 显示非法动画（如红色抖动或发光）

### Requirement: 完成提示

Web UI SHALL 在 `isSolved` 返回 `true` 时向用户展示完成提示，胜利信息中 SHALL 包含「下一题」按钮。

#### Scenario: 玩家完成谜题
- **WHEN** 所有规则均满足且行列计数匹配
- **THEN** 页面 SHALL 显示带立体感和庆祝动画的胜利信息

#### Scenario: 点击下一题
- **WHEN** 胜利信息展示中且用户点击「下一题」按钮
- **THEN** 胜利信息 SHALL 被清除，棋盘 SHALL 重置为当前难度下随机抽取的新题（排除刚完成的题，该档题量大于 1 时）

### Requirement: 规则展示

Web UI SHALL 提供「规则」按钮，点击后以模态遮罩展示游戏规则，支持关闭。

#### Scenario: 打开规则模态
- **WHEN** 用户点击 footer 中的「规则」按钮
- **THEN** 页面 SHALL 显示一个居中的模态卡片，遮罩覆盖整页
- **THEN** 模态卡片 SHALL 展示三条规则：每棵树匹配一顶帐篷、帐篷之间不能相邻、每行每列帐篷数量需达标

#### Scenario: 关闭规则模态
- **WHEN** 模态处于打开状态且用户点击「关闭」按钮、点击遮罩区域或按下 Esc 键
- **THEN** 模态 SHALL 从页面中移除

### Requirement: 生成答案

Web UI SHALL 提供「生成答案」按钮，点击后用 `puzzle.solution` 覆盖当前帐篷布局并触发胜利反馈。

#### Scenario: 点击生成答案
- **WHEN** 谜题未完成且用户点击「生成答案」按钮
- **THEN** 当前棋盘帐篷布局 SHALL 被替换为 `puzzle.solution` 中的帐篷位置
- **THEN** `isSolved` 返回 `true`，页面 SHALL 展示完成提示

#### Scenario: 已解时禁用按钮
- **WHEN** 谜题已通过 `isSolved` 判定为完成
- **THEN** 「生成答案」按钮 SHALL 处于禁用状态且不可点击

### Requirement: 多端响应式布局

Web UI SHALL 在桌面、平板、手机三种视口宽度下均可用，SHALL 共用同一份 HTML/CSS，无平台分支。分段控件与题号徽章所在控制条 SHALL 使用可换行 flex 布局；窄屏下自动换行或压缩内边距，SHALL NOT 产生横向滚动或内容溢出。分段控件按钮 SHALL 提供最小 44px 的触控高度。

#### Scenario: 窄屏不溢出
- **WHEN** 视口宽度 ≤ 400px 且加载关卡选择
- **THEN** 分段控件与题号徽章 SHALL 完整可见、可点击，页面 SHALL NOT 出现横向滚动，按钮触控高度 SHALL ≥ 44px

#### Scenario: 宽屏单行排布
- **WHEN** 视口宽度 > 400px 且加载关卡选择
- **THEN** 分段控件与题号徽章 SHALL 在同一行内居中排布，不换行

### Requirement: UI 仅通过引擎 API 驱动

`src/ui/` 中的模块 SHALL 不直接实现规则判断逻辑，所有规则相关计算 SHALL 委托给 `src/core/index.ts` 暴露的函数。

#### Scenario: 检查合法性
- **WHEN** UI 需要判断当前棋盘是否存在违规
- **THEN** UI SHALL 调用 `findViolations` 或 `validate`，而不是自行计算相邻关系

### Requirement: 统计条 HUD

Web UI SHALL 在题号徽章旁显示当前局的实时统计条，包含已用时长与点击次数，开局即显示，换题或切难度时重置为初始状态。

#### Scenario: 显示统计
- **WHEN** 页面加载任意题目
- **THEN** 统计条 SHALL 显示 `0:00` 时长与 `0` 次点击
- **THEN** 玩家每次有效点击后 SHALL 更新点击计数，计时开始后每秒刷新时长显示

#### Scenario: 换题重置
- **WHEN** 玩家换题、切换难度或点击「下一题」
- **THEN** 统计条 SHALL 重置为初始状态

### Requirement: 胜利卡片成绩展示

Web UI SHALL 在胜利卡片中展示本次用时与点击次数；上榜时 SHALL 展示「时长榜第 N 名」与「点击榜第 M 名」，任一榜第 1 名 SHALL 以「新纪录！」高亮提示。未上榜（如使用生成答案）的局 SHALL 只显示普通完成文案。

#### Scenario: 上榜成绩展示
- **WHEN** 玩家以 eligible 方式完成题目且成绩上榜
- **THEN** 胜利卡片 SHALL 显示用时与点击次数
- **THEN** 胜利卡片 SHALL 显示时长榜与点击榜各自的名次
- **THEN** 任一榜名次为第 1 时 SHALL 显示「新纪录！」高亮

#### Scenario: 未上榜完成
- **WHEN** 玩家使用「生成答案」完成题目
- **THEN** 胜利卡片 SHALL 只显示普通完成文案，不显示成绩与名次

### Requirement: 排行榜入口

Web UI SHALL 在 footer 提供「排行榜」按钮，点击后打开排行榜模态；模态 SHALL 支持关闭按钮、点击遮罩或 Esc 关闭，交互方式与规则模态一致。

#### Scenario: 打开排行榜
- **WHEN** 玩家点击 footer 中的「排行榜」按钮
- **THEN** 页面 SHALL 显示排行榜模态，默认展示当前题目的榜单

#### Scenario: 关闭排行榜
- **WHEN** 排行榜模态处于打开状态且玩家点击关闭按钮、点击遮罩或按下 Esc
- **THEN** 模态 SHALL 从页面移除

### Requirement: 排行榜模态内容

排行榜模态 SHALL 包含：题目下拉（默认当前题，可切换）、「最快时长 / 最少点击」双 Tab 切换、名次/名字/成绩/日期的榜单列表、当前玩家行高亮、本次成绩「本次」标记、无记录时空态提示，以及「改名」入口。

#### Scenario: Tab 切换
- **WHEN** 玩家在排行榜模态中点击「最少点击」Tab
- **THEN** 列表 SHALL 按点击次数升序显示，数值列 SHALL 显示点击次数
- **WHEN** 玩家点击「最快时长」Tab
- **THEN** 列表 SHALL 按时长升序显示，数值列 SHALL 显示时长

#### Scenario: 当前玩家高亮与本次标记
- **WHEN** 榜单包含当前本地玩家的成绩
- **THEN** 该玩家行 SHALL 视觉高亮
- **WHEN** 榜单包含本次刚完成的成绩
- **THEN** 该行 SHALL 带「←本次」标记
