# camping-master

露营谜题（Tents and Trees）——给每棵树配一顶帐篷的浏览器解谜游戏。纯前端、零后端，从离线题库随机抽题。

在线试玩：<https://zyp461476492.github.io/camping-master/>

## 玩法

- 目标：给棋盘上每棵树安排一顶帐篷，帐篷必须与树上下左右相邻
- 帐篷之间不能相邻（含斜对角）
- 棋盘右侧/底部的提示数字表示该行/列必须放置的帐篷数
- 所有规则满足且行列计数达标即通关；随时可「换一题」重新抽题
- 三档难度：初级（纯逻辑可解）、中级、高级，点击顶部按钮切换

## 本地开发

```bash
npm install
npm run dev        # 启动开发服务器（默认 http://localhost:5173）
npm run test       # 运行测试（Vitest）
npm run build      # 类型检查 + 打包到 dist/
```

## 本地生成题库

离线题库默认 6×6 棋盘、每档 30 题，存放在 `src/puzzles/data/*.json`：

```bash
npm run gen-puzzles
```

脚本行为：

1. 用 `generateUniquePuzzle` 生成候选，保证每题唯一解
2. 用 `solveLogically` 求解并按分支数分档：初级 0 分支 / 中级 1 分支 / 高级 ≥2 分支
3. 每档凑满 30 条后幂等重写三份 JSON（`beginner.json` / `intermediate.json` / `advanced.json`），id 按 `beg-0001` 规则命名

调整棋盘大小、树桩数、每档条数或难度阈值：编辑 `scripts/gen-puzzles.ts` 顶部的 `CONFIG` / `LEVELS` 常量后重跑。任一档未凑满时会拒绝写盘并以退出码 1 结束。

## 部署到 GitHub Pages

推送 `main` 分支后由 `.github/workflows/deploy-pages.yml` 自动构建并部署。首次需在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

## 技术栈

- Vite + TypeScript，无运行时依赖
- 核心逻辑在 `src/core/`（生成 / 求解 / 验证），题库读取层在 `src/puzzles/`，界面在 `src/ui/`
- 架构与规格详见 `ARCHITECTURE.md` 和 `docs/`
