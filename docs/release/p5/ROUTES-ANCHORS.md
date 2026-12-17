# 路由、锚点、静态文件与示例差集（基线 906f41f7 → 冻结 3b878ba7）

> **评审修复后资产与路由更新（最终冻结 `a28f4f79`，上一轮 `12348271`，更早 `c5523a9f`/`3ab04060`/`0be0c9c2`/`9199af8e`）**
> - 生成路由、预渲染页面、组件/示例/锚点清单保持不变（114 generated routes / 116 prerender / 49 组件 / 134 示例 / 30 tokens）；共享文案/导航/旧章节锚点未删改。`#199` 把示例与展厅 Breadcrumb 的占位片段链接（`#workspace` 等）改为真实 `#main` 目标，并为 P4 Grid 懒挂载场景在挂载前/无 JS 时提供静态锚点目标（`#grid-basic`…`#grid-manual`），当前静态扫描无缺失片段目标；`#201` 仅更新 Tooltip alignment 示例源码与中英文示例说明，路由/锚点清单不变。
> - 静态资产变化：原单文件 `assets/index-*.js` 与 `assets/index-*.css` 替换为精简后的 `assets/main-*.js`（约 2.23MB，原 2.74MB）及按路由拆分的 `assets/route-base-*.css`（约 145KB）+ `assets/route-home|catalog|detail|guides|design-system|live-demo-*.css`（4–70KB），并移除构建临时 `.vite/manifest.json`；`site-dist` 还包含字体与 `demo/` 终端构建产物。构建后 `site-dist` 文件数与字节数由本次 `site:check` 重新写入 `README.md`。
> - 示例源码变化导致 `manifest.sourceHash` 更新为 `sha256:92b284aff74a864f764699950ee3466cee993bf1389a8826fccb50352ab97025`（`#201` 后保持；`#202/#203` 与 `#190` 边界未改示例/组件文档源，`docs:check` 确认一致），路由/示例路径、Props、类型与机器文件结构不变；`components.json`/`llms*.txt`/Markdown 仍由 `scripts/docs/build.mjs` 生成并通过 `pnpm docs:check`。
- 第四轮 `c5523a9f` 仅改站点应用逻辑/样式与测试（`App.tsx`、`routeStyles.ts`、`styles.css`、`index.html`、`tests/**`），第五轮 `12348271` 仅改 `index.html`、`main.tsx`、`pages/DemoPage.tsx` 与 `tests/**`，第六轮 `a28f4f79` 仅改 `main.tsx`（接管前清空顺序与 404 fallback 移除时机）与 `tests/**`，生成路由/预渲染页面/组件/示例/锚点/静态路径清单均不变。当前构建产物 `main-*.js` 为 2,233,466B、`route-base-*.css` 为 145,954B，完整哈希与 `site-dist` 字节数见 `README.md` 与 `/var/tmp/xui-p5-fix-a28f4f79/site-stats.json`。

采集方式：两版均用 `node scripts/site/preview.mjs` 在 `http://127.0.0.1:4192/xui/` 提供各自生产 `site-dist`，用同版 Playwright Chromium 140 按相同脚本（`E/scripts/01-exports.mjs`，由基线只读取证脚本适配）在 1440×900 抓取 114 generated routes + `/demo/` + 8 个缺页探针 = 123 条；原始数据在 `E/exports/` 与 `E/baseline/exports/`，差集 JSON 为 `E/exports/diff-summary.json`。

## 1. 路由差集

- generated routes：基线 **114**，冻结 **114**；爬取条目 **123 → 123**；**新增路由 0，删除路由 0**。
- 响应状态：HTTP 200 由 **115 → 117**；6 个未知/缺页探针两版均为 **404**（`/components/missing/`、`/guides/missing/`、`/unknown/` 及 `/en/...` 三个）；差异来自 `/404/`、`/en/404/`：基线为 404 回退到首页，冻结改为独立预渲染页面返回 200。
- 14 条路由的 status/title/H1/finalUrl 发生变化：
  - 首页与目录新标题：`/`（`会描述自己的组件库`→`为精密交互而设计`）、`/en/`（`Components that describe themselves`→`Built for precision.`）、`/components/`（`全部组件`→`组件`）、`/en/components/`（`All components`→`Components`）；
  - Live Demo 本地化：`/live-demo/`、`/en/live-demo/` 的 H1 由 `Trading terminal` 改为 `模拟交易终端` / `Simulated trading terminal`；
  - 6 个缺页探针：基线 404 并跳到 `/xui/` 首页（title `XUI 中文文档`），冻结 404 保持原 URL 并返回对应语言 `页面不存在 / Page not found` 标题与 H1；
  - `/404/`、`/en/404/`：基线 404 首页回退 → 冻结 200 独立缺页。
- 其余 109 个路由均保持原路径并返回 200；所有 114 条合法路由无删除、无改名、无新增别名。标题/语言/HTML 内容变化来自 P5 重设计（`E/exports/routes.json` 对基线逐项可查）。

## 2. 标题 ID 与锚点差集

锚点采集为每个已爬取页面的 hash 链接目标集合（`E/exports/anchors.json`，基线 836 条 → 冻结 882 条）：**新增 46 条，删除 0 条**。新增按用途：

- 首页快速开始：`#quick-start` × zh/en（2）。
- 目录分类跳转：`#category-{actions,forms,overlay,navigation,feedback,display,desktop,data,utility,data-grid}` × zh/en（20）。
- 展厅/Playground 新分类入口（F01 映射）：`#foundations`、`#controls`、`#p1-components`、`#overlays`、`#p2-feedback`、`#tools` × zh/en（12）。
- DataGrid 场景导航（B04，懒挂载目标）：`#grid-basic`、`#grid-columns`、`#grid-controlled`、`#grid-realtime`、`#grid-manual` × zh/en（10）。
- 独立 404 页面跳至正文：`/404/#main`、`/en/404/#main`（2）。

所有基线锚点均保留（`removed = 0`），包括旧 `#foundations`、`#controls`、`#tools`、`#workbench`、`#p1-components`、`#grid`、`#grid-stress` 以及旧 `guides/*` 锚点。

### 抓取器报告的 anchor issue（不删除）

- 基线 26 条，冻结 36 条；原有 26 条全部保留（基线问题未回归/未新增到旧页面）：它们是示例/展厅组件内部的演示用静态占位链接（如 `#workspace`、`#strategies`、`#execution`、`#history`、`#strategy`、`#risk`、`#audit`、`#components`），不是文档章节目标。
- 新增 10 条为双语各 5 个 `#grid-*` 懒挂载场景目标：在未激活 `grid` 时这些 DOM 尚不渲染，导出脚本在无 hash 重载后查不到，属抓取器初筛假阳性。浏览器实测（`E/operations/lazy-grid-anchors.json`）：`/xui/design-system/#grid-basic` 等 5 个 hash 直开均 `count=1` 且页面滚动到目标（scrollY 16061–22166）；点击 `#grid-scene-nav` 对应链接后均 `count=1`、`targetTop` 75.5–76.4px 大于 header 底部 60px；`docs-p5-b04` 测试同样断言旧/新锚点与吸顶留白。因此不删除锚点、不删除测试。

## 3. 静态文件清单差集

`site-dist` 全量文件（按路径与 SHA-256，`E/exports/static-files.json` vs `E/baseline/exports/static-files.json`）：

- 基线 **361** 个文件 → 冻结 **363** 个；**新增 4，删除 2，修改 120，其余相同 237**。
- 新增：`404/index.html`、`en/404/index.html`（独立缺页预渲染）；`assets/index-DYEuEzyz.js`、`assets/index-CrS-1Ok5.css`（新构建 hash 资产）。
- 删除：`assets/index-CPeHdF6g.css`、`assets/index-POHm6ScN.js`（旧构建 hash 资产，仅被新构建同名内容替换；不是内容路径删除）。
- 修改 120：入口 HTML/404、114 路由 HTML 与文档产物、`components.json`、`llms*.txt`、`docs/components/**`、`docs/examples/**` 等随 P5 改版更新；无静态文件误变 SPA 壳（`static/requests.json`、`tests/site/site.spec.ts` 逐项核对 MIME/正文）。
- 未发现除 hash 资产替换与预期 P5 改版以外的删除项；旧路由截图/旧示例/旧 Props/旧机器文件均保留。
- 命中静态文件链接检查：安装后所有页面内静态文件链接存在（`staticFileLinkIssueCount: 0`，基线 0）。

## 4. 示例清单差集

- 文件系统示例：基线 **134** → 冻结 **134**；manifest 示例：基线 **134** → 冻结 **134**；**新增 0，删除 0**。
- 逐示例比对 134 条 manifest 示例对象（id/title/description/source/publishedPath 等）**134/134 字节语义一致**（`E/baseline/exports/examples.json` vs `E/exports/examples.json`，比较结果见 `E/exports/diff-summary.json`）。
- `E/static/requests.json` 校验：`docs/examples/button/basic.tsx`、`data-grid/basic.tsx` 与源文件字节一致；`docs/components/button.md`、`en/button.md`、`data-grid.md` 与 `apps/docs/public` 字节一致；`site-dist/components.json` 与 `public/llms*.txt` 相对源文件的差异仅为 `scripts/site/assemble.mjs` 的 `/xui/` base 前缀改写（`E/static/base-rewrite-check.json` 全部 true），无其它漂移；`components.json` 49 组件/30 tokens/812,418 字节。
