# 截图与视觉证据（冻结提交 3b878ba7）

> **评审修复后视觉证据（最终冻结 `a28f4f79`，上一轮 `12348271`，更早 `c5523a9f`/`3ab04060`/`0be0c9c2`/`9199af8e`）**
> - 第六轮 `a28f4f79` 实图与逐帧记录在 `/var/tmp/xui-p5-fix-a28f4f79/`：`#205` clientRender 接管前/后实图（`screenshots/issue205-live-demo-before-client-render-takeover-zh-dark-default--1440x900.png`、`issue205-live-demo-after-client-render-takeover-zh-dark-default--1440x900.png`）、404 fallback 接管后实图（`issue205-missing-page-after-fallback-takeover-zh-dark-default--1440x900.png`）；`issue205-client-render-frames.json` 记录 commit、页面、语言、主题、密度、视口、操作场景与逐帧 `#root` 子节点/文档高度/过渡采样（delayedMain 34 帧、failureOverlayLateMain 25 帧、missingPageFallback 95 帧）。
> - 第五轮 `12348271` 实图与观察记录在 `/var/tmp/xui-p5-fix-12348271/`：`#204` 主脚本延迟 4000ms 看门狗回退与到达后就绪、无关错误事件慢加载状态、内联失败覆盖在迟到主脚本后替换为就绪（`screenshots/issue204-*.png`，`issue204-live-demo-late-hydration.json` 记录提交、页面、语言、主题、密度、视口、操作与观察值，含 `delay4000/delay8000/unrelatedErrors/failureOverlayLateMain`）；`issue204-hydration-audit.json` 记录主题/密度/回退在长延迟、只读/拒绝存储、非法偏好、主脚本阻断与 `live-demo` 超看门狗组合下的观察值。
> - 第四轮 `c5523a9f` 实图与观察记录在 `/var/tmp/xui-p5-fix-c5523a9f/`（同名 JSON 记录提交、URL、语言、主题、密度、视口、操作与观察值）：`#202` live-demo 主脚本空 200/语法错误/运行时抛错/永不完成 top-level await 的失败回退（`issue202-live-demo-main-failure.json`、`issue202-live-demo-main-*.png`，含 zh dark 1440×900、en light 1440×900 与 zh dark 390×844）；`#190` 边界路由样式 abort 回退提示/重试恢复与超时回退提示（`issue190-route-style-resilience.json`、`issue190-route-style-{abort-notice,retry-recovered,timeout-notice}-*.png`）。
> - 全量 336 张矩阵、CP05 114 张等仍采集于 `3b878ba7`，未重新批量截取；评审修复未改路由/组件数量与公开组件外观，未改动的页面继续适用旧矩阵作回归参照。
> - 第二轮 `0be0c9c2` 的实图与观察记录在 `/var/tmp/xui-p5-fix-0be0c9c2/`（同名 `.json` 记录提交、URL、语言、主题、密度、视口、操作与观察值）：`#190/#191/#196` 路由样式延迟首帧前后（`issue190-*`）、`#192/#197` live-demo 主脚本阻断/主脚本与 iframe 同时阻断（`issue192-*`）、`#193/#195` AI 指南文案（`issue193-*`）、`#194` AI 指南 1440×900 首屏（`issue194-*`）、`#198` 英文/中文 1024 页头（`issue198-*`）、`#199` 示例与无 JS Playground 锚点（`issue199-*`）、`#200` Tooltip Offset/Center 实测（`issue200-*`）；`#201` Tooltip alignment 修复后的 Center/Offset 位置实图与 JSON（`/var/tmp/xui-p5-fix-3ab04060/issue201-tooltip-offset.json`、`issue201-tooltip-{center,offset}-{zh,en}-dark-default--1440x900.png`）。首轮 `#166–#189` 实图保留在 `/var/tmp/xui-p5-fix-<提交号>/`（如 `7c75a3c2`、`c68ee645`、`781a2af1`、`9bb6618e`、`c156de4c`、`16071b3c`、`d5de46dc`、`4ee729f7`、`c3eccdac`、`7c99ceb2`、`94d74caf`、`b478b941`、`4ae7679c`）。具体变更：AI 指南默认折叠/正常流/首屏排版、路由样式首帧、live-demo 回退与失败提示、Dialog/Drawer 示例内容加长、英文 1024 页头、示例与 Grid 静态锚点、Tooltip alignment Offset 示例真实 24px 偏移；其余页面旧矩阵继续适用。

全部截图位于证据根 `E = /var/tmp/xui-p5-f06-evidence-3b878ba7/`；除 `baseline/` 与 `f05-selfcheck-3b878ba7/`（见来源说明）外均由 F06 在冻结提交 `3b878ba76f46a02558e7db1f101c4f7a8934b519` 的 `site-dist` 上重新采集。所有截图使用 Chromium 140.0.7339.16、1440×900 viewport（除 390/320 窄屏与 200% 缩放项）、DPR1、`reducedMotion: reduce`、`animations: disabled`、`caret: hide`；视觉脚本 `E/scripts/04-screenshots.mjs`、`05-viewports.mjs`、`09-cp05-shots.mjs`、`12-narrow-ops.mjs`、`03-nojs-all.mjs`。

## 1. 冻结版本全页矩阵（F06 重新采集）

- 页面目录：28 个（首页、目录、CP05 19 个组件、四个指南、design-system、live-demo、404 缺页探针 `/components/missing/`、`/en/components/missing/`）。
- 语言/主题/视口：zh/en × trading-dark/trading-light × 1440×900、390×844、320×844；default 密度（`E/screenshots/{zh,en}/{trading-dark,trading-light}/<pageId>--<viewport>.png`）。
- 结果：**336/336** 张成功，**0** 失败，`overflowEntries=0`（`E/screenshots/manifest.json`）；除 404 页面 12 张预期的 `404` 资源控制台消息外无 console/page error。
- 额外视口/缩放/密度：`E/screenshots/extra-viewports/` **21 张**：首页、DataGrid 详情、installation 各覆盖 1920×1080、1280×800、1024×768、768×1024、1440×900@200%（720×450 CSS，DPR2）；首页、DataGrid 详情、design-system 各覆盖 compact、comfortable（zh/dark/1440）。结果 21/21、0 溢出、0 失败（`extra-viewports.json`）。

## 2. CP05 重点组件三类图（F06 重新采集）

- 组件（19）：Button、Input、Field、Select、Combobox、DatePicker、Dialog、DropdownMenu、Tooltip、Progress、Toast、Tabs、Resizable、Table、DataGrid、Locale、VisuallyHidden、Drawer、ContextMenu。
- 每种配置（`zh` + `trading-dark`、`en` + `trading-light`）各 3 类：**preview**（首个示例预览）、**source**（展开源码）、**api**（`#api` 区域）= 19×2×3 = **114 张**，目录 `E/cp05/<lang>-<theme>/<slug>--{preview,source,api}.png`，清单 `E/cp05/manifest.json`（全部 200）。
- 这些页面在每个语言/主题的 1440/390/320 全页图也包含在第 1 节 336 张矩阵中；其余 30 个非 CP05 详情页没有独立三类图（其路由/SSR/示例运行已在自动测试与 `exports/` 核对，见 `ACCEPTANCE.md` 未验证清单）。

## 3. 窄屏与关键操作（F06 重新采集）

`E/operations/` 12 张（`narrow-operations.json`）：

- 390×844：zh/en 首页移动菜单打开并输入导航搜索 `Button`；zh 目录搜索 `Button`；Button 详情展开源码；Dialog 示例打开；installation 代码块；design-system 局部控制条；live-demo 窄屏桌面优先说明。
- 320×844：zh `/components/missing/` 搜索 `Button`；目录默认；DataGrid 详情示例区；en-light theming 指南。
- 另有无 JS 22 张全页（`E/nojs/`：首页、目录、Button、DataGrid、四指南、design-system、live-demo、404 × zh/en）与主线 48 张（见下节复用）。

## 4. 主线流程截图与复用依据

- `E/f05-selfcheck-3b878ba7/flows/`：**48 张**（4 路 × 12 步：mouse-zh、keyboard-zh、mouse-en、keyboard-en；步骤：首页→目录→搜索 Button→详情→试用→源码复制→API→主题/密度→同页切语言→安装指南→Playground→终端）。该目录由 F05 在**同一冻结提交 `3b878ba7`** 上生成（其 `report.json` 记录 4/4 ok、0 errors；`site-dist` 相同），因此可直接复用；F06 另采集的 336 张矩阵与 114 张 CP05 非重复使用它。
- `E/f05-selfcheck-3b878ba7/full-page/`：**36 张**（2 语言 × 2 主题 × 9 页面：首页、目录、DataGrid 详情、四指南、design-system、live-demo，1440×900 整页）。同为冻结提交生成，可复用；对应 F06 重新采集的 `E/screenshots/` 中同页面同视口图已存在，二者可交叉核对。
- `E/f05-selfcheck-3b878ba7/visual-evidence-docs/`：**22 张**（`pnpm docs:visual:evidence`，冻结提交运行，19 passed；覆盖首页/目录/10 分类代表/Button/Design System/代码字体/中文移动首页等）。
- `E/f05-selfcheck-3b878ba7/visual-evidence-terminal/`：**61 张**（`pnpm terminal:visual:evidence`，冻结提交运行，4 passed；交易终端 skins 含 company、三密度、widget/alert-dialog/drawer/resized/paused/menu 等状态，与 docs 证据分开归档）。
- 来源/提交一致性：上述四组均生成于冻结提交 `3b878ba7`；`E/results/` 是 F05 各轮 test-results 归档（同提交）。更早的 B/R 分支自查目录（非冻结提交）**未复用**，避免跨提交差异。

## 5. 前后对照（基线 906f41f7 → 冻结 3b878ba7）

- `E/baseline/screenshots/` 为基线只读取证工作区的 357 张原图（28 页面×2 语言×2 主题×3 视口 default=336 + extra 21），与 `E/screenshots/` 的冻结 357 张**同名同条件**一一对应，可直接做同状态前后对照。
- 新页面：独立 `/404/`、`/en/404/` 为新增预渲染路由（基线无独立页，会回退首页），无旧图；使用冻结 `/404` 的路由证据与 404 探针同条件截图，不补造旧图。其余页面均有前后图；基线旧标题/旧布局与新设计同状态差异属 P5 官网改版的合理变化（且未改变公开组件截图基线）。
- 视觉基线：`pnpm test:visual` 在冻结提交前后两次均为 19 passed / 16 skipped、0 diff；`tests/visual/__screenshots__` 386 张 PNG 与 `frozen-visual.json`（382 条）/`frozen-css.json` 零变化，未执行 `test:visual:update`，未删图/跳测/放宽阈值；`pnpm contracts:update` 无 diff、`pnpm contracts:check` 通过。
- docs/terminal 视觉证据分开归档且不混用：`visual-evidence-docs/`（22）vs `visual-evidence-terminal/`（61）；F06 新采集的当前独立图在 `screenshots/`/`cp05/`/`operations/`/`nojs/`，不覆盖基线目录。

## 6. 已审阅/抽查说明

- 线性尺寸与 `screenshots/` 中 336 张图均存在且尺寸非零；全页矩阵无横向溢出；`E/screenshots/` 与 F05 自查中抽查首页、DataGrid 详情、AI 指南、live-demo 的亮暗/双语截图，内容/布局符合 F03 四布局与 B/R 页面结构；缺陷与限制（#173 跨 iframe 地标、#170/#171/#181/#183 转 P6、剩余性能项与 live-demo CLS 修复）记录在 README/ACCESSIBILITY-STATIC/PERFORMANCE，不以截图弥补或隐藏；AI 指南生成全文默认折叠与展开正常文档流的新状态见 `/var/tmp/xui-p5-fix-d5de46dc/`。
