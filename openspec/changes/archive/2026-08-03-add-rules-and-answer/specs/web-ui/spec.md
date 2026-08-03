# web-ui Specification

## ADDED Requirements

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
