## MODIFIED Requirements

### Requirement: 棋盘渲染

Web UI SHALL 使用 CSS Grid 渲染 6×6 棋盘，每个格子根据 `GameState` 显示为空地、树桩或帐篷。

#### Scenario: 渲染初始谜题
- **WHEN** UI 接收到一个包含树桩位置和行列目标的 `Puzzle`
- **THEN** 页面显示 6×6 网格，树桩位置显示立体树 SVG，其余格子显示为空地
- **THEN** 棋盘外框呈现木质质感，棋盘内部呈现草地质感

### Requirement: 放置与移除帐篷

Web UI SHALL 允许用户通过点击空单元格放置帐篷，再次点击已放置帐篷的单元格移除帐篷；树桩单元格不可点击。

#### Scenario: 点击空地
- **WHEN** 用户点击一个空单元格
- **THEN** 该单元格显示帐篷 SVG 并伴随弹入动画
- **THEN** 触发重新渲染

#### Scenario: 点击帐篷
- **WHEN** 用户点击一个已放置帐篷的单元格
- **THEN** 该单元格恢复为空地，并触发重新渲染

### Requirement: 违规视觉反馈

Web UI SHALL 根据 `findViolations` 结果，将涉及违规的帐篷单元格标记为非法状态。

#### Scenario: 两个帐篷相邻
- **WHEN** 用户放置帐篷后导致两个帐篷处于八邻域
- **THEN** 这两个帐篷单元格显示非法动画（如红色抖动或发光）

### Requirement: 完成提示

Web UI SHALL 在 `isSolved` 返回 `true` 时向用户展示完成提示。

#### Scenario: 玩家完成谜题
- **WHEN** 所有规则均满足且行列计数匹配
- **THEN** 页面显示带立体感和庆祝动画的胜利信息
