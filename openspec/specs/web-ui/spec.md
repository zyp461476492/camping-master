# web-ui Specification

## Purpose

Browser UI for the camping puzzle: renders the board, row/column target hints, tent placement interactions, violation feedback, and completion prompt — driven entirely by the engine API.

## Requirements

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

Web UI SHALL 在 `isSolved` 返回 `true` 时向用户展示完成提示。

#### Scenario: 玩家完成谜题
- **WHEN** 所有规则均满足且行列计数匹配
- **THEN** 页面 SHALL 显示带立体感和庆祝动画的胜利信息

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

### Requirement: UI 仅通过引擎 API 驱动

`src/ui/` 中的模块 SHALL 不直接实现规则判断逻辑，所有规则相关计算 SHALL 委托给 `src/core/index.ts` 暴露的函数。

#### Scenario: 检查合法性
- **WHEN** UI 需要判断当前棋盘是否存在违规
- **THEN** UI SHALL 调用 `findViolations` 或 `validate`，而不是自行计算相邻关系
