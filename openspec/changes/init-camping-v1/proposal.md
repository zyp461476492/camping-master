## Why

仓库目前只有 `docs/design-docs/Core mechanics and rules.md` 中的规则描述，没有可运行的代码实现。为了把 "Tents and Trees"（camping）玩法落地为可玩的网页游戏，需要先建立第一版可运行基础：纯 TypeScript 编写的、与 UI 解耦的谜题引擎，以及基于 HTML/CSS 的可视化界面。

## What Changes

- 新增 `src/core/`：纯 TypeScript 实现的谜题引擎，包含棋盘类型、解析/格式化、规则验证、谜题生成、游戏状态机。
- 新增 `src/ui/`：基于 DOM + CSS Grid 的 Web 渲染层，负责把 `GameState` 渲染为 6×6 棋盘并处理点击交互。
- 新增 `index.html` 与 `style.css`：提供可直接在浏览器中运行的入口。
- 新增 `tests/core/`：针对引擎核心逻辑的单元测试，确保验证器和生成器行为正确。
- 谜题生成器会同时返回谜面（树桩位置 + 行列目标）和谜底（帐篷位置），便于测试与后续提示功能。
- 棋盘序列化采用 `0=树桩、1=帐篷、2=空地` 的二维数组格式，并定义稳定的 JSON 谜题契约，方便未来用其他语言重写引擎。

## Capabilities

### New Capabilities

- `puzzle-engine`: 可独立运行的露营谜题核心引擎，负责棋盘表示、规则验证、谜题生成、状态转换。不依赖任何 DOM/浏览器 API。
- `web-ui`: 基于 HTML/CSS 的露营谜题可视化与交互界面，仅通过 `puzzle-engine` 暴露的 API 驱动。

### Modified Capabilities

- 无

## Impact

- 新增源代码目录 `src/core/` 与 `src/ui/`，不修改现有文档以外的任何代码。
- 运行时依赖保持为零（vanilla TypeScript + 浏览器原生 API）。
- 定义谜题 JSON schema，未来若迁移到 Python/Rust/Go 等其他语言，只需重新实现 `puzzle-engine` 并复用该 schema。
