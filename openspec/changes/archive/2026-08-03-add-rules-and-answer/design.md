## Context

露营谜题（Tents and Trees）目前是纯前端零后端 toy 产品，footer 只有「新游戏」一个按钮。生成器在 `generator.ts` 生成谜题时已把谜底写入 `Puzzle.solution`。架构硬约束：`src/ui/` 只能通过 `src/core/index.ts` 暴露的 API 驱动，不能自行改状态或实现规则判断。

## Goals / Non-Goals

**Goals:**
- 提供「规则」模态遮罩，展示现有三条规则，支持关闭/遮罩/Esc 三种关闭方式
- 提供「生成答案」按钮，用已存的 `puzzle.solution` 覆盖当前棋盘，触发既有胜利反馈
- 保持 `src/core/` 无 DOM 依赖、UI 不直接改状态的分层约束

**Non-Goals:**
- 不在点击时重新求解或生成新解（`puzzle.solution` 已是合法解，直接复用）
- 不做逐步提示/幽灵引导等进阶辅助
- 不保证生成谜题唯一解（既有已记录缺口，本次不处理）
- 不为「生成答案」加二次确认（用户已决策直接覆盖）

## Decisions

### D1: `applySolution` 放 `src/core/game.ts`

新增纯函数 `applySolution(state: GameState, puzzle: Puzzle): GameState`：清空现有 `tents` mask 后按 `puzzle.solution` 逐位写入，返回新状态，不修改入参。

- 理由：与 `placeTent`/`removeTent` 同属状态转换服务，符合现有分层；UI 调用它即满足"经 core API 驱动"的硬约束。
- 备选：UI 直接 `map` 修改 `state.tents` —— 违反 `ARCHITECTURE.md` 硬性依赖规则，否决。

### D2: 规则内容静态内联在 UI

规则文本直接写死在 `html-renderer.ts`（或新 UI 模块）中，与 `docs/design-docs/Core mechanics and rules.md` 一致。

- 理由：规则极少变更、产品零后端，不值得引入配置层或数据文件；与 `ui-toy-product-implementation.md` 的"原生 CSS + 静态结构"取向一致。

### D3: 模态用 DOM 遮罩 + 卡片，无第三方依赖

模态卡片追加到 `#app` 下，遮罩层 `position: fixed` 覆盖全屏；注册关闭按钮、遮罩点击与 `keydown(Escape)` 三个关闭路径。

- 理由：项目零运行时依赖（package.json 仅有 devDeps），保持构建产物小；模态范围小，手写不复杂。
- 备选：`<dialog>` 元素 —— 兼容性良好但样式定制与现有 toy 视觉的整合成本略高，仍可用作实现细节；不以依赖取舍为准。

### D4: footer 按钮改为三个，复用现有样式

`index.html` footer 增加「规则」「生成答案」两个 `<button>`，沿用现有橙色胶囊按钮样式。「生成答案」在 `isSolved` 时置 `disabled`。

- 理由：最小改动；现有 `footer button` 选择器已覆盖统一样式。
- 状态维护：`refresh` 路径已覆盖 solved 判定，按钮禁用态在 `onChange` 回调中同步设置。

## Risks / Trade-offs

- [点击「生成答案」直接覆盖玩家已有进度] → 用户已决策接受；按钮文案用「生成答案」暗示直接填入，且在已解后禁用避免误点。
- [模态事件监听泄漏] → 关闭时移除 `keydown` 监听并卸载遮罩节点，避免重复渲染叠加监听。
- [禁用态随 solved 变化不同步] → 在 `controller.onChange` 内统一刷新按钮 disabled 状态，与棋盘重渲染同源。
