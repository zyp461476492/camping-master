# 技术债跟踪

这份文件只记录那些真实存在、已经确认、并且被有意识延后的技术债。

| 日期 | 区域 | 债务 | 为什么延后 | 风险 | 下次触发点 |
|------|------|------|-----------|------|-----------|
| 2026-08-03 | `puzzle-engine` | ~~生成器未保证谜题唯一解~~（已解决：`generateUniquePuzzle` 落地，见 C1） | 已由 `countSolutions` + `generateUniquePuzzle` 提供唯一解能力 | 已消除 | - |
| 2026-08-03 | `web-ui` | 缺少自动化浏览器交互测试 | 规则模态、生成答案、点击交互目前仅手动验证 | UI 回归无法被自动捕获 | 下一个改动触碰 UI 交互逻辑时 |
| 2026-08-03 | `docs/design-docs` | `index.md` 只登记了 `core-beliefs.md`，未登记 `Core mechanics and rules.md`、`ui svg.md`、`ui-toy-product-implementation.md` | 收尾时遗漏 | 设计文档索引漂移，agent 无法发现全部设计决策 | 下一次设计文档变动时 |
