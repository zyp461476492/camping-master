# toy-ui-interactions Specification

## Purpose

Toy-like interaction feedback for the camping puzzle UI: tent placement animation, illegal-state visual feedback, and completion celebration.

## Requirements

### Requirement: 帐篷放置动画

玩家点击空地放置帐篷时，帐篷 SHALL 以弹入动画出现。

#### Scenario: 放置帐篷
- **WHEN** 用户点击一个空单元格
- **THEN** 该单元格出现帐篷 SVG 并伴随缩放弹入动画
- **THEN** 动画结束后帐篷保持显示状态

### Requirement: 违规视觉反馈

当棋盘存在违规帐篷时，涉及违规的单元格 SHALL 显示非法状态。

#### Scenario: 帐篷相邻违规
- **WHEN** 两个帐篷处于八邻域
- **THEN** 这两个帐篷单元格显示红色抖动或发光效果

#### Scenario: 行列超出目标
- **WHEN** 某行或某列帐篷数超过目标
- **THEN** 对应提示徽章显示超限状态

### Requirement: 完成庆祝反馈

当谜题完成时，棋盘和提示 SHALL 显示庆祝动画。

#### Scenario: 完成谜题
- **WHEN** `isSolved` 返回 `true`
- **THEN** 棋盘轻微上浮并增强阴影
- **THEN** 完成提示卡片以弹入动画出现
