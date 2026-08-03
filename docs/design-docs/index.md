# 设计文档索引

把这份索引当成设计历史的可发现地图。

## Accepted

- `core-beliefs.md`：agent-first 的运行信念与持久项目规范
- `Core mechanics and rules.md`：露营谜题玩法与规则定义（v1 已落地）
- `ui svg.md`：UI 使用的 SVG 资产（木纹/草地纹理等，v1 已落地）
- `ui-toy-product-implementation.md`：UI 玩具产品化改造实现记录（GiiKER 风格，已落地）
- `levels-and-difficulty.md`：固定 6×6 下的唯一解、难度评分算法与离线题库结构（C1/C2 均已落地；分档阈值 2026-08-03 重调为 0/1/≥2）
- `leaderboard-local-storage.md`：本地排行榜的 localStorage 持久化、单题双榜与采集语义（2026-08-03 落地）

## Proposed

- （当前无）

## Deprecated

- `[把被替代或过期的设计文档移到这里，并给出替代链接]`

## 维护规则

- 每份设计文档都应该有 owner 或更新触发条件。
- 过期文档要么删除，要么明确标成 deprecated，不要让它悄悄漂移。
- active execution plan 要链接自己依赖的设计文档。