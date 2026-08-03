:## 1. 素材与文件准备

- [x] 1.1 把 `docs/design-docs/ui svg.md` 中的 Wood Texture 和 Grass Field SVG 提取为 `public/wood.svg` 和 `public/grass.svg`
- [x] 1.2 创建 `src/ui/assets.ts`，导出 Tree SVG 和 Tent SVG 字符串常量
- [x] 1.3 确认 Vite 开发和生产环境都能正确引用 `public/` 下的 SVG 文件

## 2. 棋盘视觉重构

- [x] 2.1 在 `style.css` 中实现 `.board-frame`：木纹背景、圆角、装饰三角、多层阴影、轻微 3D 透视
- [x] 2.2 在 `style.css` 中实现 `.board-grass`：草地纹理背景、内阴影、圆角
- [x] 2.3 调整 `.cell` 样式：透明背景、格子分隔线、hover 高亮
- [x] 2.4 实现 `.hint-badge` 行列提示徽章：默认木质/草地风格、完成状态变绿、超限状态变红

## 3. 棋子渲染重构

- [x] 3.1 修改 `src/ui/html-renderer.ts`，用 `src/ui/assets.ts` 中的 SVG 替换 tree/tent emoji
- [x] 3.2 为棋子外层 `.piece` 容器添加尺寸控制和 hover 轻微放大效果
- [x] 3.3 确保树桩单元格禁用点击，帐篷/空地单元格可点击

## 4. 页面布局与完成提示

- [x] 4.1 调整 `index.html` 页面结构：沙地氛围背景、标题区、底部信息条
- [x] 4.2 在 `style.css` 中实现完成提示卡片 `.win-card`：立体感、成功绿色、圆角阴影
- [x] 4.3 修改 `src/ui/html-renderer.ts` 中的 `showWinMessage`/`clearWinMessage`，使用新的 `.win-card` 样式

## 5. 交互动画

- [x] 5.1 实现帐篷放置弹入动画 `@keyframes tent-pop-in`
- [x] 5.2 实现违规帐篷抖动/发光动画 `@keyframes violation-shake`
- [x] 5.3 实现完成时棋盘上浮动画和完成卡片弹入动画
- [x] 5.4 在 `src/ui/html-renderer.ts` 中为对应状态绑定动画 class

## 6. 验证与收尾

- [x] 6.1 运行 `npm run dev` 验证页面正常加载、棋盘有木质/草地质感、棋子为 SVG
- [x] 6.2 验证点击空地放置帐篷、点击帐篷移除、树桩不可点击
- [x] 6.3 验证违规帐篷显示非法动画、完成时显示庆祝卡片
- [x] 6.4 运行 `npm run test` 确保核心引擎测试未受影响
- [x] 6.5 运行 `npm run build` 确认 TypeScript 编译和 Vite 打包无错误
- [x] 6.6 更新 `docs/design-docs/ui-toy-product-implementation.md` 记录最终实现细节
