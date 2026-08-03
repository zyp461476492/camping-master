## Why

当前 `init-camping-v1` 已实现可玩的露营谜题，但 UI 仍停留在扁平 emoji + 纯色块阶段，缺乏“实体玩具”的产品质感。为了提升首屏吸引力和可玩沉浸感，需要把网页视觉升级为类似 GiiKER「小营地大脑洞」那种木质边框、草地棋盘、立体小树和帐篷的真实玩具感。

## What Changes

- 引入 `docs/design-docs/ui svg.md` 中已定义的 SVG 素材：木纹、草地、立体帐篷和立体树。
- 重构 `style.css`：木框背景、草地棋盘、棋子投影、行列提示徽章、完成卡片。
- 重构 `src/ui/html-renderer.ts`：用内联 SVG 替换 emoji，树桩单元格禁用点击，空地/帐篷单元格保留点击。
- 新增 `src/ui/assets.ts`：集中管理 Tree / Tent SVG 字符串。
- 调整 `index.html` 页面结构：增加沙地氛围背景、标题区、底部信息条布局。
- 新增交互动画：帐篷放置弹入、违规抖动、完成庆祝。
- 不修改核心引擎逻辑（`src/core/`），仅改动 `src/ui/` 与样式文件。

## Capabilities

### New Capabilities

- `toy-ui-look`: 木质玩具质感的棋盘、棋子与页面视觉风格。
- `toy-ui-interactions`: 帐篷放置、违规反馈、完成庆祝等交互动画。

### Modified Capabilities

- `web-ui`: 现有 Web UI 的渲染方式和视觉风格将发生变化，但核心交互行为（点击放帐篷、提示更新、完成判断）保持不变。

## Impact

- 修改 `style.css`、`src/ui/html-renderer.ts`。
- 新增 `src/ui/assets.ts`。
- 可能新增 `public/` 下的木纹/草地 SVG 文件（若选择外部引用）。
- 新增或调整 `docs/design-docs/ui-toy-product-implementation.md` 设计文档。
- 无 API 变更、无运行时依赖增加、无核心引擎改动。
