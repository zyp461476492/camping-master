## Context

`init-camping-v1` 已落地完整的露营谜题引擎与基础 Web UI。当前 UI 使用 emoji 和扁平 CSS 色块，视觉完成度停留在“可用”层面。仓库中已有一份 `docs/design-docs/ui svg.md`，提供了木纹、草地、帐篷、树木的高质量 SVG 素材。本次变更的目标是把这套素材整合进现有渲染流程，让网页具备类似实体桌游/玩具的产品摄影感。

## Goals / Non-Goals

**Goals:**

- 用 `docs/design-docs/ui svg.md` 中的 SVG 替换现有 emoji 棋子。
- 棋盘外框呈现木质温润质感，内部呈现草地棋盘质感。
- 行列提示做成木质/草地风格小徽章。
- 完成提示做成带庆祝感的卡片或徽章。
- 增加轻量交互动画（放置弹入、违规抖动、完成浮起）。
- 保持核心引擎零改动，UI 仍只通过 `src/core/index.ts` 驱动。

**Non-Goals:**

- 不引入 Three.js、React、Canvas 等重渲染方案。
- 不做响应式多尺寸棋盘（仍固定 6×6，但允许 cell 尺寸响应式缩放）。
- 不改动游戏规则或谜题生成逻辑。
- 不做音效、关卡系统、存档等超出视觉改版范围的功能。

## Decisions

### Decision 1: SVG 用法分层

- **选择**: 木纹/草地作为 CSS `background-image`（通过 `public/` 下 SVG 文件或内联 data URI），帐篷/树木作为 inline SVG 插入 cell。
- **理由**: 背景纹理不需要逐实例控制，CSS background 最轻量；棋子需要 hover/放置动画，inline SVG 方便用 CSS transform 和 CSS 变量染色。
- **替代方案**: 全部 inline SVG。 rejected，因为木纹草地重复 36 次会显著增加 DOM 节点数。

### Decision 2: SVG 素材来源

- **选择**: 直接使用 `docs/design-docs/ui svg.md` 中定义的 SVG 字符串，集中放在 `src/ui/assets.ts`。
- **理由**: 素材已经过设计，颜色、投影、风格统一；集中管理便于替换和主题切换。
- **替代方案**: 重新绘制或找外部 PNG。 rejected，因为现有 SVG 已满足需求，且矢量可缩放。

### Decision 3: CSS 架构

- **选择**: 继续以原生 CSS 为主，Tailwind 仅用于外层页面布局（可选）。
- **理由**: 木纹、草地、多层阴影、3D 轻微透视、关键帧动画用原生 CSS 最精确；Tailwind utility 写复杂渐变和投影可读性差。
- **替代方案**: 全 Tailwind。 rejected，因为木纹/草地/玩具感需要大量自定义渐变和阴影。

### Decision 4: 棋盘 3D 效果

- **选择**: 仅对 `.board-frame` 应用轻微 `transform: perspective(1200px) rotateX(6deg)`，角度控制在 6° 以内。
- **理由**: 6° 足以产生“实物放在桌面上”的俯视感，又不会明显扭曲点击区域和提示徽章。
- **替代方案**: 12° 以上大角度。 rejected，会导致 cell 视觉梯形与点击矩形错位。

### Decision 5: 棋子投影策略

- **选择**: 保留 SVG 内部自带的底部椭圆阴影，外层 CSS 不加额外 drop-shadow。
- **理由**: SVG 内部阴影已经贴合形状，再加 CSS drop-shadow 会双重投影显得脏。
- **替代方案**: 移除 SVG 内部阴影，统一用 CSS `filter: drop-shadow()`。 rejected， because SVG 内部阴影更精致且已存在。

### Decision 6: 草地纹理平铺

- **选择**: 草地 pattern 铺在 `.board-grass` 容器层，cell 背景透明。
- **理由**: 避免每个 cell 单独铺草地导致 pattern 接缝对不齐，破坏整体感。
- **替代方案**: 每个 cell 独立草地背景。 rejected，纹理会断裂。

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| 木纹/草地 SVG 作为背景文件，Vite 开发和生产路径可能不一致 | 放在 `public/` 目录，使用绝对路径 `/wood.svg`、`/grass.svg`；build 后验证 dist 目录 |
| 3D 透视导致移动端点击区域视觉错位 | 角度限制在 6° 以内；必要时在窄屏下移除透视 |
| SVG 内部阴影叠加后整体偏暗 | 实际渲染后调整背景亮度；草地可加一层半透明白色高光 |
| 完成庆祝动画过度花哨 | 控制在 300-500ms 的轻量 CSS 动画，不使用 canvas/粒子库 |
| 自定义 CSS 增长导致维护性下降 | 按语义拆分：board、pieces、hints、animations、theme，避免单文件膨胀 |

## Open Questions

- 是否保留 Tailwind 用于外层布局，还是完全用原生 CSS？
- 完成庆祝是否使用彩带/粒子，还是仅棋盘浮起 + 卡片弹入？
- 是否需要为树桩/帐篷设计 hover 状态？
