## ADDED Requirements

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
