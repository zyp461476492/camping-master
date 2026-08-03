# UI 玩具产品感实现记录

## 目标

把露营谜题网页从扁平 emoji 风格升级为类似 GiiKER「小营地大脑洞」的实体玩具/桌游质感。

## 最终方案

- **木纹棋盘外框**：`public/wood.svg` 作为 CSS `background-image` 平铺。
- **草地棋盘内部**：`public/grass.svg` 作为 CSS `background-image` 平铺。
- **棋子**：`src/ui/assets.ts` 内联 Tree / Tent SVG 字符串，由 `html-renderer.ts` 动态插入 cell。
- **样式**：原生 CSS 为主，Google Fonts `Nunito` 字体增强可爱感。
- **布局**：`index.html` 提供沙地渐变背景、标题区、底部按钮区。

## 文件清单

| 文件 | 作用 |
|------|------|
| `public/wood.svg` | 木质纹理 pattern |
| `public/grass.svg` | 草地纹理 pattern |
| `src/ui/assets.ts` | Tree、Tent SVG 字符串 |
| `src/ui/html-renderer.ts` | 渲染棋盘、棋子、提示徽章、完成卡片 |
| `src/ui/main.ts` | 游戏入口，传递 solved 状态给渲染器 |
| `style.css` | 全部视觉样式与动画 |
| `index.html` | 页面结构与字体 |

## 关键 CSS 类

- `.board-frame`：木框、圆角、多层阴影、轻微 3D 透视。
- `.board-grass`：草地纹理、内阴影、6×6 + 提示的 CSS Grid。
- `.cell`：透明草地格子、细白边、hover 高亮。
- `.piece`：棋子容器，78% 尺寸，hover 轻微放大。
- `.hint`：行列提示木质徽章，完成变绿、超限变红。
- `.win-card`：完成庆祝卡片，绿色渐变、弹入动画。
- `.board-frame.solved`：完成时棋盘上浮动画。

## 动画

| 动画 | 用途 |
|------|------|
| `tent-pop-in` | 新放置帐篷的弹入 |
| `violation-shake` | 违规帐篷/提示的抖动 |
| `win-pop-in` | 完成卡片的弹入 |
| `board-celebrate` | 完成时棋盘轻微上浮 |

## 设计取舍

- 木纹/草地用外部 SVG + CSS background，避免 36 个 cell 各自 inline SVG 导致 DOM 膨胀。
- 棋子用 inline SVG，因为需要按 cell 做 hover/放置动画，且 SVG 已自带投影。
- 3D 透视仅 5°，避免点击区域视觉错位。
- 未引入 Tailwind，因为木纹/草地/多层阴影用原生 CSS 更精确，构建产物也更小。

## 验证

- `npm run test`：22/22 通过
- `npm run build`：无错误
- `npm run dev`：页面、wood.svg、grass.svg 均正常加载
