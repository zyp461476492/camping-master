## 1. Core 引擎

- [x] 1.1 在 `src/core/game.ts` 新增 `applySolution(state, puzzle): GameState`，清空 tents 并按 `puzzle.solution` 写入，返回新状态
- [x] 1.2 在 `src/core/index.ts` 确认 `game.js` 的导出已覆盖 `applySolution`

## 2. Core 单元测试

- [x] 2.1 在 `tests/core/game.test.ts` 新增测试：`applySolution` 写入合法谜底后所有 solution 位置为帐篷，原 state 不变
- [x] 2.2 新增测试：`applySolution` 覆盖已有帐篷布局，结果只含谜底位置
- [x] 2.3 运行 `npm run test` 全部通过

## 3. UI 结构

- [x] 3.1 在 `index.html` footer 新增「规则」与「生成答案」按钮（`id="rules"`、`id="show-answer"`）
- [x] 3.2 在 `src/ui/main.ts` 绑定「规则」按钮事件，打开规则模态
- [x] 3.3 在 `src/ui/main.ts` 绑定「生成答案」按钮事件，调用 `applySolution` 并刷新状态
- [x] 3.4 在 `controller.onChange` 中同步更新「生成答案」按钮 disabled 状态（solved 时禁用）

## 4. 模态遮罩

- [x] 4.1 实现规则模态渲染（追加到 `#app`，遮罩 + 卡片，展示三条规则），含「关闭」按钮
- [x] 4.2 支持点击遮罩关闭，并注册/移除 `keydown(Escape)` 监听，避免泄漏

## 5. 样式与构建验证

- [x] 5.1 在 `style.css` 新增模态遮罩与卡片样式（沿用 toy 视觉：木色/暖色、圆角、阴影）
- [x] 5.2 运行 `npm run build` 无错误
- [x] 5.3 运行 `npm run dev` 手动验证：规则模态开关、生成答案填充、已解后按钮禁用

## 6. 文档同步

- [x] 6.1 更新 `docs/product-specs/web-ui.md`：新增规则展示与生成答案规格
- [x] 6.2 更新 `docs/product-specs/puzzle-engine.md`：新增 `applySolution` 规格
- [x] 6.3 更新 `docs/QUALITY_SCORE.md`（如领域评级有变化）
