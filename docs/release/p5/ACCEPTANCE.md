# P5 逐项验收记录（产品提交 3b878ba76f46a02558e7db1f101c4f7a8934b519）

> **评审修复复核（2026-12-16，产品提交 `9199af8e`，上一 F06 冻结 `3b878ba7`）**
>
> 本文件以下的 23 行验收证据采集于 F06 冻结提交 `3b878ba7`；本轮 24 个评审问题单（#166–#189）的修复提交、逐单结论、回归命令与证据见 [REVIEW-FIXES.md](REVIEW-FIXES.md)。受影响验收项复核如下：
> - **G05 / G03（#180/#184）**：AI 指南生成全文改为 `details` 默认折叠、展开后进入正常文档流；无嵌套滚动，全文仍静态 SSR、无 JS 原生展开可读，原始 links 保留；`docs-p5-r04.spec.ts` 8 passed + 新回归通过。
> - **CP02（#186/#187/#176）**：Resizable 示例/展厅 DOM id 唯一且 `aria-controls` 指向本示例；Toast 每例仅 1 个 viewport、4 个唯一标签（zh/en）；回归通过。
> - **CP05 / §9 无障碍（#185/#189/#175/#177/#188/#187/#172/#174/#181）**：Breadcrumb/Pagination/Toast/Skeleton 详情页 zh/en 全规则 axe 0 违规；终端示例 `order-entry` form 去掉不允许的 `role=region`，独立与 iframe `aria-allowed-role` 0 违规；design-system `landmark-unique` 0 违规；`phase-8-consumer-parity.spec.ts --project=no-tailwind` 1 passed（#181 最小差异结论见 issue 转 P6，未改公开包）。`#170/#171/#173/#183` 不修理由见各自 issue；`#173` 为跨 iframe 地标误报。
> - **CP02 / F03 / R01–R04 / B01–B04 / H04（#166/#167/#168/#169/#178/#182/#179）**：主题/密度存储写入失败状态与静态首绘标签、同页 hash/query 语言切换、双前缀未知路径、站点自定义 `data-x-*`、Dialog/Drawer 滚动示例、首屏性能均在 `docs-p5-review-fixes.spec.ts`/`tests/site/p5-review-fixes.spec.ts` 与 §8 复跑中通过；性能与 live-demo CLS 复测见 `PERFORMANCE.md`。
> - **旧证据适用性**：全量截图/静态扫描/无 JS 路由读取未全部重采，仍来自 `3b878ba7`；未改动路由、锚点、组件/示例数量与主题契约，受影响视觉页的新实图见 `/var/tmp/xui-p5-fix-<提交号>/`，旧矩阵其余页面作为回归参照；本轮修复后的 §8 命令结果见 `README.md`。

证据根：`E = /var/tmp/xui-p5-f06-evidence-3b878ba7/`。测试日志为 `E/logs/xui-p5-f05-seq-08-test-browser.log`（`pnpm test:browser`：856 passed / 975 skipped，10.9m，exit 0）等；完整命令结果见 `README.md`。所有条目均在冻结提交 `3b878ba76f46a02558e7db1f101c4f7a8934b519` 的 `site-dist` 上采集。

## 覆盖口径与总览

- **23 组验收**：均取得已测配置下的通过证据；**0 失败**；**0 项判定 N/A**。但**未穷举**需求稿「全」矩阵：未把未测组合记为通过，每项下方列出「未验证组合」。
- **完整组合目标**：2 语言 × 2 官方主题 × 3 密度 × 7 视口 = 84 配置/页（另 200% 与终端 company）。对截图目录的 28 个页面（首页、目录、19 个 CP05 组件、4 指南、design-system、live-demo、404 探针），完整组合为 28×84=2352 页次。
- **本次实际覆盖（按可计数证据）**：
  - 全页截图矩阵：28 页面 × 2 语言 × 2 主题 × 3 视口（1440×900、390×844、320×844，default 密度）= **336 / 2352 = 14.3%**（`E/screenshots/`，336 张，0 失败，0 横向溢出；其中 404 页面 12 张呈正常 404 状态，控制台仅预期 404 资源错误）。
  - 额外截图：3 个代表页（首页、DataGrid 详情、installation）× {1920×1080、1280×800、1024×768、768×1024、200% 缩放} + 3 页（首页、DataGrid 详情、design-system）× {compact, comfortable} 1440×900 zh/dark = **21 张**（`E/screenshots/extra-viewports.json`，0 溢出）。
  - CP05 重点：19 组件 × 2 配置（zh-dark、en-light）× {preview, source, API} = **114 张**（`E/cp05/`）。
  - 窄屏关键操作 **12 张**（`E/operations/`：390 移动菜单+导航搜索、目录搜索、源码展开、Dialog 打开、安装代码、Playground 控件、Live Demo 窄屏说明；320 404 搜索、目录、DataGrid 示例、en-light theming）。
  - 无 JS：**122 路由**（114 generated + `/404/`、`/en/404/` + 6 个缺页探针）× 默认 zh-dark 1440×900，22 张代表截图，全部有 title 与 H1，0 横向溢出（`E/nojs/`）。
  - 交互主流程：4 路（mouse/keyboard × zh/en）× 12 步 = **48 张**（`E/f05-selfcheck-3b878ba7/flows/`），0 pageerror/console error；另 36 张 1440×900 双语双主题全页自查（`E/f05-selfcheck-3b878ba7/full-page/`）与 F06 的 336 张同提交/同组合矩阵重叠但后者为独立重采。
  - 自动化断言：`pnpm test:browser` 856 passed（含全部 49 详情 SSR、134 示例浏览器渲染、B/R/F03/F05 spec、docs-a11y、docs-forms/overlays/p2/p3/p4、terminal）；`pnpm test:docs` 202；`pnpm verify` 988；`pnpm site:check` 41；`pnpm test:visual` 19。
  - 性能：9 页 × 2 缓存 × 5 轮 = 90 次导航（zh/dark/default/1440）；对比度 272 个实绘样本；axe 52 页×2 构建。
- **未覆盖清单（未验证，不计通过）**：
  1. 28 个截图页面的其余 67 个组合/页（768×1024、1024×768、1280×800、1920×1080 × 全部密度×语言×主题；以及 390/320/1440 下的 compact/comfortable 全组合）未逐页穷举（仅 3 个代表页的 21 张额外图 + 若干自动化断言覆盖）。
  2. 非 CP05 的其余 30 个详情页未逐页保存 7 视口×3 密度全页截图；其路由/SSR/示例运行/静态内容由 `docs-p5-r02.spec.ts`、`docs.spec.ts`、`exports/`、`nojs/` 覆盖。
  3. 200% 缩放未对全部页面截图（仅首页、DataGrid 详情、installation 3 页 + R02/R04/F03 自动化断言）；非 Chrome 浏览器/真机移动端/触摸设备未实测（本环境仅 Chromium desktop headless）。
  4. 真实托管/CDN MIME、真实用户 30 秒任务计时与用途复述统计未做（本地 `site:preview` 已测；无统计门槛，不虚构达标率）。
  5. 终端 `company` 皮肤只在 terminal 视觉证据/测试中验证，文档站主题只有两官方主题。

## 23 组逐项记录

> 每条「判定」= 已测配置通过；「未验证」列出未测组合；N/A 仅在合同不适用时给出依据。

### H01 首页首屏
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark/light × default × 1440×900、1280×800、390×844（另 320/768/1024/1920/200% 截图与 overflow 断言）。
- 步骤/实际：检查无全量侧树、品牌导航（组件/文档/Playground/实例/GitHub）、语言/主题/密度/AI/manifest；H1「为精密交互而设计 / Built for precision.」、副标题、3 个同语言真实 CTA；1440/1280 首屏同见标题/说明/CTA/工作台预览核心且 CTA 不裁切；390 单列 CTA 完整；键盘与新标签可操作；禁 JS 仍有文案/链接。
- 证据：`tests/browser/docs-p5-b01.spec.ts`（1440/1280、390、CTA、noJS/断载/字体阻断测试）；`E/screenshots/{zh,en}/{trading-dark,trading-light}/home--1440x900.png` 等；`E/f05-selfcheck-3b878ba7/flows/`；`E/nojs/zh-home.png`、`en-home.png`。
- 判定：**通过**（已测配置）。未验证：完整 84 组合×首页（尤其非 1440 的其余视口×compact/comfortable×双语双主题）。

### H02 首页交互预览与 HomeForm
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark/light × default × 1440/1280/390（+ 关键操作截图）。
- 步骤/实际：工作台可选行、切 Tabs、开关/合法菜单；预览随页面主题/密度变化；DataGrid 预览默认暂停、应用自管更新；HomeForm 空/非法邮箱显示错误并聚焦输入，合法仅在示例中保存且无外部请求。
- 证据：`tests/browser/docs-p5-b01.spec.ts`（workbench、HomeForm、DataGrid preview、theme/density）；`E/screenshots/.../home--*.png`；`E/operations/narrow-*.png`。
- 判定：**通过**。未验证：所有语言×主题×密度×视口的完整交互组合手动矩阵。

### H03 首页摘要至页脚
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark/light × default × 1440/390 及响应式截图。
- 步骤/实际：摘要数字与 manifest 动态一致（Core 48、官方主题 2、密度 3、DataGrid 1.0.0-rc.1 beta、版本/阶段、npm latest 1.0.0-rc.0、未发布说明、构建时间/来源/源哈希/更新日期）；五组精选真实控件与文档链接；Grid 预览与终止入口；局部双主题/三密度对照；AI 产物链接与可复制指令；快速开始与 G01 同源（共享 `site-facts`，无 `theme.css` 安装残留）；页脚含全部主入口/GitHub/AI/JSON/llms/Markdown。
- 证据：`docs-p5-b01.spec.ts`（summary facts、quick start、theming、highlights、AI、noJS、overflow 320–1920）；`E/operations/install-facts.json`；`E/screenshots/.../home--*.png`；F01 `tests/docs/{facts,install-snippets,build-time}.test.ts`。
- 判定：**通过**。未验证：三密度×全视口首页全页矩阵（仅 zh/dark 1440 compact/comfortable 额外截图 + 主题样板块三密度断言）。

### H04 首页冷启动、禁 JS、阻断字体/图片与 hydration
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark × 1440（noJS/断载/慢脚本/禁存储）。
- 步骤/实际：核心文案与链接在禁 JS、阻断主 bundle、阻断字体时仍可见可点；无大块空白/强制动画；reduced-motion 无运行动画；慢脚本/存储拒绝无 hydration 错误；本地 `site:preview` 与同版本消费者 CSS 对照通过。
- 证据：`docs-p5-b01.spec.ts`（blocked client bundle、blocked webfonts、noJS、reduced motion）；`E/nojs/`（122 路由）；`E/contracts`/`tests/architecture/no-xui-prefix.test.ts`；F05 `docs-p5-f03.spec.ts` 首绘/主题标签。
- 判定：**通过**。未验证：真实慢网/离线 CDN 与图片拦截（首页关键内容无远端图片依赖；字体/脚本拦截已测）。

### SH01 全站导航顶栏
- URL：全站模板（首页、目录、详情、指南、design-system/live-demo、404）；配置：zh/en × dark/light × default × 1440/1280/1024/768/390/320 + 200% 缩放。
- 步骤/实际：品牌与主导航入口一致；偏好控件可发现；`aria-current`、hover/focus 焦点可见；窄屏菜单按钮可键盘开关、Escape 关闭还焦、无重叠横滚；每个路由 title/lang 更新；Ctrl/Cmd 等原生修饰键链接保留；`--docs-header` 实时同步。
- 证据：`tests/browser/docs-p5-f03.spec.ts`（layout/title/aria-current/header/footer/mobile/320-390/200%）；`docs-p5-b01.spec.ts`（新标签/键盘 CTA）；`E/screenshots/`；`E/operations/narrow-operations.json`；`E/nojs/`。
- 判定：**通过**。未验证：全部 114 路由 × 7 视口×3 密度视觉矩阵。

### SH02 文档侧栏直开 Tooltip、VisuallyHidden、DataGrid 与独立滚动
- URL：`/xui/components/tooltip/`、`visually-hidden/`、`data-grid/`、`/xui/guides/*/`；配置：zh/en × dark/light × default × 1280/1440/390。
- 步骤/实际：概览/实例/目录/Playground/搜索/指南/分类/AI 链接可达；当前项滚动可见且不移动页面；侧栏独立滚动不重置；长名与 beta 徽标不挤压；移动选择后收起；无 JS 有原生导航/入口；DataGrid 详情侧栏仅一个当前组件链接和一个指南链接。
- 证据：`docs-p5-f03.spec.ts`（deep links、DataGrid sidebar、mobile menu、narrow menu/footer/search）；`docs-p5-b02.spec.ts` 无 JS 目录；`docs-p5-r04.spec.ts` 指南无 JS；`E/operations/lazy-grid-anchors.json`。
- 判定：**通过**。未验证：非列出的 Deep link 长侧栏滚动在全部 49 详情页的逐页手测（F03 测试覆盖代表性 slug；Nav 数据驱动一致）。

### SH03 Nav 与目录搜索
- URL：任意阅读页侧栏 `docs-nav-search` 与 `/components/`、`/en/components/` 的 `catalog-search`，404 搜索；配置：zh/en × dark/light × default × 1440/390/320 及键盘。
- 步骤/实际：可访问名称存在；Button/按钮/DataGrid/表格/tooltip/大小写/首尾空格/无匹配/清除/计数/分组保持；精确子路径 `@xunserver/xui/data-grid` 匹配且不误配截短/多余后缀；方向键/Enter/Escape 还焦；Nav 与页面搜索独立；路由/语言/关闭移动菜单清空 Nav 搜索。
- 证据：`tests/browser/docs-p5-b02.spec.ts`；`docs-p5-f03.spec.ts`（search、narrow menu search independence）；`tests/docs/search.test.ts`；`tests/site/site.spec.ts`（missing search）；`E/operations/narrow-390-zh-catalog-search-button.png`、`E/operations/narrow-390-zh-home-mobile-menu-search.png`。
- 判定：**通过**。未验证：完整 7 视口×3 密度搜索交互组合（键盘/清除/无结果主要在 1440/390/320 测）。

### SH04 详情锚点、TOC、前后退、语言切换与收纳
- URL：`/xui/components/<slug>/`、`/xui/guides/<slug>/`、`#examples/#when-to-use/#notes/#api/#theming/#accessibility/#related`、R02/R04 新锚点；配置：zh/en × dark/light × default × 1440/1280/1024/390/320/200%，目标 hash 直开。
- 步骤/实际：单 H1；旧锚点与新锚点均存在；吸顶头下方留白计算正确（`--docs-header + --x-space-4`）；TOC 活动段随滚动/hash 更新，末段高亮；后退/前进/语言切换后定位正确；空间不足时目录收为页内入口；懒挂载 grid 场景锚点直开与点击均挂载并落在 header 下。
- 证据：`docs-p5-f03.spec.ts`（hash offsets、left nav/TOC active、language/route）；`docs-p5-r02.spec.ts`（sections/headers/links）；`docs-p5-r04.spec.ts`（guides scale/anchors）；`docs-p5-b03.spec.ts`（旧/新锚点）；`E/operations/lazy-grid-anchors.json`；`E/exports/anchors.json`。
- 判定：**通过**。未验证：全部 114 路由的每一条 hash 在全部 84 组合下逐一视觉测量（当前覆盖测试列出的代表性/新增/旧锚点与全部 SSR 存在性）。

### SH05 偏好、刷新、存储异常、首绘、局部 scope、输入/滚动保留与地标
- URL：`/xui/`、`/components/field/`、`/guides/theming/`、`/design-system/` 等；配置：zh/en × dark/light × default/compact/comfortable × 1440/390。
- 步骤/实际：切主题不重挂示例（输入/展开 details 保留）；密度真实影响控件高度；局部 scope 独立且不写全局偏好；刷新恢复偏好；存储被拒回退默认、慢脚本不改错色；主题静态标签与 `html[data-x-theme]` 一致；skip link、landmarks、原生链接、焦点样式完整；axe 无新增违规（见 ACCESSIBILITY-STATIC）。
- 证据：`docs-p5-f03.spec.ts`（theme no remount、static toggle、200%）；`tests/site/site.spec.ts`（stored theme/density、denied storage、slow scripts、noJS、axe）；`docs-p5-b03.spec.ts`（local scopes）；`docs-p5-r03.spec.ts`（theming scope）；`docs-p5-f05.spec.ts`（landmark/axe）；`tests/browser/docs-a11y.spec.ts`。
- 判定：**通过**。未验证：全部主题/密度/视口/语言下逐页手测（自动断言覆盖关键代表与契约）。

### CI01 组件目录结构、统计、分类与真实轻预览
- URL：`/xui/components/`、`/xui/en/components/`；配置：zh/en × dark/light × default × 1440/1280/1024/768/390/320 + 200%。
- 步骤/实际：单行统计 Core/条目/主题/token 与 manifest 一致；10 个分类顺序稳定、18–20px 标题、说明与计数、跳转锚点 `#category-*`；卡片真实轻预览、名称/摘要/状态/例数/导入路径完整，无嵌套交互控件、无批量 timer/portal；Utility 语义正确；3/2/1 列响应式无溢出；StatusBadge 与详情一致。
- 证据：`docs-p5-b02.spec.ts`（全量 manifest 唯一链接、分类、布局、无 timer/portal、noJS）；`docs-p5-f05.spec.ts`（StatusBadge 一致性、面包屑与目录标签映射）；`E/screenshots/.../components--*.png`；`E/nojs/`；`E/cp05`。
- 判定：**通过**。未验证：全 3 密度×7 视口×双语的目录手动矩阵（已测三视口 default、两关键额外密度与自动布局）。

### CI02 目录搜索、遍历、状态、长名与空态恢复
- URL：`/xui/components/`、`/xui/en/components/`；配置：zh/en × dark/light × default × 1440/390/320/200% + 键盘。
- 步骤/实际：Button 实配项、中文/无结果/清除/计数正确；两语言每条唯一详情链接且状态/例数源一致；长名/路径/摘要不撑宽；Tab 顺视觉次序；方向键/Enter/Escape 路径正确；空态可清除并恢复全部。
- 证据：`docs-p5-b02.spec.ts`；`docs-p5-f05.spec.ts`；`E/operations/narrow-320-zh-catalog.png`、`narrow-390-zh-catalog-search-button.png`；`E/screenshots/`。
- 判定：**通过**。未验证：全 84 组合下逐条卡片交互手测。

### CP01 全部详情页头、面包屑、本地化、缺译与速达
- URL：全部 49 个 `/xui/components/<slug>/`、`/xui/en/components/<slug>/`；配置：zh/en × dark/light × default（SSR + 浏览器 1440；全部 manifest 遍历）；代表详情额外 390/320/200%（R02）。
- 步骤/实际：面包屑、H1、摘要、稳定性、since、包、真实 import 紧凑可换行；导入可复制；分类回链标签与目录一致且到 `design-system/#anchor` 可达；缺译中文页有准确提示与英文入口；所有 49 条 SSR HTML 与 manifest 一致；章节与 R02/旧锚点保留。
- 证据：`docs-p5-r02.spec.ts`（all manifest header/sections/imports/hooks、SSR HTML）；`docs-p5-f05.spec.ts`（面包屑/StatusBadge）；`E/exports/routes.json`；`E/screenshots/.../component-*--1440x900.png`；`E/cp05/`。
- 判定：**通过**。未验证：全部详情页的 3 密度×7 视口整页截图矩阵（R02 已测 320/390/200% 长类型 + F06 抽查矩阵）。

### CP02 全部详情示例、源码、复制、Reset、隔离与无 JS
- URL：全部 `/xui/components/<slug>/` 示例；配置：zh/en × dark/light × default × 1440（R01 浏览器 + 全部示例渲染）；320/390 长行/浮层/源码；noJS 1440。
- 步骤/实际：示例 ID/标题/说明/默认真预览/原链；源码逐字等于 published TSX；展开/复制不丢输入和选择；有状态示例 Reset 只重建自身；复制拒权打开源码手动选择且不假成功；Toast/Provider/ID 跨例隔离；浮层不裁切、定位/外点/Escape/还焦正确；无 JS 有说明/代码/原链；唯一地标名。
- 证据：`docs-p5-r01.spec.ts`；`docs.spec.ts`（renders every registered example in browser both languages）；`docs-p5-f05.spec.ts`（unique toast/code landmarks）；`E/nojs/`；`E/cp05/*--preview.png`、`*--source.png`；`E/f05-selfcheck-3b878ba7/flows/*-06-*`。
- 判定：**通过**。未验证：全部 134 个示例 × 全部语言×主题×密度×视口逐一截图（交互断言覆盖全部示例浏览器渲染和代表操作）。

### CP03 Playground / 展厅九类与真实控件
- URL：`/xui/design-system/`、`/xui/en/design-system/`；配置：zh/en × dark/light × default × 1440/1280/1024/390/320 + 局部主题/三密度。
- 步骤/实际：九类入口（Actions/Forms/Overlays/Feedback/Navigation/Desktop/Display/Table/DataGrid）锚点与旧锚点可达；局部主题/密度/宽度控制与 Reset 生效且不写全局偏好；Button variant/size/loading/disabled、Input/Field/Select/Combobox/Tabs/Calendar/DatePicker/Table/DataGrid/Progress/Toast/浮层/Resizable 真实 props 与状态可操作；table/grid 确定性数据、固定行高在密度下保持；样板链接到文档与真实源码；无 JS 保留原内容与锚点；350/320/390 无溢出。
- 证据：`docs-p5-b03.spec.ts`（12 tests）、`docs-p5-b04.spec.ts`（5 tests，含 100000×12 压力/固定 28px 行高）、`docs-showcase.spec.ts`（12 tests）、`docs-p3-*`/`docs-p4-*`/`docs-p2-*` 既有测试；`E/screenshots/.../design-system--*.png`；`E/f05-selfcheck-3b878ba7/visual-evidence-terminal/`；`E/cp05/`。
- 判定：**通过**。未验证：三密度×全视口下所有 showcase 控件的手动全组合（自动测试覆盖每种控件状态与代表性密度/主题/窄屏；三密度全页截图仅 zh/dark 1440 与英文/浅色断言）。

### CP04 详情 API、类型结构、Props、Kbd、主题钩子与 Related
- URL：`/xui/components/<slug>/#api`、`#theming`、`#accessibility`、`#related`；配置：zh/en × dark/light × default × 1440/390/320/200%，SSR 全量。
- 步骤/实际：按公开 part 呈现名称/说明/类型/默认值/必填与 native props；DataGridState/Column/Handle 及 Popover/Tooltip/Tabs 契约无空默认值；type shapes 完整、长类型可键盘滚动与复制；public classes/data/CSS variables、键盘表、Kbd、Related 与 manifest/Markdown 一致；静态 API 完整。
- 证据：`docs-p5-r02.spec.ts`（DataGrid/Popover/Tooltip/Tabs complete contracts、320/390/200%、SSR content、noJS）；`docs-p5-r03.spec.ts`（theming tokens）；`E/cp05/*--api.png`；`E/nojs/results.json`；`E/exports/`。
- 判定：**通过**。未验证：所有详情页 API 在全部 84 组合中的视觉矩阵（全量 SSR 断言 + 19 CP05 API 截图 + 长类型窄屏测试）。

### CP05 全量路由/示例清点、重点 19 组件与实操状态
- URL：全部 114 路由 + 缺页/404；重点样本 Button、Input、Field、Select、Combobox、DatePicker、Dialog、DropdownMenu、Tooltip、Progress、Toast、Tabs、Resizable、Table、DataGrid、Locale、VisuallyHidden、Drawer、ContextMenu；配置：全路由爬取 123 项（双语言）、SSR all manifest 双语、noJS 122 路由、19 样本 zh-dark 与 en-light 三类截图、代表主题/密度/视口操作。
- 步骤/实际：所有生成路由 200（6 个缺页探针预期 404 保址）；134 示例文件/manifest 一致且全部浏览器渲染通过；19 样本逐个取得 preview/source/API 图并演练 loading/focus/invalid/选中/模态滚动/贴边长菜单/提示碰撞/进度对比/固定行高/分栏拖动/复制；无删除示例或细节路由；窄屏/放大仅内容区局部滚动。
- 证据：`E/exports/*`、`E/nojs/*`、`E/cp05/*`（114 张 + manifest）、`E/operations/*`、`E/screenshots/*`；测试日志 `logs/xui-p5-f05-seq-08-test-browser.log`；`docs-p5-r01/r02/r04`、`docs.spec.ts`、`docs-p5-b03/b04`。
- 判定：**通过**。未验证：全部 49 详情页 × 全部状态 × 全部 84 组合逐一手工截图（本次按 CP05 重点样本 19 个三图 + 全量自动化清点；剩余 30 详情无独立三类截图）。

### G01 安装指南
- URL：`/xui/guides/installation/`、`/xui/en/guides/installation/`；配置：zh/en × dark/light × default × 1440/1280/1024/390/320/200%，并测 compact/comfortable 局部？安装代码三密度不适用（只验证阅读）；键盘逐个 Tab/方向键/复制/拒权。
- 步骤/实际：共享 `site-facts` 版本事实、安装命令 `pnpm add @xunserver/xui`、样式顺序 theme/trading-dark|light.css → styles.css → 可选 data-grid/styles.css → 可选 tailwind，最小 Button，可选 Tailwind/框架注意点分步；全部代码块可聚焦/滚动/复制/播报，拒权手选不假成功；与首页快速开始同源；无 `@xunserver/xui/theme.css` 安装写法；320/390/200% 无页面横滚、axe 无 scrollable-region-focusable。
- 证据：`docs-p5-r03.spec.ts`（shared facts/order、all installation blocks 320/390、copy denial、noJS）；`docs-p5-b01.spec.ts`（quick start matches guide）；`E/operations/install-facts.json`；`E/cp05/`；`E/screenshots/guide-installation`；`E/nojs/installation`。
- 判定：**通过**。未验证：四语言/主题/视口组合下的手工逐块交互（自动化覆盖双语言与 320/390 关键块，截图覆盖 3 视口 × 2×2）。

### G02 主题指南
- URL：`/xui/guides/theming/`、`/xui/en/guides/theming/`；配置：zh/en × dark/light × default/compact/comfortable × 1440/390/320/200%。
- 步骤/实际：同尺寸同内容表单双主题并列、三密度并列，测量高度/默认值、区分 size；token 表与生成契约同步、颜色样卡按实绘 token、非颜色 token 无样卡；局部自定义主题独立作用域；Tailwind 可选桥与 CSS-only 保留；long labels/contrast 说明可读可复制；拒权提示。
- 证据：`docs-p5-r03.spec.ts`（compare forms、3 densities、token table、custom theme、narrow/contrast、copy denial）；`E/screenshots/.../guide-theming--*.png`；`E/contrast/results.json`；`E/cp05/`。
- 判定：**通过**。未验证：所有 84 组合的手工 token/密度截图（自动断言覆盖双主题、三密度、320/390/200%）。

### G03 AI 指南
- URL：`/xui/guides/ai/`、`/xui/en/guides/ai/`；配置：zh/en × dark/light × default × 1440/390/320/200%，noJS，禁用后端。
- 步骤/实际：解释公开类型/索引/Markdown/TSX 同源与三步指令；3 条指令可复制逐字比对；artifact 表与 5 类链接点击/直取响应类型正确（JSON/llms/MD/TSX/html）；不承诺自动正确；禁 JS 可读；生成全文 `details` 默认折叠、展开后进入正常文档流，无嵌套滚动（评审 #180/#184 已修，见 REVIEW-FIXES.md）；无 JS 原生展开可见；320/390 仅代码局部滚动，页面无横向溢出。
- 证据：`docs-p5-r04.spec.ts`（AI guide 2 tests + responsiveness）；`E/nojs/guides-ai.png`（zh/en 22 张中）；`E/static/*`、`E/logs/xui-p5-f05-ai-scroll.txt`；`E/screenshots/.../guide-ai--*.png`。
- 判定：**通过**。未验证：AI 生成全文在全部视口/密度下的手读体验（正确性、链接、折叠展开与无 JS 已测）。

### G04 DataGrid 指南
- URL：`/xui/guides/data-grid/`、`/xui/en/guides/data-grid/`；配置：zh/en × dark/light × default × 1440/390/320/200%（+ 5 真实示例）。
- 步骤/实际：说明 beta 子路径、Table 边界、稳定行 ID、固定行高、受控/应用自管实时；5 个真实示例（basic/columns/controlled/realtime/manual-sorting）均渲染；限制（过滤/分组/编辑/动态行高等）明示；链接 Playground `#grid`/`#grid-stress`、DataGrid API/类型、Markdown/manifest/llms、模拟终端可达；示例复制等于 published TSX；无 JS/窄屏局部滚动。
- 证据：`docs-p5-r04.spec.ts`（DataGrid guide 2 tests）；`docs-p5-b04.spec.ts`；`E/cp05`（data-grid preview/source/API）；`E/screenshots/guide-data-grid`；`E/nojs`；`E/f05-selfcheck-3b878ba7/visual-evidence-terminal/`。
- 判定：**通过**。未验证：全部 84 组合下逐示例手测（自动化覆盖关键状态与响应式，截图覆盖 3 视口）。

### G05 四指南与 Markdown、代码区
- URL：四个指南 `/{guides/installation,theming,ai,data-grid}/` 中英文；配置：zh/en × dark/light × default × 1440/390/320/200%，旧锚点直开。
- 步骤/实际：单 H1、h1 32–36 / h2 20–26 / h3 14–19、正文 14–16、行高比 1.45–1.75；标题/段落/列表/引用/表格/链接/行内代码统一；链接 focus-visible 下划线/轮廓；源码区同语言文件标识、焦点、局部横滚、复制/失败反馈、转义原文一致；双语事实/关联导航/旧 URL/旧锚点可达；唯一代码/表格地标名。
- 证据：`docs-p5-r01.spec.ts`（Markdown typography/blocks）；`docs-p5-r03.spec.ts`（both guides typography/direct anchors/next/static）；`docs-p5-r04.spec.ts`（four guides scale/anchors/narrow/200%）；`docs-p5-f05.spec.ts`（unique landmarks/axe）；`E/screenshots/guide-*`；`E/nojs/`。
- 判定：**通过**。未验证：全部四指南×3 密度×7 视口人工版式检查（自动断言覆盖比例、窄屏/200%、锚点与代表性主题；F06 矩阵覆盖 3 视口默认）。

### DM01 Live Demo 与 /xui/demo/
- URL：`/xui/live-demo/`、`/xui/en/live-demo/`、`/xui/demo/`、`/xui/demo/?static=1`；配置：zh/en × dark/light × default × 1440/1280/390/320；终端三皮肤（dark/light/company）×三密度。
- 步骤/实际：宽工作区有模拟说明、具名 iframe、加载/失败状态与独立全窗口入口；1440/1280 终端工具/面板/底栏均在视口内且无双滚动陷阱；390/320 明示桌面优先并隐藏 stage 保留入口；站点主题与终端皮肤独立；iframe 空文档/脚本阻断/超时失败恢复与迟到成功；键盘可进出 iframe；动态换标的/暂停/Tick/恢复/取消零单/确认一单/Toast/列表/日志一致；company 皮肤视觉证据。
- 证据：`tests/site/demo.spec.ts`（11 tests）、`tests/site/site.spec.ts`（live demo iframe/click/404）、`tests/browser/docs-p5-f04`? F04 测试包括 `tests/site/demo.spec.ts` 与 `tests/site/site.spec.ts`；`E/f05-selfcheck-3b878ba7/visual-evidence-terminal/`；`E/screenshots/.../live-demo--*.png`；`E/operations/narrow-390-zh-live-demo-mobile-note.png`；`E/performance` 与 `E/operations/live-demo-cls-sources.json`。
- 判定：**通过**。未验证：终端 company 在 1920/1280/390/320 全部视口组合的逐一手工截图（company 视觉证据在 1440/900 多状态 + 自动测试）；真实外网终端托管延迟未测（本机 localhost）。

### NF01 缺页与异常路径
- URL：`/xui/components/missing/`、`/xui/guides/missing/`、`/xui/unknown/`、`/xui/en/...`、`/xui/404/`、`/xui/en/404/`、未知静态文件；配置：zh/en × dark/light/default × 1440/390/320，noJS 与 JS。
- 步骤/实际：未知路由 HTTP 404 且保留地址（基线曾重定向首页；当前保址）；JS 启用时按语言显示「页面不存在 / Page not found」标题/H1/摘要/首页/目录/搜索；已知 114 合法深链零误判（117 个 200 响应，含 /404/、/en/404/）；`/xui/404/`、`/en/404/` 已独立预渲染 200；无 JS 未知地址返回通用双语 `404.html`（单静态文件不能按 path 选语言，保留双语恢复入口与 404 状态），合法路由无 JS 仍可读；缺失 JSON/MD 返回 404、不返回假数据；搜索可用。
- 证据：`tests/site/site.spec.ts`（unknown routes/404/noJS/language/no redirect loop）；`E/exports/routes.json`、`E/static/requests.json`、`E/static/bodies/not-found-*.html`；`E/nojs/results.json` 与 `E/operations/narrow-320-zh-404-search.png`；`docs-p5-b02` / `docs-p5-f03`。
- 判定：**通过**（已测配置）。未验证：真实第三方静态托管的 MIME/404 fallback 行为（本地 script 仅模拟）；无 JS 下 `/en/unknown/` 的单语言静态行为受单文件 `404.html` 限制（已说明为已知限制）。

## 历史问题回归

- **#64 Select 键盘与焦点**：覆盖 `/xui/design-system/`、`/xui/components/select/`（及现有 vite-react 消费者测试）；配置 zh/en × dark/light × default × 1440/390；实际：Enter 打开、ArrowDown 移动高亮而不改当前选中值、Enter 确认、Escape 退出并把焦点还回触发器、受控值正确；证据 `tests/browser/docs-p5-b03.spec.ts`（`Select, Tabs manual/auto, and the Select Enter keyboard path use real props`）、`docs-p3-navigation`/`docs-forms` 既有测试；日志 `E/logs/xui-p5-f05-seq-08-test-browser.log`。判定：**通过**。
- **#65 安装代码窄屏与复制**：`/xui/guides/installation/` zh/en × dark/light × 320/390/1440；实际：四步及可选块逐个 Tab 焦点可见、方向键滚至行末、Enter 复制原文并播报成功/拒权不假成功；页面无横滚；axe 无 `scrollable-region-focusable`。证据 `docs-p5-r03.spec.ts`（`all installation code blocks scroll, focus, copy, and announce at 320/390 in both languages`、`copy denial ...`）；`E/screenshots/.../guide-installation--390x844.png`；`E/operations/narrow-390-zh-install-code.png`。判定：**通过**（320/390 自动测试；未做所有 3 密度逐屏手测）。
- **#68 Progress 实绘对比度与 reduced-motion**：`/xui/design-system/`、`/xui/components/progress/`；实际：60% 与低百分比轨道/填充/渐变有效区实绘计算清除抗锯齿后 ≥3:1（docs-p2-overlays 的 `progress painted fill clears 3:1...`、docs-p3-display 等）；`reduced-motion` 不确定态仍可识别；证据 `tests/browser/docs-p2-overlays.spec.ts`、`docs-p3-display.spec.ts`、`docs-p5-b03.spec.ts`；`E/contrast/results.json`；日志。判定：**通过**（已测主题/密度/窄屏代表组合）。
- **#69 DatePicker 三密度/焦点/禁用/Popover 对比**：`/xui/components/date-picker/`、`/xui/design-system/`；实际：输入组开关日历、焦点/禁用、三密度边框/圆角/内距/字号/前景独立且不被共享触发器覆盖；与普通 Popover 对照；证据 `tests/browser/docs-forms.spec.ts`（DatePicker/Popover 717+ 断言相关测试）、`docs-p5-r03.spec.ts`、`docs-p5-b03.spec.ts`；日志。判定：**通过**（自动断言覆盖三密度/主题/320/390/200%）。
- **#70 ContextMenu 390 右击/长 Volume/边缘子菜单/键盘还焦**：`/xui/design-system/`、`/xui/components/context-menu/`；实际：390 relative (145,20) 右击 selection、延长 Volume 译文、320/390 左右边缘根/子菜单换行/碰撞/不越界/键盘/Escape 还焦；证据 `tests/browser/docs-p2-overlays.spec.ts`（`context menu long labels and submenus stay inside 320 and 390 viewports`、`right-click ...`、`narrow right-edge submenus ...`）、`docs-p5-b03.spec.ts`；`E/operations/narrow-*`；`E/cp05/context-menu--preview.png`。判定：**通过**。
- **#71 Tooltip Four sides/长文/偏移/shift/flip/箭头/悬停键盘减动**：`/xui/design-system/`、`/xui/components/tooltip/`；实际：四向×三对齐、贴边 shift/flip、箭头连接边缘/无法定位隐藏、悬停内容、键盘开关与 reduced-motion 均保持；证据 `tests/browser/docs-p2-overlays.spec.ts`（`tooltip stays in the viewport and keeps its arrow inside the trigger at both edges` 等）、`docs-p5-b03.spec.ts`、`docs-p5-b04`？；`E/cp05/tooltip--preview.png`；日志。判定：**通过**。

## P4 演示 A–D

- **A 首页/展厅 #grid → DataGrid 详情五例**：URL `/xui/`、`/xui/en/design-system/#grid`、`/xui/components/data-grid/`；配置 zh/en × dark/light × default × 1440/1280/390/320 + 三密度固定行高。实际：basic/columns/controlled/realtime/manual-sorting 排序、选择、固定、拖宽、重排、显隐、空态、长标题、键盘、固定行高均通过；证据 `tests/browser/docs-p5-b04.spec.ts`、`docs-p4-grid.spec.ts`、`docs-p4-stress.spec.ts`、`E/screenshots/.../component-data-grid--*.png`、`E/cp05/data-grid--*`、`E/operations/narrow-320-zh-data-grid-examples.png`。判定：**通过**（互动自动断言在 1440/390/320 及密度状态，未做全部 84 组合人工截图）。
- **B #grid-stress 100000×12 压力场景**：URL `/xui/design-system/#grid-stress`；实际：数据/定时器仅在挂载 stress 后创建，100000×12 总行数/范围/末行、双边固定、拖宽排序选行、handle 可见范围、暂停/步进/恢复身份稳定、三密度 28px 行高保持；证据 `tests/browser/docs-p5-b04.spec.ts`（5 tests）、`docs-p4-stress.spec.ts`；`E/screenshots/.../design-system--*.png`（全页压力场景为懒挂载需交互，见 B04 测试与操作证据）。判定：**通过**（自动断言；压力场景未在全部 84 组合手动截图）。
- **C /xui/demo/?static=1 静态模式**：URL `/xui/demo/?static=1`、`/xui/live-demo/`、`/xui/en/live-demo/`；实际：清偏好看 AAPL 默认/布局、Positions/Orders/Log、订单详情/确认、策略、View、选股、空持仓、非法表单、分栏调整与 P4 九探针稳定；证据 `tests/site/demo.spec.ts` / `tests/browser/trading-terminal-p4.spec.ts` / P4 terminal tests（`pnpm test:browser` 856 passed 含 terminal 项目）；`E/f05-selfcheck-3b878ba7/visual-evidence-terminal/` 61 张含 company/密度/状态；`E/screenshots/.../live-demo--*.png`。判定：**通过**（区域/状态由测试与视觉证据覆盖；未逐状态全视口人工复拍）。
- **D 动态模式/换标的/暂停-Tick-恢复/取消零单确认一单/Toast/分栏**：URL `/xui/live-demo/` iframe `/xui/demo/` 与独立 `/xui/demo/`；实际：换标的（AAPL→MSFT）报价/盘口/Mark 更新，暂停稳定、Tick 一步、恢复连续、cancel 不增单、confirm 恰增一单，Toast/详情/列表/日志一致，分栏 resizable 刷新保持、重置默认；证据 `tests/site/demo.spec.ts`（`runs the embedded dynamic demo flow...`、`keeps inner panel scrolling...`、`keeps shell reachable...`、`supports keyboard entry...`）；`E/f05-selfcheck-3b878ba7/visual-evidence-terminal/`；`E/operations/live-demo-cls-sources.json`。判定：**通过**（1440/1280/390/320 自动与视觉；未在全部 84 组合手工）。
