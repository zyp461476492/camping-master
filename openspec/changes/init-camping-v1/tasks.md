## 1. 项目基础设置

- [x] 1.1 初始化 `package.json`，安装 TypeScript 与测试运行器（如 Vitest）作为开发依赖
- [x] 1.2 创建 `tsconfig.json`，配置 `src/` 与 `tests/` 的编译路径
- [x] 1.3 创建 `index.html` 与 `style.css` 基础骨架
- [x] 1.4 配置运行脚本：`dev`（开发服务器）、`build`（编译）、`test`（单元测试）

## 2. 核心引擎类型与棋盘操作

- [x] 2.1 在 `src/core/types.ts` 中定义 `CellValue`、`Board`、`Mask`、`Position`、`Puzzle`、`GameState`、`Violation` 等类型
- [x] 2.2 在 `src/core/board.ts` 中实现 `parseBoard` 与 `formatState`，完成 `0/1/2` 序列化与内部掩码的互转
- [x] 2.3 在 `src/core/board.ts` 中实现 `neighbors4`、`neighbors8`、`countRowTents`、`countColTents`
- [x] 2.4 在 `src/core/index.ts` 中导出核心 API 表面

## 3. 核心引擎验证器

- [x] 3.1 在 `src/core/validator.ts` 中实现 `findViolations`，覆盖：帐篷八邻域冲突、帐篷孤立、树桩过匹配、行列超出目标
- [x] 3.2 在 `src/core/validator.ts` 中实现 `isSolved`，额外检查帐篷总数等于树桩数、每个树桩恰好匹配一个帐篷、行列计数无不足
- [x] 3.3 在 `tests/core/validator.test.ts` 中补充有效解、无效相邻、孤立帐篷、行列超限等测试用例

## 4. 核心引擎谜题生成器

- [x] 4.1 在 `src/core/generator.ts` 中实现随机树桩放置函数
- [x] 4.2 在 `src/core/generator.ts` 中实现回溯搜索，为每个树桩分配帐篷位并保证八邻域不冲突
- [x] 4.3 在 `src/core/generator.ts` 中根据帐篷布局推导 `rowTargets` 与 `colTargets`
- [x] 4.4 在 `src/core/generator.ts` 中返回包含 `solution` 的 `Puzzle` 对象
- [x] 4.5 在 `tests/core/generator.test.ts` 中验证生成器的输出可被 `isSolved` 判定为完成

## 5. 核心引擎状态机

- [x] 5.1 在 `src/core/game.ts` 中实现 `createGameState(puzzle)`，从 `Puzzle` 初始化游戏状态
- [x] 5.2 在 `src/core/game.ts` 中实现 `toggleTent(state, pos)`、`placeTent`、`removeTent`，保证不修改原状态
- [x] 5.3 在 `tests/core/game.test.ts` 中验证放置、移除、不可在树桩上放置等行为

## 6. Web UI 渲染与交互

- [x] 6.1 在 `src/ui/html-renderer.ts` 中实现 `render(state, puzzle, violations)`，使用 CSS Grid 生成 6×6 棋盘
- [x] 6.2 在渲染结果中显示树桩、帐篷、空地，并在棋盘边缘显示行列目标提示
- [x] 6.3 在 `src/ui/event-handler.ts` 中绑定格子点击事件，调用 `toggleTent` 后重新渲染
- [x] 6.4 根据 `findViolations` 结果为违规帐篷单元格添加非法样式
- [x] 6.5 当 `isSolved` 返回 `true` 时显示完成提示

## 7. 入口与集成验证

- [x] 7.1 在 `src/ui/main.ts` 中集成：生成谜题 → 创建状态 → 首次渲染 → 绑定事件
- [x] 7.2 运行 `npm run dev` 并在浏览器中验证：可点击放帐篷、违规标红、完成提示正常
- [x] 7.3 运行 `npm run test` 并确保所有核心引擎测试通过
- [x] 7.4 运行 `npm run build` 确认 TypeScript 编译无错误

## 8. 文档与收尾

- [x] 8.1 更新 `ARCHITECTURE.md` 中的领域地图与分层说明，反映 `puzzle-engine` 与 `web-ui` 两个领域
- [x] 8.2 在 `docs/product-specs/` 下创建 `puzzle-engine.md` 与 `web-ui.md`，把本次 spec 内容同步到主规格
- [x] 8.3 更新 `docs/QUALITY_SCORE.md` 中对应领域的评级与验证状态
