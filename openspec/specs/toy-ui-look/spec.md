# toy-ui-look Specification

## Purpose

Toy-like visual styling for the camping puzzle UI: wooden board frame, stereoscopic SVG pieces, row/column target badges, and a celebration completion card.

## Requirements

### Requirement: 木质边框棋盘

棋盘外框 SHALL 呈现木质温润质感，内部 SHALL 呈现草地棋盘质感。

#### Scenario: 渲染初始棋盘
- **WHEN** 页面加载并渲染谜题
- **THEN** 棋盘外框显示木纹背景、圆角和柔和浮起阴影
- **THEN** 棋盘内部显示草地纹理背景

### Requirement: 立体 SVG 棋子

树桩和帐篷 SHALL 使用 `docs/design-docs/ui svg.md` 中提供的 SVG 素材，替代 emoji。

#### Scenario: 渲染树桩
- **WHEN** 棋盘上的某个格子是树桩
- **THEN** 该格子显示深绿色立体树 SVG
- **THEN** 树桩单元格不可点击

#### Scenario: 渲染帐篷
- **WHEN** 玩家在某格放置帐篷
- **THEN** 该格子显示橙色立体帐篷 SVG

### Requirement: 行列提示徽章

棋盘边缘 SHALL 以徽章形式显示每行、每列的目标帐篷数。

#### Scenario: 提示默认状态
- **WHEN** 棋盘渲染完成
- **THEN** 行/列提示显示为木质或草地风格的小徽章

#### Scenario: 提示完成状态
- **WHEN** 某行或某列的当前帐篷数等于目标值
- **THEN** 对应提示徽章显示为完成状态（如变绿）

### Requirement: 完成提示卡片

当谜题完成时，页面 SHALL 显示庆祝风格的完成提示卡片。

#### Scenario: 玩家完成谜题
- **WHEN** `isSolved` 返回 `true`
- **THEN** 页面显示带立体感和庆祝元素的完成提示卡片
