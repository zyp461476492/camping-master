## Why

当前页面只有一个「新游戏」按钮：新手玩家不知道游戏规则，卡住的玩家没有求助手段。需要在页面上提供「规则」入口和「一键生成答案」的辅助能力，降低上手与通关门槛。

## What Changes

- 在 footer 新增「规则」按钮，点击弹出模态遮罩展示游戏三条规则；支持关闭按钮、点击遮罩或按 Esc 关闭。
- 在 footer 新增「生成答案」按钮，点击后用 `puzzle.solution` 覆盖当前帐篷布局，直接达成解题并触发现有胜利反馈。
- 谜题已解时「生成答案」按钮禁用。
- `puzzle-engine` 新增纯函数 `applySolution`，将谜底帐篷位置应用到 `GameState`，UI 通过 `src/core/index.ts` 调用，不自行改状态。

## Capabilities

### New Capabilities

<!-- 无新能力，两个需求都落在既有能力上 -->

### Modified Capabilities

- `web-ui`: 新增「规则展示」与「生成答案」两个 requirement，涉及 footer 按钮、模态遮罩与解题填充交互。
- `puzzle-engine`: 新增 `applySolution` 状态转换函数的 requirement，把谜底帐篷布局写入 `GameState`。

## Impact

- `src/core/game.ts`: 新增 `applySolution(state, puzzle): GameState` 纯函数。
- `src/ui/main.ts`: 绑定「规则」与「生成答案」按钮事件，调用 `applySolution`。
- `src/ui/html-renderer.ts` 或新 UI 模块: 渲染规则模态遮罩。
- `index.html`: footer 增加两个按钮。
- `style.css`: 新增模态遮罩与按钮样式。
- `tests/core/game.test.ts`: 为 `applySolution` 新增单元测试。
- `docs/product-specs/web-ui.md`、`docs/product-specs/puzzle-engine.md`: 同步更新规格。
