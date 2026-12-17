# 可访问性与静态读取（冻结提交 3b878ba7）

> **评审修复后更新（最终冻结 `a28f4f79`，上一轮 `12348271`，更早 `c5523a9f`/`3ab04060`/`0be0c9c2`/`9199af8e`）**
> - 本轮修复并回归通过的 axe 项：`#185/#175/#189` Breadcrumb/Pagination 示例与文档面包屑名称唯一；`#176/#187` Toast 自管理示例单 viewport/唯一 label；`#177/#188` Skeleton 示例 `role=status` 允许 aria-label；`#172` 终端 OrderEntry form 移除不允许 `role=region`（独立与 iframe）；`#174` design-system 展厅 Accordion/Breadcrumb/Pagination/场景区地标唯一。对应测试见 `tests/browser/docs-p5-review-fixes.spec.ts`（zh/en 全规则 `AxeBuilder` 0 违规）、`tests/browser/trading-terminal-axe.spec.ts`（6 passed）。
> - `#181` 消费者一致性：根因是公开 `.x-input` 未声明 `box-sizing:border-box`（无 reset 消费者 content-box 叠加 UA padding/border 2+2px）与 `.x-dialog-content` 未声明 `line-height`（继承宿主 body 1.45 vs normal）；站点无组件专属外观覆盖，未改公开包，新增 `phase-8-consumer-parity.spec.ts`（no-tailwind 1 passed）并把公开组件自包含建议转 P6。
> - 不修/转 P6：`#173` 跨 iframe 同名地标（站点外壳与终端各自文档正常，axe 跨文档误报）；`#170/#171/#183` 公开 Tooltip/Select 既有问题；详情见 issue 评论。
> - 评审修复后剩余：`live-demo` 跨 iframe 同名地标（`#173`，不修并写明依据）与公开组件问题 `#170/#171/#181/#183`、`#200`（Tooltip `alignmentOffset` 在 `align="center"` 被忽略，基线一致；转 P6）；下方 52 页 axe 表中 design-system 的 `landmark-unique` 与终端 `order-entry` 的 `aria-allowed-role` 已由上述评审回归消除/修复。`#199` 的示例链接与静态 Grid 锚点不改变地标/对比度；`#198` 页头紧凑布局在 1024/1280/200% 保持入口名称与焦点可见，新回归见 `tests/browser/docs-p5-review-r2.spec.ts`；`#201` 仅调整 Tooltip alignment 示例的触发/提示文案与对齐偏移，不改变地标、对比度或键盘/减动语义（相关 Tooltip 测试通过）；第四轮 `#202` 的 live-demo 回退保持原有 `role="alert"` 失败覆盖、说明文本与可聚焦终端入口，`#190` 边界新增的路由样式失败提示为 `role="alert"` 且重试按钮可键盘聚焦（`docs-p5-review-r2.spec.ts` 与 `tests/site/demo.spec.ts` 回归，axe 静态基线未重采、公开组件外观与地标未改）；第五轮 `#204` 仅调整 live-demo 预水合改写的客户端接管与错误归因，保留 `role="status"`/`role="alert"`、说明/直达入口与键盘可达性，不改变地标、对比度或减动语义（`tests/site/demo.spec.ts` 与 `site.spec.ts` 回归通过）；第六轮 `#205` 仅调整接管时 `#root` 清空顺序与 404 fallback 移除时机，不改变地标、ARIA、对比度或键盘/减动语义（`tests/site/demo.spec.ts` 与 `site.spec.ts` 逐帧回归通过，axe 静态基线未重采、公开组件外观与地标未改）。
> - 下方 52 页 axe 表与对比度/no-JS 证据采集于 `3b878ba7`，对应修复后的逐页全规则扫描与回归由上述测试补充；路由/组件/主题契约与键盘/DOM 语义未删除，旧基线对比保留作历史。

## 1. axe 前后差集（全默认规则，52 页/构建）

扫描范围：首页、目录、Button、Dialog、Tooltip、Table、DataGrid 详情、installation/theming/ai/data-grid 四指南、design-system、live-demo；语言 zh/en × 主题 trading-dark/light = 13×2×2 = 52 页面视图。基线构建在只读工作区的既有 `site-dist`（`906f41f7`）；当前为冻结提交 `3b878ba7` 的 `site-dist`；均在 1440×900、默认密度、各自 `node scripts/site/preview.mjs` 上跑 `AxeBuilder(...).analyze()`（未加 tag 过滤，包含 `landmark-unique`）。原始数据与日志：`E/logs/xui-p5-f05-axe-scan-all.log`（修复前当前）、`E/logs/xui-p5-f05-axe-scan-all-after.log`（修复后当前）、`E/logs/xui-p5-f05-axe-baseline.json`、`E/logs/xui-p5-f05-axe-current.json`。

| 阶段 | 有违规页面视图 | 违规条目 | 节点 | 规则分布 |
| --- | ---: | ---: | ---: | --- |
| 基线 906f41f7 | 36 | 40 | 68 | `landmark-unique` 32 页/60 节点；`scrollable-region-focusable` 4 页/4 节点；`aria-allowed-role` 4 页/4 节点 |
| 修复前合并版本（R+B 合入） | 36 | 40 | 68 | `landmark-unique` 36 页/64 节点；`aria-allowed-role` 4 页/4 节点 |
| **冻结 3b878ba7（修复后）** | **8** | **12** | **32** | `landmark-unique` 8 页/28 节点；`aria-allowed-role` 4 页/4 节点 |

### 新增违规（已全部在站点层修复，未改公开组件）
1. `/guides/ai/`（zh/en×dark/light 4 视图）：生成全文的 52 个 Markdown 代码块都暴露同名 `role="region"`（`代码/Code`）导致 `landmark-unique`。修复：Markdown 为代码块与表格生成递增唯一 aria-label（如 `代码 1…` / `Table 1…`），保持可见标题与代码内容不变（`apps/docs/src/components/Markdown.tsx`、`CodeBlock.tsx`、`pages/reading/code.tsx`）。
2. `/guides/data-grid/`（4 视图）：5 个 `ExampleFrame` 各自渲染同名 Toast viewport `Notifications` 导致 `landmark-unique`。修复：`ExampleProviders` 接收本地化唯一 label，`ExampleFrame` 以「示例标题 — 通知/Notifications」传入；同时为首页/展厅内多个 `Toast.Provider` 提供各自唯一站点层 label。
3. `/components/data-grid/`（4 视图）：新增的 10 个 type shape 都使用同名 `类型声明` code region。修复：`PropsTable` 传 `类型声明 <TypeName>` 唯一 region 名。
4. 同时消除的站点层可小改既有项：Button/Dialog/Tooltip/Table/DataGrid 详情每个示例 Toast 同名（20 视图/20 节点）、installation 指南 4 视图/8 节点同名代码区（R03 已由独立代码块名称解决）、AI 指南基线 `scrollable-region-focusable`（R04 contain/可滚动代码面解决，当前 0）、design-system Toast 重复（5→4 节点）。
5. 新增回归测试 `tests/browser/docs-p5-f05.spec.ts`：覆盖 StatusBadge/面包屑、唯一 toast/code/table 名称，及 `data-grid` 详情、AI/DataGrid 指南在双语双主题下的全规则 axe 零违规。

### 保留的既有违规（未修原因）
- **design-system**（zh/en×dark/light 4 视图 × 4 节点 = 16 节点 `landmark-unique`）：重复 gallery 展示的 Accordion content region、Breadcrumb nav、Pagination nav、`.p3-nav-scene` section 同名；基线 906f41f7 同样存在（基线还有 Toast 重复，共 5 节点）。既有 `tests/browser/docs-p3-workbench.spec.ts` 已明确注释 `A gallery repeats Breadcrumb/Pagination/Accordion examples; ... disableRules(['landmark-unique'])`。消除需改动公开样例默认标签/大量 ID 组织，超出站点层小改与 F05 范围，留评审与 P6。
- **live-demo**（zh/en×dark/light 4 视图）：`aria-allowed-role` 1 节点（terminal iframe 内 `form[data-testid=order-entry][role=region]`）+ `landmark-unique` 3 节点（站点 `.docs-header`、`#main` 与 iframe 内 `footer[data-testid=status-bar]` 同名/同角色）；基线同样 1+3 节点。前者属公开终端样例标记，后者跨站点/iframe 文档边界，留评审与 P6；未用测试豁免掩盖。

## 2. 实绘对比度（272 样本，全部通过）

脚本 `E/scripts/10-contrast.mjs` 采集实际计算样式前景/背景（含 `color-mix` 的 `color(srgb ... / α)` 与祖先透明背景合成、元素 opacity，不只看 token 值）；范围：11 个页面（home、components、button-detail、data-grid-detail、四指南、design-system、live-demo、not-found）× zh/en × dark/light = 272 个文本/焦点样本。结果：`E/contrast/results.json`、`E/contrast/results.md`。

- **272/272 通过**；普通文本要求 ≥4.5:1，大字要求 ≥3:1；焦点环（首个 Tab）也纳入测量。
- 全样本最小值为 **4.70:1**：首页主 CTA「浏览组件」（白字 `rgb(255,255,255)` on `rgb(94,106,210)`，13px/500）在四语言主题组合均 4.70；次低为浅色表头 `rgb(98,101,112)` on `rgb(237,238,241)` = **5.01:1**。
- 通过分组：每语言/主题最低均为 4.70（zh-dark/zh-light/en-dark/en-light 一致）；所有页面的正文、弱化说明、链接、错误/成功状态、badge、代码区均达标。
- `tests/browser/docs-a11y.spec.ts` 的 docs chrome 4.5:1 检查（dark/light）与 `docs-p5-r02/r03`、`docs-p5-b01` 等专项对比度断言在 `pnpm test:browser` 中全部通过；`docs-p3-display` badge/Progress、`docs-p2-overlays` Progress 3:1、`docs-showcase` AlertDialog/Axe 均通过。

## 3. 无 JavaScript 逐路由读取

脚本 `E/scripts/03-nojs-all.mjs`（Chromium 1440×900，`javaScriptEnabled:false`，`colorScheme:dark`）加载 122 条：114 generated routes + `/404/`、`/en/404/` + 6 个缺页探针（`/components/missing/`、`/guides/missing/`、`/unknown/` 及英文对应）。原始结果 `E/nojs/results.json`、`E/nojs/summary.json`，22 张全页截图在 `E/nojs/`。

- `status200=116`（全部合法路由 + 两个独立 404 页），`status404=6`（未知/缺页探针保持原 URL，不跳首页）；`withH1=122`、`withTitle=122`，所有页面读取到对应 lang/title/H1。
- 22 张无 JS 截图覆盖首页/目录/Button/DataGrid 详情/四指南/design-system/live-demo/缺页（zh/en）。
- 内容深度：合法 116 页 body 文本长度均 >200；6 个未知路径返回通用 `404.html`（约 158 文字，双语恢复链接，`lang=zh-CN`，无 JS 无法按 path 动态选语言，已在 README 已知限制记录；有 JS 时按 path 本地化为 `Page not found` 等并保址）。
- `scrollWidth > clientWidth+1` 的页面：**0**；无横向溢出。
- 全部 49 条详情的静态 SSR 内容、示例说明/源码、Props/类型/主题/无障碍钩子在 `docs-p5-r02.spec.ts` 与 `docs-p5-r01/r03/r04` 的 noJS 测试中核对；`pnpm site:check` 的 site tests 通过。

## 4. 静态产物直取与点击

- **直取响应**（`E/static/requests.json`，14 类）：`/xui/components.json` 200 `application/json` 812,418B（49 组件/30 tokens/sourceHash/rc.1/pre-1.0）；`/xui/llms.txt` 200 `text/plain` 48,519B；`/xui/llms-en.txt` 200 `text/plain` 48,136B；`/xui/docs/components/button.md` 与 en 版、`data-grid.md` 200 `text/markdown` 且与 `apps/docs/public` 源文件字节一致；`/xui/docs/examples/button/basic.tsx`、`data-grid/basic.tsx` 200 `text/plain` 且与 `docs/components/examples` 字节一致；未知 `missing.json`、`missing.md` 返回 404 HTML 不返回假数据；`/404/`、`/en/404/` 200 独立页；`/components/missing/`、`/en/...` 404 HTML。
- **base 改写**：`E/static/base-rewrite-check.json`：`site-dist/components.json`、`llms.txt`、`llms-en.txt` 与 `apps/docs/public` 的差异仅为 `scripts/site/assemble.mjs` 添加 `/xui/` base 前缀（全部校验为 true）；Markdown/TSX 不改写字节。
- **真实点击不拦截**（`E/static/artifact-clicks.json`）：AI 指南点击 `llms.txt`、`button.md`；footer 点击 `button.md`；Button 示例展开后点击 `basic.tsx`；header 点击 `components.json`——均保留浏览器原生导航（`isDownload=false`、`looksLikeSpaShell=false`），响应 200，MIME 分别为 `text/plain`/`text/markdown`/`application/json`，正文正确（tsx 190B 与源一致；JSON 752,268 文本长度等）。
- **站点测试**：`pnpm site:check` 41 passed，含 HTTP 404 保址、英文缺页不重定向循环、无 JS 原生恢复链接、静态文件 MIME/正文、组件/指南/终端路由、动态 demo 与 iframe、所有 prerender HTML 锚点在 `/xui/` base 下。
