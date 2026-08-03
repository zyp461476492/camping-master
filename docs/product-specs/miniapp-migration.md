# 微信小程序迁移规格

## 概述

本规格记录将 `camping-master` 从 Web（Vite + TypeScript + DOM）形态迁移到微信小程序形态的范围、改动量与验收标准。原项目的纯逻辑层最大限度地复用，UI 层与持久化适配层按小程序平台约束重写。

迁移目标：

- 保留现有 Web 版本作为对照基线，不破坏其可运行性（除非显式声明分支）
- 微信小程序版维护独立的页面与样式，复用 `src/core/` 与 `src/puzzles/` 的逻辑代码
- 行为验收仍以 `docs/product-specs/` 现有规格为准，本文件只补充平台差异部分

## 范围评估

### 代码改造分级

| 层级 | 模块 | 改造程度 | 说明 |
|------|------|---------|------|
| 几乎不动 | `src/core/board.ts`、`validator.ts`、`generator.ts`、`solver.ts`、`game.ts`、`types.ts`、`index.ts` | 原样复用 | 纯 TS 逻辑，零 DOM 依赖，仅 import 路径需符合小程序构建 |
| 几乎不动 | `src/puzzles/index.ts`、`data/*.json` | 原样复用 | 只读题库与纯函数读取层 |
| 小幅适配 | `src/leaderboard/rank.ts`、`types.ts` | 原样复用 | 纯函数排名 |
| 小幅适配 | `src/leaderboard/store.ts` | 替换存储 API | `localStorage.getItem/setItem` 换成 `wx.getStorageSync/wx.setStorageSync`，其余容错/读写逻辑保持不变 |
| 小幅适配 | `src/ui/assets.ts` | 替换资源载体 | SVG 字符串换成小程序可用的 image / base64 / 字体图标 |
| 全部重写 | `src/ui/main.ts`、`html-renderer.ts`、`event-handler.ts`、`leaderboard-view.ts` | 重写为小程序 Page/Component | DOM 操作 + `addEventListener` 全部改为 WXML 模板 + `setData` 驱动 |
| 全部重写 | `index.html`、`style.css` | 重写为 `app.json` + `pages/` + WXSS | 拆分为小程序工程结构 |
| 构建替换 | `vite.config.ts`、`tsconfig.json`、`package.json` scripts | 替换为小程序工具链 | 视选型（原生 / Taro / uni-app）而定 |

### 改动量估算

- 逻辑层（`src/core/` + `src/puzzles/` + `src/leaderboard/rank.ts`）复用率约 95%，约占现有代码 ~35% 体量
- 持久化适配层（`store.ts`）只需替换 4 处 API 调用，约 10 行
- 视图层（`src/ui/*`）100% 重写，对应 3-4 个小程序 Page/Component：主游戏页、规则组件、排行榜组件、命名输入弹窗
- 整体改动量：中等偏小，主体迁移预计 3-5 人日，含联调约 1 周

## 平台差异处理

### 模态与对话框

Web 版用 `rules-modal`、`leaderboard modal`、`name modal` 通过 DOM 动态创建。小程序版改为：

- 规则模态：自定义 Component，由页面 `data.rulesVisible` 控制显隐
- 排行榜模态：自定义 Component 或独立 Page，关闭复用遮罩点击 + `wx.navigateBack`
- 命名输入弹窗：使用 `<input>` 组件，不再用 `prompt()`

### 键盘交互

Web 版规则/排行榜模态支持 Esc 关闭。小程序无物理键盘关闭约定，改为：

- 模态右上角提供显式「关闭」按钮
- 遮罩点击关闭
- 取消 `keydown` 监听相关代码

### 持久化适配

`store.ts` 内的 `readJSON` / `writeJSON` 改为：

```ts
function readJSON<T>(key: string): T | null {
  try {
    const raw = wx.getStorageSync(key);
    if (raw === "" || raw === null) return null;
    return typeof raw === "string" ? (JSON.parse(raw) as T) : (raw as T);
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown): boolean {
  try {
    wx.setStorageSync(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
```

存储 key（`camping.player.v1`、`camping.scores.v1`）保持不变，与 Web 版数据独立但格式兼容。

### 资源加载

Web 版用 Google Fonts 远程字体。小程序无外网字体加载能力，需：

- 规则字体内置为系统默认字体（`-apple-system` / `PingFang SC` 等）
- 树/帐篷 SVG 改为本地图片资源放 `assets/` 目录，或转为 base64 内联

### 计时与统计

`setInterval` 在小程序页面 `onHide` 时仍会执行但页面不可见，建议：

- 在 Page 的 `onHide` 生命周期暂停 `setInterval`
- 在 `onShow` 恢复
- 影响「切 tab 仍计时」现有行为：迁移后变为切后台暂停计时，需在 `leaderboard.md` 与 `web-ui.md` 同步注明平台差异

## 工程结构建议

```
miniapp/
├── app.json
├── app.ts
├── app.wxss
├── pages/
│   ├── game/            # 主游戏页
│   │   ├── game.wxml
│   │   ├── game.wxss
│   │   ├── game.ts
│   │   └── game.json
│   └── leaderboard/    # 排行榜页（可选独立页）
├── components/
│   ├── rules-modal/
│   ├── leaderboard-modal/
│   └── name-modal/
├── core/                # 从 src/core 复制（或软链）
├── puzzles/             # 从 src/puzzles 复制
├── leaderboard/
│   ├── rank.ts
│   ├── types.ts
│   └── store.ts         # wx 适配版
└── assets/              # 树/帐篷图标
```

## 复用约束

- `src/core/` 在小程序中不能引入任何 `window` / `document` / DOM API
- 小程序构建工具链（原生或框架）的 TS 配置需启用 `strict`，与仓库 `tsconfig.json` 保持一致
- 单元测试（`vitest`）针对 `core` + `rank` 仍可在 Web 仓库内运行，小程序仓库不重复维护

## 验收要点

- [ ] 主游戏页：6×6 棋盘渲染正确，点击空地放帐篷、点击帐篷移除、树桩不可点
- [ ] 行列提示数字与完成态/溢出态样式正确
- [ ] 违规标记样式正确
- [ ] 三档难度切换与「换一题」抽题行为一致
- [ ] 题号徽章显示「难度 · id」格式
- [ ] 统计条 HUD（计时 + 点击数）正确更新
- [ ] 完成提示卡片与「下一题」按钮可用
- [ ] 「生成答案」按钮在已解时禁用
- [ ] 规则模态：打开/关闭按钮、遮罩点击关闭
- [ ] 排行榜模态：双 Tab 切换、当前玩家高亮、本次成绩标记、无记录空态、改名同步
- [ ] 命名弹窗：首次完成需命名、确认后入榜
- [ ] 持久化数据通过 `wx.getStorageSync` / `wx.setStorageSync` 正常读写
- [ ] 页面在 `onHide` 暂停计时，`onShow` 恢复
- [ ] `core/` 单元测试在 Web 仓库内全部通过（保证逻辑层未受影响）

## 不纳入本次范围

- 后端化（题目云端下发、跨设备排行榜同步）
- 分享小程序卡片、订阅消息等平台运营能力
- 内购、激励视频等流量变现能力
- 多端同构（一套代码同时跑 Web + 小程序）—— 本次以独立小程序工程为目标

## 同步文档要求

迁移落地后需同步更新：

- `docs/product-specs/web-ui.md`：注明「本规格为 Web 版行为，小程序版差异见 miniapp-migration.md」
- `docs/product-specs/leaderboard.md`：注明小程序平台「切后台暂停计时」差异
- `ARCHITECTURE.md`：在「领域地图」补充 `miniapp-ui` 领域条目（如采用独立工程则在路由地图注明）
- `docs/QUALITY_SCORE.md`：根据迁移后实际运行信号重新评分