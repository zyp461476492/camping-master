# web-ui Specification (delta)

## ADDED Requirements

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

### Requirement: 多端响应式布局

Web UI SHALL 在桌面、平板、手机三种视口宽度下均可用，SHALL 共用同一份 HTML/CSS，无平台分支。分段控件与题号徽章所在控制条 SHALL 使用可换行 flex 布局；窄屏下自动换行或压缩内边距，SHALL NOT 产生横向滚动或内容溢出。分段控件按钮 SHALL 提供最小 44px 的触控高度。

#### Scenario: 窄屏不溢出

- **WHEN** 视口宽度 ≤ 400px 且加载关卡选择
- **THEN** 分段控件与题号徽章 SHALL 完整可见、可点击，页面 SHALL NOT 出现横向滚动，按钮触控高度 SHALL ≥ 44px

#### Scenario: 宽屏单行排布

- **WHEN** 视口宽度 > 400px 且加载关卡选择
- **THEN** 分段控件与题号徽章 SHALL 在同一行内居中排布，不换行

### Requirement: 谜题来源与换一题

Web UI SHALL 从 `src/puzzles/index.ts` 读取层抽取谜题，SHALL NOT 调用 `generatePuzzle` 随机生成。footer 的「换一题」按钮 SHALL 从当前难度题库随机抽取一题；同档连抽时 SHALL 排除当前题 id（该档题量大于 1 时）。

#### Scenario: 点击换一题

- **WHEN** 用户点击 footer 的「换一题」按钮
- **THEN** 棋盘 SHALL 重置为当前难度下随机抽取的新题，且新题 id 与当前题不同（该档题量大于 1 时）

#### Scenario: 运行时无随机生成

- **WHEN** 检查 `src/ui/` 源码
- **THEN** SHALL NOT 存在对 `generatePuzzle` 的调用

## MODIFIED Requirements

### Requirement: 完成提示

Web UI SHALL 在 `isSolved` 返回 `true` 时向用户展示完成提示，胜利信息中 SHALL 包含「下一题」按钮。

#### Scenario: 玩家完成谜题

- **WHEN** 所有规则均满足且行列计数匹配
- **THEN** 页面 SHALL 显示带立体感和庆祝动画的胜利信息

#### Scenario: 点击下一题

- **WHEN** 胜利信息展示中且用户点击「下一题」按钮
- **THEN** 胜利信息 SHALL 被清除，棋盘 SHALL 重置为当前难度下随机抽取的新题（排除刚完成的题，该档题量大于 1 时）
