# RELIABILITY.md

这份文件定义系统如何证明自己健康、可诊断、可重启。

## 标准路径

- Bootstrap：`npm install`
- Verification：`npm test`（vitest run）；完整构建检查 `npm run build`（`tsc && vite build`）
- 启动应用或服务：`npm run dev`（Vite 开发服务器，默认 http://localhost:5173）
- 调试或查看运行态：核心逻辑用 `npm run test:watch`；UI 运行态用浏览器 DevTools；构建产物在 `dist/`

## 必需运行信号

本项目是纯前端静态游戏，无独立后端服务，以下信号按此形态映射：

- 启动日志：`npm run dev` 时 Vite 输出的启动与监听地址日志
- health check：dev server 启动后浏览器访问 http://localhost:5173 返回 200 并渲染棋盘
- trace / timing：不适用——无服务端慢路径，暂不引入
- 可恢复失败的用户可见错误：违规帐篷高亮 `.invalid` 并触发抖动动画；行/列超限时提示徽章变红

## 黄金旅程

- 开局并完成一局：`npm run dev` → 打开页面 → 点击空地放置帐篷、点击帐篷移除 → 行列提示达到目标值 → 全部帐篷放对后出现完成卡片，`#show-answer` 按钮被禁用
  - 失败信号：完成卡片未出现；出现违规高亮（`.invalid`）
- 新谜题：点击 `#new-game` → 棋盘重置为新谜题，帐篷清空，完成卡片移除
  - 失败信号：棋盘未重置，或旧帐篷残留
- 规则与违规反馈：点击 `#rules` 弹出规则模态，点外部或按 Esc 可关闭；故意在相邻位置放置两个帐篷 → 出现违规抖动/发光动画
  - 失败信号：模态未弹出或 Esc 无法关闭；违规未出现 `.invalid` 标记

每条黄金旅程都应该有可重复的验证路径和清晰的失败信号。

## 可靠性规则

- 只要系统不能干净重启，功能就不能算完成。
- 运行失败必须能从 repo-local 信号里定位。
- 某类失败模式一旦反复出现，就给它补 benchmark 或 guardrail。
- cleanup 属于可靠性的一部分，不是另外一件事。